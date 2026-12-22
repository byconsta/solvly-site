const urlInput = document.getElementById('hh-url');
const loading  = document.getElementById('hh-loading');
const errorEl  = document.getElementById('hh-error');
const resultEl = document.getElementById('hh-result');
const toast    = document.getElementById('toast');

const L_HH = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_HH = {
  ru: {
    enterUrl: 'Введите адрес',
    checkFailed: 'Не удалось получить заголовки',
    redirectWord: n => plural(n, 'редирект', 'редиректа', 'редиректов'),
    msWord: 'мс',
    noHeaders: 'Заголовки не получены',
    compressionOn: v => `Сжатие включено: ${v}`,
    compressionOff: 'Сжатие не включено — страница передаётся без gzip/brotli',
    cacheOn: v => `Кеширование настроено: ${v}`,
    cacheOff: 'Нет Cache-Control — браузер не знает как кешировать',
    hstsOn: 'HSTS включён — принудительный HTTPS',
    hstsOff: 'Нет HSTS — сайт не требует HTTPS принудительно',
    mimeOn: 'X-Content-Type-Options задан',
    mimeOff: 'Нет X-Content-Type-Options — риск MIME-sniffing',
    noRedirects: 'Редиректов нет — оптимально',
    oneRedirect: 'Один редирект — приемлемо',
    manyRedirects: n => `${n} ${plural(n,'редирект','редиректа','редиректов')} — каждый замедляет загрузку`,
    statusOk: code => `Финальный код ${code} — страница доступна`,
    statusBad: code => `Финальный код ${code} — страница недоступна`,
    headerInfo: {
      'cache-control': 'Управляет кешированием: как долго и где браузер и прокси хранят ответ.',
      'expires': 'Дата, до которой ответ считается актуальным. Устаревший способ кеширования, вытесняется Cache-Control.',
      'etag': 'Уникальный отпечаток версии ресурса. Браузер по нему проверяет, изменился ли файл, экономя трафик.',
      'last-modified': 'Дата последнего изменения ресурса. Используется для условных запросов и кеширования.',
      'age': 'Сколько секунд ответ пролежал в кеше прокси или CDN.',
      'vary': 'Указывает, от каких заголовков запроса зависит ответ. Важно для корректного кеширования.',
      'content-encoding': 'Способ сжатия тела ответа (gzip, br, deflate). Ускоряет загрузку страницы.',
      'content-type': 'Тип содержимого и кодировка. Говорит браузеру, как интерпретировать ответ.',
      'content-length': 'Размер тела ответа в байтах.',
      'content-language': 'Язык содержимого ответа.',
      'transfer-encoding': 'Способ передачи тела (обычно chunked — по частям, без заранее известного размера).',
      'strict-transport-security': 'HSTS — заставляет браузер всегда использовать HTTPS для этого сайта. Защита от подмены соединения.',
      'content-security-policy': 'CSP — белый список источников скриптов, стилей и картинок. Защищает от XSS-атак.',
      'x-content-type-options': 'При значении nosniff запрещает браузеру угадывать тип файла — защита от MIME-sniffing атак.',
      'x-frame-options': 'Разрешает или запрещает встраивать сайт в <iframe>. Защита от кликджекинга.',
      'x-xss-protection': 'Устаревший фильтр XSS в старых браузерах. Сейчас заменён на CSP.',
      'referrer-policy': 'Определяет, какую информацию об источнике перехода передавать другим сайтам.',
      'permissions-policy': 'Управляет доступом страницы к камере, микрофону, геолокации и другим возможностям.',
      'cross-origin-opener-policy': 'COOP — изолирует вкладку от других окон. Нужен для некоторых защищённых функций.',
      'cross-origin-embedder-policy': 'COEP — требует явного разрешения на загрузку сторонних ресурсов.',
      'cross-origin-resource-policy': 'CORP — определяет, кто может загружать этот ресурс с других сайтов.',
      'access-control-allow-origin': 'CORS — с каких доменов разрешены запросы к этому ресурсу через браузер.',
      'access-control-allow-methods': 'CORS — какие HTTP-методы разрешены при кросс-доменных запросах.',
      'access-control-allow-headers': 'CORS — какие заголовки можно передавать в кросс-доменном запросе.',
      'access-control-allow-credentials': 'CORS — разрешена ли передача cookie при кросс-доменных запросах.',
      'server': 'Программное обеспечение сервера (nginx, Apache и т.д.). Иногда скрывают из соображений безопасности.',
      'x-powered-by': 'Технология бэкенда (PHP, Express и т.д.). Часто отключают, чтобы не раскрывать стек.',
      'via': 'Прокси и шлюзы, через которые прошёл ответ.',
      'x-cache': 'Статус кеша CDN: HIT — ответ отдан из кеша, MISS — запрошен с сервера.',
      'cf-ray': 'Идентификатор запроса в сети Cloudflare. Признак, что сайт за Cloudflare.',
      'cf-cache-status': 'Статус кеширования в Cloudflare (HIT, MISS, DYNAMIC и др.).',
      'set-cookie': 'Устанавливает cookie в браузере пользователя. Может встречаться несколько раз.',
      'location': 'Адрес, куда перенаправляется запрос при редиректе (коды 3xx).',
      'retry-after': 'Через сколько секунд повторить запрос. Обычно при 429 или 503.',
      'date': 'Дата и время формирования ответа на сервере.',
      'connection': 'Управление сетевым соединением (keep-alive — переиспользовать соединение).',
      'accept-ranges': 'Поддерживает ли сервер докачку файлов по частям (bytes — да).',
      'alt-svc': 'Альтернативные способы подключения, например HTTP/3 через QUIC.',
      'content-disposition': 'Как обработать содержимое: показать в браузере (inline) или скачать как файл (attachment).',
    },
  },
  en: {
    enterUrl: 'Enter an address',
    checkFailed: 'Could not retrieve the headers',
    redirectWord: n => n === 1 ? 'redirect' : 'redirects',
    msWord: 'ms',
    noHeaders: 'No headers received',
    compressionOn: v => `Compression is on: ${v}`,
    compressionOff: 'Compression is not enabled — the page is sent without gzip/brotli',
    cacheOn: v => `Caching is configured: ${v}`,
    cacheOff: 'No Cache-Control — the browser doesn\'t know how to cache this',
    hstsOn: 'HSTS is enabled — HTTPS is enforced',
    hstsOff: 'No HSTS — the site doesn\'t enforce HTTPS',
    mimeOn: 'X-Content-Type-Options is set',
    mimeOff: 'No X-Content-Type-Options — risk of MIME sniffing',
    noRedirects: 'No redirects — optimal',
    oneRedirect: 'One redirect — acceptable',
    manyRedirects: n => `${n} redirects — each one slows down loading`,
    statusOk: code => `Final status ${code} — the page is reachable`,
    statusBad: code => `Final status ${code} — the page is unreachable`,
    headerInfo: {
      'cache-control': 'Controls caching: how long and where the browser and proxies store the response.',
      'expires': 'The date until which the response is considered fresh. A legacy caching method, superseded by Cache-Control.',
      'etag': 'A unique fingerprint of the resource\'s version. The browser uses it to check whether the file changed, saving bandwidth.',
      'last-modified': 'The date the resource was last changed. Used for conditional requests and caching.',
      'age': 'How many seconds the response has spent in a proxy or CDN cache.',
      'vary': 'Which request headers the response depends on. Important for correct caching.',
      'content-encoding': 'How the response body is compressed (gzip, br, deflate). Speeds up page loading.',
      'content-type': 'The content type and encoding. Tells the browser how to interpret the response.',
      'content-length': 'The size of the response body in bytes.',
      'content-language': 'The language of the response content.',
      'transfer-encoding': 'How the body is transferred (usually chunked — sent in parts, with no size known in advance).',
      'strict-transport-security': 'HSTS — forces the browser to always use HTTPS for this site. Protects against connection tampering.',
      'content-security-policy': 'CSP — an allowlist of sources for scripts, styles, and images. The primary defense against XSS attacks.',
      'x-content-type-options': 'Set to nosniff, this stops the browser from guessing the file type — protection against MIME-sniffing attacks.',
      'x-frame-options': 'Allows or blocks embedding the site in an <iframe>. Protection against clickjacking.',
      'x-xss-protection': 'A legacy XSS filter in older browsers. Now replaced by CSP.',
      'referrer-policy': 'Determines what referrer information is sent to other sites.',
      'permissions-policy': 'Controls the page\'s access to the camera, microphone, geolocation, and other capabilities.',
      'cross-origin-opener-policy': 'COOP — isolates the tab from other windows. Needed for certain protected features.',
      'cross-origin-embedder-policy': 'COEP — requires explicit permission to load cross-origin resources.',
      'cross-origin-resource-policy': 'CORP — controls who can load this resource from other sites.',
      'access-control-allow-origin': 'CORS — which domains are allowed to request this resource from the browser.',
      'access-control-allow-methods': 'CORS — which HTTP methods are allowed for cross-origin requests.',
      'access-control-allow-headers': 'CORS — which headers may be sent in a cross-origin request.',
      'access-control-allow-credentials': 'CORS — whether cookies are allowed to be sent in cross-origin requests.',
      'server': 'The server software (nginx, Apache, etc.). Sometimes hidden for security reasons.',
      'x-powered-by': 'The backend technology (PHP, Express, etc.). Often disabled to avoid revealing the stack.',
      'via': 'The proxies and gateways the response passed through.',
      'x-cache': 'CDN cache status: HIT — served from cache, MISS — requested from the origin server.',
      'cf-ray': 'A request identifier on the Cloudflare network. Indicates the site is behind Cloudflare.',
      'cf-cache-status': 'Cloudflare caching status (HIT, MISS, DYNAMIC, etc.).',
      'set-cookie': 'Sets a cookie in the user\'s browser. May appear more than once.',
      'location': 'The address the request is redirected to (3xx status codes).',
      'retry-after': 'How many seconds to wait before retrying the request. Usually seen with 429 or 503.',
      'date': 'The date and time the response was generated on the server.',
      'connection': 'Controls the network connection (keep-alive — reuse the connection).',
      'accept-ranges': 'Whether the server supports partial downloads (bytes — yes).',
      'alt-svc': 'Alternative ways to connect, such as HTTP/3 over QUIC.',
      'content-disposition': 'How to handle the content: display it in the browser (inline) or download it as a file (attachment).',
    },
  },
  es: {
    enterUrl: 'Introduce una dirección',
    checkFailed: 'No se pudieron obtener las cabeceras',
    redirectWord: n => n === 1 ? 'redirección' : 'redirecciones',
    msWord: 'ms',
    noHeaders: 'No se recibieron cabeceras',
    compressionOn: v => `Compresión activada: ${v}`,
    compressionOff: 'La compresión no está activada — la página se envía sin gzip/brotli',
    cacheOn: v => `Caché configurada: ${v}`,
    cacheOff: 'No hay Cache-Control — el navegador no sabe cómo almacenar en caché',
    hstsOn: 'HSTS activado — HTTPS forzado',
    hstsOff: 'No hay HSTS — el sitio no obliga a usar HTTPS',
    mimeOn: 'X-Content-Type-Options está definido',
    mimeOff: 'No hay X-Content-Type-Options — riesgo de MIME-sniffing',
    noRedirects: 'Sin redirecciones — óptimo',
    oneRedirect: 'Una redirección — aceptable',
    manyRedirects: n => `${n} redirecciones — cada una ralentiza la carga`,
    statusOk: code => `Código final ${code} — la página está disponible`,
    statusBad: code => `Código final ${code} — la página no está disponible`,
    headerInfo: {
      'cache-control': 'Controla el almacenamiento en caché: cuánto tiempo y dónde guardan la respuesta el navegador y los proxies.',
      'expires': 'La fecha hasta la cual la respuesta se considera vigente. Método de caché obsoleto, sustituido por Cache-Control.',
      'etag': 'Huella única de la versión del recurso. El navegador la usa para comprobar si el archivo cambió, ahorrando tráfico.',
      'last-modified': 'Fecha de la última modificación del recurso. Se usa en solicitudes condicionales y para el caché.',
      'age': 'Cuántos segundos lleva la respuesta almacenada en un proxy o CDN.',
      'vary': 'Indica de qué cabeceras de la solicitud depende la respuesta. Importante para un caché correcto.',
      'content-encoding': 'Método de compresión del cuerpo de la respuesta (gzip, br, deflate). Acelera la carga de la página.',
      'content-type': 'Tipo de contenido y codificación. Le dice al navegador cómo interpretar la respuesta.',
      'content-length': 'Tamaño del cuerpo de la respuesta en bytes.',
      'content-language': 'Idioma del contenido de la respuesta.',
      'transfer-encoding': 'Método de transferencia del cuerpo (normalmente chunked — por partes, sin tamaño conocido de antemano).',
      'strict-transport-security': 'HSTS — obliga al navegador a usar siempre HTTPS para este sitio. Protección contra la manipulación de la conexión.',
      'content-security-policy': 'CSP — lista blanca de orígenes para scripts, estilos e imágenes. La principal defensa contra ataques XSS.',
      'x-content-type-options': 'Con el valor nosniff impide que el navegador adivine el tipo de archivo — protección contra ataques de MIME-sniffing.',
      'x-frame-options': 'Permite o prohíbe incrustar el sitio en un <iframe>. Protección contra clickjacking.',
      'x-xss-protection': 'Filtro XSS obsoleto en navegadores antiguos. Actualmente sustituido por CSP.',
      'referrer-policy': 'Determina qué información sobre el origen de la visita se envía a otros sitios.',
      'permissions-policy': 'Controla el acceso de la página a la cámara, el micrófono, la geolocalización y otras funciones.',
      'cross-origin-opener-policy': 'COOP — aísla la pestaña de otras ventanas. Necesario para algunas funciones protegidas.',
      'cross-origin-embedder-policy': 'COEP — requiere permiso explícito para cargar recursos de otros orígenes.',
      'cross-origin-resource-policy': 'CORP — determina quién puede cargar este recurso desde otros sitios.',
      'access-control-allow-origin': 'CORS — desde qué dominios se permiten solicitudes a este recurso mediante el navegador.',
      'access-control-allow-methods': 'CORS — qué métodos HTTP están permitidos en solicitudes entre orígenes.',
      'access-control-allow-headers': 'CORS — qué cabeceras se pueden enviar en una solicitud entre orígenes.',
      'access-control-allow-credentials': 'CORS — si se permite el envío de cookies en solicitudes entre orígenes.',
      'server': 'El software del servidor (nginx, Apache, etc.). A veces se oculta por razones de seguridad.',
      'x-powered-by': 'La tecnología del backend (PHP, Express, etc.). Suele desactivarse para no revelar la pila tecnológica.',
      'via': 'Los proxies y puertas de enlace por los que pasó la respuesta.',
      'x-cache': 'Estado de la caché del CDN: HIT — servido desde caché, MISS — solicitado al servidor de origen.',
      'cf-ray': 'Identificador de la solicitud en la red de Cloudflare. Indica que el sitio está detrás de Cloudflare.',
      'cf-cache-status': 'Estado de caché en Cloudflare (HIT, MISS, DYNAMIC, etc.).',
      'set-cookie': 'Establece una cookie en el navegador del usuario. Puede aparecer varias veces.',
      'location': 'La dirección a la que se redirige la solicitud (códigos 3xx).',
      'retry-after': 'Cuántos segundos esperar antes de reintentar la solicitud. Habitual con 429 o 503.',
      'date': 'Fecha y hora en que se generó la respuesta en el servidor.',
      'connection': 'Control de la conexión de red (keep-alive — reutilizar la conexión).',
      'accept-ranges': 'Si el servidor admite descargas parciales de archivos (bytes — sí).',
      'alt-svc': 'Formas alternativas de conexión, por ejemplo HTTP/3 mediante QUIC.',
      'content-disposition': 'Cómo tratar el contenido: mostrarlo en el navegador (inline) o descargarlo como archivo (attachment).',
    },
  },
    uk: {
    enterUrl: 'Введіть адресу',
    checkFailed: 'Не вдалося отримати заголовки',
    redirectWord: n => plural(n, 'редірект', 'редіректи', 'редіректів'),
    msWord: 'мс',
    noHeaders: 'Заголовки не отримано',
    compressionOn: v => `Стиснення ввімкнено: ${v}`,
    compressionOff: 'Стиснення не ввімкнено — сторінка передається без gzip/brotli',
    cacheOn: v => `Кешування налаштовано: ${v}`,
    cacheOff: 'Немає Cache-Control — браузер не знає, як кешувати',
    hstsOn: 'HSTS увімкнено — примусовий HTTPS',
    hstsOff: 'Немає HSTS — сайт не вимагає HTTPS примусово',
    mimeOn: 'X-Content-Type-Options задано',
    mimeOff: 'Немає X-Content-Type-Options — ризик MIME-sniffing',
    noRedirects: 'Редіректів немає — оптимально',
    oneRedirect: 'Один редірект — прийнятно',
    manyRedirects: n => `${n} ${plural(n,'редірект','редіректи','редіректів')} — кожен уповільнює завантаження`,
    statusOk: code => `Фінальний код ${code} — сторінка доступна`,
    statusBad: code => `Фінальний код ${code} — сторінка недоступна`,
    headerInfo: {
      'cache-control': 'Керує кешуванням: як довго і де браузер та проксі зберігають відповідь.',
      'expires': 'Дата, до якої відповідь вважається актуальною. Застарілий спосіб кешування, витісняється Cache-Control.',
      'etag': 'Унікальний відбиток версії ресурсу. Браузер за ним перевіряє, чи змінився файл, заощаджуючи трафік.',
      'last-modified': 'Дата останньої зміни ресурсу. Використовується для умовних запитів і кешування.',
      'age': 'Скільки секунд відповідь пролежала в кеші проксі чи CDN.',
      'vary': 'Вказує, від яких заголовків запиту залежить відповідь. Важливо для коректного кешування.',
      'content-encoding': 'Спосіб стиснення тіла відповіді (gzip, br, deflate). Прискорює завантаження сторінки.',
      'content-type': 'Тип вмісту й кодування. Каже браузеру, як інтерпретувати відповідь.',
      'content-length': 'Розмір тіла відповіді в байтах.',
      'content-language': 'Мова вмісту відповіді.',
      'transfer-encoding': 'Спосіб передавання тіла (зазвичай chunked — частинами, без заздалегідь відомого розміру).',
      'strict-transport-security': 'HSTS — змушує браузер завжди використовувати HTTPS для цього сайту. Захист від підміни зʼєднання.',
      'content-security-policy': 'CSP — білий список джерел скриптів, стилів і картинок. Захищає від XSS-атак.',
      'x-content-type-options': 'За значення nosniff забороняє браузеру вгадувати тип файлу — захист від атак MIME-sniffing.',
      'x-frame-options': 'Дозволяє або забороняє вбудовувати сайт в <iframe>. Захист від клікджекінгу.',
      'x-xss-protection': 'Застарілий фільтр XSS у старих браузерах. Нині замінений на CSP.',
      'referrer-policy': 'Визначає, яку інформацію про джерело переходу передавати іншим сайтам.',
      'permissions-policy': 'Керує доступом сторінки до камери, мікрофона, геолокації та інших можливостей.',
      'cross-origin-opener-policy': 'COOP — ізолює вкладку від інших вікон. Потрібен для деяких захищених функцій.',
      'cross-origin-embedder-policy': 'COEP — вимагає явного дозволу на завантаження сторонніх ресурсів.',
      'cross-origin-resource-policy': 'CORP — визначає, хто може завантажувати цей ресурс з інших сайтів.',
      'access-control-allow-origin': 'CORS — з яких доменів дозволено запити до цього ресурсу через браузер.',
      'access-control-allow-methods': 'CORS — які HTTP-методи дозволено під час міждоменних запитів.',
      'access-control-allow-headers': 'CORS — які заголовки можна передавати в міждоменному запиті.',
      'access-control-allow-credentials': 'CORS — чи дозволено передавання cookie під час міждоменних запитів.',
      'server': 'Програмне забезпечення сервера (nginx, Apache тощо). Іноді приховують з міркувань безпеки.',
      'x-powered-by': 'Технологія бекенду (PHP, Express тощо). Часто вимикають, щоб не розкривати стек.',
      'via': 'Проксі та шлюзи, через які пройшла відповідь.',
      'x-cache': 'Статус кешу CDN: HIT — відповідь віддано з кешу, MISS — запитано із сервера.',
      'cf-ray': 'Ідентифікатор запиту в мережі Cloudflare. Ознака, що сайт за Cloudflare.',
      'cf-cache-status': 'Статус кешування в Cloudflare (HIT, MISS, DYNAMIC та ін.).',
      'set-cookie': 'Встановлює cookie в браузері користувача. Може траплятися кілька разів.',
      'location': 'Адреса, куди перенаправляється запит під час редіректу (коди 3xx).',
      'retry-after': 'Через скільки секунд повторити запит. Зазвичай за 429 або 503.',
      'date': 'Дата й час формування відповіді на сервері.',
      'connection': 'Керування мережевим зʼєднанням (keep-alive — повторно використовувати зʼєднання).',
      'accept-ranges': 'Чи підтримує сервер докачування файлів частинами (bytes — так).',
      'alt-svc': 'Альтернативні способи підключення, наприклад HTTP/3 через QUIC.',
      'content-disposition': 'Як обробити вміст: показати в браузері (inline) або завантажити як файл (attachment).',
    },
  },
};
function t_hh(key) {
  const dict = T_HH[L_HH] || T_HH.ru;
  const v = dict[key];
  return v !== undefined ? v : T_HH.ru[key];
}

let method = 'HEAD';

// Метод
document.querySelectorAll('.vat-mode-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vat-mode-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    method = btn.dataset.method;
    if (urlInput.value.trim()) check();
  });
});

document.getElementById('btn-check').addEventListener('click', () => check());
urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });

// ============================================================
async function check(skipHistory) {
  const url = urlInput.value.trim();
  if (!url) { showToast(t_hh('enterUrl')); return; }

  if (!skipHistory) {
    history.pushState({url}, '', location.pathname + '?url=' + encodeURIComponent(url));
  }

  loading.style.display = 'flex';
  errorEl.style.display = 'none';
  resultEl.style.display = 'none';

  try {
    const resp = await fetch(`/headers.php?url=${encodeURIComponent(url)}&method=${method}`);
    const data = await resp.json();
    if (data.error) throw new Error(data.error);
    render(data);
  } catch(e) {
    loading.style.display = 'none';
    errorEl.style.display = 'block';
    errorEl.textContent = '❌ ' + (e.message || t_hh('checkFailed'));
  }
}

// ============================================================
// Словарь описаний HTTP-заголовков (для SEO и пользователей)
// ============================================================
function headerDesc(key) {
  return t_hh('headerInfo')[key.toLowerCase()] || null;
}

// ============================================================
function render(d) {
  loading.style.display = 'none';
  resultEl.style.display = 'block';

  const final = d.chain[d.chain.length - 1];
  const totalTime = d.chain.reduce((s, c) => s + c.time_ms, 0);

  // Итог
  document.getElementById('hh-summary').innerHTML = `
    <div class="hh-status ${statusClass(d.final_status)}">
      <span class="hh-status-code">${d.final_status}</span>
      <span class="hh-status-text">${final.status_text || ''}</span>
    </div>
    <div class="hh-summary-info">
      <div class="hh-summary-url">${escHtml(d.final_url)}</div>
      <div class="hh-summary-meta">
        <span class="hh-chip${d.redirects > 1 ? ' warn' : ''}">${d.redirects} ${t_hh('redirectWord')(d.redirects)}</span>
        <span class="hh-chip">${totalTime} ${t_hh('msWord')}</span>
        <span class="hh-chip">${d.method}</span>
      </div>
    </div>`;

  // Цепочка
  const chainBlock = document.getElementById('hh-chain-block');
  if (d.chain.length > 1) {
    chainBlock.style.display = 'block';
    document.getElementById('hh-chain').innerHTML = d.chain.map((c, i) => `
      <div class="hh-hop">
        <span class="hh-hop-num">${i + 1}</span>
        <span class="hh-hop-status ${statusClass(c.status)}">${c.status}</span>
        <span class="hh-hop-url">${escHtml(c.url)}</span>
        <span class="hh-hop-time">${c.time_ms} ${t_hh('msWord')}</span>
      </div>`).join('');
  } else {
    chainBlock.style.display = 'none';
  }

  // Заголовки — известные (с описанием) сверху, прочие снизу
  const headers = final.headers;
  const keys = Object.keys(headers).sort((a,b) => a.localeCompare(b));

  const known = keys.filter(k => headerDesc(k));
  const unknown = keys.filter(k => !headerDesc(k));

  let headersHtml = '';
  if (known.length) {
    headersHtml += known.map(k => `
        <div class="hh-header-row">
          <div class="hh-header-main">
            <span class="hh-header-key">${escHtml(k)}</span>
            <span class="hh-header-val">${escHtml(headers[k])}</span>
          </div>
          <div class="hh-header-desc">${escHtml(headerDesc(k))}</div>
        </div>`).join('');
  }
  if (unknown.length) {
    headersHtml += unknown.map(k => `
        <div class="hh-header-row">
          <div class="hh-header-main">
            <span class="hh-header-key">${escHtml(k)}</span>
            <span class="hh-header-val">${escHtml(headers[k])}</span>
          </div>
        </div>`).join('');
  }

  document.getElementById('hh-headers').innerHTML =
    keys.length ? headersHtml : `<div class="hh-empty">${t_hh('noHeaders')}</div>`;

  // Анализ
  document.getElementById('hh-analysis').innerHTML = analyze(headers, d);
}

// ============================================================
// Анализ важных заголовков
// ============================================================
function analyze(headers, d) {
  // Регистронезависимый доступ
  const h = {};
  Object.keys(headers).forEach(k => h[k.toLowerCase()] = headers[k]);

  const checks = [
    {
      ok: !!h['content-encoding'],
      good: t_hh('compressionOn')(h['content-encoding'] || ''),
      bad:  t_hh('compressionOff'),
    },
    {
      ok: !!h['cache-control'],
      good: t_hh('cacheOn')(trunc(h['cache-control'] || '', 50)),
      bad:  t_hh('cacheOff'),
    },
    {
      ok: !!h['strict-transport-security'],
      good: t_hh('hstsOn'),
      bad:  t_hh('hstsOff'),
      minor: true,
    },
    {
      ok: !!h['x-content-type-options'],
      good: t_hh('mimeOn'),
      bad:  t_hh('mimeOff'),
      minor: true,
    },
    {
      ok: d.redirects <= 1,
      good: d.redirects === 0 ? t_hh('noRedirects') : t_hh('oneRedirect'),
      bad:  t_hh('manyRedirects')(d.redirects),
    },
    {
      ok: d.final_status >= 200 && d.final_status < 300,
      good: t_hh('statusOk')(d.final_status),
      bad:  t_hh('statusBad')(d.final_status),
    },
  ];

  return checks.map(c => `
    <div class="hh-check ${c.ok ? 'ok' : (c.minor ? 'minor' : 'bad')}">
      <span class="hh-check-icon">${c.ok ? '✓' : (c.minor ? '!' : '✕')}</span>
      <span class="hh-check-text">${escHtml(c.ok ? c.good : c.bad)}</span>
    </div>`).join('');
}

// ============================================================
function statusClass(code) {
  if (code >= 200 && code < 300) return 'ok';
  if (code >= 300 && code < 400) return 'redirect';
  return 'error';
}

function trunc(s, n) { return s.length > n ? s.slice(0, n) + '…' : s; }

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Автозапуск из ?url=
window.addEventListener('popstate', () => {
  const u = new URLSearchParams(location.search).get('url');
  if (u) { urlInput.value = u; check(true); }
});

const initUrl = new URLSearchParams(location.search).get('url');
if (initUrl) { urlInput.value = initUrl; check(true); }
