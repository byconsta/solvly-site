// ============================================================
// EXIF — просмотр и удаление метаданных изображений.
// Всё в браузере: файлы никуда не отправляются.
//
// Чтение: JPEG (APP1/Exif), PNG (eXIf, tEXt/iTXt/zTXt, tIME),
//         WebP (чанки EXIF/XMP). Разбор TIFF-структуры — свой, без библиотек.
// Очистка: БЕЗ перекодирования — пересобираем контейнер, выбрасывая
//         метаданные-сегменты. Пиксели байт в байт те же, качество не падает.
//         ICC-профиль (APP2 / iCCP) сохраняем — это не персональные данные,
//         без него поплывут цвета.
// Ориентация: если Orientation ≠ 1, снимок после чистки может лечь набок —
//         по галочке применяем поворот к пикселям (это уже перекодирование).
// ============================================================

var T_EX = {
  ru: {
    skipType: (n) => 'поддерживаются JPG, PNG и WebP — пропущено: ' + n,
    skipSize: (n) => 'слишком больших: ' + n,
    skipLimit: (max, n) => 'сверх лимита ' + max + ': ' + n,
    unknownFormat: 'не удалось определить формат файла',
    fileUnreadable: 'файл не читается',
    misc: 'Прочее',
    comment: 'Комментарий',
    pngTextFields: 'Текстовые поля PNG',
    modified: 'Изменён (tIME)',
    xmpVal: 'есть блок XMP (редактор, история правок, авторство)',
    iptcVal: 'есть блок IPTC (подписи, автор, ключевые слова)',
    xmpName: 'XMP',
    iptcName: 'IPTC / Photoshop',
    reading: 'Чтение…',
    errorPrefix: (e) => 'Ошибка: ' + e,
    fieldsFound: (n) => 'полей метаданных: ' + n,
    noneFound: 'метаданных не найдено',
    badgeGps: '📍 Есть геолокация',
    badgeClean: 'Чисто',
    badgeOrientation: (o) => 'Поворот в EXIF: ' + o,
    badgeWillReencode: 'Будет перекодирован',
    noMetaMsg: 'В этом файле метаданных нет — чистить нечего.',
    openOnMap: '📍 Открыть точку съёмки на карте',
    dataBtn: 'Данные',
    hideBtn: 'Скрыть',
    downloadClean: '⬇ Без метаданных',
    removeFromList: 'Убрать из списка',
    processingError: 'ошибка обработки',
    reencodeFailed: 'не удалось перекодировать',
    imageOpenFailed: 'не удалось открыть изображение',
    filesCount: (n) => 'Файлов: ' + n,
    reading2: (n) => 'читается: ' + n,
    withGps: (n) => 'с геолокацией: ' + n,
    zipMultiBtn: (n) => '⬇ Скачать все (' + n + ') без метаданных, ZIP',
    zipSingleBtn: '⬇ Скачать ZIP',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
    tagsIfd: {
      0x010E: 'Описание', 0x010F: 'Производитель', 0x0110: 'Модель камеры',
      0x0112: 'Ориентация', 0x011A: 'Разрешение X', 0x011B: 'Разрешение Y',
      0x0131: 'Программа', 0x0132: 'Дата изменения', 0x013B: 'Автор',
      0x8298: 'Копирайт', 0x9C9B: 'Заголовок (Windows)', 0x9C9C: 'Комментарий (Windows)',
      0x9C9D: 'Автор (Windows)', 0x9C9E: 'Ключевые слова', 0x9C9F: 'Тема'
    },
    tagsExif: {
      0x829A: 'Выдержка', 0x829D: 'Диафрагма', 0x8822: 'Режим съёмки',
      0x8827: 'ISO', 0x8830: 'Тип чувствительности', 0x9003: 'Дата съёмки',
      0x9004: 'Дата оцифровки', 0x9201: 'Выдержка (APEX)', 0x9202: 'Диафрагма (APEX)',
      0x9204: 'Экспокоррекция', 0x9207: 'Замер экспозиции', 0x9209: 'Вспышка',
      0x920A: 'Фокусное расстояние', 0xA002: 'Ширина, px', 0xA003: 'Высота, px',
      0xA402: 'Режим экспозиции', 0xA403: 'Баланс белого', 0xA405: 'Фокусное в 35 мм',
      0xA406: 'Тип сцены', 0xA420: 'Уникальный ID снимка', 0xA430: 'Владелец камеры',
      0xA431: 'Серийный номер камеры', 0xA432: 'Параметры объектива',
      0xA433: 'Производитель объектива', 0xA434: 'Модель объектива',
      0xA435: 'Серийный номер объектива', 0x9286: 'Комментарий пользователя'
    },
    tagsGps: {
      0x0001: 'Широта (полушарие)', 0x0002: 'Широта', 0x0003: 'Долгота (полушарие)',
      0x0004: 'Долгота', 0x0005: 'Высота (отсчёт)', 0x0006: 'Высота',
      0x0007: 'Время GPS', 0x000B: 'Точность', 0x0012: 'Геодезическая система',
      0x001D: 'Дата GPS'
    },
    cameraFileGroup: 'Камера и файл',
    shootingParamsGroup: 'Параметры съёмки',
    geoGroup: '📍 Геолокация',
    coordinates: 'Координаты',
    orient: {
      1: 'обычная', 2: 'зеркально по горизонтали', 3: 'поворот 180°',
      4: 'зеркально по вертикали', 5: 'зеркально + 90° CW', 6: 'поворот 90° по часовой',
      7: 'зеркально + 90° CCW', 8: 'поворот 90° против часовой'
    },
    flash: { 0: 'не сработала', 1: 'сработала', 5: 'сработала, отражение не обнаружено', 7: 'сработала, отражение получено', 16: 'выключена', 24: 'авто, не сработала', 25: 'авто, сработала' },
    meter: { 0: 'неизвестно', 1: 'средний', 2: 'центровзвешенный', 3: 'точечный', 4: 'мульти-точечный', 5: 'матричный', 6: 'частичный' },
    program: { 0: 'не задан', 1: 'ручной', 2: 'программный', 3: 'приоритет диафрагмы', 4: 'приоритет выдержки', 5: 'творческий', 6: 'спортивный', 7: 'портрет', 8: 'пейзаж' },
    wb: { 0: 'авто', 1: 'ручной' },
    expmode: { 0: 'авто', 1: 'ручной', 2: 'авто-брекетинг' },
    codeWord: (v) => 'код ' + v,
    belowSea: 'ниже уровня моря',
    aboveSea: 'над уровнем моря',
    mapHost: 'https://yandex.ru/maps/?pt=',
  },
  en: {
    skipType: (n) => 'only JPG, PNG and WebP are supported — skipped: ' + n,
    skipSize: (n) => 'too large: ' + n,
    skipLimit: (max, n) => 'over the limit of ' + max + ': ' + n,
    unknownFormat: 'could not detect the file format',
    fileUnreadable: 'the file could not be read',
    misc: 'Other',
    comment: 'Comment',
    pngTextFields: 'PNG Text Fields',
    modified: 'Modified (tIME)',
    xmpVal: 'contains an XMP block (editor, edit history, authorship)',
    iptcVal: 'contains an IPTC block (captions, author, keywords)',
    xmpName: 'XMP',
    iptcName: 'IPTC / Photoshop',
    reading: 'Reading…',
    errorPrefix: (e) => 'Error: ' + e,
    fieldsFound: (n) => 'metadata fields: ' + n,
    noneFound: 'no metadata found',
    badgeGps: '📍 Contains location data',
    badgeClean: 'Clean',
    badgeOrientation: (o) => 'EXIF rotation: ' + o,
    badgeWillReencode: 'Will be re-encoded',
    noMetaMsg: 'This file has no metadata — nothing to clean.',
    openOnMap: '📍 Open the shooting location on the map',
    dataBtn: 'Data',
    hideBtn: 'Hide',
    downloadClean: '⬇ Without Metadata',
    removeFromList: 'Remove from list',
    processingError: 'processing error',
    reencodeFailed: 'could not re-encode',
    imageOpenFailed: 'could not open the image',
    filesCount: (n) => 'Files: ' + n,
    reading2: (n) => 'reading: ' + n,
    withGps: (n) => 'with location data: ' + n,
    zipMultiBtn: (n) => '⬇ Download All (' + n + ') Without Metadata, ZIP',
    zipSingleBtn: '⬇ Download ZIP',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
    tagsIfd: {
      0x010E: 'Description', 0x010F: 'Manufacturer', 0x0110: 'Camera Model',
      0x0112: 'Orientation', 0x011A: 'X Resolution', 0x011B: 'Y Resolution',
      0x0131: 'Software', 0x0132: 'Date Modified', 0x013B: 'Author',
      0x8298: 'Copyright', 0x9C9B: 'Title (Windows)', 0x9C9C: 'Comment (Windows)',
      0x9C9D: 'Author (Windows)', 0x9C9E: 'Keywords', 0x9C9F: 'Subject'
    },
    tagsExif: {
      0x829A: 'Exposure Time', 0x829D: 'Aperture', 0x8822: 'Exposure Program',
      0x8827: 'ISO', 0x8830: 'Sensitivity Type', 0x9003: 'Date Taken',
      0x9004: 'Date Digitized', 0x9201: 'Shutter Speed (APEX)', 0x9202: 'Aperture (APEX)',
      0x9204: 'Exposure Bias', 0x9207: 'Metering Mode', 0x9209: 'Flash',
      0x920A: 'Focal Length', 0xA002: 'Width, px', 0xA003: 'Height, px',
      0xA402: 'Exposure Mode', 0xA403: 'White Balance', 0xA405: 'Focal Length (35mm)',
      0xA406: 'Scene Type', 0xA420: 'Unique Image ID', 0xA430: 'Camera Owner',
      0xA431: 'Camera Serial Number', 0xA432: 'Lens Parameters',
      0xA433: 'Lens Manufacturer', 0xA434: 'Lens Model',
      0xA435: 'Lens Serial Number', 0x9286: 'User Comment'
    },
    tagsGps: {
      0x0001: 'Latitude Ref', 0x0002: 'Latitude', 0x0003: 'Longitude Ref',
      0x0004: 'Longitude', 0x0005: 'Altitude Ref', 0x0006: 'Altitude',
      0x0007: 'GPS Time', 0x000B: 'Accuracy', 0x0012: 'Geodetic Datum',
      0x001D: 'GPS Date'
    },
    cameraFileGroup: 'Camera and File',
    shootingParamsGroup: 'Shooting Parameters',
    geoGroup: '📍 Location',
    coordinates: 'Coordinates',
    orient: {
      1: 'normal', 2: 'mirrored horizontally', 3: 'rotated 180°',
      4: 'mirrored vertically', 5: 'mirrored + 90° CW', 6: 'rotated 90° CW',
      7: 'mirrored + 90° CCW', 8: 'rotated 90° CCW'
    },
    flash: { 0: 'did not fire', 1: 'fired', 5: 'fired, return not detected', 7: 'fired, return detected', 16: 'off', 24: 'auto, did not fire', 25: 'auto, fired' },
    meter: { 0: 'unknown', 1: 'average', 2: 'center-weighted', 3: 'spot', 4: 'multi-spot', 5: 'matrix', 6: 'partial' },
    program: { 0: 'not defined', 1: 'manual', 2: 'program', 3: 'aperture priority', 4: 'shutter priority', 5: 'creative', 6: 'sports', 7: 'portrait', 8: 'landscape' },
    wb: { 0: 'auto', 1: 'manual' },
    expmode: { 0: 'auto', 1: 'manual', 2: 'auto bracket' },
    codeWord: (v) => 'code ' + v,
    belowSea: 'below sea level',
    aboveSea: 'above sea level',
    mapHost: 'https://www.google.com/maps?q=',
  },
  es: {
    skipType: (n) => 'solo se admiten JPG, PNG y WebP — omitidos: ' + n,
    skipSize: (n) => 'demasiado grandes: ' + n,
    skipLimit: (max, n) => 'por encima del límite de ' + max + ': ' + n,
    unknownFormat: 'no se pudo determinar el formato del archivo',
    fileUnreadable: 'el archivo no se puede leer',
    misc: 'Otros',
    comment: 'Comentario',
    pngTextFields: 'Campos de Texto PNG',
    modified: 'Modificado (tIME)',
    xmpVal: 'contiene un bloque XMP (editor, historial de cambios, autoría)',
    iptcVal: 'contiene un bloque IPTC (pies de foto, autor, palabras clave)',
    xmpName: 'XMP',
    iptcName: 'IPTC / Photoshop',
    reading: 'Leyendo…',
    errorPrefix: (e) => 'Error: ' + e,
    fieldsFound: (n) => 'campos de metadatos: ' + n,
    noneFound: 'no se encontraron metadatos',
    badgeGps: '📍 Contiene ubicación',
    badgeClean: 'Limpio',
    badgeOrientation: (o) => 'Rotación EXIF: ' + o,
    badgeWillReencode: 'Se volverá a codificar',
    noMetaMsg: 'Este archivo no tiene metadatos — no hay nada que limpiar.',
    openOnMap: '📍 Abrir el punto de la toma en el mapa',
    dataBtn: 'Datos',
    hideBtn: 'Ocultar',
    downloadClean: '⬇ Sin Metadatos',
    removeFromList: 'Quitar de la lista',
    processingError: 'error de procesamiento',
    reencodeFailed: 'no se pudo volver a codificar',
    imageOpenFailed: 'no se pudo abrir la imagen',
    filesCount: (n) => 'Archivos: ' + n,
    reading2: (n) => 'leyendo: ' + n,
    withGps: (n) => 'con ubicación: ' + n,
    zipMultiBtn: (n) => '⬇ Descargar Todo (' + n + ') Sin Metadatos, ZIP',
    zipSingleBtn: '⬇ Descargar ZIP',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
    tagsIfd: {
      0x010E: 'Descripción', 0x010F: 'Fabricante', 0x0110: 'Modelo de cámara',
      0x0112: 'Orientación', 0x011A: 'Resolución X', 0x011B: 'Resolución Y',
      0x0131: 'Programa', 0x0132: 'Fecha de modificación', 0x013B: 'Autor',
      0x8298: 'Copyright', 0x9C9B: 'Título (Windows)', 0x9C9C: 'Comentario (Windows)',
      0x9C9D: 'Autor (Windows)', 0x9C9E: 'Palabras clave', 0x9C9F: 'Tema'
    },
    tagsExif: {
      0x829A: 'Tiempo de exposición', 0x829D: 'Apertura', 0x8822: 'Programa de exposición',
      0x8827: 'ISO', 0x8830: 'Tipo de sensibilidad', 0x9003: 'Fecha de captura',
      0x9004: 'Fecha de digitalización', 0x9201: 'Velocidad de obturación (APEX)', 0x9202: 'Apertura (APEX)',
      0x9204: 'Compensación de exposición', 0x9207: 'Medición de exposición', 0x9209: 'Flash',
      0x920A: 'Distancia focal', 0xA002: 'Ancho, px', 0xA003: 'Alto, px',
      0xA402: 'Modo de exposición', 0xA403: 'Balance de blancos', 0xA405: 'Focal en 35 mm',
      0xA406: 'Tipo de escena', 0xA420: 'ID único de imagen', 0xA430: 'Propietario de la cámara',
      0xA431: 'Número de serie de la cámara', 0xA432: 'Parámetros del objetivo',
      0xA433: 'Fabricante del objetivo', 0xA434: 'Modelo del objetivo',
      0xA435: 'Número de serie del objetivo', 0x9286: 'Comentario del usuario'
    },
    tagsGps: {
      0x0001: 'Latitud (hemisferio)', 0x0002: 'Latitud', 0x0003: 'Longitud (hemisferio)',
      0x0004: 'Longitud', 0x0005: 'Altitud (referencia)', 0x0006: 'Altitud',
      0x0007: 'Hora GPS', 0x000B: 'Precisión', 0x0012: 'Sistema geodésico',
      0x001D: 'Fecha GPS'
    },
    cameraFileGroup: 'Cámara y archivo',
    shootingParamsGroup: 'Parámetros de captura',
    geoGroup: '📍 Ubicación',
    coordinates: 'Coordenadas',
    orient: {
      1: 'normal', 2: 'espejo horizontal', 3: 'rotación 180°',
      4: 'espejo vertical', 5: 'espejo + 90° horario', 6: 'rotación 90° horaria',
      7: 'espejo + 90° antihorario', 8: 'rotación 90° antihoraria'
    },
    flash: { 0: 'no disparó', 1: 'disparó', 5: 'disparó, sin detección de retorno', 7: 'disparó, retorno detectado', 16: 'apagado', 24: 'automático, no disparó', 25: 'automático, disparó' },
    meter: { 0: 'desconocido', 1: 'promedio', 2: 'ponderado al centro', 3: 'puntual', 4: 'multipunto', 5: 'matricial', 6: 'parcial' },
    program: { 0: 'no definido', 1: 'manual', 2: 'programado', 3: 'prioridad de apertura', 4: 'prioridad de obturación', 5: 'creativo', 6: 'deportivo', 7: 'retrato', 8: 'paisaje' },
    wb: { 0: 'automático', 1: 'manual' },
    expmode: { 0: 'automático', 1: 'manual', 2: 'auto-bracketing' },
    codeWord: (v) => 'código ' + v,
    belowSea: 'bajo el nivel del mar',
    aboveSea: 'sobre el nivel del mar',
    mapHost: 'https://www.google.com/maps?q=',
  },
    uk: {
    skipType: (n) => 'підтримуються JPG, PNG і WebP — пропущено: ' + n,
    skipSize: (n) => 'завеликих: ' + n,
    skipLimit: (max, n) => 'понад ліміт ' + max + ': ' + n,
    unknownFormat: 'не вдалося визначити формат файлу',
    fileUnreadable: 'файл не читається',
    misc: 'Інше',
    comment: 'Коментар',
    pngTextFields: 'Текстові поля PNG',
    modified: 'Змінено (tIME)',
    xmpVal: 'є блок XMP (редактор, історія правок, авторство)',
    iptcVal: 'є блок IPTC (підписи, автор, ключові слова)',
    xmpName: 'XMP',
    iptcName: 'IPTC / Photoshop',
    reading: 'Читання…',
    errorPrefix: (e) => 'Помилка: ' + e,
    fieldsFound: (n) => 'полів метаданих: ' + n,
    noneFound: 'метаданих не знайдено',
    badgeGps: '📍 Є геолокація',
    badgeClean: 'Чисто',
    badgeOrientation: (o) => 'Поворот в EXIF: ' + o,
    badgeWillReencode: 'Буде перекодовано',
    noMetaMsg: 'У цьому файлі метаданих немає — чистити нічого.',
    openOnMap: '📍 Відкрити точку зйомки на мапі',
    dataBtn: 'Дані',
    hideBtn: 'Сховати',
    downloadClean: '⬇ Без метаданих',
    removeFromList: 'Прибрати зі списку',
    processingError: 'помилка обробки',
    reencodeFailed: 'не вдалося перекодувати',
    imageOpenFailed: 'не вдалося відкрити зображення',
    filesCount: (n) => 'Файлів: ' + n,
    reading2: (n) => 'читається: ' + n,
    withGps: (n) => 'з геолокацією: ' + n,
    zipMultiBtn: (n) => '⬇ Завантажити всі (' + n + ') без метаданих, ZIP',
    zipSingleBtn: '⬇ Завантажити ZIP',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
    tagsIfd: {
      0x010E: 'Опис', 0x010F: 'Виробник', 0x0110: 'Модель камери',
      0x0112: 'Орієнтація', 0x011A: 'Роздільність X', 0x011B: 'Роздільність Y',
      0x0131: 'Програма', 0x0132: 'Дата зміни', 0x013B: 'Автор',
      0x8298: 'Копірайт', 0x9C9B: 'Заголовок (Windows)', 0x9C9C: 'Коментар (Windows)',
      0x9C9D: 'Автор (Windows)', 0x9C9E: 'Ключові слова', 0x9C9F: 'Тема'
    },
    tagsExif: {
      0x829A: 'Витримка', 0x829D: 'Діафрагма', 0x8822: 'Режим зйомки',
      0x8827: 'ISO', 0x8830: 'Тип чутливості', 0x9003: 'Дата зйомки',
      0x9004: 'Дата оцифрування', 0x9201: 'Витримка (APEX)', 0x9202: 'Діафрагма (APEX)',
      0x9204: 'Експокорекція', 0x9207: 'Заміряння експозиції', 0x9209: 'Спалах',
      0x920A: 'Фокусна відстань', 0xA002: 'Ширина, px', 0xA003: 'Висота, px',
      0xA402: 'Режим експозиції', 0xA403: 'Баланс білого', 0xA405: 'Фокусна в 35 мм',
      0xA406: 'Тип сцени', 0xA420: 'Унікальний ID знімка', 0xA430: 'Власник камери',
      0xA431: 'Серійний номер камери', 0xA432: 'Параметри об’єктива',
      0xA433: 'Виробник об’єктива', 0xA434: 'Модель об’єктива',
      0xA435: 'Серійний номер об’єктива', 0x9286: 'Коментар користувача'
    },
    tagsGps: {
      0x0001: 'Широта (півкуля)', 0x0002: 'Широта', 0x0003: 'Довгота (півкуля)',
      0x0004: 'Довгота', 0x0005: 'Висота (відлік)', 0x0006: 'Висота',
      0x0007: 'Час GPS', 0x000B: 'Точність', 0x0012: 'Геодезична система',
      0x001D: 'Дата GPS'
    },
    cameraFileGroup: 'Камера й файл',
    shootingParamsGroup: 'Параметри зйомки',
    geoGroup: '📍 Геолокація',
    coordinates: 'Координати',
    orient: {
      1: 'звичайна', 2: 'дзеркально по горизонталі', 3: 'поворот 180°',
      4: 'дзеркально по вертикалі', 5: 'дзеркально + 90° CW', 6: 'поворот 90° за годинниковою',
      7: 'дзеркально + 90° CCW', 8: 'поворот 90° проти годинникової'
    },
    flash: { 0: 'не спрацював', 1: 'спрацював', 5: 'спрацював, віддзеркалення не виявлено', 7: 'спрацював, віддзеркалення отримано', 16: 'вимкнено', 24: 'авто, не спрацював', 25: 'авто, спрацював' },
    meter: { 0: 'невідомо', 1: 'середній', 2: 'центровзважений', 3: 'точковий', 4: 'мультиточковий', 5: 'матричний', 6: 'частковий' },
    program: { 0: 'не задано', 1: 'ручний', 2: 'програмний', 3: 'пріоритет діафрагми', 4: 'пріоритет витримки', 5: 'творчий', 6: 'спортивний', 7: 'портрет', 8: 'пейзаж' },
    wb: { 0: 'авто', 1: 'ручний' },
    expmode: { 0: 'авто', 1: 'ручний', 2: 'авто-брекетинг' },
    codeWord: (v) => 'код ' + v,
    belowSea: 'нижче рівня моря',
    aboveSea: 'над рівнем моря',
    mapHost: 'https://yandex.ru/maps/?pt=',
  },
};
var L_EX = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_ex(key) {
  var dict = T_EX[L_EX] || T_EX.ru;
  return dict[key] !== undefined ? dict[key] : T_EX.ru[key];
}

(function () {
  'use strict';

  var dropzone    = document.getElementById('dropzone');
  var fileInput   = document.getElementById('file-input');
  var stage       = document.getElementById('exif-stage');
  var listEl      = document.getElementById('exif-list');
  var summaryEl   = document.getElementById('exif-summary');
  var btnZip      = document.getElementById('btn-zip');
  var btnAddMore  = document.getElementById('btn-add-more');
  var btnClearAll = document.getElementById('btn-clear-all');
  var chkRotate   = document.getElementById('chk-rotate');
  var toast       = document.getElementById('toast');

  var MAX_FILES = 40;
  var MAX_SIZE = 50 * 1024 * 1024;

  var items = [];
  var seq = 0;

  // ---------- Загрузка ----------
  dropzone.addEventListener('dragover', function (e) {
    e.preventDefault(); dropzone.classList.add('drag-over');
  });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    addFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener('change', function () { addFiles(fileInput.files); fileInput.value = ''; });
  btnAddMore.addEventListener('click', function () { fileInput.click(); });

  btnClearAll.addEventListener('click', function () {
    items.forEach(function (it) { if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl); });
    items = [];
    listEl.innerHTML = '';
    stage.classList.remove('show');
    dropzone.style.display = '';
    render();
  });

  chkRotate.addEventListener('change', function () {
    items.forEach(function (it) { if (it.status === 'ok') { it.clean = null; updateRow(it); } });
  });

  function addFiles(fileList) {
    var incoming = Array.prototype.slice.call(fileList || []);
    if (!incoming.length) return;

    var skipType = 0, skipSize = 0, skipLimit = 0, accepted = [];
    incoming.forEach(function (f) {
      if (!/\.(jpe?g|png|webp)$/i.test(f.name)) { skipType++; return; }
      if (f.size > MAX_SIZE) { skipSize++; return; }
      if (items.length + accepted.length >= MAX_FILES) { skipLimit++; return; }
      accepted.push(f);
    });

    var msgs = [];
    if (skipType) msgs.push(t_ex('skipType')(skipType));
    if (skipSize) msgs.push(t_ex('skipSize')(skipSize));
    if (skipLimit) msgs.push(t_ex('skipLimit')(MAX_FILES, skipLimit));
    if (msgs.length) showToast(msgs.join(', '));
    if (!accepted.length) return;

    dropzone.style.display = 'none';
    stage.classList.add('show');

    accepted.forEach(function (file) {
      var it = {
        id: ++seq,
        file: file,
        baseName: file.name.replace(/\.[^.]+$/, ''),
        ext: (file.name.match(/\.([^.]+)$/) || ['', 'jpg'])[1].toLowerCase(),
        bytes: null,
        meta: null,
        clean: null,
        status: 'work',
        error: '',
        thumbUrl: URL.createObjectURL(file),
        rowEl: null
      };
      items.push(it);
      listEl.appendChild(buildRow(it));
      analyze(it);
    });
    render();
  }

  function analyze(it) {
    it.file.arrayBuffer().then(function (buf) {
      it.bytes = new Uint8Array(buf);
      it.kind = detectKind(it.bytes);
      if (!it.kind) throw new Error(t_ex('unknownFormat'));
      it.meta = readMeta(it.bytes, it.kind);
      it.status = 'ok';
      updateRow(it);
      render();
    }).catch(function (e) {
      it.status = 'err';
      it.error = (e && e.message) || t_ex('fileUnreadable');
      updateRow(it);
      render();
    });
  }

  // ============================================================
  // Определение формата
  // ============================================================
  function detectKind(b) {
    if (b.length > 3 && b[0] === 0xFF && b[1] === 0xD8) return 'jpeg';
    if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'png';
    if (b.length > 12 && str4(b, 0) === 'RIFF' && str4(b, 8) === 'WEBP') return 'webp';
    return null;
  }
  function str4(b, o) {
    return String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
  }

  // ============================================================
  // JPEG: разбор сегментов
  // ============================================================
  function jpegSegments(b) {
    var segs = [], i = 2;
    while (i < b.length - 1) {
      if (b[i] !== 0xFF) { i++; continue; }
      var m = b[i + 1];
      if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { i += 2; continue; }
      if (m === 0xDA || m === 0xD9) { segs.push({ marker: m, start: i, end: b.length, scan: true }); break; }
      var len = (b[i + 2] << 8) | b[i + 3];
      if (len < 2) break;
      segs.push({ marker: m, start: i, dataStart: i + 4, dataEnd: i + 2 + len, end: i + 2 + len });
      i += 2 + len;
    }
    return segs;
  }

  // ============================================================
  // Чтение метаданных
  // ============================================================
  function readMeta(b, kind) {
    var meta = { groups: [], gps: null, orientation: 1, count: 0, hasXmp: false, hasIptc: false };

    if (kind === 'jpeg') {
      jpegSegments(b).forEach(function (s) {
        if (s.scan) return;
        if (s.marker === 0xE1) {
          var head = asciiAt(b, s.dataStart, 6);
          if (head.indexOf('Exif') === 0) {
            parseTiff(b.subarray(s.dataStart + 6, s.dataEnd), meta);
          } else if (head.indexOf('http') === 0 || asciiAt(b, s.dataStart, 4) === 'http') {
            meta.hasXmp = true;
          }
        } else if (s.marker === 0xED) {
          meta.hasIptc = true;
        } else if (s.marker === 0xFE) {
          addRow(meta, t_ex('misc'), t_ex('comment'), asciiAt(b, s.dataStart, s.dataEnd - s.dataStart));
        }
      });
    } else if (kind === 'png') {
      pngChunks(b).forEach(function (c) {
        if (c.type === 'eXIf') {
          parseTiff(b.subarray(c.dataStart, c.dataEnd), meta);
        } else if (c.type === 'tEXt' || c.type === 'iTXt' || c.type === 'zTXt') {
          var raw = asciiAt(b, c.dataStart, Math.min(c.dataEnd - c.dataStart, 300));
          var z = raw.indexOf('\u0000');
          var key = z > 0 ? raw.slice(0, z) : c.type;
          var val = z > 0 ? raw.slice(z + 1).replace(/\u0000/g, ' ').trim() : raw;
          if (val) addRow(meta, t_ex('pngTextFields'), decodeMaybeUtf8(key), decodeMaybeUtf8(val));
        } else if (c.type === 'tIME') {
          var d = new DataView(b.buffer, b.byteOffset + c.dataStart, c.dataEnd - c.dataStart);
          if (d.byteLength >= 7) {
            addRow(meta, t_ex('misc'), t_ex('modified'),
              d.getUint16(0) + '-' + pad2(d.getUint8(2)) + '-' + pad2(d.getUint8(3)) + ' ' +
              pad2(d.getUint8(4)) + ':' + pad2(d.getUint8(5)) + ':' + pad2(d.getUint8(6)));
          }
        }
      });
    } else if (kind === 'webp') {
      riffChunks(b).forEach(function (c) {
        if (c.type === 'EXIF') parseTiff(b.subarray(c.dataStart, c.dataEnd), meta);
        if (c.type === 'XMP ') meta.hasXmp = true;
      });
    }

    if (meta.hasXmp) addRow(meta, t_ex('misc'), t_ex('xmpName'), t_ex('xmpVal'));
    if (meta.hasIptc) addRow(meta, t_ex('misc'), t_ex('iptcName'), t_ex('iptcVal'));
    return meta;
  }

  function addRow(meta, group, name, value) {
    if (value === '' || value === null || value === undefined) return;
    var g = null;
    for (var i = 0; i < meta.groups.length; i++) if (meta.groups[i].title === group) g = meta.groups[i];
    if (!g) { g = { title: group, rows: [] }; meta.groups.push(g); }
    g.rows.push({ name: name, value: String(value) });
    meta.count++;
  }

  function pngChunks(b) {
    var out = [], p = 8;
    var dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    while (p + 8 <= b.length) {
      var len = dv.getUint32(p);
      var type = str4(b, p + 4);
      if (p + 12 + len > b.length) break;
      out.push({ type: type, start: p, dataStart: p + 8, dataEnd: p + 8 + len, end: p + 12 + len });
      p += 12 + len;
      if (type === 'IEND') break;
    }
    return out;
  }

  function riffChunks(b) {
    var out = [], p = 12;
    var dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    while (p + 8 <= b.length) {
      var type = str4(b, p);
      var len = dv.getUint32(p + 4, true);
      if (p + 8 + len > b.length) break;
      var pad = len % 2;
      out.push({ type: type, start: p, dataStart: p + 8, dataEnd: p + 8 + len, end: p + 8 + len + pad });
      p += 8 + len + pad;
    }
    return out;
  }

  // ============================================================
  // TIFF/EXIF
  // ============================================================
  var TAGS_IFD = t_ex('tagsIfd');
  var TAGS_EXIF = t_ex('tagsExif');
  var TAGS_GPS = t_ex('tagsGps');
  var TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };

  function parseTiff(t, meta) {
    if (t.length < 8) return;
    var bom = String.fromCharCode(t[0], t[1]);
    if (bom !== 'II' && bom !== 'MM') return;
    var le = bom === 'II';
    var dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
    if (dv.getUint16(2, le) !== 42) return;

    var ifd0 = dv.getUint32(4, le);
    var e0 = readIFD(dv, t, ifd0, le);
    var exifPtr = null, gpsPtr = null;

    e0.forEach(function (en) {
      if (en.tag === 0x8769) { exifPtr = en.value[0]; return; }
      if (en.tag === 0x8825) { gpsPtr = en.value[0]; return; }
      var name = TAGS_IFD[en.tag];
      if (!name) return;
      if (en.tag === 0x0112) meta.orientation = en.value[0] || 1;
      addRow(meta, t_ex('cameraFileGroup'), name, fmtIfd(en));
    });

    if (exifPtr) {
      readIFD(dv, t, exifPtr, le).forEach(function (en) {
        var name = TAGS_EXIF[en.tag];
        if (!name) return;
        addRow(meta, t_ex('shootingParamsGroup'), name, fmtExif(en));
      });
    }

    if (gpsPtr) {
      var g = {};
      readIFD(dv, t, gpsPtr, le).forEach(function (en) { g[en.tag] = en; });
      Object.keys(g).forEach(function (k) {
        var en = g[k], name = TAGS_GPS[en.tag];
        if (!name) return;
        addRow(meta, t_ex('geoGroup'), name, fmtGps(en));
      });
      var lat = dms(g[0x0002], g[0x0001]);
      var lon = dms(g[0x0004], g[0x0003]);
      if (lat !== null && lon !== null) {
        meta.gps = { lat: lat, lon: lon };
        addRow(meta, t_ex('geoGroup'), t_ex('coordinates'), lat.toFixed(6) + ', ' + lon.toFixed(6));
      }
    }
  }

  function readIFD(dv, t, offset, le) {
    var out = [];
    if (offset + 2 > t.length) return out;
    var n = dv.getUint16(offset, le);
    for (var i = 0; i < n; i++) {
      var p = offset + 2 + i * 12;
      if (p + 12 > t.length) break;
      var tag = dv.getUint16(p, le);
      var type = dv.getUint16(p + 2, le);
      var count = dv.getUint32(p + 4, le);
      var size = (TYPE_SIZE[type] || 0) * count;
      if (!size || count > 100000) continue;
      var vp = size <= 4 ? p + 8 : dv.getUint32(p + 8, le);
      if (vp + size > t.length) continue;
      out.push({ tag: tag, type: type, count: count, value: readValues(dv, vp, type, count, le) });
    }
    return out;
  }

  function readValues(dv, p, type, count, le) {
    var v = [], i;
    if (type === 2) {   // ASCII
      var s = '';
      for (i = 0; i < count; i++) {
        var c = dv.getUint8(p + i);
        if (!c) break;
        s += String.fromCharCode(c);
      }
      return [decodeMaybeUtf8(s.trim())];
    }
    for (i = 0; i < count && i < 64; i++) {
      switch (type) {
        case 1: case 7: v.push(dv.getUint8(p + i)); break;
        case 3: v.push(dv.getUint16(p + i * 2, le)); break;
        case 4: case 13: v.push(dv.getUint32(p + i * 4, le)); break;
        case 5: v.push([dv.getUint32(p + i * 8, le), dv.getUint32(p + i * 8 + 4, le)]); break;
        case 6: v.push(dv.getInt8(p + i)); break;
        case 8: v.push(dv.getInt16(p + i * 2, le)); break;
        case 9: v.push(dv.getInt32(p + i * 4, le)); break;
        case 10: v.push([dv.getInt32(p + i * 8, le), dv.getInt32(p + i * 8 + 4, le)]); break;
        default: v.push(dv.getUint8(p + i));
      }
    }
    return v;
  }

  function decodeMaybeUtf8(s) {
    // кириллица в EXIF часто лежит как UTF-8, прочитанный побайтно
    if (!/[\u0080-\u00FF]/.test(s) || typeof TextDecoder === 'undefined') return s;
    try {
      var a = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xFF;
      var d = new TextDecoder('utf-8', { fatal: true }).decode(a);
      return d;
    } catch (e) { return s; }
  }

  function rat(v) { return (v && v[1]) ? v[0] / v[1] : (v ? v[0] : 0); }

  var ORIENT = t_ex('orient');
  var FLASH = t_ex('flash');
  var METER = t_ex('meter');
  var PROGRAM = t_ex('program');
  var WB = t_ex('wb');
  var EXPMODE = t_ex('expmode');

  function fmtIfd(en) {
    if (en.tag === 0x0112) return (ORIENT[en.value[0]] || en.value[0]) + ' (' + en.value[0] + ')';
    if (en.tag === 0x011A || en.tag === 0x011B) return Math.round(rat(en.value[0])) + ' dpi';
    return joinVals(en.value);
  }

  function fmtExif(en) {
    var v = en.value[0];
    switch (en.tag) {
      case 0x829A:
        var t = rat(v);
        return t >= 1 ? t + ' s' : '1/' + Math.round(1 / t) + ' s';
      case 0x829D: return 'f/' + round1(rat(v));
      case 0x920A: return round1(rat(v)) + ' mm';
      case 0xA405: return v + ' mm';
      case 0x9204: var e = rat(v); return (e > 0 ? '+' : '') + round1(e) + ' EV';
      case 0x9202: return round1(rat(v)) + ' APEX';
      case 0x9201: return round1(rat(v)) + ' APEX';
      case 0x9209: return FLASH[v] !== undefined ? FLASH[v] : t_ex('codeWord')(v);
      case 0x9207: return METER[v] || t_ex('codeWord')(v);
      case 0x8822: return PROGRAM[v] || t_ex('codeWord')(v);
      case 0xA403: return WB[v] || t_ex('codeWord')(v);
      case 0xA402: return EXPMODE[v] || t_ex('codeWord')(v);
      case 0x9286: return cleanUserComment(en.value);
      default: return joinVals(en.value);
    }
  }

  function cleanUserComment(vals) {
    if (typeof vals[0] === 'string') return vals[0];
    var s = '';
    for (var i = 8; i < vals.length; i++) if (vals[i]) s += String.fromCharCode(vals[i]);
    return decodeMaybeUtf8(s.trim());
  }

  function fmtGps(en) {
    if (en.tag === 0x0002 || en.tag === 0x0004) {
      var u = ['°', '′', '″'];
      return en.value.slice(0, 3).map(function (r, i) { return round1(rat(r)) + u[i]; }).join(' ');
    }
    if (en.tag === 0x0006) return round1(rat(en.value[0])) + ' m';
    if (en.tag === 0x0007) {
      return en.value.map(function (r) { return pad2(Math.round(rat(r))); }).join(':');
    }
    if (en.tag === 0x0005) return en.value[0] ? t_ex('belowSea') : t_ex('aboveSea');
    return joinVals(en.value);
  }

  function dms(en, refEn) {
    if (!en || en.value.length < 3) return null;
    var d = rat(en.value[0]), m = rat(en.value[1]), s = rat(en.value[2]);
    var val = d + m / 60 + s / 3600;
    var ref = refEn && typeof refEn.value[0] === 'string' ? refEn.value[0].toUpperCase() : '';
    if (ref === 'S' || ref === 'W') val = -val;
    return isFinite(val) ? val : null;
  }

  function joinVals(vals) {
    return vals.map(function (v) {
      if (Array.isArray(v)) return v[1] ? round1(v[0] / v[1]) : v[0];
      return v;
    }).slice(0, 12).join(', ');
  }
  function round1(n) { return Math.round(n * 100) / 100; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function asciiAt(b, p, len) {
    var s = '';
    for (var i = 0; i < len && p + i < b.length; i++) s += String.fromCharCode(b[p + i]);
    return s;
  }

  // ============================================================
  // Очистка (без перекодирования)
  // ============================================================
  function stripJpeg(b) {
    var segs = jpegSegments(b);
    var parts = [new Uint8Array([0xFF, 0xD8])];
    segs.forEach(function (s) {
      if (s.scan) { parts.push(b.subarray(s.start, s.end)); return; }
      var m = s.marker;
      // выбрасываем APP1 (Exif/XMP), APP3–APP15, COM. APP0 (JFIF) и APP2 (ICC) — оставляем
      if (m === 0xE1 || (m >= 0xE3 && m <= 0xEF) || m === 0xFE) return;
      parts.push(b.subarray(s.start, s.end));
    });
    return concat(parts);
  }

  function stripPng(b) {
    var drop = { tEXt: 1, iTXt: 1, zTXt: 1, eXIf: 1, tIME: 1 };
    var parts = [b.subarray(0, 8)];
    pngChunks(b).forEach(function (c) {
      if (drop[c.type]) return;
      parts.push(b.subarray(c.start, c.end));
    });
    return concat(parts);
  }

  function stripWebp(b) {
    var drop = { 'EXIF': 1, 'XMP ': 1 };
    var kept = [];
    riffChunks(b).forEach(function (c) {
      if (drop[c.type]) return;
      kept.push(b.subarray(c.start, c.end));
    });
    var size = 4;
    kept.forEach(function (k) { size += k.length; });
    var head = new Uint8Array(12);
    head.set([0x52, 0x49, 0x46, 0x46]);                       // RIFF
    new DataView(head.buffer).setUint32(4, size, true);
    head.set([0x57, 0x45, 0x42, 0x50], 8);                    // WEBP
    return concat([head].concat(kept));
  }

  function concat(parts) {
    var total = 0;
    parts.forEach(function (p) { total += p.length; });
    var out = new Uint8Array(total), o = 0;
    parts.forEach(function (p) { out.set(p, o); o += p.length; });
    return out;
  }

  // перекодирование с применением поворота
  function bakeRotation(it) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var o = it.meta.orientation, w = img.naturalWidth, h = img.naturalHeight;
        var swap = o >= 5 && o <= 8;
        var cv = document.createElement('canvas');
        cv.width = swap ? h : w;
        cv.height = swap ? w : h;
        var ctx = cv.getContext('2d');
        switch (o) {
          case 2: ctx.translate(w, 0); ctx.scale(-1, 1); break;
          case 3: ctx.translate(w, h); ctx.rotate(Math.PI); break;
          case 4: ctx.translate(0, h); ctx.scale(1, -1); break;
          case 5: ctx.rotate(0.5 * Math.PI); ctx.scale(1, -1); break;
          case 6: ctx.rotate(0.5 * Math.PI); ctx.translate(0, -h); break;
          case 7: ctx.rotate(0.5 * Math.PI); ctx.translate(w, -h); ctx.scale(-1, 1); break;
          case 8: ctx.rotate(-0.5 * Math.PI); ctx.translate(-w, 0); break;
        }
        ctx.drawImage(img, 0, 0);
        var mime = it.kind === 'png' ? 'image/png' : (it.kind === 'webp' ? 'image/webp' : 'image/jpeg');
        cv.toBlob(function (blob) {
          if (!blob) { reject(new Error(t_ex('reencodeFailed'))); return; }
          blob.arrayBuffer().then(function (buf) { resolve(new Uint8Array(buf)); });
        }, mime, 0.95);
      };
      img.onerror = function () { reject(new Error(t_ex('imageOpenFailed'))); };
      img.src = it.thumbUrl;
    });
  }

  function makeClean(it) {
    if (it.clean) return Promise.resolve(it.clean);
    var needRotate = chkRotate.checked && it.meta.orientation > 1;
    var p = needRotate
      ? bakeRotation(it)
      : Promise.resolve(
          it.kind === 'jpeg' ? stripJpeg(it.bytes)
          : it.kind === 'png' ? stripPng(it.bytes)
          : stripWebp(it.bytes)
        );
    return p.then(function (bytes) {
      it.clean = { bytes: bytes, reencoded: needRotate };
      return it.clean;
    });
  }

  // ============================================================
  // Разметка
  // ============================================================
  function buildRow(it) {
    var row = document.createElement('div');
    row.className = 'exif-row';
    row.innerHTML =
      '<div class="exif-row-head">' +
        '<img class="exif-thumb" alt="">' +
        '<div class="exif-row-info">' +
          '<div class="exif-row-name"></div>' +
          '<div class="exif-row-meta"></div>' +
          '<div class="exif-badges"></div>' +
        '</div>' +
        '<button class="exif-toggle" type="button">' + t_ex('dataBtn') + '</button>' +
        '<button class="exif-dl" type="button">' + t_ex('downloadClean') + '</button>' +
        '<button class="exif-del" type="button" title="' + t_ex('removeFromList') + '">✕</button>' +
      '</div>' +
      '<div class="exif-details"></div>';

    row.querySelector('.exif-thumb').src = it.thumbUrl;
    row.querySelector('.exif-row-name').textContent = it.file.name;

    row.querySelector('.exif-del').addEventListener('click', function () {
      items = items.filter(function (x) { return x.id !== it.id; });
      if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl);
      row.remove();
      if (!items.length) { stage.classList.remove('show'); dropzone.style.display = ''; }
      render();
    });

    row.querySelector('.exif-toggle').addEventListener('click', function () {
      row.classList.toggle('open');
      this.textContent = row.classList.contains('open') ? t_ex('hideBtn') : t_ex('dataBtn');
    });

    row.querySelector('.exif-dl').addEventListener('click', function () {
      if (it.status !== 'ok') return;
      makeClean(it).then(function (c) {
        downloadBlob(new Blob([c.bytes], { type: mimeOf(it) }), it.baseName + '-clean.' + it.ext);
      }).catch(function (e) { showToast(e.message || t_ex('processingError')); });
    });

    it.rowEl = row;
    updateRow(it, row);
    return row;
  }

  function updateRow(it, rowRef) {
    var row = rowRef || it.rowEl;
    if (!row) return;
    row.classList.toggle('is-err', it.status === 'err');
    var meta = row.querySelector('.exif-row-meta');
    var badges = row.querySelector('.exif-badges');
    var dl = row.querySelector('.exif-dl');
    var tg = row.querySelector('.exif-toggle');
    var details = row.querySelector('.exif-details');

    if (it.status === 'work') {
      meta.textContent = t_ex('reading');
      dl.disabled = true; tg.disabled = true;
      badges.innerHTML = '';
      return;
    }
    if (it.status === 'err') {
      meta.textContent = t_ex('errorPrefix')(it.error);
      dl.disabled = true; tg.disabled = true;
      badges.innerHTML = '';
      return;
    }

    dl.disabled = false;
    tg.disabled = it.meta.count === 0;
    meta.textContent = fmtSize(it.file.size) + ' · ' + it.kind.toUpperCase() + ' · ' +
      (it.meta.count ? t_ex('fieldsFound')(it.meta.count) : t_ex('noneFound'));

    var bs = [];
    if (it.meta.gps) bs.push('<span class="exif-badge exif-badge--warn">' + t_ex('badgeGps') + '</span>');
    if (it.meta.count === 0) bs.push('<span class="exif-badge exif-badge--ok">' + t_ex('badgeClean') + '</span>');
    if (it.meta.orientation > 1) {
      bs.push('<span class="exif-badge exif-badge--info">' +
        t_ex('badgeOrientation')(ORIENT[it.meta.orientation] || it.meta.orientation) + '</span>');
    }
    if (chkRotate.checked && it.meta.orientation > 1) {
      bs.push('<span class="exif-badge exif-badge--info">' + t_ex('badgeWillReencode') + '</span>');
    }
    badges.innerHTML = bs.join('');

    details.innerHTML = renderDetails(it);
  }

  function renderDetails(it) {
    if (!it.meta.count) return '<div class="exif-empty">' + t_ex('noMetaMsg') + '</div>';
    var html = it.meta.groups.map(function (g) {
      return '<div class="exif-group">' +
        '<div class="exif-group-title">' + escapeHtml(g.title) + '</div>' +
        g.rows.map(function (r) {
          return '<div class="exif-tr"><span class="exif-tn">' + escapeHtml(r.name) + '</span>' +
                 '<span class="exif-tv">' + escapeHtml(r.value) + '</span></div>';
        }).join('') +
      '</div>';
    }).join('');

    if (it.meta.gps) {
      var lat = it.meta.gps.lat, lon = it.meta.gps.lon;
      var mapHref = L_EX === 'ru'
        ? 'https://yandex.ru/maps/?pt=' + lon.toFixed(6) + ',' + lat.toFixed(6) + '&z=15&l=map'
        : t_ex('mapHost') + lat.toFixed(6) + ',' + lon.toFixed(6);
      html += '<a class="exif-map" target="_blank" rel="noopener noreferrer" href="' + mapHref + '">' + t_ex('openOnMap') + '</a>';
    }
    return html;
  }

  // ---------- Итоги и ZIP ----------
  function render() {
    var ok = items.filter(function (x) { return x.status === 'ok'; });
    var gps = ok.filter(function (x) { return x.meta.gps; }).length;
    var work = items.filter(function (x) { return x.status === 'work'; }).length;

    var parts = [t_ex('filesCount')(items.length)];
    if (work) parts.push(t_ex('reading2')(work));
    if (gps) parts.push(t_ex('withGps')(gps));
    summaryEl.textContent = parts.join(' · ');

    btnZip.disabled = ok.length === 0;
    btnZip.textContent = ok.length > 1
      ? t_ex('zipMultiBtn')(ok.length)
      : t_ex('zipSingleBtn');
  }

  btnZip.addEventListener('click', function () {
    var ok = items.filter(function (x) { return x.status === 'ok'; });
    if (!ok.length) return;
    btnZip.disabled = true;
    var used = {};
    Promise.all(ok.map(function (it) { return makeClean(it); })).then(function (cleans) {
      var files = ok.map(function (it, i) {
        var name = it.baseName + '.' + it.ext;
        if (used[name]) name = it.baseName + '-' + (++used[it.baseName]) + '.' + it.ext;
        else { used[name] = 1; used[it.baseName] = 1; }
        return { name: name, bytes: cleans[i].bytes };
      });
      downloadBlob(buildZip(files), 'images-clean.zip');
    }).catch(function (e) {
      showToast(e.message || t_ex('processingError'));
    }).then(function () { render(); });
  });

  // ============================================================
  // ZIP (store)
  // ============================================================
  function crc32(bytes) {
    var c, table = crc32.t || (crc32.t = (function () {
      var t = [];
      for (var n = 0; n < 256; n++) {
        c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        t[n] = c >>> 0;
      }
      return t;
    })());
    c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = table[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function strBytesUtf8(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
    var a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xFF;
    return a;
  }

  function buildZip(files) {
    var chunks = [], central = [], offset = 0;
    files.forEach(function (f) {
      var nameB = strBytesUtf8(f.name);
      var crc = crc32(f.bytes), size = f.bytes.length;

      var lh = new Uint8Array(30 + nameB.length);
      var dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true);
      dv.setUint16(10, 0, true);
      dv.setUint16(12, 0, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, size, true);
      dv.setUint32(22, size, true);
      dv.setUint16(26, nameB.length, true);
      dv.setUint16(28, 0, true);
      lh.set(nameB, 30);
      chunks.push(lh, f.bytes);

      var ch = new Uint8Array(46 + nameB.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameB.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameB, 46);
      central.push(ch);

      offset += lh.length + size;
    });

    var centralSize = central.reduce(function (s, c) { return s + c.length; }, 0);
    var end = new Uint8Array(22);
    var ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(chunks.concat(central, [end]), { type: 'application/zip' });
  }

  // ---------- Утилиты ----------
  function mimeOf(it) {
    return it.kind === 'png' ? 'image/png' : it.kind === 'webp' ? 'image/webp' : 'image/jpeg';
  }
  function downloadBlob(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function fmtSize(bytes) {
    if (bytes < 1024) return bytes + ' ' + t_ex('bytesUnit');
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ' + t_ex('kbUnit');
    return (bytes / 1024 / 1024).toFixed(2) + ' ' + t_ex('mbUnit');
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3000);
  }

  render();
})();
