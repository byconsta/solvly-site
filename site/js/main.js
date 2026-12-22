// ============================================================
// КАТЕГОРИИ — шпаргалка для новых инструментов:
//
//  text       — текст, редакторы, правописание, регистр,
//               транслит, счётчик, стемминг
//  images     — фото, изображения, фон, сжатие, конвертор,
//               изменение размера, векторизация, апскейл
//  video      — видео конверторы, обработка видео
//  numbers    — числа, калькуляторы, НДС, единицы, прописью
//  webmaster  — DNS, SSL, Whois, IP, OG, UTM, slug, punycode, ЯДиск
//  dev        — код, JSON, JWT, regex, хеши, timestamp, минификатор
//  design     — цвет, градиенты, палитры, конвертор цветов
//  generators — генераторы: пароли, QR, UUID, кубик, Lorem Ipsum
//  pdf        — извлечение текста из PDF, работа с PDF-документами
//  devices    — тест камеры и микрофона, проверка устройств
// ============================================================

const tools = [
  { name: { ru: "Обрезка изображения (crop)", en: "Image Crop", es: "Recortar imagen", uk: "Обрізання зображення (crop)" }, icon: "✂️", url: "img-crop.html", tags: "обрезка фото crop кадрировать instagram youtube квадрат image crop recortar imagen", cat: "images" },
  { name: { ru: "Пометки на фото", en: "Photo Annotator", es: "Anotar fotos", uk: "Позначки на фото" }, icon: "✏️", url: "img-annotate.html", tags: "нарисовать стрелку на фото обвести на картинке редактор скриншотов замазать данные подписать фото пейнт онлайн photo annotator anotar fotos", cat: "images" },
  { name: { ru: "Повернуть фото", en: "Rotate Photo", es: "Girar foto", uk: "Повернути фото" }, icon: "🔄", url: "img-rotate.html", tags: "повернуть фото поворот изображения отразить перевернуть картинку зеркально 90 градусов rotate photo girar foto", cat: "images" },
  { name: { ru: "Картинка в текст (OCR)", en: "Image to Text (OCR)", es: "Imagen a texto (OCR)", uk: "Зображення в текст (OCR)" }, icon: "🔍", url: "img-to-text.html", tags: "ocr распознавание текста фото картинка документ скан image to text ocr imagen a texto ocr", cat: "images" },
  { name: { ru: "Генератор команд yt-dlp", en: "yt-dlp Command Generator", es: "Generador de comandos yt-dlp", uk: "Генератор команд yt-dlp" }, icon: "⬇️", url: "ytdlp.html", tags: "yt-dlp команда скачать видео консоль терминал флаги ключи конструктор youtube yt dlp command generator generador de comandos yt dlp", cat: "video" },
  { name: { ru: "Конвертор видео", en: "Video Converter", es: "Convertidor de video", uk: "Конвертер відео" }, icon: "🎬", url: "video-convert.html", tags: "конвертор видео mp4 webm avi gif ffmpeg разрешение качество video converter convertidor de video", cat: "video" },
  { name: { ru: "Обрезать аудио и MP3", en: "Trim Audio & MP3", es: "Cortar audio y MP3", uk: "Обрізати аудіо та MP3" }, icon: "✂️", url: "audio-trim.html", tags: "обрезать mp3 аудио звук музыка рингтон вырезать фрагмент wav m4a flac trim audio mp3 cortar audio y mp3", cat: "video" },
  { name: { ru: "Обрезать видео", en: "Trim Video", es: "Cortar video", uk: "Обрізати відео" }, icon: "✂️", url: "video-trim.html", tags: "обрезать видео вырезать фрагмент нарезка trim по времени клип trim video cortar video", cat: "video" },
  { name: { ru: "Извлечь звук из видео", en: "Extract Audio from Video", es: "Extraer audio de video", uk: "Витягти звук з відео" }, icon: "🎵", url: "video-to-audio.html", tags: "извлечь звук из видео mp3 аудио дорожка вытащить wav m4a extract audio from video extraer audio de video", cat: "video" },
  { name: { ru: "Речь в текст (расшифровка)", en: "Speech to Text (Transcription)", es: "Voz a texto (transcripción)", uk: "Мовлення в текст (розшифровка)" }, icon: "🎙️", url: "transcribe.html", tags: "расшифровка аудио в текст транскрибация онлайн речь в текст субтитры srt из видео whisper диктофон интервью speech to text transcription voz a texto transcripcion", cat: "video" },
  { name: { ru: "Убрать звук из видео", en: "Remove Audio from Video", es: "Quitar audio de video", uk: "Прибрати звук з відео" }, icon: "🔇", url: "video-mute.html", tags: "убрать звук из видео удалить аудиодорожку без звука mute тишина remove audio from video quitar audio de video", cat: "video" },
  { name: { ru: "Видео в GIF", en: "Video to GIF", es: "Video a GIF", uk: "Відео в GIF" }, icon: "🎞️", url: "video-to-gif.html", tags: "видео в gif гифка анимация конвертер сделать гиф из видео video to gif video a gif", cat: "video" },
  { name: { ru: "Запись экрана", en: "Screen Recorder", es: "Grabar pantalla", uk: "Запис екрана" }, icon: "⏺️", url: "screen-record.html", tags: "запись экрана онлайн без программ со звуком микрофон скринкаст записать видео с экрана браузера screen recorder grabar pantalla", cat: "video" },
  { name: { ru: "Апскейл изображения", en: "Image Upscaler", es: "Aumentar resolución de imagen", uk: "Апскейл зображення" }, icon: "🔍", url: "img-upscale.html", tags: "апскейл увеличить фото ai upscale без потери качества image upscaler aumentar resolucion de imagen", cat: "images" },
  { name: { ru: "Изображение в вектор SVG", en: "Image to SVG Vector", es: "Imagen a vector SVG", uk: "Зображення у вектор SVG" }, icon: "✏️", url: "img-to-svg.html", tags: "векторизация svg конвертор png jpg в svg вектор image to svg vector imagen a vector svg", cat: "images" },
  { name: { ru: "Удаление фона с фото", en: "Background Remover", es: "Quitar fondo de foto", uk: "Видалення фону з фото" }, icon: "🖼️", url: "bg-remove.html", tags: "фон удалить фото картинка ai remove background background remover quitar fondo de foto", cat: "images" },
  { name: { ru: "Объединить картинки", en: "Merge Images", es: "Combinar imágenes", uk: "Об’єднати картинки" }, icon: "🧩", url: "img-merge.html", tags: "объединить картинки склеить фото соединить изображения коллаж скриншоты сетка merge images combinar imagenes", cat: "images" },
  { name: { ru: "Конвертор изображений", en: "Image Converter", es: "Convertidor de imágenes", uk: "Конвертер зображень" }, icon: "🔄", url: "img-convert.html", tags: "конвертор изображений jpg png webp фото формат image converter convertidor de imagenes", cat: "images" },
  { name: { ru: "HEIC → JPG", en: "HEIC → JPG", es: "HEIC → JPG", uk: "HEIC → JPG" }, icon: "📷", url: "heic-to-jpg.html", tags: "heic jpg конвертер фото айфон iphone heif в jpg png открыть heic heic jpg heic jpg", cat: "images" },
  { name: { ru: "EXIF: просмотр и удаление", en: "EXIF: View & Remove", es: "EXIF: ver y eliminar", uk: "EXIF: перегляд і видалення" }, icon: "🕵️", url: "exif.html", tags: "exif метаданные фото удалить геолокацию gps координаты снимка очистить exif jpg png webp приватность exif view remove exif ver y eliminar", cat: "images" },
  { name: { ru: "Генератор штрихкодов", en: "Barcode Generator", es: "Generador de códigos de barras", uk: "Генератор штрихкодів" }, icon: "▮", url: "barcode.html", tags: "штрихкод ean-13 ean-8 upc code 128 генератор svg контрольная цифра товар склад barcode generator generador de codigos de barras", cat: "generators" },
  { name: { ru: "Конструктор резюме", en: "Resume Builder", es: "Creador de currículum", uk: "Конструктор резюме" }, icon: "📄", url: "resume.html", tags: "резюме составить онлайн pdf бесплатно шаблон работа cv вакансия анкета resume builder creador de curriculum", cat: "generators" },
  { name: { ru: "Фото на документы", en: "ID Photo Maker", es: "Foto para documentos", uk: "Фото на документи" }, icon: "🪪", url: "photo-id.html", tags: "фото на документы 3х4 фото на визу грин карта dv лотерея загранпаспорт шенген 35х45 51х51 600x600 фото на паспорт id photo maker foto para documentos", cat: "images" },
  { name: { ru: "Base64 ↔ картинка", en: "Base64 ↔ Image", es: "Base64 ↔ imagen", uk: "Base64 ↔ зображення" }, icon: "🔀", url: "base64-image.html", tags: "base64 картинка изображение data uri конвертор декодировать закодировать base64 image base64 imagen", cat: "images" },
  { name: { ru: "Генератор favicon", en: "Favicon Generator", es: "Generador de favicon", uk: "Генератор favicon" }, icon: "⭐", url: "favicon-generator.html", tags: "favicon генератор иконка сайта ico apple touch icon картинка favicon generator generador de favicon", cat: "images" },
  { name: { ru: "Сжатие изображений", en: "Image Compressor", es: "Comprimir imágenes", uk: "Стиснення зображень" }, icon: "🗜️", url: "img-compress.html", tags: "сжатие изображений jpg png webp уменьшить размер фото image compressor comprimir imagenes", cat: "images" },
  { name: { ru: "Сжать фото до размера", en: "Compress Photo to Target Size", es: "Comprimir foto a un tamaño exacto", uk: "Стиснути фото до розміру" }, icon: "🗜️", url: "compress-to-size.html", tags: "сжать фото до 200 кб уменьшить вес фото госуслуги сжать jpg до 1 мб точный размер в килобайтах compress photo to target size comprimir foto a un tamano exacto", cat: "images" },
  { name: { ru: "Водяной знак на фото", en: "Photo Watermark", es: "Marca de agua en foto", uk: "Водяний знак на фото" }, icon: "💦", url: "img-watermark.html", tags: "водяной знак на фото надпись логотип на изображение watermark подпись photo watermark marca de agua en foto", cat: "images" },
  { name: { ru: "Изменение размера фото", en: "Resize Photo", es: "Redimensionar foto", uk: "Зміна розміру фото" }, icon: "📐", url: "img-resize.html", tags: "изменить размер фото пиксели масштаб resize resize photo redimensionar foto", cat: "images" },
  { name: { ru: "Сравнение текстов (diff)", en: "Text Compare (Diff)", es: "Comparar textos (diff)", uk: "Порівняння текстів (diff)" }, icon: "🔀", url: "text-diff.html", tags: "сравнение текстов diff различия до после версии text compare diff comparar textos diff", cat: "text" },
  { name: { ru: "Переводчик текста", en: "Text Translator", es: "Traductor de texto", uk: "Перекладач тексту" }, icon: "🌐", url: "translate.html", tags: "переводчик онлайн перевод текста бесплатно быстро без регистрации английский на русский перевести письмо сообщение локальный переводчик text translator traductor de texto", cat: "text" },
  { name: { ru: "Сортировка строк", en: "Sort Lines", es: "Ordenar líneas", uk: "Сортування рядків" }, icon: "🔤", url: "sort-lines.html", tags: "сортировка строк дубликаты удалить повторы список алфавит sort lines ordenar lineas", cat: "text" },
  { name: { ru: "Перевод раскладки", en: "Fix Keyboard Layout", es: "Corregir distribución de teclado", uk: "Виправлення розкладки" }, icon: "⌨️", url: "perevod-raskladki.html", tags: "раскладка текст клавиатура fix keyboard layout corregir distribucion de teclado", cat: "text" },
  { name: { ru: "Переводчик на транслит", en: "Transliteration", es: "Transliteración", uk: "Транслітерація тексту" }, icon: "🔤", url: "translit.html", tags: "транслит текст латиница transliteration transliteracion", cat: "text" },
  { name: { ru: "Стемминг текста", en: "Text Stemming", es: "Stemming de texto", uk: "Стемінг тексту" }, icon: "📝", url: "stemming.html", tags: "сео текст анализ text stemming stemming de texto", cat: "text" },
  { name: { ru: "Перевод регистра текста", en: "Text Case Converter", es: "Convertidor de mayúsculas/minúsculas", uk: "Зміна регістру тексту" }, icon: "🔡", url: "text-case.html", tags: "регистр текста заглавные строчные каждое слово чередование text case converter convertidor de mayusculas minusculas", cat: "text" },
  { name: { ru: "Очистка текста", en: "Text Cleaner", es: "Limpiador de texto", uk: "Очищення тексту" }, icon: "🧹", url: "text-cleaner.html", tags: "очистка текста убрать html теги лишние пробелы невидимые символы переносы text cleaner limpiador de texto", cat: "text" },
  { name: { ru: "Типограф", en: "Typography Fixer", es: "Corrector tipográfico", uk: "Типограф" }, icon: "«»", url: "typograf.html", tags: "типограф кавычки ёлочки тире неразрывный пробел типографика текста typography fixer corrector tipografico", cat: "text" },
  { name: { ru: "Редактор текста", en: "Text Editor", es: "Editor de texto", uk: "Редактор тексту" }, icon: "✏️", url: "editor.html", tags: "редактор текста wysiwyg форматирование жирный курсив html text editor editor de texto", cat: "text" },
  { name: { ru: "Проверка правописания", en: "Spell Checker", es: "Corrector ortográfico", uk: "Перевірка правопису" }, icon: "✍️", url: "spellcheck.html", tags: "правописание орфография ошибки текст спеллчекер spell checker corrector ortografico", cat: "text" },
  { name: { ru: "Подсчёт знаков и слов", en: "Character & Word Counter", es: "Contador de caracteres y palabras", uk: "Підрахунок знаків і слів" }, icon: "🔢", url: "counter.html", tags: "знаки слова символы счётчик текст копирайтинг character word counter contador de caracteres y palabras", cat: "text" },
  { name: { ru: "Калькулятор ИМТ", en: "BMI Calculator", es: "Calculadora de IMC", uk: "Калькулятор ІМТ" }, icon: "⚖️", url: "bmi.html", tags: "имт bmi индекс массы тела вес рост калькулятор bmi calculator calculadora de imc", cat: "numbers" },
  { name: { ru: "Кредитный калькулятор", en: "Loan Calculator", es: "Calculadora de préstamos", uk: "Кредитний калькулятор" }, icon: "💳", url: "loan.html", tags: "кредитный калькулятор кредит ежемесячный платёж переплата аннуитет график погашения ставка loan calculator calculadora de prestamos", cat: "numbers" },
  { name: { ru: "Разница дат и возраст", en: "Date Difference & Age", es: "Diferencia de fechas y edad", uk: "Різниця дат і вік" }, icon: "📅", url: "date-diff.html", tags: "разница дат калькулятор возраста сколько дней между датами date difference age diferencia de fechas y edad", cat: "numbers" },
  { name: { ru: "Календарь и мировое время", en: "Calendar & World Time", es: "Calendario y hora mundial", uk: "Календар і світовий час" }, icon: "📅", url: "calendar.html", tags: "календарь дата время города мира события история calendar world time calendario y hora mundial", cat: "numbers" },
  { name: { ru: "Конвертор единиц измерения", en: "Unit Converter", es: "Convertidor de unidades", uk: "Конвертер одиниць виміру" }, icon: "📏", url: "units.html", tags: "единицы измерения км мили кг фунты температура длина вес unit converter convertidor de unidades", cat: "numbers" },
  { name: { ru: "Алко-конвертер", en: "Alcohol Converter", es: "Convertidor de alcohol", uk: "Алко-конвертер" }, icon: "🥃", url: "alcohol.html", tags: "алкоголь конвертер сколько водки в пиве спирт вино напитки эквивалент крепость alcohol converter convertidor de alcohol", cat: "numbers" },
  { name: { ru: "Размеры обуви", en: "Shoe Size Chart", es: "Tabla de tallas de calzado", uk: "Розміри взуття" }, icon: "👟", url: "shoe-size.html", tags: "размеры обуви таблица eu us uk см американский российский мужские женские детские shoe size chart tabla de tallas de calzado", cat: "numbers" },
  { name: { ru: "Размеры одежды", en: "Clothing Size Chart", es: "Tabla de tallas de ropa", uk: "Розміри одягу" }, icon: "👕", url: "clothing-size.html", tags: "размеры одежды таблица ru eu us s m l обхват груди талии носки шапки перчатки трусы платья юбки мужские женские детские clothing size chart tabla de tallas de ropa", cat: "numbers" },
  { name: { ru: "Размер бюстгальтера", en: "Bra Size Calculator", es: "Calculadora de talla de sujetador", uk: "Розмір бюстгальтера" }, icon: "👙", url: "bra-size.html", tags: "размер бюстгальтера калькулятор груди лифчик чашка обхват под грудью бра 75b bra size calculator calculadora de talla de sujetador", cat: "numbers" },
  { name: { ru: "Калькулятор пропорций", en: "Aspect Ratio Calculator", es: "Calculadora de relación de aspecto", uk: "Калькулятор пропорцій" }, icon: "📐", url: "aspect-ratio.html", tags: "пропорции соотношение сторон 16 9 размер изображения масштаб aspect ratio aspect ratio calculator calculadora de relacion de aspecto", cat: "numbers" },
  { name: { ru: "Калькулятор НДС", en: "VAT Calculator", es: "Calculadora de IVA", uk: "Калькулятор ПДВ" }, icon: "🧾", url: "vat.html", tags: "ндс калькулятор налог выделить начислить 20 10 процентов vat calculator calculadora de iva", cat: "numbers" },
  { name: { ru: "Число прописью", en: "Number to Words", es: "Número a palabras", uk: "Число прописом" }, icon: "💬", url: "number-to-words.html", tags: "число прописью сумма словами рубли копейки number to words numero a palabras", cat: "numbers" },
  { name: { ru: "Калькулятор", en: "Calculator", es: "Calculadora", uk: "Калькулятор" }, icon: "🧮", url: "calculator.html", tags: "калькулятор вычисления математика онлайн calculator calculadora", cat: "numbers" },
  { name: { ru: "Калькулятор чаевых и разделения счёта", en: "Tip & Bill Split Calculator", es: "Calculadora de propina y cuenta dividida", uk: "Калькулятор чайових і розподілу рахунку" }, icon: "🧾", url: "tip.html", tags: "чаевые калькулятор разделить счёт на компанию tip calculator split bill calculadora de propina dividir cuenta калькулятор чайових розділити рахунок", cat: "numbers" },
  { name: { ru: "НОД и НОК — калькулятор", en: "GCD & LCM Calculator", es: "Calculadora de MCD y MCM", uk: "НСД і НСК — калькулятор" }, icon: "🧮", url: "gcd.html", tags: "нод нок калькулятор наибольший общий делитель наименьшее общее кратное разложение на простые множители gcd lcm calculator prime factorization mcd mcm calculadora НСД НСК калькулятор", cat: "numbers" },
  { name: { ru: "Калькулятор калорий", en: "Calorie Calculator", es: "Calculadora de calorías", uk: "Калькулятор калорій" }, icon: "🥗", url: "calories.html", tags: "калории калькулятор суточная норма ккал bmr tdee calorie calculator daily calories calculadora de calorías калькулятор калорій добова норма", cat: "numbers" },
  { name: { ru: "Калькулятор возраста", en: "Age Calculator", es: "Calculadora de edad", uk: "Калькулятор віку" }, icon: "🎂", url: "age.html", tags: "возраст калькулятор сколько мне лет дней до дня рождения age calculator birthday calculadora de edad cumpleaños калькулятор віку скільки мені років", cat: "numbers" },
  { name: { ru: "Озвучка текста (синтез речи)", en: "Text to Speech", es: "Texto a voz", uk: "Озвучення тексту (синтез мовлення)" }, icon: "🔊", url: "tts.html", tags: "озвучка текста синтез речи текст в речь голос онлайн text to speech tts reader voice texto a voz lector voz озвучення тексту синтез мовлення текст у мовлення", cat: "text" },
  { name: { ru: "Азбука Морзе — переводчик", en: "Morse Code Translator", es: "Traductor de código Morse", uk: "Абетка Морзе — перекладач" }, icon: "📡", url: "morse.html", tags: "азбука морзе переводчик код морзе морзянка morse code translator converter audio código morse traductor азбука морзе перекладач", cat: "text" },
  { name: { ru: "Римские цифры — конвертер", en: "Roman Numerals Converter", es: "Conversor de números romanos", uk: "Римські цифри — конвертер" }, icon: "🏛️", url: "roman.html", tags: "римские цифры конвертер перевод арабские в римские roman numerals converter arabic to roman números romanos conversor римські цифри конвертер", cat: "numbers" },
  { name: { ru: "Markdown-редактор с предпросмотром", en: "Markdown Editor & Live Preview", es: "Editor Markdown con vista previa", uk: "Markdown-редактор з попереднім переглядом" }, icon: "📝", url: "markdown.html", tags: "markdown предпросмотр редактор md в html онлайн markdown preview editor md to html vista previa markdown редактор попередній перегляд", cat: "text" },
  { name: { ru: "Калькулятор сложных процентов", en: "Compound Interest Calculator", es: "Calculadora de interés compuesto", uk: "Калькулятор складних відсотків" }, icon: "📈", url: "compound.html", tags: "сложный процент калькулятор вклад капитализация накопления инвестиции compound interest calculator savings investment interés compuesto calculadora ahorro складний відсоток калькулятор вклад капіталізація накопичення", cat: "numbers" },
  { name: { ru: "Случайный выбор", en: "Random Picker", es: "Selector aleatorio", uk: "Випадковий вибір" }, icon: "🎰", url: "random.html", tags: "случайное число генератор случайных чисел выбрать случайно жеребьёвка рандом орёл решка монетка random number generator picker coin flip generador de números aleatorios elegir al azar cara o cruz генератор випадкових чисел жеребкування орел решка монетка", cat: "generators" },
  { name: { ru: "Таймер и секундомер", en: "Timer & Stopwatch", es: "Temporizador y cronómetro", uk: "Таймер і секундомір" }, icon: "⏱️", url: "timer.html", tags: "таймер секундомер помодоро pomodoro отсчёт времени обратный отсчёт timer stopwatch countdown temporizador cronómetro таймер секундомір помодоро зворотний відлік", cat: "numbers" },
  { name: { ru: "Калькулятор процентов", en: "Percentage Calculator", es: "Calculadora de porcentajes", uk: "Калькулятор відсотків" }, icon: "％", url: "percent.html", tags: "процент проценты калькулятор процентов от числа прибавить вычесть разница percent percentage calculator porcentaje calculadora відсотки калькулятор відсотків", cat: "numbers" },
  { name: { ru: "Проверка Open Graph", en: "Open Graph Checker", es: "Comprobador de Open Graph", uk: "Перевірка Open Graph" }, icon: "🔗", url: "og-preview.html", tags: "open graph og теги превью ссылки соцсети шейринг мета open graph checker comprobador de open graph", cat: "webmaster" },
  { name: { ru: "Сайт на разных экранах", en: "Site on Different Screens", es: "Sitio en distintas pantallas", uk: "Сайт на різних екранах" }, icon: "📱", url: "viewport.html", tags: "проверить адаптивность сайта как выглядит на телефоне разрешения экрана эмулятор устройств вёрстка site on different screens sitio en distintas pantallas", cat: "webmaster" },
  { name: { ru: "Генератор мета-тегов", en: "Meta Tags Generator", es: "Generador de meta tags", uk: "Генератор мета-тегів" }, icon: "🏷️", url: "meta-generator.html", tags: "мета теги генератор title description open graph twitter card seo сниппет meta tags generator generador de meta tags", cat: "webmaster" },
  { name: { ru: "DNS Lookup", en: "DNS Lookup", es: "Consulta DNS", uk: "DNS Lookup" }, icon: "🔍", url: "dns-lookup.html", tags: "dns lookup записи домен mx txt a aaaa ns проверка nslookup dns lookup consulta dns", cat: "webmaster" },
  { name: { ru: "Проверка в чёрных списках", en: "Blacklist Checker", es: "Comprobar listas negras", uk: "Перевірка в чорних списках" }, icon: "🚫", url: "blacklist-check.html", tags: "чёрный список blacklist dnsbl спам ip домен репутация письма не доходят spamhaus blacklist checker comprobar listas negras", cat: "webmaster" },
  { name: { ru: "Проверка почты: SPF, DKIM, DMARC", en: "Mail Check: SPF, DKIM, DMARC", es: "Comprobar correo: SPF, DKIM, DMARC", uk: "Перевірка пошти: SPF, DKIM, DMARC" }, icon: "📧", url: "mail-check.html", tags: "spf dkim dmarc почта письма спам подделка домен mx проверка записей mail check spf dkim dmarc comprobar correo spf dkim dmarc", cat: "webmaster" },
  { name: { ru: "Проверка SSL-сертификата", en: "SSL Certificate Checker", es: "Comprobador de certificado SSL", uk: "Перевірка SSL-сертифіката" }, icon: "🔒", url: "ssl-check.html", tags: "ssl сертификат проверка срок действия https tls издатель ssl certificate checker comprobador de certificado ssl", cat: "webmaster" },
  { name: { ru: "Проверка кода и ссылок", en: "Code & Link Scanner", es: "Escáner de código y enlaces", uk: "Перевірка коду та посилань" }, icon: "🛡️", url: "security-check.html", tags: "проверка кода вирусы вредоносный javascript обфускация base64 безопасность ссылка сайт malware code link scanner escaner de codigo y enlaces", cat: "webmaster" },
  { name: { ru: "HTTP-заголовки и редиректы", en: "HTTP Headers & Redirects", es: "Cabeceras HTTP y redirecciones", uk: "HTTP-заголовки та редиректи" }, icon: "📡", url: "http-headers.html", tags: "http заголовки редиректы код ответа сервера headers 301 302 http headers redirects cabeceras http y redirecciones", cat: "webmaster" },
  { name: { ru: "Определить CMS сайта", en: "Detect Site CMS", es: "Detectar CMS del sitio", uk: "Визначити CMS сайту" }, icon: "🔎", url: "cms-detect.html", tags: "определить cms движок сайта на чём сделан сайт wordpress битрикс tilda технологии сайта анализ detect site cms detectar cms del sitio", cat: "webmaster" },
  { name: { ru: "Парсер сайтов", en: "Website Parser", es: "Analizador de sitios web", uk: "Парсер сайтів" }, icon: "🕸️", url: "parser.html", tags: "парсер сайтов онлайн спарсить данные собрать ссылки со страницы извлечь таблицу css селектор выгрузка csv website parser analizador de sitios web", cat: "webmaster" },
  { name: { ru: "Доступность сайта", en: "Website Uptime Check", es: "Comprobar disponibilidad del sitio", uk: "Доступність сайту" }, icon: "🩺", url: "uptime.html", tags: "доступность сайта пинг время отклика трассировка ping is it down website uptime check comprobar disponibilidad del sitio", cat: "webmaster" },
  { name: { ru: "Проверка порта", en: "Port Checker", es: "Comprobador de puertos", uk: "Перевірка порту" }, icon: "🔌", url: "port-check.html", tags: "проверка порта открыт ли порт сервер справочник портов 443 22 3306 фаервол port checker comprobador de puertos", cat: "webmaster" },
  { name: { ru: "Whois домена", en: "Domain Whois", es: "Whois de dominio", uk: "Whois домену" }, icon: "📋", url: "whois.html", tags: "whois домен регистрация владелец дата истечения rdap регистратор domain whois whois de dominio", cat: "webmaster" },
  { name: { ru: "Мой IP и геолокация", en: "My IP & Geolocation", es: "Mi IP y geolocalización", uk: "Мій IP і геолокація" }, icon: "🌐", url: "ip-info.html", tags: "ip адрес геолокация провайдер страна город my ip geolocation mi ip y geolocalizacion", cat: "webmaster" },
  { name: { ru: "Калькулятор подсетей", en: "Subnet Calculator", es: "Calculadora de subredes", uk: "Калькулятор підмереж" }, icon: "🖧", url: "subnet-calculator.html", tags: "подсеть маска сети cidr ip broadcast диапазон хостов subnet калькулятор subnet calculator calculadora de subredes", cat: "webmaster" },
  { name: { ru: "Конвертор Unix Timestamp", en: "Unix Timestamp Converter", es: "Convertidor de Unix Timestamp", uk: "Конвертер Unix Timestamp" }, icon: "⏱️", url: "timestamp.html", tags: "timestamp unix дата конвертор epoch время unix timestamp converter convertidor de unix timestamp", cat: "dev" },
  { name: { ru: "Системы счисления", en: "Number Base Converter", es: "Convertidor de sistemas numéricos", uk: "Системи числення" }, icon: "🔢", url: "base-convert.html", tags: "система счисления двоичная hex bin dec oct шестнадцатеричная перевод number base converter convertidor de sistemas numericos", cat: "dev" },
  { name: { ru: "JWT декодер", en: "JWT Decoder", es: "Decodificador JWT", uk: "JWT декодер" }, icon: "🔓", url: "jwt-decoder.html", tags: "jwt декодер токен json web token decode payload header jwt decoder decodificador jwt", cat: "dev" },
  { name: { ru: "Тестер регулярных выражений", en: "Regex Tester", es: "Probador de expresiones regulares", uk: "Тестер регулярних виразів" }, icon: "🔎", url: "regex-tester.html", tags: "regex тестер регулярные выражения проверка паттерн regex tester probador de expresiones regulares", cat: "dev" },
  { name: { ru: "Генератор CSS градиентов", en: "CSS Gradient Generator", es: "Generador de gradientes CSS", uk: "Генератор CSS-градієнтів" }, icon: "🌈", url: "css-gradient.html", tags: "css градиент generator linear radial conic фон css gradient generator generador de gradientes css", cat: "design" },
  { name: { ru: "Визуализация данных", en: "Data Visualization", es: "Visualización de datos", uk: "Візуалізація даних" }, icon: "📊", url: "data-viz.html", tags: "визуализация данных диаграмма график csv json excel data visualization visualizacion de datos", cat: "dev" },
  { name: { ru: "Генератор URL-слагов", en: "URL Slug Generator", es: "Generador de slugs URL", uk: "Генератор URL-слагів" }, icon: "🔗", url: "slug.html", tags: "url slug транслит чпу seo адрес страницы url slug generator generador de slugs url", cat: "webmaster" },
  { name: { ru: "Конвертор цветов HEX RGB", en: "Color Converter HEX RGB", es: "Convertidor de colores HEX RGB", uk: "Конвертер кольорів HEX RGB" }, icon: "🖌️", url: "color-converter.html", tags: "цвет hex rgb cmyk hsl hsv конвертор color converter hex rgb convertidor de colores hex rgb", cat: "design" },
  { name: { ru: "Генератор цветовых палитр", en: "Color Palette Generator", es: "Generador de paletas de color", uk: "Генератор колірних палітр" }, icon: "🎨", url: "color-palette.html", tags: "цветовая палитра генератор цвета комплементарные монохромные color palette generator generador de paletas de color", cat: "design" },
  { name: { ru: "Проверка контраста", en: "Contrast Checker", es: "Comprobador de contraste", uk: "Перевірка контрасту" }, icon: "◐", url: "contrast-checker.html", tags: "контраст цветов wcag доступность читаемость текста aa aaa проверка contrast checker comprobador de contraste", cat: "design" },
  { name: { ru: "Генератор UTM-меток", en: "UTM Tag Generator", es: "Generador de etiquetas UTM", uk: "Генератор UTM-міток" }, icon: "📊", url: "utm.html", tags: "utm метки генератор ссылка аналитика google яндекс маркетинг utm tag generator generador de etiquetas utm", cat: "webmaster" },
  { name: { ru: "Генератор robots.txt", en: "robots.txt Generator", es: "Generador de robots.txt", uk: "Генератор robots.txt" }, icon: "🤖", url: "robots-generator.html", tags: "robots txt генератор создать индексация disallow sitemap вебмастер seo robots txt generator generador de robots txt", cat: "webmaster" },
  { name: { ru: "Генератор sitemap.xml", en: "sitemap.xml Generator", es: "Generador de sitemap.xml", uk: "Генератор sitemap.xml" }, icon: "🗺️", url: "sitemap-generator.html", tags: "sitemap карта сайта генератор xml индексация вебмастер seo sitemap xml generator generador de sitemap xml", cat: "webmaster" },
  { name: { ru: "CSS и JS минификатор", en: "CSS & JS Minifier", es: "Minificador de CSS y JS", uk: "Мінімізатор CSS та JS" }, icon: "⚡", url: "code-tools.html", tags: "css minify js minify css unminify js beautify минификатор css js minifier minificador de css y js", cat: "dev" },
  { name: { ru: "JSON Explorer", en: "JSON Explorer", es: "JSON Explorer", uk: "JSON Explorer" }, icon: "🌳", url: "json-explorer.html", tags: "json explorer дерево viewer просмотр структура json explorer json explorer", cat: "dev" },
  { name: { ru: "JSON инструменты", en: "JSON Tools", es: "Herramientas JSON", uk: "JSON-інструменти" }, icon: "{ }", url: "json-tools.html", tags: "json форматтер валидатор минификатор dto typescript php json tools herramientas json", cat: "dev" },
  { name: { ru: "CSV ↔ JSON конвертор", en: "CSV ↔ JSON Converter", es: "Convertidor CSV ↔ JSON", uk: "CSV ↔ JSON конвертер" }, icon: "🔄", url: "csv-json.html", tags: "csv json конвертор преобразовать таблица массив объектов csv json converter convertidor csv json", cat: "dev" },
  { name: { ru: "URL encode / decode", en: "URL Encode / Decode", es: "Codificar / decodificar URL", uk: "URL encode / decode" }, icon: "🔗", url: "url-encode.html", tags: "url encode decode кодирование ссылки percent encoding параметры url encode decode codificar decodificar url", cat: "dev" },
  { name: { ru: "camelCase / snake_case", en: "camelCase / snake_case", es: "camelCase / snake_case", uk: "camelCase / snake_case" }, icon: "🐍", url: "case-convert.html", tags: "camelcase snakecase kebabcase pascalcase регистр переменные именование camelcase snake_case camelcase snake_case", cat: "dev" },
  { name: { ru: "Cron-выражения", en: "Cron Expressions", es: "Expresiones Cron", uk: "Cron-вирази" }, icon: "⏰", url: "cron.html", tags: "cron crontab расписание задач планировщик расшифровка выражение cron expressions expresiones cron", cat: "dev" },
  { name: { ru: "MD5, SHA-1, SHA-256, Base64", en: "MD5, SHA-1, SHA-256, Base64", es: "MD5, SHA-1, SHA-256, Base64", uk: "MD5, SHA-1, SHA-256, Base64" }, icon: "🔐", url: "hash.html", tags: "md5 sha base64 хеш шифрование кодирование md5 sha 1 sha 256 base64 md5 sha 1 sha 256 base64", cat: "dev" },
  { name: { ru: "Зашифровать текст и файл", en: "Encrypt Text & Files", es: "Cifrar texto y archivos", uk: "Зашифрувати текст і файл" }, icon: "🔐", url: "encrypt.html", tags: "зашифровать текст паролем aes шифрование файла расшифровать защита паролем aes-256 онлайн encrypt text files cifrar texto y archivos", cat: "dev" },
  { name: { ru: "Передать файл напрямую", en: "Send File Directly", es: "Enviar archivo directamente", uk: "Передати файл напряму" }, icon: "📡", url: "share.html", tags: "передать файл напрямую отправить без загрузки на сервер p2p обмен файлами webrtc большой файл send file directly enviar archivo directamente", cat: "dev" },
  { name: { ru: "Архиватор ZIP и 7z", en: "ZIP & 7z Archiver", es: "Archivador ZIP y 7z", uk: "Архіватор ZIP та 7z" }, icon: "🗜️", url: "archiver.html", tags: "архиватор zip 7z создать распаковать архив пароль шифрование сжать файлы winrar 7zip онлайн zip 7z archiver archivador zip y 7z", cat: "dev" },
  { name: { ru: "TTF в WOFF (шрифты)", en: "TTF to WOFF (fonts)", es: "TTF a WOFF (fuentes)", uk: "TTF у WOFF (шрифти)" }, icon: "🔤", url: "ttf-to-woff.html", tags: "ttf в woff конвертер шрифтов otf woff font-face шрифт для сайта веб-шрифт ttf to woff fonts ttf a woff fuentes", cat: "dev" },
  { name: { ru: "SCSS в CSS", en: "SCSS to CSS", es: "SCSS a CSS", uk: "SCSS у CSS" }, icon: "🎨", url: "scss-to-css.html", tags: "scss в css компилятор sass препроцессор переменные миксины вложенность scss to css scss a css", cat: "dev" },
  { name: { ru: "Punycode конвертор", en: "Punycode Converter", es: "Convertidor Punycode", uk: "Punycode конвертер" }, icon: "🌐", url: "punycode.html", tags: "punycode домен конвертор punycode converter convertidor punycode", cat: "webmaster" },
  { name: { ru: "Скачать с Яндекс Диска", en: "Download from Yandex Disk", es: "Descargar de Yandex Disk", uk: "Завантажити з Яндекс Диска" }, icon: "☁️", url: "yadisk.html", tags: "яндекс диск скачать файлы публичная ссылка yandex disk download from yandex disk descargar de yandex disk", cat: "webmaster" },
  { name: { ru: "Бросить кубик", en: "Roll a Dice", es: "Lanzar un dado", uk: "Кинути кубик" }, icon: "🎲", url: "dice.html", tags: "кубик кости бросить dice игральные настольные игры roll a dice lanzar un dado", cat: "generators" },
  { name: { ru: "Lorem Ipsum (рыба)", en: "Lorem Ipsum Generator", es: "Generador de Lorem Ipsum", uk: "Lorem Ipsum (текст-«риба»)" }, icon: "📄", url: "lorem.html", tags: "lorem ipsum рыба текст заглушка генератор макет русский lorem ipsum generator generador de lorem ipsum", cat: "generators" },
  { name: { ru: "Генератор UUID/GUID", en: "UUID/GUID Generator", es: "Generador de UUID/GUID", uk: "Генератор UUID/GUID" }, icon: "🆔", url: "uuid.html", tags: "uuid guid генератор уникальный идентификатор v4 v1 uuid guid generator generador de uuid guid", cat: "generators" },
  { name: { ru: "Генератор ФИО", en: "Random Name Generator", es: "Generador de nombres", uk: "Генератор ПІБ" }, icon: "👤", url: "name-generator.html", tags: "генератор фио случайное фио фамилия имя отчество генератор имён и фамилий случайные имена тестовые данные random name generator fake name generator first last name generador de nombres nombres y apellidos aleatorios генератор піб випадкові імена і прізвища", cat: "generators" },
  { name: { ru: "Генератор QR-кодов", en: "QR Code Generator", es: "Generador de códigos QR", uk: "Генератор QR-кодів" }, icon: "📱", url: "qr.html", tags: "qr код генератор ссылка wifi телефон email svg png qr code generator generador de codigos qr", cat: "generators" },
  { name: { ru: "Сканер QR-кода", en: "QR Code Scanner", es: "Escáner de códigos QR", uk: "Сканер QR-коду" }, icon: "🔍", url: "qr-scan.html", tags: "сканер qr кода онлайн распознать qr с картинки прочитать qr код проверить ссылку фишинг куда ведёт qr code scanner escaner de codigos qr", cat: "generators" },
  { name: { ru: "Генератор паролей", en: "Password Generator", es: "Generador de contraseñas", uk: "Генератор паролів" }, icon: "🔑", url: "password.html", tags: "генератор паролей надёжный пароль случайный пароль password generator generador de contrasenas", cat: "generators" },
  { name: { ru: "Проверка пароля", en: "Password Strength Check", es: "Comprobar fortaleza de contraseña", uk: "Перевірка пароля" }, icon: "🛡️", url: "password-strength.html", tags: "проверка пароля надёжность стойкость взлом время подбора безопасность password strength check comprobar fortaleza de contrasena", cat: "generators" },
  { name: { ru: "Решение уравнений", en: "Equation Solver", es: "Resolver ecuaciones", uk: "Розв’язання рівнянь" }, icon: "📐", url: "equations.html", tags: "решить квадратное уравнение дискриминант система линейных уравнений метод гаусса корни математика онлайн equation solver resolver ecuaciones", cat: "science" },
  { name: { ru: "ДНК и генетический код", en: "DNA & Genetic Code", es: "ADN y código genético", uk: "ДНК і генетичний код" }, icon: "🧬", url: "dna.html", tags: "комплементарная цепь днк транскрипция рнк таблица генетического кода трансляция белок биология кодоны gc состав dna genetic code adn y codigo genetico", cat: "science" },
  { name: { ru: "Уравнять реакцию", en: "Balance a Reaction", es: "Balancear ecuación química", uk: "Зрівняти реакцію" }, icon: "🧬", url: "balance.html", tags: "уравнять химическую реакцию расставить коэффициенты уравнение реакции овр химия онлайн balance a reaction balancear ecuacion quimica", cat: "science" },
  { name: { ru: "Молярная масса", en: "Molar Mass Calculator", es: "Calculadora de masa molar", uk: "Молярна маса" }, icon: "⚗️", url: "molar-mass.html", tags: "молярная масса онлайн рассчитать молекулярная масса вещества массовая доля элемента граммы в моли химия формула molar mass calculator calculadora de masa molar", cat: "science" },
  { name: { ru: "Физика: формулы и константы", en: "Physics: Formulas & Constants", es: "Física: fórmulas y constantes", uk: "Фізика: формули та константи" }, icon: "⚛️", url: "physics.html", tags: "физические константы формулы по физике закон ома кинетическая энергия постоянная планка ускорение свободного падения справочник physics formulas constants fisica formulas y constantes", cat: "science" },
  { name: { ru: "Таблица Менделеева", en: "Periodic Table", es: "Tabla periódica", uk: "Таблиця Менделєєва" }, icon: "🧪", url: "periodic-table.html", tags: "таблица менделеева периодическая система химические элементы атомная масса электронная конфигурация химия справочник periodic table tabla periodica", cat: "science" },
  { name: { ru: "2048", en: "2048", es: "2048", uk: "2048" }, icon: "🔢", url: "2048.html", tags: "2048 играть онлайн игра головоломка с плитками браузерная игра бесплатно без регистрации 2048 2048", cat: "games" },
  { name: { ru: "Змейка", en: "Snake", es: "Snake", uk: "Змійка" }, icon: "🐍", url: "snake.html", tags: "змейка играть онлайн игра snake классическая змейка браузерная игра бесплатно snake snake", cat: "games" },
  { name: { ru: "Тест камеры и микрофона", en: "Camera & Mic Test", es: "Prueba de cámara y micrófono", uk: "Тест камери та мікрофона" }, icon: "🎧", url: "device-test.html", tags: "тест камеры проверка микрофона веб-камера звук созвон zoom вебинар устройства camera mic test prueba de camara y microfono", cat: "devices" },
  { name: { ru: "Тест скорости печати", en: "Typing Speed Test", es: "Prueba de velocidad de escritura", uk: "Тест швидкості друку" }, icon: "⏱️", url: "typing-test.html", tags: "тест скорости печати клавиатурный тренажёр слепая печать знаков в минуту скорость набора текста typing speed test prueba de velocidad de escritura", cat: "devices" },
  { name: { ru: "Тест экрана", en: "Screen Test", es: "Prueba de pantalla", uk: "Тест екрана" }, icon: "🖥️", url: "screen-test.html", tags: "тест экрана битые пиксели монитор дисплей засветка проверка телефона матрица screen test prueba de pantalla", cat: "devices" },
  { name: { ru: "Проверка клавиатуры", en: "Keyboard Test", es: "Prueba de teclado", uk: "Перевірка клавіатури" }, icon: "⌨️", url: "keyboard-test.html", tags: "проверка клавиатуры онлайн тест клавиш не работает клавиша залипание проверить кнопки keyboard test keyboard test prueba de teclado", cat: "devices" },
  { name: { ru: "Информация о системе", en: "System Information", es: "Información del sistema", uk: "Інформація про систему" }, icon: "💻", url: "sysinfo.html", tags: "характеристики компьютера онлайн разрешение экрана частота обновления какая видеокарта сколько ядер заряд батареи отчёт system information informacion del sistema", cat: "devices" },
  { name: { ru: "PDF в картинки", en: "PDF to Images", es: "PDF a imágenes", uk: "PDF у картинки" }, icon: "🖼️", url: "pdf-to-images.html", tags: "pdf в jpg png картинки изображения страницы сохранить конвертер webp pdf to images pdf a imagenes", cat: "pdf" },
  { name: { ru: "PDF в текст", en: "PDF to Text", es: "PDF a texto", uk: "PDF у текст" }, icon: "📄", url: "pdf-to-text.html", tags: "pdf в текст извлечь текст из pdf конвертор txt скопировать распознать pdf to text pdf a texto", cat: "pdf" },
  { name: { ru: "Открыть файл (просмотр)", en: "Open File (Viewer)", es: "Abrir archivo (visor)", uk: "Відкрити файл (перегляд)" }, icon: "📂", url: "viewer.html", tags: "открыть docx онлайн открыть xlsx excel word без программ просмотр pdf чем открыть файл просмотрщик документов open file viewer abrir archivo visor", cat: "pdf" },
  { name: { ru: "Сжать PDF", en: "Compress PDF", es: "Comprimir PDF", uk: "Стиснути PDF" }, icon: "🗜️", url: "compress-pdf.html", tags: "сжать pdf уменьшить размер pdf compress вес файла сжатие пдф оптимизировать compress pdf comprimir pdf", cat: "pdf" },
  { name: { ru: "Объединить PDF", en: "Merge PDF", es: "Unir PDF", uk: "Об’єднати PDF" }, icon: "📎", url: "pdf-merge.html", tags: "объединить pdf склеить соединить merge собрать в один документ merge pdf unir pdf", cat: "pdf" },
  { name: { ru: "Картинки в PDF", en: "Images to PDF", es: "Imágenes a PDF", uk: "Картинки у PDF" }, icon: "🖼️", url: "img-to-pdf.html", tags: "картинки в pdf фото в pdf jpg png собрать объединить изображения в один документ сканы images to pdf imagenes a pdf", cat: "pdf" },
  { name: { ru: "Разделить PDF", en: "Split PDF", es: "Dividir PDF", uk: "Розділити PDF" }, icon: "✂️", url: "pdf-split.html", tags: "разделить pdf разбить на страницы split извлечь страницы вырезать split pdf dividir pdf", cat: "pdf" },
  { name: { ru: "Снять пароль с PDF", en: "Remove PDF Password", es: "Quitar contraseña de PDF", uk: "Зняти пароль з PDF" }, icon: "🔓", url: "pdf-unlock.html", tags: "снять пароль pdf убрать защиту разблокировать unlock ограничения печать remove pdf password quitar contrasena de pdf", cat: "pdf" },
  { name: { ru: "Затереть данные в PDF", en: "Redact Data in PDF", es: "Ocultar datos en PDF", uk: "Приховати дані в PDF" }, icon: "🖍️", url: "pdf-redact.html", tags: "затереть данные в pdf скрыть текст закрасить конфиденциальные данные удалить паспорт из документа редактирование redact data in pdf ocultar datos en pdf", cat: "pdf" },
  { name: { ru: "Подписать PDF", en: "Sign PDF", es: "Firmar PDF", uk: "Підписати PDF" }, icon: "✍️", url: "sign-pdf.html", tags: "подписать pdf онлайн поставить подпись в документе без принтера факсимиле подпись договор дата sign pdf firmar pdf", cat: "pdf" },
  { name: { ru: "Повернуть PDF", en: "Rotate PDF", es: "Girar PDF", uk: "Повернути PDF" }, icon: "🔄", url: "pdf-rotate.html", tags: "повернуть pdf развернуть страницы поворот перевернуть скан rotate rotate pdf girar pdf", cat: "pdf" },
  { name: { ru: "Нумерация страниц PDF", en: "PDF Page Numbers", es: "Numerar páginas de PDF", uk: "Нумерація сторінок PDF" }, icon: "🔢", url: "pdf-page-numbers.html", tags: "нумерация страниц pdf проставить номера пронумеровать колонтитул pdf page numbers numerar paginas de pdf", cat: "pdf" },
  { name: { ru: "Водяной знак на PDF", en: "PDF Watermark", es: "Marca de agua en PDF", uk: "Водяний знак на PDF" }, icon: "💧", url: "pdf-watermark.html", tags: "водяной знак pdf надпись копия образец watermark защита документа pdf watermark marca de agua en pdf", cat: "pdf" },
];

const CATS = [
  { id: 'all',        label: { ru: 'Все',                 en: 'All',                  es: 'Todas', uk: 'Усі' } },
  { id: 'text',       label: { ru: '📝 Текст',             en: '📝 Text',               es: '📝 Texto', uk: '📝 Текст' } },
  { id: 'images',     label: { ru: '🖼 Изображения',       en: '🖼 Images',             es: '🖼 Imágenes', uk: '🖼 Зображення' } },
  { id: 'video',      label: { ru: '🎬 Видео и аудио',     en: '🎬 Video & Audio',      es: '🎬 Video y audio', uk: '🎬 Відео та аудіо' } },
  { id: 'pdf',        label: { ru: '📄 PDF',               en: '📄 PDF',                es: '📄 PDF', uk: '📄 PDF' } },
  { id: 'numbers',    label: { ru: '🔢 Числа',             en: '🔢 Numbers',            es: '🔢 Números', uk: '🔢 Числа' } },
  { id: 'webmaster',  label: { ru: '🌐 Вебмастер',         en: '🌐 Webmaster',          es: '🌐 Webmaster', uk: '🌐 Вебмайстер' } },
  { id: 'dev',        label: { ru: '💻 Разработчикам',     en: '💻 Developers',         es: '💻 Desarrolladores', uk: '💻 Розробникам' } },
  { id: 'design',     label: { ru: '🎨 Дизайн',            en: '🎨 Design',             es: '🎨 Diseño', uk: '🎨 Дизайн' } },
  { id: 'generators', label: { ru: '🎲 Генераторы',        en: '🎲 Generators',         es: '🎲 Generadores', uk: '🎲 Генератори' } },
  { id: 'science',    label: { ru: '🔬 Науки',             en: '🔬 Science',            es: '🔬 Ciencia', uk: '🔬 Науки' } },
  { id: 'games',      label: { ru: '🎮 Игры',              en: '🎮 Games',              es: '🎮 Juegos', uk: '🎮 Ігри' } },
  { id: 'devices',    label: { ru: '🎧 Устройства',        en: '🎧 Devices',            es: '🎧 Dispositivos', uk: '🎧 Пристрої' } },
];

// Язык страницы: приходит из i18n.js, который подключён раньше main.js.
// Запасной вариант — на случай, если main.js когда-нибудь подключат без него.
const MAIN_LANG = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
const MAIN_LANG_META = (typeof SOLVLY_LANG_META !== 'undefined') ? SOLVLY_LANG_META : {
  ru: { prefix: '/' }, en: { prefix: '/en/' }, es: { prefix: '/es/' }, uk: { prefix: '/uk/' },
};
const MAIN_TRANSLATED = (typeof SOLVLY_TRANSLATED_PAGES !== 'undefined') ? SOLVLY_TRANSLATED_PAGES : ['index'];
// Есть ли перевод страницы на язык: у украинского свой список (см. i18n.js).
const MAIN_IS_TRANSLATED = (typeof solvlyIsTranslated === 'function')
  ? solvlyIsTranslated
  : function (lang, slug) { return lang === 'ru' || MAIN_TRANSLATED.indexOf(slug) !== -1; };
const MAIN_CARD_FREE = (typeof solvlyT === 'function') ? solvlyT('cardFree') : 'Бесплатно';

function localized(field) {
  if (field && typeof field === 'object') return field[MAIN_LANG] || field.ru;
  return field;
}

// Куда ведёт карточка: если для этого инструмента уже есть перевод на
// текущий язык — ссылка на его версию, иначе — на русский оригинал
// (страница ещё не переведена, но так лучше, чем 404).
function toolHref(t) {
  if (/^https?:\/\//.test(t.url)) return t.url;
  const slug = toolSlug(t);
  if (MAIN_LANG === 'ru') return '/' + t.url;
  if (MAIN_IS_TRANSLATED(MAIN_LANG, slug)) return MAIN_LANG_META[MAIN_LANG].prefix + t.url;
  return '/' + t.url;
}

const grid        = document.getElementById('grid');
const searchInput = document.getElementById('search');
const countEl     = document.getElementById('count');
const noResults   = document.getElementById('no-results');

let currentCat = 'all';
let currentSearch = '';

// Выбранный раздел хранится в адресе (#cat=pdf), чтобы при смене языка
// фильтр не сбрасывался: переключатель языка подставляет этот хвост в свои
// ссылки (см. solvlySyncLangHash в components.js). id разделов одинаковы
// на всех языках, поэтому один и тот же хвост подходит и для ru, и для en, и для es.
(function restoreCatFromHash() {
  const m = /^#cat=([\w-]+)$/.exec(location.hash);
  if (m && CATS.some(c => c.id === m[1])) currentCat = m[1];
})();

function saveCatToHash() {
  try {
    const base = location.pathname + location.search;
    history.replaceState(null, '', currentCat === 'all' ? base : base + '#cat=' + currentCat);
  } catch (e) { /* адресная строка недоступна — фильтр просто не запомнится */ }
  if (typeof window.solvlySyncLangHash === 'function') window.solvlySyncLangHash();
}

function renderFilters() {
  const wrap = document.getElementById('cat-filters');
  if (!wrap) return;
  wrap.innerHTML = CATS.map(c => `
    <button class="cat-filter${c.id === currentCat ? ' active' : ''}" data-cat="${c.id}">
      ${localized(c.label)}
    </button>
  `).join('');

  wrap.querySelectorAll('.cat-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      currentCat = btn.dataset.cat;
      searchInput.value = '';
      currentSearch = '';
      saveCatToHash();
      renderFilters();
      renderTools();
      toggleExtraBlocks();
    });
  });
}

function pluralize(n) {
  if (MAIN_LANG === 'en') return n === 1 ? 'tool' : 'tools';
  if (MAIN_LANG === 'es') return n === 1 ? 'herramienta' : 'herramientas';
  if (MAIN_LANG === 'uk') {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return 'інструментів';
    if (b === 1) return 'інструмент';
    if (b >= 2 && b <= 4) return 'інструменти';
    return 'інструментів';
  }
  if (n === 1) return 'инструмент';
  if (n >= 2 && n <= 4) return 'инструмента';
  return 'инструментов';
}

function pluralizeGames(n) {
  if (MAIN_LANG === 'en') return n === 1 ? 'game' : 'games';
  if (MAIN_LANG === 'es') return n === 1 ? 'juego' : 'juegos';
  if (MAIN_LANG === 'uk') {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return 'ігор';
    if (b === 1) return 'гра';
    if (b >= 2 && b <= 4) return 'гри';
    return 'ігор';
  }
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return 'игр';
  if (b === 1) return 'игра';
  if (b >= 2 && b <= 4) return 'игры';
  return 'игр';
}

function renderTools() {
  let list = tools;
  if (currentCat !== 'all') list = list.filter(t => t.cat === currentCat);
  if (currentSearch) list = list.filter(t =>
    localized(t.name).toLowerCase().includes(currentSearch) ||
    t.tags.toLowerCase().includes(currentSearch)
  );

  grid.innerHTML = '';

  if (list.length === 0) {
    noResults.style.display = 'block';
    countEl.textContent = currentCat === 'games' ? `0 ${pluralizeGames(0)}` : `0 ${pluralize(0)}`;
    return;
  }

  noResults.style.display = 'none';
  countEl.textContent = currentCat === 'games'
    ? `${list.length} ${pluralizeGames(list.length)}`
    : `${list.length} ${pluralize(list.length)}`;

  list.forEach(t => {
    const a = document.createElement('a');
    a.className = 'card';
    a.href = toolHref(t);
    const isExternal = /^https?:\/\//.test(t.url);
    if (isExternal) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    // трекинг клика: общий счётчик (PHP) + личная история (localStorage)
    a.addEventListener('click', () => { try { trackClick(t); } catch (e) {} });
    a.innerHTML = `
      <span class="card-badge">${MAIN_CARD_FREE}</span>
      <div class="card-icon">${t.icon}</div>
      <div class="card-body">
        <div class="card-name">${localized(t.name)}</div>
      </div>
      <span class="card-arrow">→</span>
    `;
    grid.appendChild(a);
  });
}

searchInput.addEventListener('input', () => {
  currentSearch = searchInput.value.toLowerCase().trim();
  if (currentSearch) {
    currentCat = 'all';
    saveCatToHash();
    renderFilters();
  }
  renderTools();
  toggleExtraBlocks();
});

// прячем «Популярное» и «Недавнее» во время поиска или фильтра по категории,
// чтобы они не оттесняли результаты вниз
function toggleExtraBlocks() {
  const hide = !!currentSearch || currentCat !== 'all';
  const pop = document.getElementById('popular-section');
  const rec = document.getElementById('recent-section');
  // показываем обратно только если в блоке реально есть карточки
  if (pop) {
    const hasCards = pop.querySelector('#popular-grid').children.length > 0;
    pop.style.display = (hide || !hasCards) ? 'none' : '';
  }
  if (rec) {
    const hasCards = rec.querySelector('#recent-grid').children.length > 0;
    rec.style.display = (hide || !hasCards) ? 'none' : '';
  }
}

// Игры в счётчик инструментов не входят: это развлечение, а не утилита.
// В своём разделе они при этом остаются и считаются как обычно.
const toolsCount = tools.filter(t => t.cat !== 'games').length;
document.getElementById('total-count').textContent = toolsCount;

// ============================================================
// ТРЕКИНГ КЛИКОВ + БЛОКИ «ПОПУЛЯРНОЕ» / «ВЫ НЕДАВНО СМОТРЕЛИ»
// ============================================================

// slug инструмента из url (loan.html → loan)
function toolSlug(t) { return (t.url || '').replace(/^.*\//, '').replace(/\.html$/, ''); }

function trackClick(t) {
  const slug = toolSlug(t);
  if (!slug) return;
  // 1) общий счётчик на сервере (не блокирует переход)
  try {
    const url = '/track.php?tool=' + encodeURIComponent(slug);
    if (navigator.sendBeacon) navigator.sendBeacon(url);
    else fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
  } catch (e) {}
  // 2) личная история в localStorage (последние открытые)
  try {
    const KEY = 'solvly_recent';
    let recent = JSON.parse(localStorage.getItem(KEY) || '[]');
    recent = recent.filter(s => s !== slug);   // убрать дубль
    recent.unshift(slug);                        // добавить в начало
    recent = recent.slice(0, 8);                 // максимум 8
    localStorage.setItem(KEY, JSON.stringify(recent));
  } catch (e) {}
}

// карточка для блоков (тот же вид, что в основной сетке)
function buildCard(t) {
  const a = document.createElement('a');
  a.className = 'card';
  a.href = toolHref(t);
  if (/^https?:\/\//.test(t.url)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  a.addEventListener('click', () => { try { trackClick(t); } catch (e) {} });
  a.innerHTML = `
    <span class="card-badge">${MAIN_CARD_FREE}</span>
    <div class="card-icon">${t.icon}</div>
    <div class="card-body"><div class="card-name">${localized(t.name)}</div></div>
    <span class="card-arrow">→</span>`;
  return a;
}

// найти инструмент по slug
function toolBySlug(slug) {
  return tools.find(t => toolSlug(t) === slug);
}

// БЛОК «Популярное» — топ по кликам с сервера
function renderPopular() {
  const section = document.getElementById('popular-section');
  const grid = document.getElementById('popular-grid');
  if (!section || !grid) return;

  fetch('/track.php')
    .then(r => r.json())
    .then(data => {
      if (!data || !data.ok || !Array.isArray(data.top) || data.top.length === 0) return;
      const items = data.top
        .map(x => toolBySlug(x.tool))
        .filter(Boolean)
        .slice(0, 8);
      if (items.length < 3) return;   // мало данных — не показываем
      grid.innerHTML = '';
      items.forEach(t => grid.appendChild(buildCard(t)));
      section.style.display = '';
      toggleExtraBlocks();   // если уже выбран раздел — блок остаётся скрытым
    })
    .catch(() => {});
}

// БЛОК «Вы недавно смотрели» — из localStorage
function renderRecent() {
  const section = document.getElementById('recent-section');
  const grid = document.getElementById('recent-grid');
  if (!section || !grid) return;
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem('solvly_recent') || '[]'); } catch (e) {}
  const items = recent.map(toolBySlug).filter(Boolean).slice(0, 8);
  if (items.length === 0) return;   // нет истории — блок скрыт
  grid.innerHTML = '';
  items.forEach(t => grid.appendChild(buildCard(t)));
  section.style.display = '';
  toggleExtraBlocks();
}

renderFilters();
renderTools();
renderPopular();
renderRecent();
toggleExtraBlocks();

