<?php
// ============================================================
// Определение CMS и технологий сайта.
//
// Скачивает главную страницу и ищет следы движка: метатег generator,
// характерные пути к файлам, служебные заголовки, куки, конкретные скрипты.
// Ни один признак сам по себе не доказателен — WordPress легко спрятать,
// а «/bitrix/» может остаться от старой вёрстки. Поэтому набираем очки и
// честно показываем уверенность, а не выносим приговор.
//
// Защита та же, что в headers.php: без неё скрипт превращается в открытый
// прокси, через который ходят к внутренней сети хостинга.
// ============================================================

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$url = isset($_GET['url']) ? trim($_GET['url']) : '';

if ($url === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Адрес не указан'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!preg_match('#^https?://#i', $url)) {
    $url = 'https://' . $url;
}

$parts = parse_url($url);
if (!$parts || empty($parts['host'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Некорректный адрес'], JSON_UNESCAPED_UNICODE);
    exit;
}

// --- защита от обращений во внутреннюю сеть ---
$host = $parts['host'];
$ip = gethostbyname($host);
if (filter_var($ip, FILTER_VALIDATE_IP)) {
    $isPrivate = !filter_var($ip, FILTER_VALIDATE_IP,
        FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
    if ($isPrivate) {
        http_response_code(403);
        echo json_encode(['error' => 'Обращение к внутренним адресам запрещено'], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

// --- качаем страницу ---
$page = fetchPage($url);
if ($page === false) {
    http_response_code(502);
    echo json_encode(['error' => 'Не удалось открыть сайт. Проверьте адрес — возможно, он недоступен или закрыт защитой.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$html = $page['body'];
$headers = $page['headers'];
$lowHtml = mb_strtolower($html, 'UTF-8');
$headerBlob = mb_strtolower(json_encode($headers, JSON_UNESCAPED_UNICODE), 'UTF-8');

// ============================================================
// Признаки движков. Вес: 3 — почти наверняка, 2 — веский, 1 — косвенный.
// ============================================================
$CMS = [
  'WordPress' => [
    'site' => 'wordpress.org',
    'signs' => [
      [3, 'html', '/wp-content/',            'папка /wp-content/ в коде'],
      [3, 'html', '/wp-includes/',           'папка /wp-includes/'],
      [3, 'meta', 'wordpress',               'метатег generator'],
      [2, 'html', 'wp-json',                 'REST API по адресу /wp-json'],
      [2, 'html', 'wp-emoji',                'скрипт wp-emoji'],
      [1, 'head', 'x-pingback',              'заголовок X-Pingback'],
    ],
  ],
  '1С-Битрикс' => [
    'site' => '1c-bitrix.ru',
    'signs' => [
      [3, 'html', '/bitrix/',                'папка /bitrix/ в коде'],
      [3, 'head', 'bitrix_sm_',              'куки BITRIX_SM'],
      [2, 'html', 'bx-core',                 'скрипты bx-core'],
      [2, 'meta', 'bitrix',                  'метатег generator'],
      [1, 'html', 'bitrix_sessid',           'переменная bitrix_sessid'],
    ],
  ],
  'Tilda' => [
    'site' => 'tilda.cc',
    'signs' => [
      [3, 'html', 'tilda.ws',                'ресурсы с tilda.ws'],
      [3, 'html', 'tildacdn',                'CDN tildacdn'],
      [2, 'html', 't-body',                  'классы вёрстки Tilda'],
      [2, 'meta', 'tilda',                   'метатег generator'],
    ],
  ],
  'Joomla' => [
    'site' => 'joomla.org',
    'signs' => [
      [3, 'meta', 'joomla',                  'метатег generator'],
      [3, 'html', '/media/jui/',             'папка /media/jui/'],
      [2, 'html', 'option=com_',             'параметр option=com_'],
      [2, 'html', '/media/system/js/',       'системные скрипты Joomla'],
    ],
  ],
  'Drupal' => [
    'site' => 'drupal.org',
    'signs' => [
      [3, 'meta', 'drupal',                  'метатег generator'],
      [3, 'html', '/sites/default/files',    'папка /sites/default/files'],
      [2, 'head', 'x-drupal',                'заголовок X-Drupal'],
      [2, 'html', 'drupal.settings',         'объект Drupal.settings'],
    ],
  ],
  'OpenCart' => [
    'site' => 'opencart.com',
    'signs' => [
      [3, 'html', 'index.php?route=',        'маршруты index.php?route='],
      [2, 'html', 'catalog/view/theme',      'папка catalog/view/theme'],
      [1, 'head', 'ocsessid',                'кука OCSESSID'],
    ],
  ],
  'MODX' => [
    'site' => 'modx.com',
    'signs' => [
      [3, 'meta', 'modx',                    'метатег generator'],
      [2, 'html', '/assets/components/',     'папка /assets/components/'],
      [2, 'html', 'modx.load',               'скрипт MODx.load'],
    ],
  ],
  'Shopify' => [
    'site' => 'shopify.com',
    'signs' => [
      [3, 'html', 'cdn.shopify.com',         'CDN Shopify'],
      [3, 'html', 'shopify.theme',           'объект Shopify.theme'],
      [2, 'head', 'x-shopid',                'заголовок X-ShopId'],
    ],
  ],
  'Wix' => [
    'site' => 'wix.com',
    'signs' => [
      [3, 'html', 'static.parastorage.com',  'ресурсы parastorage'],
      [3, 'html', 'wix-warmup-data',         'данные wix-warmup'],
      [2, 'head', 'x-wix-',                  'заголовки X-Wix'],
    ],
  ],
  'InSales' => [
    'site' => 'insales.ru',
    'signs' => [
      [3, 'html', 'insales',                 'упоминание InSales'],
      [2, 'html', 'assets/insales',          'скрипты InSales'],
    ],
  ],
  'UMI.CMS' => [
    'site' => 'umi-cms.ru',
    'signs' => [
      [3, 'meta', 'umi.cms',                 'метатег generator'],
      [2, 'html', '/templates/',             'папка шаблонов'],
    ],
  ],
  'NetCat' => [
    'site' => 'netcat.ru',
    'signs' => [
      [3, 'meta', 'netcat',                  'метатег generator'],
      [2, 'html', 'netcat_files',            'папка netcat_files'],
    ],
  ],
  'PrestaShop' => [
    'site' => 'prestashop.com',
    'signs' => [
      [3, 'meta', 'prestashop',              'метатег generator'],
      [2, 'html', '/modules/ps_',            'модули ps_'],
      [1, 'head', 'prestashop-',             'кука PrestaShop'],
    ],
  ],
  'Ghost' => [
    'site' => 'ghost.org',
    'signs' => [
      [3, 'meta', 'ghost',                   'метатег generator'],
      [2, 'html', '/assets/built/',          'папка /assets/built/'],
    ],
  ],
];

// технологии и фреймворки — определяются отдельно от CMS
$TECH = [
  'React'        => ['html', ['data-reactroot', '__react', 'react-dom']],
  'Vue.js'       => ['html', ['data-v-app', '__vue__', 'vue.runtime']],
  'Angular'      => ['html', ['ng-version', 'ng-app', 'angular.min.js']],
  'Next.js'      => ['html', ['__next_data__', '/_next/static']],
  'Nuxt'         => ['html', ['__nuxt__', '/_nuxt/']],
  'jQuery'       => ['html', ['jquery.min.js', 'jquery.js', 'jquery-3', 'jquery-2', 'jquery-1']],
  'Bootstrap'    => ['html', ['bootstrap.min.css', 'bootstrap.css', 'class="container-fluid']],
  'Tailwind CSS' => ['html', ['tailwind', '--tw-']],
  'Swiper'       => ['html', ['swiper-container', 'swiper.min.js', 'swiper-wrapper']],
  'Font Awesome' => ['html', ['font-awesome', 'fontawesome']],
  'Google Fonts' => ['html', ['fonts.googleapis.com']],
];

$ANALYTICS = [
  'Яндекс.Метрика'    => ['mc.yandex.ru', 'ym(', 'yandex_metrika'],
  'Google Analytics'  => ['google-analytics.com', 'gtag(', 'googletagmanager.com/gtag'],
  'Google Tag Manager'=> ['googletagmanager.com/gtm', 'gtm.js'],
  'Facebook Pixel'    => ['connect.facebook.net', 'fbq('],
  'VK Пиксель'        => ['vk.com/js/api/openapi', 'vk-pixel', 'top-fwz1.mail.ru'],
  'Roistat'           => ['roistat'],
  'Calltouch'         => ['calltouch'],
  'Jivo (Живосайт)'   => ['jivosite', 'jivo.ru'],
  'Bitrix24 чат'      => ['bitrix24', 'b24-widget'],
];

// --- считаем очки ---
$results = [];
foreach ($CMS as $name => $def) {
    $score = 0;
    $found = [];
    foreach ($def['signs'] as $sign) {
        list($weight, $where, $needle, $label) = $sign;
        $hit = false;
        if ($where === 'html') {
            $hit = strpos($lowHtml, $needle) !== false;
        } elseif ($where === 'head') {
            $hit = strpos($headerBlob, $needle) !== false;
        } elseif ($where === 'meta') {
            $hit = ($generator = metaGenerator($html)) && strpos(mb_strtolower($generator, 'UTF-8'), $needle) !== false;
        }
        if ($hit) { $score += $weight; $found[] = $label; }
    }
    if ($score > 0) {
        $results[] = [
            'name'       => $name,
            'site'       => $def['site'],
            'score'      => $score,
            'confidence' => $score >= 5 ? 'высокая' : ($score >= 3 ? 'средняя' : 'низкая'),
            'evidence'   => $found,
        ];
    }
}
usort($results, function ($a, $b) { return $b['score'] - $a['score']; });

// --- технологии ---
$tech = [];
foreach ($TECH as $name => $def) {
    foreach ($def[1] as $needle) {
        if (strpos($lowHtml, $needle) !== false) { $tech[] = $name; break; }
    }
}

$analytics = [];
foreach ($ANALYTICS as $name => $needles) {
    foreach ($needles as $needle) {
        if (strpos($lowHtml, mb_strtolower($needle, 'UTF-8')) !== false) { $analytics[] = $name; break; }
    }
}

// --- сервер и защита ---
$server = [];
foreach (['Server', 'X-Powered-By', 'X-Generator', 'Via', 'CF-RAY', 'X-Cache'] as $h) {
    foreach ($headers as $k => $v) {
        if (strcasecmp($k, $h) === 0 && $v !== '') $server[$h] = $v;
    }
}

$cdn = null;
if (isset($headers['CF-RAY']) || stripos($headerBlob, 'cloudflare') !== false) $cdn = 'Cloudflare';
elseif (stripos($headerBlob, 'ddos-guard') !== false) $cdn = 'DDoS-Guard';
elseif (stripos($headerBlob, 'qrator') !== false) $cdn = 'Qrator';
elseif (stripos($headerBlob, 'servicepipe') !== false) $cdn = 'Servicepipe';

echo json_encode([
    'url'        => $page['final'],
    'status'     => $page['status'],
    'cms'        => $results,
    'generator'  => metaGenerator($html),
    'tech'       => $tech,
    'analytics'  => $analytics,
    'server'     => $server,
    'cdn'        => $cdn,
    'title'      => metaTitle($html),
    'size_kb'    => round(strlen($html) / 1024),
], JSON_UNESCAPED_UNICODE);

// ============================================================
function fetchPage($url) {
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL            => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HEADER         => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 5,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
        CURLOPT_TIMEOUT        => 15,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_ENCODING       => 'gzip, deflate',
        // качаем не больше мегабайта: признаки движка всегда в начале страницы,
        // а тянуть целиком тяжёлые сайты незачем
        CURLOPT_BUFFERSIZE     => 65536,
        CURLOPT_NOPROGRESS     => false,
        CURLOPT_PROGRESSFUNCTION => function ($res, $dlTotal, $dlNow) {
            return ($dlNow > 1048576) ? 1 : 0;
        },
        CURLOPT_USERAGENT      => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36',
        CURLOPT_HTTPHEADER     => ['Accept: text/html,application/xhtml+xml,*/*'],
    ]);

    $raw = curl_exec($ch);
    // обрыв по превышению размера — это не ошибка, данных уже достаточно
    if ($raw === false && curl_errno($ch) !== CURLE_ABORTED_BY_CALLBACK) {
        curl_close($ch);
        return false;
    }
    if ($raw === false) $raw = curl_multi_getcontent($ch);

    $status     = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    $final      = curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);
    curl_close($ch);

    if ($raw === false || $raw === null || $raw === '') return false;

    $headerBlock = substr($raw, 0, $headerSize);
    $body        = substr($raw, $headerSize);

    return [
        'status'  => $status,
        'headers' => parseHeaders($headerBlock),
        'body'    => $body === false ? '' : $body,
        'final'   => $final,
    ];
}

function parseHeaders($block) {
    $headers = [];
    $blocks = preg_split("/\r\n\r\n/", trim($block));
    $last = end($blocks);
    foreach (preg_split("/\r\n|\n/", $last) as $line) {
        if (strpos($line, ':') === false) continue;
        list($k, $v) = explode(':', $line, 2);
        $k = trim($k); $v = trim($v);
        if ($k === '') continue;
        if (isset($headers[$k])) $headers[$k] .= ' | ' . $v;
        else $headers[$k] = $v;
    }
    return $headers;
}

function metaGenerator($html) {
    if (preg_match('#<meta[^>]+name=["\']generator["\'][^>]+content=["\']([^"\']+)#i', $html, $m)) return trim($m[1]);
    if (preg_match('#<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']generator["\']#i', $html, $m)) return trim($m[1]);
    return null;
}

function metaTitle($html) {
    if (preg_match('#<title[^>]*>(.*?)</title>#is', $html, $m)) {
        return trim(html_entity_decode(strip_tags($m[1]), ENT_QUOTES, 'UTF-8'));
    }
    return null;
}
