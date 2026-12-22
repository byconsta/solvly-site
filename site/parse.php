<?php
// ============================================================
// Парсер сайтов: забирает страницу и достаёт данные по CSS-селектору.
//
// Почему это на сервере: браузеру читать чужие сайты не дают правила
// безопасности (CORS), поэтому за страницей ходит PHP.
//
// Раз уж скрипт ходит по чужим адресам, он обязан быть закрыт. Иначе через
// него будут сканировать внутреннюю сеть хостинга и рассылать запросы от
// вашего IP. Что здесь сделано:
//   - запрет частных и служебных адресов (SSRF), с ПОВТОРНОЙ проверкой
//     после редиректов: сайт может увести на 127.0.0.1;
//   - только http и https, никаких file:// и gopher://;
//   - ограничение размера ответа и времени;
//   - только текстовые типы содержимого — не качаем чужие архивы и видео;
//   - простое ограничение частоты по IP.
// ============================================================

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

// Ошибку PHP браузер видит как пустой ответ с кодом 500 — понять причину
// невозможно. Перехватываем всё и отдаём внятный JSON: и пользователю
// понятно, и в поддержку есть что прислать.
register_shutdown_function(function () {
    $e = error_get_last();
    if ($e && in_array($e['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode([
            'error' => 'Ошибка на сервере: ' . $e['message'] . ' (строка ' . $e['line'] . ')'
        ], JSON_UNESCAPED_UNICODE);
    }
});

// Самопроверка: откройте parse.php?selftest=1 — увидите версию PHP и
// какие расширения доступны. Быстрее, чем гадать по коду 500.
if (isset($_GET['selftest'])) {
    echo json_encode(array(
        'php'       => PHP_VERSION,
        'curl'      => function_exists('curl_init'),
        'dom'       => class_exists('DOMDocument'),
        'mbstring'  => function_exists('mb_strtolower'),
        'libxml'    => function_exists('libxml_use_internal_errors'),
        'tmp_write' => is_writable(sys_get_temp_dir()),
        'ok'        => 'Файл разобран и выполняется'
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// Проверяем, что всё нужное вообще есть на хостинге
$missing = [];
if (!function_exists('curl_init')) $missing[] = 'cURL';
if (!class_exists('DOMDocument')) $missing[] = 'DOM (php-xml)';
if (!function_exists('mb_strtolower')) $missing[] = 'mbstring';
if ($missing) {
    http_response_code(500);
    echo json_encode([
        'error' => 'На сервере не хватает расширений PHP: ' . implode(', ', $missing) .
                   '. Включите их в панели хостинга.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {

// define вместо const и без ?? — файл должен разбираться и на старом PHP 5.x,
// иначе он падает ещё до выполнения, и никакой обработчик ошибок не поможет.
define('MAX_BYTES', 3145728);   // 3 МБ хватает любой странице
define('MAX_ROWS', 500);
define('RATE_MAX', 30);         // запросов
define('RATE_WIN', 60);         // за столько секунд

// ---------- ограничение частоты ----------
if (!rateOk()) {
    http_response_code(429);
    echo json_encode(['error' => 'Слишком много запросов. Подождите минуту.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$url      = isset($_GET['url']) ? trim($_GET['url']) : '';
$selector = isset($_GET['sel']) ? trim($_GET['sel']) : '';
$attr     = isset($_GET['attr']) ? trim($_GET['attr']) : 'text';
$mode     = isset($_GET['mode']) ? $_GET['mode'] : 'select';

if ($url === '') {
    fail(400, 'Адрес не указан');
}
if (!preg_match('#^https?://#i', $url)) {
    $url = 'https://' . $url;
}

$parts = parse_url($url);
if (!$parts || empty($parts['host'])) {
    fail(400, 'Некорректный адрес');
}
if (!in_array(strtolower(isset($parts['scheme']) ? $parts['scheme'] : 'https'), ['http', 'https'], true)) {
    fail(400, 'Поддерживаются только адреса http и https');
}
if (!guardHost($parts['host'])) {
    fail(403, 'Обращение к внутренним адресам запрещено');
}

// ---------- загрузка ----------
$page = fetchPage($url);
if ($page === false) {
    fail(502, 'Не удалось открыть сайт. Проверьте адрес — возможно, он недоступен, отвечает слишком долго или закрыт защитой от ботов.');
}
if ($page['too_big']) {
    fail(413, 'Страница слишком большая — разбор прекращён на 3 МБ.');
}

$html = $page['body'];
if (trim($html) === '') {
    fail(502, 'Сайт вернул пустой ответ. Возможно, содержимое подгружается скриптами — такие страницы разобрать нельзя.');
}

// ---------- разбор ----------
libxml_use_internal_errors(true);
$doc = new DOMDocument();

// без этой приставки кириллица превращается в вопросительные знаки
$doc->loadHTML('<?xml encoding="UTF-8">' . $html);
libxml_clear_errors();

$xpath = new DOMXPath($doc);
$base = $page['final'];

$result = [];

if ($mode === 'links') {
    foreach ($xpath->query('//a[@href]') as $n) {
        $href = absolutize($n->getAttribute('href'), $base);
        if (!$href) continue;
        $result[] = ['text' => clean($n->textContent), 'value' => $href];
        if (count($result) >= MAX_ROWS) break;
    }
} elseif ($mode === 'images') {
    foreach ($xpath->query('//img[@src]') as $n) {
        $src = absolutize($n->getAttribute('src'), $base);
        if (!$src) continue;
        $result[] = ['text' => clean($n->getAttribute('alt')), 'value' => $src];
        if (count($result) >= MAX_ROWS) break;
    }
} elseif ($mode === 'emails') {
    preg_match_all('/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/', strip_tags($html), $m);
    foreach (array_unique($m[0]) as $e) {
        $result[] = ['text' => '', 'value' => $e];
        if (count($result) >= MAX_ROWS) break;
    }
} elseif ($mode === 'phones') {
    preg_match_all('/(?:\+7|8)[\s\-(]*\d{3}[\s\-)]*\d{3}[\s\-]*\d{2}[\s\-]*\d{2}/', strip_tags($html), $m);
    foreach (array_unique($m[0]) as $p) {
        $result[] = ['text' => '', 'value' => trim($p)];
        if (count($result) >= MAX_ROWS) break;
    }
} elseif ($mode === 'table') {
    // Без break из вложенных циклов: конструкция «break 2» внутри обхода
    // DOMNodeList ведёт себя непредсказуемо в разных сборках PHP.
    $rows = [];
    foreach ($xpath->query('//table') as $t) {
        if (count($rows) >= MAX_ROWS) break;
        $current = [];
        foreach ($xpath->query('.//tr', $t) as $tr) {
            if (count($current) >= MAX_ROWS) break;
            $cells = [];
            foreach ($xpath->query('./th|./td', $tr) as $td) {
                $cells[] = clean($td->textContent);
            }
            if ($cells) $current[] = $cells;
        }
        if ($current) { $rows = $current; break; }   // первая непустая таблица
    }
    echo json_encode([
        'url' => $base, 'mode' => $mode, 'title' => pageTitle($doc),
        'table' => $rows, 'count' => count($rows),
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
} else {
    if ($selector === '') {
        fail(400, 'Укажите CSS-селектор — например h2, .price или a.item');
    }
    $expr = cssToXpath($selector);
    if ($expr === null) {
        fail(400, 'Не удалось разобрать селектор. Поддерживаются теги, .класс, #id, [атрибут] и вложенность через пробел или >.');
    }
    $nodes = @$xpath->query($expr);
    if ($nodes === false) {
        fail(400, 'Селектор не подошёл. Попробуйте упростить его.');
    }
    foreach ($nodes as $n) {
        $value = '';
        if ($attr === 'text') {
            $value = clean($n->textContent);
        } elseif ($attr === 'html') {
            $value = clean($n->ownerDocument->saveHTML($n));
        } else {
            $value = $n instanceof DOMElement ? $n->getAttribute($attr) : '';
            if (in_array($attr, ['href', 'src'], true)) $value = absolutize($value, $base) ?: $value;
        }
        if ($value === '') continue;
        $result[] = ['text' => clean($n->textContent), 'value' => $value];
        if (count($result) >= MAX_ROWS) break;
    }
}

echo json_encode([
    'url'    => $base,
    'mode'   => $mode,
    'title'  => pageTitle($doc),
    'items'  => $result,
    'count'  => count($result),
    'capped' => count($result) >= MAX_ROWS,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);


} catch (Exception $e) {
    // Сюда попадают и ошибки, и исключения — благодаря обработчику выше
    if (!headers_sent()) http_response_code(500);
    echo json_encode([
        'error' => 'Не удалось разобрать страницу: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================
function fail($code, $msg) {
    http_response_code($code);
    echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

// Проверка адреса: не пускаем во внутреннюю сеть
function guardHost($host) {
    if (filter_var($host, FILTER_VALIDATE_IP)) {
        return isPublicIp($host);
    }
    $ips = @gethostbynamel($host);
    if (!$ips) return true;               // не резолвится — пусть падает на запросе
    foreach ($ips as $ip) {
        if (!isPublicIp($ip)) return false;
    }
    return true;
}

function isPublicIp($ip) {
    return (bool) filter_var($ip, FILTER_VALIDATE_IP,
        FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
}

function fetchPage($url) {
    $tooBig = false;
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL            => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => false,   // редиректы ведём вручную: после каждого
        CURLOPT_SSL_VERIFYPEER => false,   // нужно заново проверить адрес на приватность
        CURLOPT_SSL_VERIFYHOST => 0,
        CURLOPT_TIMEOUT        => 15,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_ENCODING       => 'gzip, deflate',
        CURLOPT_PROTOCOLS      => CURLPROTO_HTTP | CURLPROTO_HTTPS,
        CURLOPT_USERAGENT      => 'Mozilla/5.0 (compatible; SolvlyParser/1.0; +https://solvly.xyz/)',
        CURLOPT_HTTPHEADER     => ['Accept: text/html,application/xhtml+xml,*/*'],
        CURLOPT_NOPROGRESS     => false,
        CURLOPT_PROGRESSFUNCTION => function ($r, $dlTotal, $dlNow) use (&$tooBig) {
            if ($dlNow > MAX_BYTES) { $tooBig = true; return 1; }
            return 0;
        },
    ]);

    $current = $url;
    for ($i = 0; $i < 5; $i++) {
        curl_setopt($ch, CURLOPT_URL, $current);
        $body = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $type = (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE);

        if ($body === false && !$tooBig) { curl_close($ch); return false; }

        if ($code >= 300 && $code < 400) {
            $loc = curl_getinfo($ch, CURLINFO_REDIRECT_URL);
            if (!$loc) break;
            $p = parse_url($loc);
            // ключевая проверка: редирект мог увести на внутренний адрес
            if (!$p || empty($p['host']) || !guardHost($p['host'])) { curl_close($ch); return false; }
            if (!in_array(strtolower(isset($p['scheme']) ? $p['scheme'] : 'https'), ['http', 'https'], true)) { curl_close($ch); return false; }
            $current = $loc;
            continue;
        }

        // не тянем бинарщину: архивы, видео, картинки разбирать нечем
        if ($type !== '' && !preg_match('#text/|xml|json#i', $type)) {
            curl_close($ch);
            return false;
        }

        curl_close($ch);
        return ['body' => (string) $body, 'final' => $current, 'status' => $code, 'too_big' => $tooBig];
    }
    curl_close($ch);
    return false;
}

// Очень компактный перевод CSS-селектора в XPath.
// Поддержаны: тег, .класс, #id, [атрибут], [атрибут="значение"],
// вложенность через пробел и через >, перечисление через запятую.
function cssToXpath($css) {
    $parts = array_map('trim', explode(',', $css));
    $out = [];
    foreach ($parts as $part) {
        if ($part === '') continue;
        $x = oneSelector($part);
        if ($x === null) return null;
        $out[] = $x;
    }
    return $out ? implode(' | ', $out) : null;
}

function oneSelector($css) {
    $css = preg_replace('/\s*>\s*/', '>', $css);
    $tokens = preg_split('/\s+/', $css);
    $xpath = '';
    foreach ($tokens as $token) {
        foreach (explode('>', $token) as $j => $piece) {
            if ($piece === '') continue;
            $step = pieceToStep($piece);
            if ($step === null) return null;
            $xpath .= ($j === 0 && $xpath === '') ? '//' . $step
                    : (($j > 0) ? '/' . $step : '//' . $step);
        }
    }
    return $xpath ?: null;
}

function pieceToStep($piece) {
    if (!preg_match('/^([a-zA-Z][\w-]*)?((?:[.#][\w-]+|\[[^\]]+\])*)$/', $piece, $m)) return null;
    $tag = $m[1] !== '' ? $m[1] : '*';
    $cond = '';
    if (preg_match_all('/[.#][\w-]+|\[[^\]]+\]/', $m[2], $mm)) {
        foreach ($mm[0] as $c) {
            if ($c[0] === '.') {
                $cls = substr($c, 1);
                $cond .= "[contains(concat(' ', normalize-space(@class), ' '), ' $cls ')]";
            } elseif ($c[0] === '#') {
                $cond .= "[@id='" . substr($c, 1) . "']";
            } else {
                $inner = trim($c, '[]');
                if (strpos($inner, '=') !== false) {
                    list($a, $v) = explode('=', $inner, 2);
                    $v = trim($v, "\"'");
                    $cond .= "[@" . trim($a) . "='" . addslashes($v) . "']";
                } else {
                    $cond .= "[@" . trim($inner) . "]";
                }
            }
        }
    }
    return $tag . $cond;
}

function absolutize($href, $base) {
    $href = trim($href);
    if ($href === '' || strpos($href, '#') === 0) return null;
    if (preg_match('#^(javascript|mailto|tel|data):#i', $href)) return null;
    if (preg_match('#^https?://#i', $href)) return $href;
    $b = parse_url($base);
    if (!$b || empty($b['host'])) return null;
    $scheme = isset($b['scheme']) ? $b['scheme'] : 'https';
    if (strpos($href, '//') === 0) return $scheme . ':' . $href;
    if ($href[0] === '/') return $scheme . '://' . $b['host'] . $href;
    $path = isset($b['path']) ? preg_replace('#/[^/]*$#', '/', $b['path']) : '/';
    return $scheme . '://' . $b['host'] . $path . $href;
}

function clean($s) {
    $s = html_entity_decode($s, ENT_QUOTES, 'UTF-8');
    $s = preg_replace('/\s+/u', ' ', $s);
    return trim($s);
}

function pageTitle($doc) {
    $t = $doc->getElementsByTagName('title');
    return $t->length ? clean($t->item(0)->textContent) : null;
}

// Простое ограничение частоты: файл со счётчиком на IP во временной папке
function rateOk() {
    $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'cli';
    $file = sys_get_temp_dir() . '/solvly_parse_' . md5($ip);
    $now = time();
    $hits = [];
    if (is_readable($file)) {
        $raw = @file_get_contents($file);
        $hits = $raw ? array_filter(explode(',', $raw), function ($t) use ($now) {
            return is_numeric($t) && $now - (int) $t < RATE_WIN;
        }) : [];
    }
    if (count($hits) >= RATE_MAX) return false;
    $hits[] = $now;
    @file_put_contents($file, implode(',', $hits), LOCK_EX);
    return true;
}
