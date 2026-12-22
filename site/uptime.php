<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$domain = isset($_GET['domain']) ? trim($_GET['domain']) : '';
$action = isset($_GET['action']) ? $_GET['action'] : 'check';

if ($domain === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Домен не указан']);
    exit;
}

// Чистка и валидация
$domain = preg_replace('#^https?://#i', '', $domain);
$domain = preg_replace('#/.*$#', '', $domain);
$domain = preg_replace('#:.*$#', '', $domain);
$domain = preg_replace('#^www\.#i', '', $domain);
$domain = strtolower(trim($domain));

if (!preg_match('/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?)+$/i', $domain)) {
    http_response_code(400);
    echo json_encode(['error' => 'Некорректный домен']);
    exit;
}

// Защита от внутренних адресов
$ip = gethostbyname($domain);
if (filter_var($ip, FILTER_VALIDATE_IP)) {
    $isPrivate = !filter_var($ip, FILTER_VALIDATE_IP,
        FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
    if ($isPrivate) {
        http_response_code(403);
        echo json_encode(['error' => 'Обращение к внутренним адресам запрещено']);
        exit;
    }
}

$safeDomain = escapeshellarg($domain);

if ($action === 'trace') {
    echo json_encode(traceroute($domain, $safeDomain), JSON_UNESCAPED_UNICODE);
    exit;
}

// === Основная проверка ===
$result = [
    'domain' => $domain,
    'ip'     => $ip,
];

// 1. ICMP-пинг
$result['ping'] = doPing($safeDomain);

// 2. HTTP-проверка с таймингами
$result['http'] = doHttpCheck($domain);

// Общий вердикт
$result['up'] = ($result['http'] && $result['http']['code'] > 0 && $result['http']['code'] < 500)
             || ($result['ping'] && $result['ping']['received'] > 0);

echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);


// ============================================================
function doPing($safeDomain) {
    $out = @shell_exec("ping -c 4 -W 2 $safeDomain 2>&1");
    if (!$out) return null;

    $res = ['raw' => trim($out), 'transmitted' => 0, 'received' => 0, 'loss' => 100,
            'min' => null, 'avg' => null, 'max' => null];

    if (preg_match('/(\d+) packets transmitted, (\d+) received/', $out, $m)) {
        $res['transmitted'] = (int)$m[1];
        $res['received'] = (int)$m[2];
        $res['loss'] = $res['transmitted'] ? round(($res['transmitted'] - $res['received']) / $res['transmitted'] * 100) : 100;
    }
    if (preg_match('#rtt min/avg/max/\w+ = ([\d.]+)/([\d.]+)/([\d.]+)#', $out, $m)) {
        $res['min'] = (float)$m[1];
        $res['avg'] = (float)$m[2];
        $res['max'] = (float)$m[3];
    }
    return $res;
}

// ============================================================
function doHttpCheck($domain) {
    // Пробуем https, при неудаче http
    foreach (['https', 'http'] as $scheme) {
        $ch = curl_init("$scheme://$domain");
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_NOBODY         => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS      => 5,
            CURLOPT_TIMEOUT        => 12,
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_SSL_VERIFYPEER => false,
            CURLOPT_SSL_VERIFYHOST => 0,
            CURLOPT_USERAGENT      => 'Mozilla/5.0 (compatible; SolvlyUptimeBot/1.0)',
        ]);
        curl_exec($ch);
        $info = curl_getinfo($ch);
        $err = curl_error($ch);
        curl_close($ch);

        if ($info['http_code'] > 0) {
            return [
                'scheme'   => $scheme,
                'code'     => $info['http_code'],
                'final_url'=> $info['url'],
                'dns_ms'   => round($info['namelookup_time'] * 1000, 1),
                'connect_ms' => round($info['connect_time'] * 1000, 1),
                'tls_ms'   => round($info['appconnect_time'] * 1000, 1),
                'ttfb_ms'  => round($info['starttransfer_time'] * 1000, 1),
                'total_ms' => round($info['total_time'] * 1000, 1),
            ];
        }
        // https не ответил — пробуем http
        if ($scheme === 'https' && $err) continue;
        return ['scheme' => $scheme, 'code' => 0, 'error' => $err ?: 'Нет ответа'];
    }
    return ['code' => 0, 'error' => 'Сайт не отвечает'];
}

// ============================================================
// Трассировка через ping с растущим TTL (raw traceroute)
function traceroute($domain, $safeDomain) {
    $targetIp = gethostbyname($domain);
    $hops = [];
    $maxHops = 20;

    for ($ttl = 1; $ttl <= $maxHops; $ttl++) {
        $start = microtime(true);
        // -t TTL, один пакет, таймаут 2с
        $out = @shell_exec("ping -c 1 -W 2 -t $ttl $safeDomain 2>&1");
        $ms = round((microtime(true) - $start) * 1000, 1);

        $hop = ['ttl' => $ttl, 'ip' => null, 'host' => null, 'ms' => null, 'reached' => false];

        // Достигли цели: "64 bytes from X"
        if (preg_match('/from ([\d.]+).*?time=([\d.]+)/s', $out, $m)) {
            $hop['ip'] = $m[1];
            $hop['ms'] = (float)$m[2];
            if ($m[1] === $targetIp) $hop['reached'] = true;
        }
        // Промежуточный хоп: "From X icmp_seq=1 Time to live exceeded"
        elseif (preg_match('/From ([\d.]+).*?(Time to live exceeded|Time exceeded)/s', $out, $m)) {
            $hop['ip'] = $m[1];
            $hop['ms'] = $ms;
        }
        // Хоп не ответил
        else {
            $hop['ms'] = null;
        }

        // Reverse DNS
        if ($hop['ip']) {
            $host = @gethostbyaddr($hop['ip']);
            if ($host && $host !== $hop['ip']) $hop['host'] = $host;
        }

        $hops[] = $hop;

        if ($hop['reached']) break;
    }

    return ['domain' => $domain, 'target_ip' => $targetIp, 'hops' => $hops];
}
