<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$url = isset($_GET['url']) ? trim($_GET['url']) : '';

if ($url === '') {
    http_response_code(400);
    echo json_encode(['error' => 'URL не указан']);
    exit;
}

// Добавляем схему если её нет
if (!preg_match('#^https?://#i', $url)) {
    $url = 'https://' . $url;
}

// Валидация
$parts = parse_url($url);
if (!$parts || empty($parts['host'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Некорректный URL']);
    exit;
}

// Защита от обращения к внутренней сети (SSRF)
$host = $parts['host'];
if (!hostLooksPublic($host)) {
    http_response_code(403);
    echo json_encode(['error' => 'Обращение к внутренним адресам запрещено']);
    exit;
}

$method = (isset($_GET['method']) && strtoupper($_GET['method']) === 'GET') ? 'GET' : 'HEAD';

$chain = [];
$current = $url;
$maxRedirects = 10;

for ($i = 0; $i < $maxRedirects; $i++) {
    // Проверять адрес только один раз в начале недостаточно: чужой сайт
    // вправе ответить редиректом на 127.0.0.1 или 169.254.169.254, и запрос
    // уйдёт во внутреннюю сеть уже с нашего сервера. Поэтому сверяем ХОСТ
    // на каждом шаге, а фактический адрес соединения — внутри fetchHeaders.
    $hop = parse_url($current);
    if (!$hop || empty($hop['host']) || !hostLooksPublic($hop['host'])) {
        $chain[] = array(
            'url'         => $current,
            'status'      => 0,
            'status_text' => 'Переход заблокирован: внутренний адрес',
            'headers'     => array(),
            'time_ms'     => 0,
        );
        break;
    }

    $res = fetchHeaders($current, $method);

    if ($res === 'blocked') {
        $chain[] = array(
            'url'         => $current,
            'status'      => 0,
            'status_text' => 'Переход заблокирован: внутренний адрес',
            'headers'     => array(),
            'time_ms'     => 0,
        );
        break;
    }

    if ($res === false) {
        if ($i === 0) {
            http_response_code(502);
            echo json_encode(['error' => 'Не удалось подключиться к ' . htmlspecialchars($host)]);
            exit;
        }
        break;
    }

    $chain[] = [
        'url'      => $current,
        'status'   => $res['status'],
        'status_text' => statusText($res['status']),
        'headers'  => $res['headers'],
        'time_ms'  => $res['time_ms'],
    ];

    // Редирект?
    $location = null;
    foreach ($res['headers'] as $k => $v) {
        if (strtolower($k) === 'location') { $location = $v; break; }
    }

    if ($res['status'] >= 300 && $res['status'] < 400 && $location) {
        $current = absolutizeUrl($location, $current);
        continue;
    }
    break;
}

$final = end($chain);

echo json_encode([
    'url'          => $url,
    'final_url'    => $final['url'],
    'final_status' => $final['status'],
    'redirects'    => count($chain) - 1,
    'chain'        => $chain,
    'method'       => $method,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);


function fetchHeaders($url, $method) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HEADER         => true,
        CURLOPT_NOBODY         => ($method === 'HEAD'),
        CURLOPT_FOLLOWLOCATION => false,   // редиректы обрабатываем сами
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
        CURLOPT_TIMEOUT        => 12,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_ENCODING       => 'gzip, deflate',
        CURLOPT_USERAGENT      => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36',
        CURLOPT_HTTPHEADER     => ['Accept: text/html,application/xhtml+xml,*/*'],
    ]);

    $start = microtime(true);
    $raw   = curl_exec($ch);
    $timeMs = round((microtime(true) - $start) * 1000);

    if ($raw === false) { curl_close($ch); return false; }

    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    // Проверка имени не спасает от подмены DNS между проверкой и запросом
    // (DNS rebinding): имя разрешается заново уже внутри curl. Смотрим, к
    // какому адресу соединение состоялось на самом деле, и если он
    // внутренний — выбрасываем ответ, не показывая его.
    $peer = curl_getinfo($ch, CURLINFO_PRIMARY_IP);
    curl_close($ch);

    if ($peer !== '' && !ipIsPublic($peer)) return 'blocked';

    $headerBlock = substr($raw, 0, $headerSize);
    return [
        'status'  => $status,
        'headers' => parseHeaderBlock($headerBlock),
        'time_ms' => $timeMs,
    ];
}

function parseHeaderBlock($block) {
    $headers = [];
    // Берём последний блок (на случай 100 Continue)
    $blocks = preg_split("/\r\n\r\n/", trim($block));
    $last = end($blocks);

    foreach (preg_split("/\r\n|\n/", $last) as $line) {
        if (strpos($line, ':') === false) continue;
        list($k, $v) = explode(':', $line, 2);
        $k = trim($k);
        $v = trim($v);
        if ($k === '') continue;
        // Повторяющиеся заголовки (Set-Cookie) склеиваем
        if (isset($headers[$k])) $headers[$k] .= ' | ' . $v;
        else $headers[$k] = $v;
    }
    return $headers;
}

function absolutizeUrl($location, $base) {
    if (preg_match('#^https?://#i', $location)) return $location;

    $b = parse_url($base);
    $scheme = $b['scheme'];
    $host   = $b['host'];
    $port   = isset($b['port']) ? ':' . $b['port'] : '';

    if (strpos($location, '/') === 0) {
        return "{$scheme}://{$host}{$port}{$location}";
    }
    $path = isset($b['path']) ? preg_replace('#/[^/]*$#', '/', $b['path']) : '/';
    return "{$scheme}://{$host}{$port}{$path}{$location}";
}

function statusText($code) {
    $map = [
        200=>'OK', 201=>'Created', 204=>'No Content',
        301=>'Moved Permanently', 302=>'Found', 303=>'See Other',
        304=>'Not Modified', 307=>'Temporary Redirect', 308=>'Permanent Redirect',
        400=>'Bad Request', 401=>'Unauthorized', 403=>'Forbidden',
        404=>'Not Found', 405=>'Method Not Allowed', 410=>'Gone',
        418=>"I'm a teapot", 429=>'Too Many Requests',
        500=>'Internal Server Error', 502=>'Bad Gateway',
        503=>'Service Unavailable', 504=>'Gateway Timeout',
    ];
    return isset($map[$code]) ? $map[$code] : '';
}

// Публичный ли адрес. Отдельной функцией, потому что проверка нужна
// в трёх местах: на входе, на каждом редиректе и по факту соединения.
function ipIsPublic($ip) {
    if (!filter_var($ip, FILTER_VALIDATE_IP)) return false;
    return (bool) filter_var($ip, FILTER_VALIDATE_IP,
        FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
}

function hostLooksPublic($host) {
    $host = trim($host, '[]');

    // Адрес указан числом — проверяем его напрямую.
    if (filter_var($host, FILTER_VALIDATE_IP)) return ipIsPublic($host);

    $lower = strtolower($host);
    if ($lower === 'localhost' || substr($lower, -6) === '.local') return false;

    $ips = array();
    if (function_exists('dns_get_record')) {
        $recs = @dns_get_record($host, DNS_A);
        if (is_array($recs)) {
            foreach ($recs as $r) {
                if (isset($r['ip'])) $ips[] = $r['ip'];
            }
        }
        $recs6 = @dns_get_record($host, DNS_AAAA);
        if (is_array($recs6)) {
            foreach ($recs6 as $r) {
                if (isset($r['ipv6'])) $ips[] = $r['ipv6'];
            }
        }
    }
    if (!$ips) {
        $ip = gethostbyname($host);
        // gethostbyname при неудаче возвращает само имя — это не адрес.
        if ($ip !== $host) $ips[] = $ip;
    }

    // Имя не разрешилось: пропускаем, соединение всё равно не состоится,
    // а фактический адрес будет проверен после запроса.
    if (!$ips) return true;

    // Достаточно одного внутреннего адреса, чтобы отказать: имя может
    // указывать сразу на внешний и внутренний адрес.
    foreach ($ips as $ip) {
        if (!ipIsPublic($ip)) return false;
    }
    return true;
}
