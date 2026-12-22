<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$domain = isset($_GET['domain']) ? trim($_GET['domain']) : '';

if (empty($domain)) {
    http_response_code(400);
    echo json_encode(['error' => 'Домен не указан']);
    exit;
}

// Чистка
$domain = preg_replace('#^https?://#i', '', $domain);
$domain = preg_replace('#/.*$#', '', $domain);
$domain = preg_replace('#^www\.#i', '', $domain);
$domain = mb_strtolower(trim($domain), 'UTF-8');

// Поддержка кириллических доменов (.рф) через IDN
$asciiDomain = $domain;
if (function_exists('idn_to_ascii')) {
    $conv = idn_to_ascii($domain, IDNA_DEFAULT, INTL_IDNA_VARIANT_UTS46);
    if ($conv !== false) $asciiDomain = $conv;
}

// Валидация
if (!preg_match('/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?)+$/i', $asciiDomain)) {
    http_response_code(400);
    echo json_encode(['error' => 'Некорректный домен']);
    exit;
}

// Определяем whois-сервер по зоне
$tld = substr(strrchr($asciiDomain, '.'), 1);

$servers = [
    'ru'  => 'whois.tcinet.ru',
    'su'  => 'whois.tcinet.ru',
    'xn--p1ai' => 'whois.tcinet.ru', // .рф в punycode
    'by'  => 'whois.cctld.by',
    'ua'  => 'whois.ua',
    'kz'  => 'whois.nic.kz',
    'uz'  => 'whois.cctld.uz',
    'com' => 'whois.verisign-grs.com',
    'net' => 'whois.verisign-grs.com',
    'org' => 'whois.pir.org',
    'io'  => 'whois.nic.io',
    'info' => 'whois.afilias.net',
];

$server = isset($servers[$tld]) ? $servers[$tld] : null;

if (!$server) {
    http_response_code(422);
    echo json_encode(['error' => "Зона .{$tld} не поддерживается этим инструментом"]);
    exit;
}

// Запрос к whois-серверу через порт 43
$raw = whoisQuery($server, $asciiDomain);

if ($raw === false) {
    http_response_code(502);
    echo json_encode(['error' => 'Не удалось подключиться к whois-серверу']);
    exit;
}

// Парсим ответ
$result = parseWhois($raw, $tld, $domain);
$result['raw'] = $raw;
echo json_encode($result, JSON_UNESCAPED_UNICODE);


function whoisQuery($server, $domain) {
    $fp = @fsockopen($server, 43, $errno, $errstr, 10);
    if (!$fp) return false;
    fwrite($fp, $domain . "\r\n");
    $response = '';
    stream_set_timeout($fp, 10);
    while (!feof($fp)) {
        $response .= fgets($fp, 512);
        $info = stream_get_meta_data($fp);
        if ($info['timed_out']) break;
    }
    fclose($fp);
    return $response;
}

function parseWhois($raw, $tld, $displayDomain) {
    $data = [
        'domain'     => $displayDomain,
        'registrar'  => null,
        'created'    => null,
        'expires'    => null,
        'updated'    => null,
        'nameservers'=> [],
        'statuses'   => [],
        'registered' => true,
    ];

    // Признак незарегистрированного домена
    if (preg_match('/(no entries found|not found|no match|is free|available for registration)/i', $raw)) {
        $data['registered'] = false;
        return $data;
    }

    $lines = preg_split('/\r?\n/', $raw);
    foreach ($lines as $line) {
        if (strpos($line, ':') === false) continue;
        list($key, $val) = explode(':', $line, 2);
        $key = strtolower(trim($key));
        $val = trim($val);
        if ($val === '') continue;

        // Регистратор
        if (in_array($key, ['registrar', 'registrar name', 'sponsoring registrar'])) {
            $data['registrar'] = $val;
        }
        // Даты создания
        if (in_array($key, ['created', 'creation date', 'created on', 'registered', 'registration time', 'domain registration date'])) {
            $data['created'] = normalizeDate($val);
        }
        // Даты окончания
        if (in_array($key, ['paid-till', 'expiration date', 'registry expiry date', 'expires', 'expiry date', 'expire', 'free-date'])) {
            if ($key !== 'free-date') $data['expires'] = normalizeDate($val);
        }
        // Обновление
        if (in_array($key, ['updated', 'updated date', 'last updated', 'modified', 'changed'])) {
            $data['updated'] = normalizeDate($val);
        }
        // NS
        if (in_array($key, ['nserver', 'name server', 'nameserver', 'name servers', 'dns'])) {
            $ns = preg_split('/\s+/', $val)[0];
            $ns = rtrim(strtolower($ns), '.');
            if ($ns && !in_array($ns, $data['nameservers'])) {
                $data['nameservers'][] = $ns;
            }
        }
        // Статусы
        if (in_array($key, ['status', 'state', 'domain status'])) {
            foreach (preg_split('/[,\s]+/', $val) as $st) {
                $st = trim($st);
                if ($st && !preg_match('#^https?://#', $st) && !in_array($st, $data['statuses'])) {
                    $data['statuses'][] = $st;
                }
            }
        }
    }

    return $data;
}

function normalizeDate($val) {
    // Убираем лишнее, пытаемся привести к ISO
    $val = trim($val);
    $ts = strtotime($val);
    if ($ts !== false) {
        return date('c', $ts);
    }
    return $val;
}
