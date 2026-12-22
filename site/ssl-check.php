<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$domain = isset($_GET['domain']) ? trim($_GET['domain']) : '';

if (empty($domain)) {
    http_response_code(400);
    echo json_encode(['error' => 'Домен не указан']);
    exit;
}

// Чистим ввод от протокола, путей, www
$domain = preg_replace('#^https?://#i', '', $domain);
$domain = preg_replace('#/.*$#', '', $domain);
$domain = preg_replace('#^www\.#i', '', $domain);
$domain = strtolower(trim($domain));

// Валидация домена
if (!preg_match('/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?)+$/i', $domain)) {
    http_response_code(400);
    echo json_encode(['error' => 'Некорректный домен']);
    exit;
}

$port = 443;

// Контекст для получения сертификата
$context = stream_context_create([
    'ssl' => [
        'capture_peer_cert' => true,
        'verify_peer'       => false,
        'verify_peer_name'  => false,
        'SNI_enabled'       => true,
        'peer_name'         => $domain,
    ],
]);

$errno = 0;
$errstr = '';
$client = @stream_socket_client(
    "ssl://{$domain}:{$port}",
    $errno,
    $errstr,
    10,
    STREAM_CLIENT_CONNECT,
    $context
);

if (!$client) {
    http_response_code(502);
    echo json_encode(['error' => "Не удалось подключиться к {$domain}:{$port}. " . ($errstr ?: 'Проверьте домен и наличие HTTPS.')]);
    exit;
}

$params = stream_context_get_params($client);
fclose($client);

if (empty($params['options']['ssl']['peer_certificate'])) {
    http_response_code(502);
    echo json_encode(['error' => 'Сертификат не получен']);
    exit;
}

$cert = $params['options']['ssl']['peer_certificate'];
$data = openssl_x509_parse($cert);

if ($data === false) {
    http_response_code(502);
    echo json_encode(['error' => 'Не удалось разобрать сертификат']);
    exit;
}

// Извлекаем SAN (Subject Alternative Names)
$sans = [];
if (isset($data['extensions']['subjectAltName'])) {
    foreach (explode(',', $data['extensions']['subjectAltName']) as $san) {
        $san = trim($san);
        if (strpos($san, 'DNS:') === 0) {
            $sans[] = substr($san, 4);
        }
    }
}

$now = time();
$validFrom = $data['validFrom_time_t'];
$validTo   = $data['validTo_time_t'];
$daysLeft  = floor(($validTo - $now) / 86400);

$result = [
    'domain'      => $domain,
    'valid'       => ($now >= $validFrom && $now <= $validTo),
    'issuer'      => isset($data['issuer']['O']) ? $data['issuer']['O'] : (isset($data['issuer']['CN']) ? $data['issuer']['CN'] : 'Неизвестно'),
    'issuer_cn'   => isset($data['issuer']['CN']) ? $data['issuer']['CN'] : '',
    'subject'     => isset($data['subject']['CN']) ? $data['subject']['CN'] : $domain,
    'valid_from'  => $validFrom,
    'valid_to'    => $validTo,
    'days_left'   => $daysLeft,
    'sans'        => $sans,
    'serial'      => isset($data['serialNumberHex']) ? $data['serialNumberHex'] : '',
    'sig_type'    => isset($data['signatureTypeSN']) ? $data['signatureTypeSN'] : '',
];

echo json_encode($result, JSON_UNESCAPED_UNICODE);
