<?php
// ============================================================
// Solvly — прокси для получения JSON с внешних URL
// (используется страницами og-preview.html и data-viz.html).
//
// Защита: только http/https, только публичные адреса (без 127.0.0.1,
// 10.x, 192.168.x, 169.254.x и т.п.), редиректы проверяются на каждом
// шаге, TLS-сертификат проверяется, размер ответа ограничен, CORS — свой домен.
// ============================================================

header('Content-Type: application/json; charset=utf-8');

$allowed_origin = 'https://solvly.xyz';
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
if ($origin !== '') {
    if ($origin === $allowed_origin || $origin === 'https://www.solvly.xyz') {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    } else {
        http_response_code(403);
        echo json_encode(['error' => 'Origin not allowed']);
        exit;
    }
}

define('MAX_BYTES', 2 * 1024 * 1024);   // 2 МБ — с запасом для JSON API
define('MAX_HOPS', 3);

function fail($code, $msg) {
    http_response_code($code);
    echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

function is_public_ip($ip) {
    return (bool) filter_var($ip, FILTER_VALIDATE_IP,
        FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
}

// Разрешаем только хосты, которые резолвятся исключительно в публичные IP
function guard_host($host) {
    if ($host === '' || $host === null) return false;
    $host = trim($host, '[]');
    if (filter_var($host, FILTER_VALIDATE_IP)) return is_public_ip($host);
    $ips = @gethostbynamel($host);
    if (!$ips) {
        // нет A-записей — пробуем IPv6, но только публичный
        $a6 = @dns_get_record($host, DNS_AAAA);
        if (!$a6) return false;
        foreach ($a6 as $r) if (!is_public_ip($r['ipv6'])) return false;
        return true;
    }
    foreach ($ips as $ip) if (!is_public_ip($ip)) return false;
    return true;
}

function validate_url($url) {
    if (!filter_var($url, FILTER_VALIDATE_URL)) fail(400, 'Некорректный URL');
    $p = parse_url($url);
    if (!$p || empty($p['host'])) fail(400, 'Некорректный URL');
    $scheme = strtolower(isset($p['scheme']) ? $p['scheme'] : '');
    if (!in_array($scheme, ['http', 'https'], true)) fail(400, 'Разрешены только http и https');
    if (!guard_host($p['host'])) fail(403, 'Адрес ведёт во внутреннюю сеть — запрещено');
    return $p;
}

$url = isset($_GET['url']) ? trim($_GET['url']) : '';
if ($url === '') fail(400, 'URL не указан');

$current = $url;
$hops = 0;
$response = null;
$httpCode = 0;
$contentType = '';

while (true) {
    validate_url($current);

    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL               => $current,
        CURLOPT_RETURNTRANSFER    => true,
        CURLOPT_FOLLOWLOCATION    => false,   // редиректы проверяем вручную
        CURLOPT_SSL_VERIFYPEER    => true,
        CURLOPT_SSL_VERIFYHOST    => 2,
        CURLOPT_TIMEOUT           => 15,
        CURLOPT_CONNECTTIMEOUT    => 8,
        CURLOPT_ENCODING          => 'gzip, deflate',
        CURLOPT_PROTOCOLS         => CURLPROTO_HTTP | CURLPROTO_HTTPS,
        CURLOPT_MAXFILESIZE       => MAX_BYTES,
        CURLOPT_HTTPHEADER        => [
            'Accept: application/json, text/plain, */*',
            'Accept-Language: ru-RU,ru;q=0.9,en;q=0.8',
            'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Cache-Control: no-cache',
        ],
    ]);

    $response    = curl_exec($ch);
    $httpCode    = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $contentType = (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    $redirect    = (string) curl_getinfo($ch, CURLINFO_REDIRECT_URL);
    $error       = curl_error($ch);
    curl_close($ch);

    if ($response === false || $error) {
        fail(502, 'Не удалось подключиться: ' . $error);
    }
    if (strlen($response) > MAX_BYTES) {
        fail(413, 'Ответ слишком большой');
    }
    if ($httpCode >= 300 && $httpCode < 400 && $redirect !== '') {
        if (++$hops > MAX_HOPS) fail(508, 'Слишком много редиректов');
        $current = $redirect;   // проверим на следующей итерации
        continue;
    }
    break;
}

if ($httpCode >= 400) {
    fail($httpCode, 'Сервер вернул ошибку ' . $httpCode);
}

// Отдаём как есть: и JSON, и текст (CSV/plain) — страницы разбирают сами.
// Сжатие делает сервер: LiteSpeed добавляет Content-Encoding: gzip на GET,
// поэтому руками gzencode тут не нужен (проверено 2026-12-08).
if (json_decode($response) === null && json_last_error() !== JSON_ERROR_NONE) {
    header('Content-Type: text/plain; charset=utf-8');
    echo $response;
    exit;
}

echo $response;
