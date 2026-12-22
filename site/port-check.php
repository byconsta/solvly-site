<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

// ============================================================
// Проверка ОДНОГО порта. Не сканер: массовые проверки запрещены.
// Защиты: белый список портов, блокировка внутренних адресов,
// rate limit по IP, короткий таймаут.
// PHP 7.4 совместимо.
// ============================================================

// --- Разрешённые СИСТЕМНЫЕ порты (1–1023) ---
// Диапазон 1–1023 — привилегированные системные службы. Открыт только этот список,
// чтобы инструмент нельзя было использовать для перебора чужих сервисов.
$ALLOWED_SYSTEM_PORTS = [
    20, 21, 22, 23, 25, 53, 80, 110, 143, 194, 389, 443, 465, 587, 636, 993, 995
];

// Порты 1024 и выше (непривилегированные) разрешены все:
// там живут пользовательские приложения — dev-серверы, БД, панели.
$MIN_FREE_PORT = 1024;

// --- Rate limit ---
$RATE_LIMIT = 15;      // проверок
$RATE_WINDOW = 60;     // за сколько секунд

$host = isset($_GET['host']) ? trim($_GET['host']) : '';
$port = isset($_GET['port']) ? trim($_GET['port']) : '';

if ($host === '' || $port === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Укажите хост и порт'], JSON_UNESCAPED_UNICODE);
    exit;
}

// --- Валидация порта ---
if (!preg_match('/^\d{1,5}$/', $port)) {
    http_response_code(400);
    echo json_encode(['error' => 'Порт должен быть числом'], JSON_UNESCAPED_UNICODE);
    exit;
}
$port = (int)$port;

if ($port < 1 || $port > 65535) {
    http_response_code(400);
    echo json_encode(['error' => 'Порт вне диапазона 1–65535'], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($port < $MIN_FREE_PORT && !in_array($port, $ALLOWED_SYSTEM_PORTS, true)) {
    http_response_code(422);
    echo json_encode([
        'error' => "Порт {$port} — системный, и его проверка не разрешена. Доступны общеизвестные системные порты (22, 25, 80, 443 и др.) и любые порты от 1024 и выше."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// --- Чистка хоста ---
$host = preg_replace('#^https?://#i', '', $host);
$host = preg_replace('#/.*$#', '', $host);
$host = preg_replace('#:.*$#', '', $host);
$host = strtolower(trim($host));

// Домен или IP
$isIp = filter_var($host, FILTER_VALIDATE_IP) !== false;
if (!$isIp && !preg_match('/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?)+$/i', $host)) {
    http_response_code(400);
    echo json_encode(['error' => 'Некорректный хост'], JSON_UNESCAPED_UNICODE);
    exit;
}

// --- Rate limit по IP ---
$clientIp = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
if (!rateLimitOk($clientIp, $RATE_LIMIT, $RATE_WINDOW)) {
    http_response_code(429);
    echo json_encode([
        'error' => 'Слишком много проверок подряд. Подождите минуту.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// --- Резолвим и защищаемся от внутренних адресов (SSRF) ---
$ip = $isIp ? $host : gethostbyname($host);

if (!filter_var($ip, FILTER_VALIDATE_IP)) {
    http_response_code(502);
    echo json_encode(['error' => 'Не удалось определить IP-адрес хоста'], JSON_UNESCAPED_UNICODE);
    exit;
}

$isPrivate = !filter_var($ip, FILTER_VALIDATE_IP,
    FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
if ($isPrivate) {
    http_response_code(403);
    echo json_encode(['error' => 'Проверка внутренних адресов запрещена'], JSON_UNESCAPED_UNICODE);
    exit;
}

// --- Собственно проверка ---
$timeout = 3;
$errno = 0;
$errstr = '';

$start = microtime(true);
$fp = @fsockopen($ip, $port, $errno, $errstr, $timeout);
$ms = round((microtime(true) - $start) * 1000);

$result = [
    'host'    => $host,
    'ip'      => $ip,
    'port'    => $port,
    'service' => serviceName($port),
    'time_ms' => $ms,
];

if ($fp) {
    // Пробуем прочитать баннер (не всегда есть)
    $banner = '';
    stream_set_timeout($fp, 1);
    $read = @fread($fp, 128);
    if ($read !== false) {
        $banner = trim(preg_replace('/[^\x20-\x7E\r\n]/', '', $read));
        $banner = mb_substr($banner, 0, 100);
    }
    fclose($fp);

    $result['open'] = true;
    $result['status'] = 'Порт открыт';
    if ($banner !== '') $result['banner'] = $banner;
} else {
    $result['open'] = false;
    // Различаем «закрыт» и «не отвечает»
    if ($errno === 111 || stripos($errstr, 'refused') !== false) {
        $result['status'] = 'Порт закрыт (соединение отклонено)';
        $result['reason'] = 'refused';
    } elseif ($ms >= ($timeout * 1000 - 200)) {
        $result['status'] = 'Порт не отвечает (таймаут — возможно, блокирует фаервол)';
        $result['reason'] = 'timeout';
    } else {
        $result['status'] = 'Порт недоступен';
        $result['reason'] = 'error';
        if ($errstr) $result['error_detail'] = $errstr;
    }
}

echo json_encode($result, JSON_UNESCAPED_UNICODE);


// ============================================================
function rateLimitOk($ip, $limit, $window) {
    $dir = sys_get_temp_dir() . '/solvly_portcheck';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    if (!is_dir($dir)) return true; // не смогли — не блокируем

    $file = $dir . '/' . md5($ip) . '.json';
    $now = time();
    $hits = [];

    if (file_exists($file)) {
        $raw = @file_get_contents($file);
        $data = @json_decode($raw, true);
        if (is_array($data)) $hits = $data;
    }

    // оставляем только попадания в окне
    $hits = array_values(array_filter($hits, function ($t) use ($now, $window) {
        return ($now - $t) < $window;
    }));

    if (count($hits) >= $limit) return false;

    $hits[] = $now;
    @file_put_contents($file, json_encode($hits));
    return true;
}

function serviceName($port) {
    $map = [
        20 => 'FTP-DATA', 21 => 'FTP', 22 => 'SSH', 23 => 'Telnet', 25 => 'SMTP',
        53 => 'DNS', 80 => 'HTTP', 110 => 'POP3', 143 => 'IMAP', 194 => 'IRC',
        389 => 'LDAP', 443 => 'HTTPS', 465 => 'SMTPS', 587 => 'SMTP (submission)',
        636 => 'LDAPS', 993 => 'IMAPS', 995 => 'POP3S', 1194 => 'OpenVPN',
        1433 => 'MS SQL', 1521 => 'Oracle DB', 2049 => 'NFS',
        2082 => 'cPanel', 2083 => 'cPanel (SSL)', 2086 => 'WHM', 2087 => 'WHM (SSL)',
        2095 => 'Webmail', 2096 => 'Webmail (SSL)',
        3000 => 'Node.js / Dev', 3001 => 'Dev-сервер', 3128 => 'Squid Proxy',
        3306 => 'MySQL', 3389 => 'RDP', 4000 => 'Dev-сервер', 4200 => 'Angular Dev',
        5000 => 'Dev-сервер / Flask', 5060 => 'SIP', 5173 => 'Vite Dev',
        5432 => 'PostgreSQL', 5433 => 'PostgreSQL (alt)', 5672 => 'RabbitMQ',
        5900 => 'VNC', 6379 => 'Redis', 6380 => 'Redis (alt)',
        8000 => 'HTTP (alt)', 8080 => 'HTTP (alt)', 8081 => 'HTTP (alt)',
        8443 => 'HTTPS (alt)', 8888 => 'HTTP (alt)', 9000 => 'PHP-FPM / Portainer',
        9090 => 'Prometheus', 9200 => 'Elasticsearch', 9300 => 'Elasticsearch (node)',
        11211 => 'Memcached', 15672 => 'RabbitMQ (панель)',
        25565 => 'Minecraft', 27015 => 'Игровой сервер', 27017 => 'MongoDB',
    ];
    if (isset($map[$port])) return $map[$port];
    if ($port >= 49152) return 'Динамический порт';
    return 'Неизвестно';
}
