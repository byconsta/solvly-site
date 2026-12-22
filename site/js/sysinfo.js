// ============================================================
// Информация о системе: что браузер знает о компьютере.
//
// Всё читается локально и никуда не отправляется. Это же и повод для
// честности в другую сторону: ровно эти данные видит ЛЮБОЙ сайт, который
// вы открываете, — из них складывается «отпечаток» браузера.
//
// Где браузеры расходятся, пишем прямо: батарею отдают только Chrome, Edge
// и Opera (Firefox убрал этот интерфейс в 2017-м из-за слежки, Safari его
// не поддерживал никогда), объём памяти и параметры сети — тоже Chromium.
// Вместо прочерка показываем «браузер не сообщает» — это разные вещи.
// ============================================================

(function () {
  'use strict';

  // ---------- I18N ----------
  var L_SI = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var T_SI = {
    ru: {
      na: 'браузер не сообщает',
      secScreen: 'Экран', secSystem: 'Система и браузер', secHardware: 'Железо',
      secPower: 'Питание', secNetwork: 'Сеть', secFeatures: 'Что умеет браузер',
      secMisc: 'Настройки и приватность',

      resRow: 'Разрешение экрана', cssPoints: ' точек CSS',
      physPixels: 'Физические пиксели', density: function (n) { return ' (плотность ' + n + '×)'; },
      workArea: 'Рабочая область', workAreaHint: ' <span class="si-hint">— без панели задач и док-панели</span>',
      windowSize: 'Размер окна',
      refreshRate: 'Частота обновления', measuring: 'измеряем…',
      hz: function (n) { return n + ' Гц'; }, hzHint: ' <span class="si-hint">— измерено по кадрам, ±несколько Гц</span>',
      colorDepth: 'Глубина цвета', bits: ' бит',
      colorGamut: 'Цветовой охват',
      gamutRec2020: 'Rec. 2020 — очень широкий', gamutP3: 'Display P3 — широкий', gamutSrgb: 'sRGB — обычный',
      hdr: 'Расширенный диапазон (HDR)', supported: 'поддерживается', notSupported: 'не поддерживается',
      orientation: 'Ориентация', landscape: 'альбомная', portrait: 'книжная',
      screensCount: 'Экранов', screensHint: '<span class="si-hint">можно узнать только с разрешения пользователя</span>',

      os: 'Операционная система', browser: 'Браузер', bitness: 'Разрядность', arch: 'Архитектура',
      uiLang: 'Язык интерфейса', allLangs: 'Все языки', timezone: 'Часовой пояс', localTime: 'Локальное время',
      systemNote: 'Точные версии ОС сообщает только Chromium. В Firefox и Safari они определяются приблизительно, по строке User-Agent.',
      bitnessSuffix: function (n) { return n + '-разрядная'; },
      osWin1011: 'Windows 10 или 11', osWin81: 'Windows 8.1', osWin7: 'Windows 7',
      osUnknown: 'не определилась', browserUnknown: 'не определился',
      yandexBrowser: 'Яндекс.Браузер',

      logicalCores: 'Логических ядер', logicalCoresHint: ' <span class="si-hint">— потоков, а не физических ядер</span>',
      ram: 'Оперативная память',
      ramValue: function (mem) { return 'не менее ' + mem + ' ГБ <span class="si-hint">— браузер округляет вниз до степени двойки, реальный объём может быть больше</span>'; },
      gpu: 'Видеокарта', glInterface: 'Графический интерфейс', gpuRaw: 'Видеоядро, полная строка',
      webgpu: 'WebGPU', storageQuota: 'Место для данных сайта', calculating: 'считаем…',
      touchPoints: 'Сенсорных точек',
      hardwareNote: 'Модель процессора, его частоту, температуру и напряжение браузеру не сообщают ни на одной системе — это уровень драйверов операционной системы.',
      webglUnavailable: 'WebGL недоступен',
      gpuFullStringHint: ' <span class="si-hint" title="__RAW__">— полная строка в отчёте</span>',
      gpuHiddenHint: ' <span class="si-hint">— браузер скрывает точную модель</span>',
      quotaValue: function (quota, usage) { return quota + ' доступно, занято ' + usage + ' <span class="si-hint">— лимит для этого сайта, а не объём диска</span>'; },

      battery: 'Заряд батареи', checking: 'проверяем…', batCharging: 'Питание от сети',
      batDischarge: 'До полной разрядки', batFull: 'До полного заряда',
      powerNote: 'Ёмкость батареи, её износ, напряжение и температуру браузер не отдаёт — только процент и статус. ' +
        'Сам интерфейс есть лишь в Chrome, Edge и Opera: Firefox убрал его в 2017 году, потому что уровень заряда ' +
        'помогал следить за пользователями, а Safari не поддерживал никогда.',
      batFullHint: ' <span class="si-hint">— заряжена</span>',
      batYesCharging: 'да, идёт зарядка', batNoCharging: 'нет, работа от батареи',

      netStatus: 'Состояние', netOnline: 'подключено', netOffline: 'нет соединения',
      netType: 'Тип соединения', netSpeed: 'Оценка скорости',
      netSpeedValue: function (v) { return v + ' Мбит/с <span class="si-hint">— грубая оценка браузера</span>'; },
      netLatency: 'Задержка', netMs: ' мс', netSaveData: 'Экономия трафика',
      netSaveOn: 'включена', netSaveOff: 'выключена',
      networkNote: 'IP-адрес и провайдера страница не показывает: их видит сервер, а не браузер. Для этого на сайте есть отдельный инструмент проверки IP.',
      netSlow2g: 'очень медленное (уровень 2G)', net2g: 'медленное (2G)', net3g: 'среднее (3G)', net4g: 'быстрое (4G и выше)',

      featH264: 'H.264 (MP4)', featHevc: 'HEVC / H.265', featVp9: 'VP9 (WebM)', featAv1: 'AV1',
      featWasm: 'WebAssembly', featSab: 'SharedArrayBuffer', featSabHint: ' <span class="si-hint">— нужен для многопоточности</span>',
      featSw: 'Service Worker', featRtc: 'WebRTC', featFs: 'Файловая система', featBtUsb: 'Bluetooth / USB',
      yes: 'да', maybe: 'возможно', no: 'нет', notSupportedPl: 'не поддерживаются',

      theme: 'Тема оформления', themeDark: 'тёмная', themeLight: 'светлая',
      reducedMotion: 'Уменьшение анимаций', on: 'включено', off: 'выключено',
      pointerType: 'Основной способ ввода', pointerTouch: 'касание', pointerMouse: 'мышь или перо',
      hoverAbility: 'Наведение курсора', hoverAvail: 'доступно', hoverUnavail: 'недоступно',
      cookies: 'Cookies', cookiesOn: 'разрешены', cookiesOff: 'запрещены',
      dnt: 'Просьба не отслеживать', dntOn: 'включена', dntOff: 'выключена',
      notifPermission: 'Разрешение уведомлений',

      reportTitle: 'Информация о системе — solvly.xyz',
      toastCopied: 'Отчёт скопирован — можно вставить в письмо',
      toastCopyFailed: 'Не удалось скопировать',
      toastCopyUnavailable: 'Копирование недоступно в этом браузере',
      saveFilename: 'система.txt',
      locale: 'ru-RU',
      kb: ' КБ', mb: ' МБ', gb: ' ГБ',
      hours: ' ч ', minutes: ' мин',
    },
    en: {
      na: 'browser doesn’t report this',
      secScreen: 'Screen', secSystem: 'System and browser', secHardware: 'Hardware',
      secPower: 'Power', secNetwork: 'Network', secFeatures: 'What the browser supports',
      secMisc: 'Settings and privacy',

      resRow: 'Screen resolution', cssPoints: ' CSS px',
      physPixels: 'Physical pixels', density: function (n) { return ' (density ' + n + '×)'; },
      workArea: 'Work area', workAreaHint: ' <span class="si-hint">— excludes the taskbar and dock</span>',
      windowSize: 'Window size',
      refreshRate: 'Refresh rate', measuring: 'measuring…',
      hz: function (n) { return n + ' Hz'; }, hzHint: ' <span class="si-hint">— measured from frame timing, ±a few Hz</span>',
      colorDepth: 'Color depth', bits: '-bit',
      colorGamut: 'Color gamut',
      gamutRec2020: 'Rec. 2020 — very wide', gamutP3: 'Display P3 — wide', gamutSrgb: 'sRGB — standard',
      hdr: 'High dynamic range (HDR)', supported: 'supported', notSupported: 'not supported',
      orientation: 'Orientation', landscape: 'landscape', portrait: 'portrait',
      screensCount: 'Screens', screensHint: '<span class="si-hint">only available with the user’s permission</span>',

      os: 'Operating system', browser: 'Browser', bitness: 'Bitness', arch: 'Architecture',
      uiLang: 'Interface language', allLangs: 'All languages', timezone: 'Time zone', localTime: 'Local time',
      systemNote: 'Only Chromium reports precise OS versions. Firefox and Safari infer them approximately from the User-Agent string.',
      bitnessSuffix: function (n) { return n + '-bit'; },
      osWin1011: 'Windows 10 or 11', osWin81: 'Windows 8.1', osWin7: 'Windows 7',
      osUnknown: 'not detected', browserUnknown: 'not detected',
      yandexBrowser: 'Yandex Browser',

      logicalCores: 'Logical cores', logicalCoresHint: ' <span class="si-hint">— threads, not physical cores</span>',
      ram: 'RAM',
      ramValue: function (mem) { return 'at least ' + mem + ' GB <span class="si-hint">— the browser rounds down to a power of two; the real amount may be higher</span>'; },
      gpu: 'Graphics card', glInterface: 'Graphics interface', gpuRaw: 'GPU, full raw string',
      webgpu: 'WebGPU', storageQuota: 'Storage available to this site', calculating: 'calculating…',
      touchPoints: 'Touch points',
      hardwareNote: 'No browser on any system reports the CPU model, clock speed, temperature, or voltage — that’s only available at the operating-system driver level.',
      webglUnavailable: 'WebGL unavailable',
      gpuFullStringHint: ' <span class="si-hint" title="__RAW__">— full string in the report</span>',
      gpuHiddenHint: ' <span class="si-hint">— the browser hides the exact model</span>',
      quotaValue: function (quota, usage) { return quota + ' available, ' + usage + ' used <span class="si-hint">— this site’s quota, not total disk space</span>'; },

      battery: 'Battery level', checking: 'checking…', batCharging: 'Plugged in',
      batDischarge: 'Time to empty', batFull: 'Time to full',
      powerNote: 'The browser doesn’t expose battery capacity, wear, voltage, or temperature — only percentage and status. ' +
        'The API itself only exists in Chrome, Edge, and Opera: Firefox removed it in 2017 because charge level could be used to track users, ' +
        'and Safari never supported it.',
      batFullHint: ' <span class="si-hint">— fully charged</span>',
      batYesCharging: 'yes, charging', batNoCharging: 'no, running on battery',

      netStatus: 'Status', netOnline: 'online', netOffline: 'no connection',
      netType: 'Connection type', netSpeed: 'Estimated speed',
      netSpeedValue: function (v) { return v + ' Mbps <span class="si-hint">— a rough browser estimate</span>'; },
      netLatency: 'Latency', netMs: ' ms', netSaveData: 'Data saver',
      netSaveOn: 'on', netSaveOff: 'off',
      networkNote: 'This page doesn’t show your IP address or provider — the server you connect to sees those, not the browser. There’s a separate IP-lookup tool on the site for that.',
      netSlow2g: 'very slow (2G-level)', net2g: 'slow (2G)', net3g: 'medium (3G)', net4g: 'fast (4G and above)',

      featH264: 'H.264 (MP4)', featHevc: 'HEVC / H.265', featVp9: 'VP9 (WebM)', featAv1: 'AV1',
      featWasm: 'WebAssembly', featSab: 'SharedArrayBuffer', featSabHint: ' <span class="si-hint">— needed for multithreading</span>',
      featSw: 'Service Worker', featRtc: 'WebRTC', featFs: 'File System Access', featBtUsb: 'Bluetooth / USB',
      yes: 'yes', maybe: 'maybe', no: 'no', notSupportedPl: 'not supported',

      theme: 'Color scheme', themeDark: 'dark', themeLight: 'light',
      reducedMotion: 'Reduced motion', on: 'on', off: 'off',
      pointerType: 'Primary input', pointerTouch: 'touch', pointerMouse: 'mouse or pen',
      hoverAbility: 'Hover support', hoverAvail: 'available', hoverUnavail: 'unavailable',
      cookies: 'Cookies', cookiesOn: 'allowed', cookiesOff: 'blocked',
      dnt: 'Do Not Track', dntOn: 'on', dntOff: 'off',
      notifPermission: 'Notification permission',

      reportTitle: 'System information — solvly.xyz',
      toastCopied: 'Report copied — paste it into an email',
      toastCopyFailed: 'Couldn’t copy',
      toastCopyUnavailable: 'Copying isn’t available in this browser',
      saveFilename: 'system.txt',
      locale: 'en-US',
      kb: ' KB', mb: ' MB', gb: ' GB',
      hours: ' h ', minutes: ' min',
    },
    es: {
      na: 'el navegador no lo indica',
      secScreen: 'Pantalla', secSystem: 'Sistema y navegador', secHardware: 'Hardware',
      secPower: 'Energía', secNetwork: 'Red', secFeatures: 'Qué admite el navegador',
      secMisc: 'Ajustes y privacidad',

      resRow: 'Resolución de pantalla', cssPoints: ' px CSS',
      physPixels: 'Píxeles físicos', density: function (n) { return ' (densidad ' + n + '×)'; },
      workArea: 'Área de trabajo', workAreaHint: ' <span class="si-hint">— sin la barra de tareas ni el dock</span>',
      windowSize: 'Tamaño de ventana',
      refreshRate: 'Frecuencia de actualización', measuring: 'midiendo…',
      hz: function (n) { return n + ' Hz'; }, hzHint: ' <span class="si-hint">— medido por fotogramas, ±unos Hz</span>',
      colorDepth: 'Profundidad de color', bits: ' bits',
      colorGamut: 'Gama de color',
      gamutRec2020: 'Rec. 2020 — muy amplia', gamutP3: 'Display P3 — amplia', gamutSrgb: 'sRGB — estándar',
      hdr: 'Rango dinámico ampliado (HDR)', supported: 'compatible', notSupported: 'no compatible',
      orientation: 'Orientación', landscape: 'horizontal', portrait: 'vertical',
      screensCount: 'Pantallas', screensHint: '<span class="si-hint">solo se puede saber con permiso del usuario</span>',

      os: 'Sistema operativo', browser: 'Navegador', bitness: 'Arquitectura (bits)', arch: 'Arquitectura',
      uiLang: 'Idioma de la interfaz', allLangs: 'Todos los idiomas', timezone: 'Zona horaria', localTime: 'Hora local',
      systemNote: 'Solo Chromium indica versiones exactas del sistema operativo. En Firefox y Safari se estiman de forma aproximada a partir del User-Agent.',
      bitnessSuffix: function (n) { return n + ' bits'; },
      osWin1011: 'Windows 10 u 11', osWin81: 'Windows 8.1', osWin7: 'Windows 7',
      osUnknown: 'no detectado', browserUnknown: 'no detectado',
      yandexBrowser: 'Yandex Browser',

      logicalCores: 'Núcleos lógicos', logicalCoresHint: ' <span class="si-hint">— hilos, no núcleos físicos</span>',
      ram: 'Memoria RAM',
      ramValue: function (mem) { return 'al menos ' + mem + ' GB <span class="si-hint">— el navegador redondea hacia abajo a una potencia de dos; la cantidad real puede ser mayor</span>'; },
      gpu: 'Tarjeta gráfica', glInterface: 'Interfaz gráfica', gpuRaw: 'GPU, cadena completa',
      webgpu: 'WebGPU', storageQuota: 'Espacio disponible para este sitio', calculating: 'calculando…',
      touchPoints: 'Puntos táctiles',
      hardwareNote: 'Ningún navegador, en ningún sistema, indica el modelo de CPU, su frecuencia, temperatura o voltaje — eso solo está disponible a nivel de los controladores del sistema operativo.',
      webglUnavailable: 'WebGL no disponible',
      gpuFullStringHint: ' <span class="si-hint" title="__RAW__">— cadena completa en el informe</span>',
      gpuHiddenHint: ' <span class="si-hint">— el navegador oculta el modelo exacto</span>',
      quotaValue: function (quota, usage) { return quota + ' disponibles, ' + usage + ' usados <span class="si-hint">— es el límite de este sitio, no el espacio del disco</span>'; },

      battery: 'Nivel de batería', checking: 'comprobando…', batCharging: 'Conectado a la corriente',
      batDischarge: 'Tiempo hasta agotarse', batFull: 'Tiempo hasta completarse',
      powerNote: 'El navegador no indica la capacidad de la batería, su desgaste, voltaje ni temperatura — solo el porcentaje y el estado. ' +
        'La propia interfaz solo existe en Chrome, Edge y Opera: Firefox la eliminó en 2017 porque el nivel de carga podía usarse para rastrear usuarios, ' +
        'y Safari nunca la implementó.',
      batFullHint: ' <span class="si-hint">— cargada</span>',
      batYesCharging: 'sí, cargando', batNoCharging: 'no, funcionando con batería',

      netStatus: 'Estado', netOnline: 'conectado', netOffline: 'sin conexión',
      netType: 'Tipo de conexión', netSpeed: 'Velocidad estimada',
      netSpeedValue: function (v) { return v + ' Mbps <span class="si-hint">— estimación aproximada del navegador</span>'; },
      netLatency: 'Latencia', netMs: ' ms', netSaveData: 'Ahorro de datos',
      netSaveOn: 'activado', netSaveOff: 'desactivado',
      networkNote: 'Esta página no muestra tu dirección IP ni tu proveedor: eso lo ve el servidor al que te conectas, no el navegador. Para eso hay una herramienta aparte en el sitio.',
      netSlow2g: 'muy lenta (nivel 2G)', net2g: 'lenta (2G)', net3g: 'media (3G)', net4g: 'rápida (4G o superior)',

      featH264: 'H.264 (MP4)', featHevc: 'HEVC / H.265', featVp9: 'VP9 (WebM)', featAv1: 'AV1',
      featWasm: 'WebAssembly', featSab: 'SharedArrayBuffer', featSabHint: ' <span class="si-hint">— necesario para multihilo</span>',
      featSw: 'Service Worker', featRtc: 'WebRTC', featFs: 'Acceso al sistema de archivos', featBtUsb: 'Bluetooth / USB',
      yes: 'sí', maybe: 'posible', no: 'no', notSupportedPl: 'no compatibles',

      theme: 'Tema de color', themeDark: 'oscuro', themeLight: 'claro',
      reducedMotion: 'Reducción de animaciones', on: 'activado', off: 'desactivado',
      pointerType: 'Entrada principal', pointerTouch: 'táctil', pointerMouse: 'ratón o lápiz',
      hoverAbility: 'Soporte de hover', hoverAvail: 'disponible', hoverUnavail: 'no disponible',
      cookies: 'Cookies', cookiesOn: 'permitidas', cookiesOff: 'bloqueadas',
      dnt: 'No rastrear', dntOn: 'activado', dntOff: 'desactivado',
      notifPermission: 'Permiso de notificaciones',

      reportTitle: 'Información del sistema — solvly.xyz',
      toastCopied: 'Informe copiado — puedes pegarlo en un correo',
      toastCopyFailed: 'No se pudo copiar',
      toastCopyUnavailable: 'Copiar no está disponible en este navegador',
      saveFilename: 'sistema.txt',
      locale: 'es-ES',
      kb: ' KB', mb: ' MB', gb: ' GB',
      hours: ' h ', minutes: ' min',
    },
    uk: {
      na: 'браузер не повідомляє',
      secScreen: 'Екран', secSystem: 'Система та браузер', secHardware: 'Залізо',
      secPower: 'Живлення', secNetwork: 'Мережа', secFeatures: 'Що вміє браузер',
      secMisc: 'Налаштування та приватність',

      resRow: 'Роздільність екрана', cssPoints: ' CSS-точок',
      physPixels: 'Фізичні пікселі', density: function (n) { return ' (щільність ' + n + '×)'; },
      workArea: 'Робоча область', workAreaHint: ' <span class="si-hint">— без панелі завдань і док-панелі</span>',
      windowSize: 'Розмір вікна',
      refreshRate: 'Частота оновлення', measuring: 'вимірюємо…',
      hz: function (n) { return n + ' Гц'; }, hzHint: ' <span class="si-hint">— виміряно за кадрами, ±кілька Гц</span>',
      colorDepth: 'Глибина кольору', bits: ' біт',
      colorGamut: 'Колірне охоплення',
      gamutRec2020: 'Rec. 2020 — дуже широкий', gamutP3: 'Display P3 — широкий', gamutSrgb: 'sRGB — звичайний',
      hdr: 'Розширений діапазон (HDR)', supported: 'підтримується', notSupported: 'не підтримується',
      orientation: 'Орієнтація', landscape: 'альбомна', portrait: 'книжкова',
      screensCount: 'Екранів', screensHint: '<span class="si-hint">можна дізнатися лише з дозволу користувача</span>',

      os: 'Операційна система', browser: 'Браузер', bitness: 'Розрядність', arch: 'Архітектура',
      uiLang: 'Мова інтерфейсу', allLangs: 'Усі мови', timezone: 'Часовий пояс', localTime: 'Місцевий час',
      systemNote: 'Точні версії ОС повідомляє лише Chromium. У Firefox і Safari вони визначаються приблизно, за рядком User-Agent.',
      bitnessSuffix: function (n) { return n + '-розрядна'; },
      osWin1011: 'Windows 10 або 11', osWin81: 'Windows 8.1', osWin7: 'Windows 7',
      osUnknown: 'не визначилась', browserUnknown: 'не визначився',
      yandexBrowser: 'Яндекс Браузер',

      logicalCores: 'Логічних ядер', logicalCoresHint: ' <span class="si-hint">— потоків, а не фізичних ядер</span>',
      ram: 'Оперативна пам’ять',
      ramValue: function (mem) { return 'щонайменше ' + mem + ' ГБ <span class="si-hint">— браузер округлює вниз до степеня двійки, реальний обсяг може бути більшим</span>'; },
      gpu: 'Відеокарта', glInterface: 'Графічний інтерфейс', gpuRaw: 'Відеоядро, повний рядок',
      webgpu: 'WebGPU', storageQuota: 'Місце для даних сайту', calculating: 'рахуємо…',
      touchPoints: 'Сенсорних точок',
      hardwareNote: 'Модель процесора, його частоту, температуру й напругу браузеру не повідомляють ні в одній системі — це рівень драйверів операційної системи.',
      webglUnavailable: 'WebGL недоступний',
      gpuFullStringHint: ' <span class="si-hint" title="__RAW__">— повний рядок у звіті</span>',
      gpuHiddenHint: ' <span class="si-hint">— браузер приховує точну модель</span>',
      quotaValue: function (quota, usage) { return quota + ' доступно, зайнято ' + usage + ' <span class="si-hint">— ліміт для цього сайту, а не обсяг диска</span>'; },

      battery: 'Заряд батареї', checking: 'перевіряємо…', batCharging: 'Живлення від мережі',
      batDischarge: 'До повного розряджання', batFull: 'До повного заряду',
      powerNote: 'Ємність батареї, її знос, напругу й температуру браузер не віддає — лише відсоток і статус. ' +
        'Сам інтерфейс є лише в Chrome, Edge і Opera: Firefox прибрав його 2017 року, бо рівень заряду ' +
        'допомагав стежити за користувачами, а Safari не підтримував ніколи.',
      batFullHint: ' <span class="si-hint">— заряджено</span>',
      batYesCharging: 'так, іде заряджання', batNoCharging: 'ні, робота від батареї',

      netStatus: 'Стан', netOnline: 'підключено', netOffline: 'немає з’єднання',
      netType: 'Тип з’єднання', netSpeed: 'Оцінка швидкості',
      netSpeedValue: function (v) { return v + ' Мбіт/с <span class="si-hint">— груба оцінка браузера</span>'; },
      netLatency: 'Затримка', netMs: ' мс', netSaveData: 'Економія трафіку',
      netSaveOn: 'увімкнено', netSaveOff: 'вимкнено',
      networkNote: 'IP-адресу й провайдера сторінка не показує: їх бачить сервер, а не браузер. Для цього на сайті є окремий інструмент перевірки IP.',
      netSlow2g: 'дуже повільне (рівень 2G)', net2g: 'повільне (2G)', net3g: 'середнє (3G)', net4g: 'швидке (4G і вище)',

      featH264: 'H.264 (MP4)', featHevc: 'HEVC / H.265', featVp9: 'VP9 (WebM)', featAv1: 'AV1',
      featWasm: 'WebAssembly', featSab: 'SharedArrayBuffer', featSabHint: ' <span class="si-hint">— потрібен для багатопотоковості</span>',
      featSw: 'Service Worker', featRtc: 'WebRTC', featFs: 'Файлова система', featBtUsb: 'Bluetooth / USB',
      yes: 'так', maybe: 'можливо', no: 'ні', notSupportedPl: 'не підтримуються',

      theme: 'Тема оформлення', themeDark: 'темна', themeLight: 'світла',
      reducedMotion: 'Зменшення анімацій', on: 'увімкнено', off: 'вимкнено',
      pointerType: 'Основний спосіб введення', pointerTouch: 'дотик', pointerMouse: 'миша або перо',
      hoverAbility: 'Наведення курсора', hoverAvail: 'доступне', hoverUnavail: 'недоступне',
      cookies: 'Cookies', cookiesOn: 'дозволені', cookiesOff: 'заборонені',
      dnt: 'Прохання не відстежувати', dntOn: 'увімкнено', dntOff: 'вимкнено',
      notifPermission: 'Дозвіл сповіщень',

      reportTitle: 'Інформація про систему — solvly.xyz',
      toastCopied: 'Звіт скопійовано — можна вставити в лист',
      toastCopyFailed: 'Не вдалося скопіювати',
      toastCopyUnavailable: 'Копіювання недоступне в цьому браузері',
      saveFilename: 'система.txt',
      locale: 'ru-RU',
      kb: ' КБ', mb: ' МБ', gb: ' ГБ',
      hours: ' год ', minutes: ' хв',
    },
  };
  function t_si(key) {
    var dict = T_SI[L_SI] || T_SI.ru;
    var v = dict[key];
    return v !== undefined ? v : T_SI.ru[key];
  }

  var root      = document.getElementById('si-root');
  var btnCopy   = document.getElementById('btn-copy');
  var btnSave   = document.getElementById('btn-save');
  var btnReload = document.getElementById('btn-reload');
  var toast     = document.getElementById('toast');

  var NA = '<span class="si-na">' + t_si('na') + '</span>';
  var sections = [];

  // ---------- сбор ----------
  function collect() {
    sections = [];
    screenInfo();
    systemInfo();
    hardwareInfo();
    powerInfo();
    networkInfo();
    featureInfo();
    miscInfo();
    render();
    measureRefresh();
    loadUaData();
    loadBattery();
    loadStorage();
    loadGpuExtra();
  }

  function sec(title, icon, rows, note) {
    sections.push({ title: title, icon: icon, rows: rows, note: note || '' });
  }

  // ---------- экран ----------
  function screenInfo() {
    var dpr = window.devicePixelRatio || 1;
    var w = screen.width, h = screen.height;
    var rows = [
      [t_si('resRow'), w + ' × ' + h + t_si('cssPoints')],
      [t_si('physPixels'), Math.round(w * dpr) + ' × ' + Math.round(h * dpr) +
        (dpr !== 1 ? t_si('density')(round2(dpr)) : '')],
      [t_si('workArea'), screen.availWidth + ' × ' + screen.availHeight + t_si('workAreaHint')],
      [t_si('windowSize'), window.innerWidth + ' × ' + window.innerHeight],
      [t_si('refreshRate'), '<span id="si-hz">' + t_si('measuring') + '</span>'],
      [t_si('colorDepth'), screen.colorDepth + t_si('bits')],
      [t_si('colorGamut'), gamut()],
      [t_si('hdr'), mq('(dynamic-range: high)') ? t_si('supported') : t_si('notSupported')],
      [t_si('orientation'), (screen.orientation && screen.orientation.type) ||
        (window.innerWidth > window.innerHeight ? t_si('landscape') : t_si('portrait'))],
      [t_si('screensCount'), (typeof window.getScreenDetails === 'function')
        ? t_si('screensHint') : NA]
    ];
    sec(t_si('secScreen'), '🖥️', rows);
  }

  function gamut() {
    if (mq('(color-gamut: rec2020)')) return t_si('gamutRec2020');
    if (mq('(color-gamut: p3)')) return t_si('gamutP3');
    if (mq('(color-gamut: srgb)')) return t_si('gamutSrgb');
    return NA;
  }

  // частоту меряем по реальным кадрам: интерфейса, который её сообщает, нет
  function measureRefresh() {
    var el = document.getElementById('si-hz');
    if (!el || !window.requestAnimationFrame) return;
    var frames = 0, start = performance.now();
    function step(t) {
      frames++;
      if (t - start < 900) { requestAnimationFrame(step); return; }
      var hz = frames / ((t - start) / 1000);
      var common = [60, 75, 90, 100, 120, 144, 165, 240, 360];
      var near = common.reduce(function (a, b) { return Math.abs(b - hz) < Math.abs(a - hz) ? b : a; });
      el.innerHTML = t_si('hz')(Math.abs(near - hz) < 6 ? near : Math.round(hz)) + t_si('hzHint');
    }
    requestAnimationFrame(step);
  }

  // ---------- система ----------
  function systemInfo() {
    var ua = navigator.userAgent;
    var rows = [
      [t_si('os'), '<span id="si-os">' + guessOS(ua) + '</span>'],
      [t_si('browser'), '<span id="si-browser">' + guessBrowser(ua) + '</span>'],
      [t_si('bitness'), '<span id="si-bits">' + NA + '</span>'],
      [t_si('arch'), '<span id="si-arch">' + NA + '</span>'],
      [t_si('uiLang'), navigator.language || NA],
      [t_si('allLangs'), (navigator.languages || []).join(', ') || NA],
      [t_si('timezone'), tz()],
      [t_si('localTime'), new Date().toLocaleString(t_si('locale'))]
    ];
    sec(t_si('secSystem'), '💻', rows, t_si('systemNote'));
  }

  function loadUaData() {
    var d = navigator.userAgentData;
    if (!d || !d.getHighEntropyValues) return;
    d.getHighEntropyValues(['platform', 'platformVersion', 'architecture', 'bitness', 'model', 'fullVersionList'])
      .then(function (v) {
        setText('si-os', (v.platform || '') + (v.platformVersion ? ' ' + v.platformVersion : '') +
          (v.model ? ' · ' + v.model : ''));
        if (v.fullVersionList && v.fullVersionList.length) {
          var main = v.fullVersionList.filter(function (x) { return !/Not.*Brand/i.test(x.brand); });
          setText('si-browser', main.map(function (x) { return x.brand + ' ' + x.version; }).join(' · '));
        }
        if (v.bitness) setText('si-bits', t_si('bitnessSuffix')(v.bitness));
        if (v.architecture) setText('si-arch', v.architecture);
      }).catch(function () {});
  }

  function guessOS(ua) {
    if (/Windows NT 10/.test(ua)) return t_si('osWin1011');
    if (/Windows NT 6\.3/.test(ua)) return t_si('osWin81');
    if (/Windows NT 6\.1/.test(ua)) return t_si('osWin7');
    if (/Mac OS X ([\d_]+)/.test(ua)) return 'macOS ' + RegExp.$1.replace(/_/g, '.');
    if (/Android ([\d.]+)/.test(ua)) return 'Android ' + RegExp.$1;
    if (/(iPhone|iPad).*OS ([\d_]+)/.test(ua)) return 'iOS ' + RegExp.$2.replace(/_/g, '.');
    if (/CrOS/.test(ua)) return 'ChromeOS';
    if (/Linux/.test(ua)) return 'Linux';
    return t_si('osUnknown');
  }

  function guessBrowser(ua) {
    if (/Edg\/([\d.]+)/.test(ua)) return 'Edge ' + RegExp.$1;
    if (/OPR\/([\d.]+)/.test(ua)) return 'Opera ' + RegExp.$1;
    if (/YaBrowser\/([\d.]+)/.test(ua)) return t_si('yandexBrowser') + ' ' + RegExp.$1;
    if (/Firefox\/([\d.]+)/.test(ua)) return 'Firefox ' + RegExp.$1;
    if (/Chrome\/([\d.]+)/.test(ua)) return 'Chrome ' + RegExp.$1;
    if (/Version\/([\d.]+).*Safari/.test(ua)) return 'Safari ' + RegExp.$1;
    return t_si('browserUnknown');
  }

  function tz() {
    try {
      var z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      var off = -new Date().getTimezoneOffset() / 60;
      return z + ' (UTC' + (off >= 0 ? '+' : '') + off + ')';
    } catch (e) { return NA; }
  }

  // ---------- железо ----------
  function hardwareInfo() {
    var cores = navigator.hardwareConcurrency;
    var mem = navigator.deviceMemory;
    var rows = [
      [t_si('logicalCores'), cores ? cores + t_si('logicalCoresHint') : NA],
      [t_si('ram'), mem ? t_si('ramValue')(mem) : NA],
      [t_si('gpu'), gpuName()],
      [t_si('glInterface'), glVersion()],
      [t_si('gpuRaw'), gpuRaw()],
      [t_si('webgpu'), ('gpu' in navigator) ? '<span id="si-webgpu">' + t_si('supported') + '</span>' : t_si('notSupported')],
      [t_si('storageQuota'), '<span id="si-quota">' + t_si('calculating') + '</span>'],
      [t_si('touchPoints'), navigator.maxTouchPoints || 0]
    ];
    sec(t_si('secHardware'), '⚙️', rows, t_si('hardwareNote'));
  }

  function glCtx() {
    try {
      var c = document.createElement('canvas');
      return c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    } catch (e) { return null; }
  }

  // Строка от WebGL приходит в служебной обёртке: браузеры на Windows
  // рисуют через прослойку ANGLE и отдают что-то вроде
  // «ANGLE (NVIDIA, NVIDIA GeForce GTX 1070 (0x00001B81) Direct3D11 vs_5_0 ps_5_0, D3D11)».
  // Показывать это пользователю как есть — мусор, поэтому вытаскиваем модель.
  function cleanGpu(raw) {
    var s = String(raw).trim();
    var m = /^ANGLE\s*\((.*)\)$/i.exec(s);
    if (m) {
      var parts = splitTop(m[1]);
      // формат: производитель, модель, графический интерфейс
      s = parts.length > 1 ? parts[1] : parts[0];
    }
    // порядок важен: сначала снимаем приставку рендерера, иначе правило
    // про Metal съедает саму модель («ANGLE Metal Renderer: Apple M2 Pro»)
    s = s.replace(/^ANGLE\s+(Metal|Vulkan|OpenGL)\s+Renderer:\s*/i, '');
    s = s.replace(/\s*\(0x[0-9a-f]+\)/ig, '');            // идентификатор устройства
    s = s.replace(/\s*Direct3D\d+.*$/i, '');
    s = s.replace(/\s*vs_\d+_\d+.*$/i, '');
    s = s.replace(/\s*,\s*(D3D\d+|OpenGL ES [\d.]+|Metal|Vulkan|Unspecified Version).*$/i, '');
    s = s.replace(/\s{2,}/g, ' ').replace(/[\s,]+$/, '').trim();
    // «NVIDIA, NVIDIA GeForce…» — производитель продублирован
    s = s.replace(/^(\w+)\s+\1\b/i, '$1');
    return s || String(raw);
  }

  // Делим по запятым верхнего уровня: внутри скобок запятые не считаются
  function splitTop(str) {
    var out = [], depth = 0, cur = '';
    for (var i = 0; i < str.length; i++) {
      var c = str[i];
      if (c === '(') depth++;
      else if (c === ')') depth--;
      if (c === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
      cur += c;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function gpuName() {
    var gl = glCtx();
    if (!gl) return NA;
    try {
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        var r = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
        if (r) {
          var nice = cleanGpu(r);
          return esc(nice) + (nice !== String(r)
            ? t_si('gpuFullStringHint').replace('__RAW__', esc(String(r))) : '');
        }
      }
      var basic = gl.getParameter(gl.RENDERER);
      return basic ? String(basic) + t_si('gpuHiddenHint') : NA;
    } catch (e) { return NA; }
  }

  function gpuRaw() {
    var gl = glCtx();
    if (!gl) return NA;
    try {
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      var r = ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      return r ? '<span class="si-raw">' + esc(String(r)) + '</span>' : NA;
    } catch (e) { return NA; }
  }

  function glVersion() {
    var gl = glCtx();
    if (!gl) return t_si('webglUnavailable');
    try { return String(gl.getParameter(gl.VERSION)); } catch (e) { return NA; }
  }

  function loadGpuExtra() {
    if (!navigator.gpu || !navigator.gpu.requestAdapter) return;
    navigator.gpu.requestAdapter().then(function (a) {
      if (!a) return;
      var info = a.info || (a.requestAdapterInfo ? null : null);
      if (info && (info.vendor || info.architecture)) {
        setText('si-webgpu', t_si('supported') + ' · ' + [info.vendor, info.architecture].filter(Boolean).join(' '));
      }
    }).catch(function () {});
  }

  function loadStorage() {
    if (!navigator.storage || !navigator.storage.estimate) { setHtml('si-quota', NA); return; }
    navigator.storage.estimate().then(function (e) {
      setHtml('si-quota', t_si('quotaValue')(fmtBytes(e.quota || 0), fmtBytes(e.usage || 0)));
    }).catch(function () { setHtml('si-quota', NA); });
  }

  // ---------- питание ----------
  function powerInfo() {
    var rows = [
      [t_si('battery'), '<span id="si-bat">' + t_si('checking') + '</span>'],
      [t_si('batCharging'), '<span id="si-bat-chg">—</span>'],
      [t_si('batDischarge'), '<span id="si-bat-dis">—</span>'],
      [t_si('batFull'), '<span id="si-bat-full">—</span>']
    ];
    sec(t_si('secPower'), '🔋', rows, t_si('powerNote'));
  }

  function loadBattery() {
    if (!navigator.getBattery) {
      setHtml('si-bat', NA);
      ['si-bat-chg', 'si-bat-dis', 'si-bat-full'].forEach(function (id) { setHtml(id, NA); });
      return;
    }
    navigator.getBattery().then(function (b) {
      function upd() {
        setHtml('si-bat', Math.round(b.level * 100) + '%' +
          (b.level >= 0.999 && b.charging ? t_si('batFullHint') : ''));
        setHtml('si-bat-chg', b.charging ? t_si('batYesCharging') : t_si('batNoCharging'));
        setHtml('si-bat-dis', isFinite(b.dischargingTime) && b.dischargingTime > 0
          ? fmtTime(b.dischargingTime) : (b.charging ? '—' : NA));
        setHtml('si-bat-full', isFinite(b.chargingTime) && b.chargingTime > 0
          ? fmtTime(b.chargingTime) : (b.charging ? NA : '—'));
      }
      upd();
      ['levelchange', 'chargingchange', 'dischargingtimechange', 'chargingtimechange']
        .forEach(function (ev) { b.addEventListener(ev, upd); });
    }).catch(function () { setHtml('si-bat', NA); });
  }

  // ---------- сеть ----------
  function networkInfo() {
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var rows = [
      [t_si('netStatus'), navigator.onLine ? t_si('netOnline') : t_si('netOffline')],
      [t_si('netType'), c && c.effectiveType ? effType(c.effectiveType) : NA],
      [t_si('netSpeed'), c && c.downlink ? t_si('netSpeedValue')(c.downlink) : NA],
      [t_si('netLatency'), c && c.rtt ? c.rtt + t_si('netMs') : NA],
      [t_si('netSaveData'), c && typeof c.saveData === 'boolean' ? (c.saveData ? t_si('netSaveOn') : t_si('netSaveOff')) : NA]
    ];
    sec(t_si('secNetwork'), '📶', rows, t_si('networkNote'));
  }

  function effType(t) {
    var m = { 'slow-2g': t_si('netSlow2g'), '2g': t_si('net2g'),
              '3g': t_si('net3g'), '4g': t_si('net4g') };
    return m[t] || t;
  }

  // ---------- возможности ----------
  function featureInfo() {
    var v = document.createElement('video');
    var can = function (t) { var r = v.canPlayType(t); return r === 'probably' ? t_si('yes') : r === 'maybe' ? t_si('maybe') : t_si('no'); };
    var rows = [
      [t_si('featH264'), can('video/mp4; codecs="avc1.42E01E"')],
      [t_si('featHevc'), can('video/mp4; codecs="hvc1.1.6.L93.B0"')],
      [t_si('featVp9'), can('video/webm; codecs="vp9"')],
      [t_si('featAv1'), can('video/mp4; codecs="av01.0.05M.08"')],
      [t_si('featWasm'), ('WebAssembly' in window) ? t_si('yes') : t_si('no')],
      [t_si('featSab'), ('SharedArrayBuffer' in window) ? t_si('yes') : t_si('no') + t_si('featSabHint')],
      [t_si('featSw'), ('serviceWorker' in navigator) ? t_si('yes') : t_si('no')],
      [t_si('featRtc'), (window.RTCPeerConnection) ? t_si('yes') : t_si('no')],
      [t_si('featFs'), ('showOpenFilePicker' in window) ? t_si('yes') : t_si('no')],
      [t_si('featBtUsb'), [('bluetooth' in navigator) ? 'Bluetooth' : null, ('usb' in navigator) ? 'USB' : null]
        .filter(Boolean).join(', ') || t_si('notSupportedPl')]
    ];
    sec(t_si('secFeatures'), '🧩', rows);
  }

  // ---------- прочее ----------
  function miscInfo() {
    var rows = [
      [t_si('theme'), mq('(prefers-color-scheme: dark)') ? t_si('themeDark') : t_si('themeLight')],
      [t_si('reducedMotion'), mq('(prefers-reduced-motion: reduce)') ? t_si('on') : t_si('off')],
      [t_si('pointerType'), mq('(pointer: coarse)') ? t_si('pointerTouch') : mq('(pointer: fine)') ? t_si('pointerMouse') : NA],
      [t_si('hoverAbility'), mq('(hover: hover)') ? t_si('hoverAvail') : t_si('hoverUnavail')],
      [t_si('cookies'), navigator.cookieEnabled ? t_si('cookiesOn') : t_si('cookiesOff')],
      [t_si('dnt'), (navigator.doNotTrack === '1' || window.doNotTrack === '1') ? t_si('dntOn') : t_si('dntOff')],
      [t_si('notifPermission'), (window.Notification && Notification.permission) || NA]
    ];
    sec(t_si('secMisc'), '🔒', rows);
  }

  // ---------- вывод ----------
  function render() {
    root.innerHTML = sections.map(function (s) {
      return '<div class="si-card">' +
        '<div class="si-head"><span class="si-icon">' + s.icon + '</span>' + esc(s.title) + '</div>' +
        '<div class="si-rows">' + s.rows.map(function (r) {
          return '<div class="si-tr"><span class="si-k">' + esc(r[0]) + '</span>' +
                 '<span class="si-v">' + r[1] + '</span></div>';
        }).join('') + '</div>' +
        (s.note ? '<div class="si-note">' + s.note + '</div>' : '') +
        '</div>';
    }).join('');
  }

  // ---------- отчёт ----------
  function report() {
    var out = [t_si('reportTitle'), new Date().toLocaleString(t_si('locale')), ''];
    sections.forEach(function (s) {
      out.push('== ' + s.title + ' ==');
      s.rows.forEach(function (r) {
        var el = document.createElement('div');
        el.innerHTML = r[1];
        out.push('  ' + r[0] + ': ' + el.textContent.replace(/\s+/g, ' ').trim());
      });
      out.push('');
    });
    return out.join('\n');
  }

  btnCopy.addEventListener('click', function () {
    var t = report();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { showToast(t_si('toastCopied')); },
                                            function () { showToast(t_si('toastCopyFailed')); });
    } else showToast(t_si('toastCopyUnavailable'));
  });

  btnSave.addEventListener('click', function () {
    var blob = new Blob([report()], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = t_si('saveFilename');
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  });

  btnReload.addEventListener('click', collect);
  window.addEventListener('resize', function () {
    // размер окна и ориентация меняются — обновляем без полного пересбора
    var el = root.querySelector('.si-card .si-tr:nth-child(4) .si-v');
    if (el) el.textContent = window.innerWidth + ' × ' + window.innerHeight;
  });

  // ---------- утилиты ----------
  function mq(q) { try { return window.matchMedia(q).matches; } catch (e) { return false; } }
  function setText(id, v) { var e = document.getElementById(id); if (e && v) e.textContent = v; }
  function setHtml(id, v) { var e = document.getElementById(id); if (e) e.innerHTML = v; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function fmtBytes(b) {
    if (!b) return '0';
    if (b < 1048576) return (b / 1024).toFixed(0) + t_si('kb');
    if (b < 1073741824) return (b / 1048576).toFixed(0) + t_si('mb');
    return (b / 1073741824).toFixed(1) + t_si('gb');
  }
  function fmtTime(sec2) {
    var h = Math.floor(sec2 / 3600), m = Math.round((sec2 % 3600) / 60);
    return h ? h + t_si('hours') + m + t_si('minutes') : m + t_si('minutes');
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3000);
  }

  collect();
})();
