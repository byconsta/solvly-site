// ============================================================
// Сканер QR-кодов из картинки, буфера обмена и камеры.
//
// Главное здесь не «распознать», а ПОКАЗАТЬ, куда ведёт код, до перехода.
// QR-фишинг работает именно на слепом доверии: наклейку на парковочном
// автомате или в кафе подменяют, человек наводит камеру и попадает на
// поддельный сайт, не увидев адреса. Поэтому ссылка сначала разбирается
// и проверяется, и только потом пользователь сам решает, открывать ли.
//
// Распознавание — jsQR (чистый JS, без зависимостей). Библиотека грузится
// лениво: пока картинку не принесли, она не нужна.
// ============================================================

(function () {
  'use strict';

  var L_QS = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_QS = {
    ru: {
      needImage: 'Нужна картинка с QR-кодом',
      cantOpenImage: 'Не удалось открыть изображение',
      recognizing: 'Распознаём…',
      libLoadFail: 'не удалось загрузить распознаватель — проверьте соединение',
      recognitionError: 'ошибка распознавания',
      badAddress: 'Адрес выглядит некорректно',
      noEncryption: 'Соединение без шифрования (http). Данные, введённые на такой странице, можно перехватить.',
      credsInUrl: 'В адресе спрятаны логин и пароль — классический приём маскировки настоящего сайта.',
      ipInsteadOfDomain: 'Вместо домена указан IP-адрес. У добросовестных сайтов так почти не бывает.',
      nonLatinDomain: host => 'Домен записан не латиницей: «' + host + '». Буквы разных алфавитов выглядят одинаково, так подделывают известные адреса.',
      brandMismatch: (brand, real, expect) => 'В адресе есть имя «' + brand + '», но настоящий домен — ' + real + ', а не ' + expect + '. Так выглядит поддельная страница.',
      shortener: 'Это сокращённая ссылка — настоящий адрес за ней не виден до перехода.',
      nonstandardPort: p => 'Нестандартный порт: ' + p,
      manySubdomains: 'Много поддоменов — известное имя иногда прячут внутрь чужого домена',
      longQuery: 'Очень длинный набор параметров в адресе',
      linkBad: '⛔ Ссылка', linkWarn: '⚠️ Ссылка', linkOk: '🔗 Ссылка',
      schemelessNote: 'В коде адрес записан без http:// — браузер подставит его сам',
      noSuspicionNote: 'Явных признаков подмены не нашлось. Это не гарантия: сверьте, что домен именно тот, который вы ожидали увидеть.',
      openInNewTab: 'Открыть в новой вкладке',
      copyAddress: 'Копировать адрес',
      wifiTitle: '📶 Подключение к Wi-Fi',
      wifiNetwork: 'Сеть', wifiPassword: 'Пароль', wifiNoPassword: '(без пароля)',
      wifiEncryption: 'Шифрование', wifiHidden: 'Скрытая сеть', yes: 'да', no: 'нет',
      contactTitle: '👤 Контакт',
      contactName: 'Имя', contactOrg: 'Организация', contactTitleField: 'Должность',
      contactTel: 'Телефон', contactEmail: 'Почта', contactSite: 'Сайт', contactAddress: 'Адрес',
      contentField: 'Содержимое',
      dangerTitle: '⛔ Опасное содержимое',
      dangerText: 'Код содержит исполняемую ссылку (javascript: или data:). Открывать её не следует: такие адреса используют для запуска чужого кода в вашем браузере.',
      mailTitle: '✉️ Адрес почты', telTitle: '📞 Телефон', smsTitle: '💬 SMS',
      geoTitle: '📍 Координаты', eventTitle: '📅 Событие', cryptoTitle: '₿ Криптокошелёк', textTitle: '📝 Текст',
      copy: 'Копировать',
      copied: 'Скопировано',
      copyFailed: 'Не удалось скопировать',
      copyUnavailable: 'Копирование недоступно',
      notFoundTitle: 'QR-код не найден',
      notFoundNote: 'Проверьте, что код виден целиком, не обрезан по краям и не слишком мелкий. Помогает снимок покрупнее, без бликов и сильного наклона. Штрихкоды (полоски) этот сканер не читает — только QR.',
      errorTitle: 'Ошибка',
      cameraUnavailable: 'Камера недоступна в этом браузере',
      cameraDenied: 'Доступ к камере не разрешён',
      cameraFailed: 'Не удалось включить камеру',
      camStart: '📷 Сканировать камерой',
      camStop: '■ Выключить камеру',
    },
    en: {
      needImage: 'A picture with a QR code is required',
      cantOpenImage: "Couldn't open the image",
      recognizing: 'Scanning…',
      libLoadFail: "couldn't load the decoder — check your connection",
      recognitionError: 'recognition error',
      badAddress: 'The address looks malformed',
      noEncryption: 'Unencrypted connection (http). Data entered on a page like this can be intercepted.',
      credsInUrl: 'A login and password are hidden in the address — a classic way to disguise the real site.',
      ipInsteadOfDomain: "An IP address is used instead of a domain. Legitimate sites almost never do this.",
      nonLatinDomain: host => 'The domain isn\'t written in Latin letters: "' + host + '". Letters from different alphabets can look identical, which is how well-known addresses get faked.',
      brandMismatch: (brand, real, expect) => 'The address contains the name "' + brand + '", but the real domain is ' + real + ', not ' + expect + '. That\'s what a fake page looks like.',
      shortener: "This is a shortened link — the real address isn't visible until you open it.",
      nonstandardPort: p => 'Nonstandard port: ' + p,
      manySubdomains: 'Many subdomains — a well-known name is sometimes hidden inside someone else\'s domain',
      longQuery: 'A very long set of parameters in the address',
      linkBad: '⛔ Link', linkWarn: '⚠️ Link', linkOk: '🔗 Link',
      schemelessNote: 'The code has the address without http:// — the browser will add it automatically',
      noSuspicionNote: "No obvious signs of tampering found. That isn't a guarantee — double check that this is exactly the domain you expected.",
      openInNewTab: 'Open in a new tab',
      copyAddress: 'Copy address',
      wifiTitle: '📶 Wi-Fi connection',
      wifiNetwork: 'Network', wifiPassword: 'Password', wifiNoPassword: '(no password)',
      wifiEncryption: 'Encryption', wifiHidden: 'Hidden network', yes: 'yes', no: 'no',
      contactTitle: '👤 Contact',
      contactName: 'Name', contactOrg: 'Organization', contactTitleField: 'Title',
      contactTel: 'Phone', contactEmail: 'Email', contactSite: 'Website', contactAddress: 'Address',
      contentField: 'Content',
      dangerTitle: '⛔ Dangerous content',
      dangerText: "The code contains an executable link (javascript: or data:). Don't open it — links like this are used to run someone else's code in your browser.",
      mailTitle: '✉️ Email address', telTitle: '📞 Phone', smsTitle: '💬 SMS',
      geoTitle: '📍 Coordinates', eventTitle: '📅 Event', cryptoTitle: '₿ Crypto wallet', textTitle: '📝 Text',
      copy: 'Copy',
      copied: 'Copied',
      copyFailed: "Couldn't copy",
      copyUnavailable: 'Copying is unavailable',
      notFoundTitle: 'No QR code found',
      notFoundNote: "Make sure the code is fully visible, not cropped at the edges, and not too small. A bigger, straighter shot without glare helps. This scanner reads only QR codes, not barcodes (stripes).",
      errorTitle: 'Error',
      cameraUnavailable: "The camera isn't available in this browser",
      cameraDenied: 'Camera access was not granted',
      cameraFailed: "Couldn't start the camera",
      camStart: '📷 Scan with camera',
      camStop: '■ Turn off camera',
    },
    es: {
      needImage: 'Se necesita una imagen con un código QR',
      cantOpenImage: 'No se pudo abrir la imagen',
      recognizing: 'Reconociendo…',
      libLoadFail: 'no se pudo cargar el lector — comprueba tu conexión',
      recognitionError: 'error de reconocimiento',
      badAddress: 'La dirección parece incorrecta',
      noEncryption: 'Conexión sin cifrar (http). Los datos introducidos en una página así se pueden interceptar.',
      credsInUrl: 'En la dirección hay un usuario y una contraseña ocultos — un truco clásico para disfrazar el sitio real.',
      ipInsteadOfDomain: 'En lugar de un dominio se indica una dirección IP. Los sitios legítimos casi nunca hacen esto.',
      nonLatinDomain: host => 'El dominio no está escrito en letras latinas: «' + host + '». Letras de distintos alfabetos pueden verse idénticas, y así se falsifican direcciones conocidas.',
      brandMismatch: (brand, real, expect) => 'La dirección contiene el nombre «' + brand + '», pero el dominio real es ' + real + ', no ' + expect + '. Así es como se ve una página falsa.',
      shortener: 'Es un enlace acortado — la dirección real no se ve hasta que lo abres.',
      nonstandardPort: p => 'Puerto no estándar: ' + p,
      manySubdomains: 'Muchos subdominios — a veces se esconde un nombre conocido dentro de un dominio ajeno',
      longQuery: 'Un conjunto de parámetros muy largo en la dirección',
      linkBad: '⛔ Enlace', linkWarn: '⚠️ Enlace', linkOk: '🔗 Enlace',
      schemelessNote: 'En el código la dirección está sin http:// — el navegador lo añadirá automáticamente',
      noSuspicionNote: 'No se encontraron señales evidentes de manipulación. Eso no es una garantía: comprueba que sea exactamente el dominio que esperabas.',
      openInNewTab: 'Abrir en una pestaña nueva',
      copyAddress: 'Copiar dirección',
      wifiTitle: '📶 Conexión Wi-Fi',
      wifiNetwork: 'Red', wifiPassword: 'Contraseña', wifiNoPassword: '(sin contraseña)',
      wifiEncryption: 'Cifrado', wifiHidden: 'Red oculta', yes: 'sí', no: 'no',
      contactTitle: '👤 Contacto',
      contactName: 'Nombre', contactOrg: 'Organización', contactTitleField: 'Cargo',
      contactTel: 'Teléfono', contactEmail: 'Correo', contactSite: 'Sitio web', contactAddress: 'Dirección',
      contentField: 'Contenido',
      dangerTitle: '⛔ Contenido peligroso',
      dangerText: 'El código contiene un enlace ejecutable (javascript: o data:). No lo abras: este tipo de direcciones se usa para ejecutar código ajeno en tu navegador.',
      mailTitle: '✉️ Dirección de correo', telTitle: '📞 Teléfono', smsTitle: '💬 SMS',
      geoTitle: '📍 Coordenadas', eventTitle: '📅 Evento', cryptoTitle: '₿ Monedero cripto', textTitle: '📝 Texto',
      copy: 'Copiar',
      copied: 'Copiado',
      copyFailed: 'No se pudo copiar',
      copyUnavailable: 'La copia no está disponible',
      notFoundTitle: 'No se encontró ningún código QR',
      notFoundNote: 'Comprueba que el código se vea completo, no esté recortado en los bordes y no sea demasiado pequeño. Ayuda una foto más grande, sin reflejos y sin mucha inclinación. Este escáner solo lee códigos QR, no códigos de barras (rayas).',
      errorTitle: 'Error',
      cameraUnavailable: 'La cámara no está disponible en este navegador',
      cameraDenied: 'No se concedió acceso a la cámara',
      cameraFailed: 'No se pudo activar la cámara',
      camStart: '📷 Escanear con la cámara',
      camStop: '■ Apagar cámara',
    },
    uk: {
      needImage: 'Потрібна картинка з QR-кодом',
      cantOpenImage: 'Не вдалося відкрити зображення',
      recognizing: 'Розпізнаємо…',
      libLoadFail: 'не вдалося завантажити розпізнавач — перевірте з’єднання',
      recognitionError: 'помилка розпізнавання',
      badAddress: 'Адреса виглядає некоректно',
      noEncryption: 'З’єднання без шифрування (http). Дані, введені на такій сторінці, можна перехопити.',
      credsInUrl: 'В адресі сховані логін і пароль — класичний прийом маскування справжнього сайту.',
      ipInsteadOfDomain: 'Замість домену вказано IP-адресу. У сумлінних сайтів так майже не буває.',
      nonLatinDomain: host => 'Домен записано не латиницею: «' + host + '». Літери різних алфавітів виглядають однаково, так підробляють відомі адреси.',
      brandMismatch: (brand, real, expect) => 'В адресі є назва «' + brand + '», але справжній домен — ' + real + ', а не ' + expect + '. Так виглядає підроблена сторінка.',
      shortener: 'Це скорочене посилання — справжня адреса за ним не видна до переходу.',
      nonstandardPort: p => 'Нестандартний порт: ' + p,
      manySubdomains: 'Багато піддоменів — відому назву інколи ховають усередину чужого домену',
      longQuery: 'Дуже довгий набір параметрів в адресі',
      linkBad: '⛔ Посилання', linkWarn: '⚠️ Посилання', linkOk: '🔗 Посилання',
      schemelessNote: 'У коді адресу записано без http:// — браузер підставить його сам',
      noSuspicionNote: 'Явних ознак підміни не знайшлося. Це не гарантія: звірте, що домен саме той, який ви очікували побачити.',
      openInNewTab: 'Відкрити в новій вкладці',
      copyAddress: 'Копіювати адресу',
      wifiTitle: '📶 Підключення до Wi-Fi',
      wifiNetwork: 'Мережа', wifiPassword: 'Пароль', wifiNoPassword: '(без пароля)',
      wifiEncryption: 'Шифрування', wifiHidden: 'Прихована мережа', yes: 'так', no: 'ні',
      contactTitle: '👤 Контакт',
      contactName: 'Ім’я', contactOrg: 'Організація', contactTitleField: 'Посада',
      contactTel: 'Телефон', contactEmail: 'Пошта', contactSite: 'Сайт', contactAddress: 'Адреса',
      contentField: 'Вміст',
      dangerTitle: '⛔ Небезпечний вміст',
      dangerText: 'Код містить виконуване посилання (javascript: або data:). Відкривати його не слід: такі адреси використовують для запуску чужого коду у вашому браузері.',
      mailTitle: '✉️ Адреса пошти', telTitle: '📞 Телефон', smsTitle: '💬 SMS',
      geoTitle: '📍 Координати', eventTitle: '📅 Подія', cryptoTitle: '₿ Криптогаманець', textTitle: '📝 Текст',
      copy: 'Копіювати',
      copied: 'Скопійовано',
      copyFailed: 'Не вдалося скопіювати',
      copyUnavailable: 'Копіювання недоступне',
      notFoundTitle: 'QR-код не знайдено',
      notFoundNote: 'Перевірте, що код видно повністю, не обрізано по краях і він не надто дрібний. Допомагає знімок крупніше, без відблисків і сильного нахилу. Штрихкоди (смужки) цей сканер не читає — лише QR.',
      errorTitle: 'Помилка',
      cameraUnavailable: 'Камера недоступна в цьому браузері',
      cameraDenied: 'Доступ до камери не дозволено',
      cameraFailed: 'Не вдалося ввімкнути камеру',
      camStart: '📷 Сканувати камерою',
      camStop: '■ Вимкнути камеру',
    },
  };
  function t_qs(key) {
    var dict = T_QS[L_QS] || T_QS.ru;
    var v = dict[key];
    return v !== undefined ? v : T_QS.ru[key];
  }

  var LIB = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';

  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var stage     = document.getElementById('qr-stage');
  var previewEl = document.getElementById('qr-preview');
  var resultEl  = document.getElementById('qr-result');
  var btnNew    = document.getElementById('btn-new');
  var btnCam    = document.getElementById('btn-camera');
  var camWrap   = document.getElementById('cam-wrap');
  var video     = document.getElementById('cam-video');
  var btnCamStop = document.getElementById('btn-cam-stop');
  var toast     = document.getElementById('toast');

  var libPromise = null;
  var camStream = null;
  var camTimer = null;

  // сокращатели: за такой ссылкой настоящий адрес не виден
  var SHORTENERS = ['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'is.gd', 'buff.ly',
    'clck.ru', 'vk.cc', 'clc.to', 'u.to', 'cutt.ly', 'rb.gy', 'shorturl.at', 'tiny.cc',
    'surl.li', 'qps.ru', 'gg.gg', 'lnkd.in', 'trib.al', 't.ly', 'shrturi.com'];

  // Самый ходовой приём подделки: имя известного сервиса ставят в поддомен
  // или в путь (sberbank.ru.something.top), и невнимательный глаз читает
  // начало адреса, а браузер идёт на конец. Проверяем, что настоящий домен
  // совпадает с ожидаемым для этого имени.
  // Список брендов — по языку страницы: для ru это в первую очередь
  // российские банки и госсервисы, для en/es — международные и локально
  // актуальные для этих аудиторий сервисы.
  var BRANDS_BY_LANG = {
    ru: {
      'sberbank': ['sberbank.ru', 'sber.ru'], 'sber': ['sber.ru', 'sberbank.ru'],
      'tinkoff': ['tinkoff.ru', 'tbank.ru'], 'tbank': ['tbank.ru'],
      'vtb': ['vtb.ru'], 'alfabank': ['alfabank.ru'], 'gazprombank': ['gazprombank.ru'],
      'gosuslugi': ['gosuslugi.ru'], 'nalog': ['nalog.gov.ru', 'nalog.ru'],
      'ozon': ['ozon.ru'], 'wildberries': ['wildberries.ru'], 'avito': ['avito.ru'],
      'yandex': ['yandex.ru', 'yandex.com', 'ya.ru'], 'vk': ['vk.com', 'vk.ru'],
      'telegram': ['telegram.org', 't.me'], 'whatsapp': ['whatsapp.com'],
      'apple': ['apple.com'], 'icloud': ['icloud.com'], 'google': ['google.com'],
      'microsoft': ['microsoft.com'], 'steam': ['steampowered.com', 'steamcommunity.com'],
      'paypal': ['paypal.com'], 'binance': ['binance.com'], 'mvideo': ['mvideo.ru'],
      'dns': ['dns-shop.ru'], 'pochta': ['pochta.ru'], 'rzd': ['rzd.ru']
    },
    uk: {
      'privatbank': ['privatbank.ua', 'privat24.ua'], 'privat24': ['privat24.ua', 'privatbank.ua'],
      'monobank': ['monobank.ua'], 'mono': ['monobank.ua'], 'oschadbank': ['oschadbank.ua'],
      'raiffeisen': ['raiffeisen.ua'], 'pumb': ['pumb.ua'], 'sensebank': ['sensebank.ua'],
      'diia': ['diia.gov.ua'], 'tax': ['tax.gov.ua'], 'novaposhta': ['novaposhta.ua'],
      'ukrposhta': ['ukrposhta.ua'], 'olx': ['olx.ua'], 'rozetka': ['rozetka.com.ua'],
      'prom': ['prom.ua'], 'ukrzaliznytsia': ['uz.gov.ua'], 'kyivstar': ['kyivstar.ua'],
      'vodafone': ['vodafone.ua'], 'lifecell': ['lifecell.ua'],
      'telegram': ['telegram.org', 't.me'], 'whatsapp': ['whatsapp.com'],
      'viber': ['viber.com'], 'apple': ['apple.com'], 'icloud': ['icloud.com'], 'google': ['google.com'],
      'microsoft': ['microsoft.com'], 'facebook': ['facebook.com'], 'instagram': ['instagram.com'],
      'steam': ['steampowered.com', 'steamcommunity.com'], 'paypal': ['paypal.com'], 'binance': ['binance.com']
    },
    en: {
      'paypal': ['paypal.com'], 'chase': ['chase.com'], 'bankofamerica': ['bankofamerica.com'],
      'wellsfargo': ['wellsfargo.com'], 'citibank': ['citibank.com', 'citi.com'],
      'amazon': ['amazon.com'], 'ebay': ['ebay.com'], 'apple': ['apple.com'],
      'icloud': ['icloud.com'], 'google': ['google.com'], 'microsoft': ['microsoft.com'],
      'facebook': ['facebook.com'], 'instagram': ['instagram.com'], 'whatsapp': ['whatsapp.com'],
      'telegram': ['telegram.org', 't.me'], 'steam': ['steampowered.com', 'steamcommunity.com'],
      'binance': ['binance.com'], 'coinbase': ['coinbase.com'], 'netflix': ['netflix.com'],
      'usps': ['usps.com'], 'fedex': ['fedex.com'], 'ups': ['ups.com'],
      'irs': ['irs.gov'], 'linkedin': ['linkedin.com']
    },
    es: {
      'paypal': ['paypal.com'], 'santander': ['santander.com', 'bancosantander.es'],
      'bbva': ['bbva.com', 'bbva.es'], 'caixabank': ['caixabank.es'],
      'correos': ['correos.es'], 'amazon': ['amazon.com', 'amazon.es'],
      'apple': ['apple.com'], 'icloud': ['icloud.com'], 'google': ['google.com'],
      'microsoft': ['microsoft.com'], 'facebook': ['facebook.com'], 'instagram': ['instagram.com'],
      'whatsapp': ['whatsapp.com'], 'telegram': ['telegram.org', 't.me'],
      'steam': ['steampowered.com', 'steamcommunity.com'], 'binance': ['binance.com'],
      'mercadolibre': ['mercadolibre.com'], 'mercadopago': ['mercadopago.com'],
      'netflix': ['netflix.com'], 'bancomer': ['bbva.mx'], 'linkedin': ['linkedin.com']
    },
    uk: {
      'sberbank': ['sberbank.ru', 'sber.ru'], 'sber': ['sber.ru', 'sberbank.ru'],
      'tinkoff': ['tinkoff.ru', 'tbank.ru'], 'tbank': ['tbank.ru'],
      'vtb': ['vtb.ru'], 'alfabank': ['alfabank.ru'], 'gazprombank': ['gazprombank.ru'],
      'gosuslugi': ['gosuslugi.ru'], 'nalog': ['nalog.gov.ru', 'nalog.ru'],
      'ozon': ['ozon.ru'], 'wildberries': ['wildberries.ru'], 'avito': ['avito.ru'],
      'yandex': ['yandex.ru', 'yandex.com', 'ya.ru'], 'vk': ['vk.com', 'vk.ru'],
      'telegram': ['telegram.org', 't.me'], 'whatsapp': ['whatsapp.com'],
      'apple': ['apple.com'], 'icloud': ['icloud.com'], 'google': ['google.com'],
      'microsoft': ['microsoft.com'], 'steam': ['steampowered.com', 'steamcommunity.com'],
      'paypal': ['paypal.com'], 'binance': ['binance.com'], 'mvideo': ['mvideo.ru'],
      'dns': ['dns-shop.ru'], 'pochta': ['pochta.ru'], 'rzd': ['rzd.ru']
    },
  };
  var BRANDS = BRANDS_BY_LANG[L_QS] || BRANDS_BY_LANG.ru;

  // «Регистрируемый» домен грубо: последние две метки, а для доменов
  // вида .gov.ru / .co.uk — три.
  function registrable(host) {
    var p = host.split('.');
    var two = ['gov', 'com', 'org', 'net', 'co', 'edu', 'ac'];
    if (p.length > 2 && two.indexOf(p[p.length - 2]) !== -1 && p[p.length - 1].length <= 3 && p.length > 2) {
      return p.slice(-3).join('.');
    }
    return p.slice(-2).join('.');
  }

  function brandMismatch(host) {
    var reg = registrable(host);
    var labels = host.toLowerCase().split(/[.\-]/);
    for (var i = 0; i < labels.length; i++) {
      var expect = BRANDS[labels[i]];
      if (!expect) continue;
      if (expect.indexOf(reg) === -1) {
        return { brand: labels[i], real: reg, expect: expect[0] };
      }
    }
    return null;
  }

  // ---------- загрузка картинки ----------
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    handleFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', function () { handleFile(fileInput.files[0]); fileInput.value = ''; });
  btnNew.addEventListener('click', function () { fileInput.click(); });

  // вставка скриншота из буфера — самый частый способ принести QR с экрана
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') === 0) {
        handleFile(items[i].getAsFile());
        e.preventDefault();
        return;
      }
    }
  });

  function loadLib() {
    if (libPromise) return libPromise;
    libPromise = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = LIB;
      s.onload = res;
      s.onerror = function () { rej(new Error(t_qs('libLoadFail'))); };
      document.head.appendChild(s);
    });
    return libPromise;
  }

  function handleFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name || '')) {
      showToast(t_qs('needImage'));
      return;
    }
    stopCamera();
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      stage.classList.add('show');
      dropzone.style.display = 'none';
      previewEl.innerHTML = '';
      previewEl.appendChild(img);
      resultEl.innerHTML = '<div class="qr-wait">' + t_qs('recognizing') + '</div>';
      loadLib()
        .then(function () { return scanImage(img); })
        .then(function (code) {
          if (!code) { showNotFound(); return; }
          showResult(code.data);
        })
        .catch(function (e) { showError(e.message || t_qs('recognitionError')); });
    };
    img.onerror = function () { showToast(t_qs('cantOpenImage')); };
    img.src = url;
  }

  // ---------- распознавание ----------
  function imageDataOf(img, scale, invert) {
    var w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
    var h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    if (invert) { ctx.filter = 'invert(1) contrast(1.4)'; }
    ctx.drawImage(img, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h);
  }

  // Один проход распознаёт далеко не всё: код бывает мелким на большом
  // скриншоте, снят под углом, инвертирован по цвету или размыт. Поэтому
  // пробуем несколько вариантов, от дешёвого к дорогому.
  function scanImage(img) {
    var big = Math.max(img.naturalWidth || 0, img.naturalHeight || 0);
    var attempts = [
      { scale: Math.min(1, 1600 / (big || 1)), invert: false },
      { scale: 1, invert: false },
      { scale: Math.min(1, 900 / (big || 1)), invert: false },
      { scale: 2, invert: false },
      { scale: 1, invert: true }
    ];
    for (var i = 0; i < attempts.length; i++) {
      var a = attempts[i];
      if (a.scale > 1 && big > 2500) continue;          // не раздуваем и без того огромное
      try {
        var d = imageDataOf(img, a.scale, a.invert);
        var code = window.jsQR(d.data, d.width, d.height, { inversionAttempts: 'attemptBoth' });
        if (code && code.data) return code;
      } catch (e) { /* пробуем следующий вариант */ }
    }
    return null;
  }

  // ---------- разбор содержимого ----------
  function parse(text) {
    var t = (text || '').trim();
    var low = t.toLowerCase();

    if (/^(https?|ftp):\/\//i.test(t)) return { kind: 'url', value: t };
    if (low.indexOf('wifi:') === 0) return { kind: 'wifi', value: t, data: parseWifi(t) };
    if (low.indexOf('begin:vcard') === 0) return { kind: 'vcard', value: t, data: parseVcard(t) };
    if (low.indexOf('mailto:') === 0) return { kind: 'mail', value: t };
    if (low.indexOf('tel:') === 0) return { kind: 'tel', value: t };
    if (low.indexOf('smsto:') === 0 || low.indexOf('sms:') === 0) return { kind: 'sms', value: t };
    if (low.indexOf('geo:') === 0) return { kind: 'geo', value: t };
    if (low.indexOf('begin:vevent') === 0) return { kind: 'event', value: t };
    if (low.indexOf('bitcoin:') === 0 || low.indexOf('ethereum:') === 0) return { kind: 'crypto', value: t };
    if (/^javascript:|^data:/i.test(t)) return { kind: 'danger-scheme', value: t };
    // адрес без схемы — тоже ссылка, браузеры её откроют
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(t) && t.indexOf(' ') === -1) {
      return { kind: 'url', value: t, schemeless: true };
    }
    return { kind: 'text', value: t };
  }

  function parseWifi(t) {
    var out = {};
    // WIFI:T:WPA;S:имя;P:пароль;H:true;;  — точка с запятой внутри значений экранируется
    var body = t.replace(/^WIFI:/i, '');
    var re = /([TSPH]):((?:\\.|[^;])*);/gi;
    var m;
    while ((m = re.exec(body))) {
      var v = m[2].replace(/\\(.)/g, '$1');
      var k = m[1].toUpperCase();
      if (k === 'T') out.enc = v;
      else if (k === 'S') out.ssid = v;
      else if (k === 'P') out.pass = v;
      else if (k === 'H') out.hidden = /true|1/i.test(v);
    }
    return out;
  }

  function parseVcard(t) {
    var out = {};
    t.split(/\r?\n/).forEach(function (line) {
      var i = line.indexOf(':');
      if (i < 0) return;
      var key = line.slice(0, i).toUpperCase().split(';')[0];
      var val = line.slice(i + 1).trim();
      if (key === 'FN') out.name = val;
      else if (key === 'N' && !out.name) out.name = val.replace(/;+/g, ' ').trim();
      else if (key === 'TEL') out.tel = (out.tel ? out.tel + ', ' : '') + val;
      else if (key === 'EMAIL') out.email = val;
      else if (key === 'ORG') out.org = val;
      else if (key === 'TITLE') out.title = val;
      else if (key === 'URL') out.url = val;
      else if (key === 'ADR') out.adr = val.replace(/;+/g, ' ').trim();
    });
    return out;
  }

  // ---------- проверка ссылки ----------
  function checkUrl(raw) {
    var warns = [], notes = [];
    var u;
    try { u = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : 'http://' + raw); }
    catch (e) { return { warns: [{ level: 'warn', text: t_qs('badAddress') }], notes: [] }; }

    var host = u.hostname;
    var unicodeHost = punyToUnicode(host);

    if (u.protocol === 'http:') {
      warns.push({ level: 'warn', text: t_qs('noEncryption') });
    }
    if (u.username || u.password) {
      warns.push({ level: 'bad', text: t_qs('credsInUrl') });
    }
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      warns.push({ level: 'warn', text: t_qs('ipInsteadOfDomain') });
    }
    if (host.indexOf('xn--') === 0 || host.indexOf('.xn--') !== -1) {
      warns.push({ level: 'warn', text: t_qs('nonLatinDomain')(unicodeHost) });
    }
    var bm = brandMismatch(host);
    if (bm) {
      warns.push({ level: 'bad', text: t_qs('brandMismatch')(bm.brand, bm.real, bm.expect) });
    }
    var bare = host.replace(/^www\./, '');
    if (SHORTENERS.indexOf(bare) !== -1) {
      warns.push({ level: 'warn', text: t_qs('shortener') });
    }
    if (u.port && u.port !== '80' && u.port !== '443') {
      notes.push(t_qs('nonstandardPort')(u.port));
    }
    if ((host.match(/\./g) || []).length >= 4) {
      notes.push(t_qs('manySubdomains'));
    }
    if (u.search && u.search.length > 120) notes.push(t_qs('longQuery'));

    return { url: u, host: host, unicodeHost: unicodeHost, warns: warns, notes: notes };
  }

  // Декодер punycode (RFC 3492), только распаковка: нужен, чтобы показать
  // человеку, как домен xn--80ak6aa92e выглядит на самом деле.
  function punyToUnicode(host) {
    return host.split('.').map(function (part) {
      if (part.indexOf('xn--') !== 0) return part;
      try { return decodePuny(part.slice(4)); } catch (e) { return part; }
    }).join('.');
  }

  function decodePuny(input) {
    var base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700, initialBias = 72, initialN = 128;
    var output = [], i = 0, n = initialN, bias = initialBias;
    var delim = input.lastIndexOf('-');
    if (delim > 0) {
      for (var k = 0; k < delim; k++) output.push(input.charCodeAt(k));
    }
    for (var idx = delim > 0 ? delim + 1 : 0; idx < input.length;) {
      var oldi = i, w = 1;
      for (var k2 = base; ; k2 += base) {
        if (idx >= input.length) throw new Error('bad');
        var c = input.charCodeAt(idx++);
        var digit = c - 48 < 10 ? c - 22 : (c - 65 < 26 ? c - 65 : (c - 97 < 26 ? c - 97 : base));
        if (digit >= base) throw new Error('bad');
        i += digit * w;
        var t = k2 <= bias ? tMin : (k2 >= bias + tMax ? tMax : k2 - bias);
        if (digit < t) break;
        w *= base - t;
      }
      var out = output.length + 1;
      bias = adapt(i - oldi, out, oldi === 0);
      n += Math.floor(i / out);
      i %= out;
      output.splice(i++, 0, n);
    }
    return String.fromCodePoint.apply(String, output);

    function adapt(delta, numPoints, first) {
      delta = first ? Math.floor(delta / damp) : delta >> 1;
      delta += Math.floor(delta / numPoints);
      var k = 0;
      while (delta > ((base - tMin) * tMax) >> 1) { delta = Math.floor(delta / (base - tMin)); k += base; }
      return k + Math.floor(((base - tMin + 1) * delta) / (delta + skew));
    }
  }

  // ---------- вывод ----------
  function showResult(text) {
    var p = parse(text);
    var html = '';

    if (p.kind === 'url') {
      var c = checkUrl(p.value);
      var danger = c.warns.some(function (w) { return w.level === 'bad'; });
      var cls = danger ? 'is-bad' : (c.warns.length ? 'is-warn' : 'is-ok');

      html += '<div class="qr-card ' + cls + '">';
      html += '<div class="qr-kind">' + (danger ? t_qs('linkBad') : c.warns.length ? t_qs('linkWarn') : t_qs('linkOk')) + '</div>';
      html += '<div class="qr-host">' + esc(c.unicodeHost || c.host) +
              (c.unicodeHost !== c.host ? ' <span class="qr-puny">(' + esc(c.host) + ')</span>' : '') + '</div>';
      html += '<div class="qr-url">' + esc(p.value) + '</div>';
      if (p.schemeless) html += '<div class="qr-note">' + t_qs('schemelessNote') + '</div>';

      c.warns.forEach(function (w) {
        html += '<div class="qr-warn ' + (w.level === 'bad' ? 'is-bad' : '') + '">' + esc(w.text) + '</div>';
      });
      c.notes.forEach(function (t) { html += '<div class="qr-note">' + esc(t) + '</div>'; });
      if (!c.warns.length) html += '<div class="qr-note">' + t_qs('noSuspicionNote') + '</div>';

      html += '<div class="qr-acts">' +
              '<a class="qr-open" href="' + esc(p.value) + '" target="_blank" rel="noopener noreferrer nofollow">' + t_qs('openInNewTab') + '</a>' +
              '<button class="qr-copy" type="button" data-copy="' + esc(p.value) + '">' + t_qs('copyAddress') + '</button>' +
              '</div>';
      html += '</div>';

    } else if (p.kind === 'wifi') {
      var w = p.data || {};
      html += card(t_qs('wifiTitle'), [
        [t_qs('wifiNetwork'), w.ssid || '—'],
        [t_qs('wifiPassword'), w.pass || t_qs('wifiNoPassword')],
        [t_qs('wifiEncryption'), w.enc || '—'],
        [t_qs('wifiHidden'), w.hidden ? t_qs('yes') : t_qs('no')]
      ], w.pass || '');

    } else if (p.kind === 'vcard') {
      var v = p.data || {};
      var rows = [];
      if (v.name) rows.push([t_qs('contactName'), v.name]);
      if (v.org) rows.push([t_qs('contactOrg'), v.org]);
      if (v.title) rows.push([t_qs('contactTitleField'), v.title]);
      if (v.tel) rows.push([t_qs('contactTel'), v.tel]);
      if (v.email) rows.push([t_qs('contactEmail'), v.email]);
      if (v.url) rows.push([t_qs('contactSite'), v.url]);
      if (v.adr) rows.push([t_qs('contactAddress'), v.adr]);
      html += card(t_qs('contactTitle'), rows.length ? rows : [[t_qs('contentField'), p.value]], v.tel || v.email || '');

    } else if (p.kind === 'danger-scheme') {
      html += '<div class="qr-card is-bad"><div class="qr-kind">' + t_qs('dangerTitle') + '</div>' +
              '<div class="qr-url">' + esc(p.value) + '</div>' +
              '<div class="qr-warn is-bad">' + t_qs('dangerText') + '</div></div>';

    } else {
      var titles = { mail: t_qs('mailTitle'), tel: t_qs('telTitle'), sms: t_qs('smsTitle'),
                     geo: t_qs('geoTitle'), event: t_qs('eventTitle'), crypto: t_qs('cryptoTitle'), text: t_qs('textTitle') };
      html += '<div class="qr-card"><div class="qr-kind">' + (titles[p.kind] || t_qs('contentField')) + '</div>' +
              '<pre class="qr-text">' + esc(p.value) + '</pre>' +
              '<div class="qr-acts"><button class="qr-copy" type="button" data-copy="' + esc(p.value) + '">' + t_qs('copy') + '</button></div></div>';
    }

    resultEl.innerHTML = html;
    bindCopy();
  }

  function card(title, rows, copyValue) {
    var h = '<div class="qr-card"><div class="qr-kind">' + title + '</div><div class="qr-rows">';
    rows.forEach(function (r) {
      h += '<div class="qr-tr"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
    });
    h += '</div>';
    if (copyValue) h += '<div class="qr-acts"><button class="qr-copy" type="button" data-copy="' + esc(copyValue) + '">' + t_qs('copy') + '</button></div>';
    return h + '</div>';
  }

  function bindCopy() {
    resultEl.querySelectorAll('.qr-copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-copy');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(v).then(function () { showToast(t_qs('copied')); },
                                                function () { showToast(t_qs('copyFailed')); });
        } else showToast(t_qs('copyUnavailable'));
      });
    });
  }

  function showNotFound() {
    resultEl.innerHTML = '<div class="qr-card is-warn"><div class="qr-kind">' + t_qs('notFoundTitle') + '</div>' +
      '<div class="qr-note">' + t_qs('notFoundNote') + '</div></div>';
  }

  function showError(msg) {
    resultEl.innerHTML = '<div class="qr-card is-bad"><div class="qr-kind">' + t_qs('errorTitle') + '</div><div class="qr-note">' + esc(msg) + '</div></div>';
  }

  // ---------- камера ----------
  btnCam.addEventListener('click', function () {
    if (camStream) { stopCamera(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast(t_qs('cameraUnavailable'));
      return;
    }
    loadLib().then(function () {
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    }).then(function (s) {
      camStream = s;
      video.srcObject = s;
      video.play();
      camWrap.classList.add('show');
      dropzone.style.display = 'none';
      btnCam.textContent = t_qs('camStop');
      camTimer = setInterval(tick, 220);
    }).catch(function (e) {
      showToast(e && e.name === 'NotAllowedError' ? t_qs('cameraDenied') : t_qs('cameraFailed'));
    });
  });

  btnCamStop.addEventListener('click', stopCamera);

  function tick() {
    if (!video.videoWidth) return;
    var cv = document.createElement('canvas');
    cv.width = video.videoWidth; cv.height = video.videoHeight;
    var ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(video, 0, 0);
    var d = ctx.getImageData(0, 0, cv.width, cv.height);
    var code = window.jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' });
    if (code && code.data) {
      stopCamera();
      stage.classList.add('show');
      previewEl.innerHTML = '';
      var shot = new Image();
      shot.src = cv.toDataURL('image/jpeg', 0.8);
      previewEl.appendChild(shot);
      showResult(code.data);
    }
  }

  function stopCamera() {
    if (camTimer) { clearInterval(camTimer); camTimer = null; }
    if (camStream) { camStream.getTracks().forEach(function (t) { t.stop(); }); camStream = null; }
    camWrap.classList.remove('show');
    btnCam.textContent = t_qs('camStart');
    if (!stage.classList.contains('show')) dropzone.style.display = '';
  }

  window.addEventListener('pagehide', stopCamera);

  // ---------- утилиты ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }
})();
