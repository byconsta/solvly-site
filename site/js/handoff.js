// ============================================================
// ЭСТАФЕТА ФАЙЛОВ между инструментами.
//
// Задача: результат одного инструмента отдать следующему, не заставляя
// человека скачивать файл и заново выбирать его на диске.
// Работает это только потому, что вся обработка у нас локальная —
// готовый файл уже лежит в памяти браузера.
//
// Как устроено, и почему именно так:
//
//  1. Ловим момент сохранения. Все инструменты сохраняют через
//     a.download + a.click(), но 19 из 39 НЕ добавляют ссылку в DOM,
//     поэтому обычный слушатель на document их не увидит: click() на
//     оторванном узле никуда не всплывает. Патчим сам метод click у
//     HTMLAnchorElement — так перехватываются все, без правок в 99 страницах.
//
//  2. Достаём Blob. Патчим URL.createObjectURL и запоминаем соответствие
//     url -> blob. Это надёжнее, чем fetch(blobUrl): половина инструментов
//     делает revokeObjectURL через секунду-полторы после клика.
//
//  3. Переносим между страницами через IndexedDB: sessionStorage не годится,
//     туда влезает около 5 МБ, а видео и PDF бывают куда крупнее.
//
//  4. Отдаём принимающему инструменту через DataTransfer: подкладываем File
//     в его <input type="file"> и посылаем событие change — то же самое,
//     что происходит при обычном выборе файла, поэтому чужой код правок
//     не требует.
// ============================================================

(function () {
  'use strict';

  if (window.__solvlyHandoff) return;
  window.__solvlyHandoff = true;

  var L_HO = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  // n — объект {ru,en,es}: имя инструмента на трёх языках, показывается
  // в кнопках панели «отправить дальше» и в баннере «файл с прошлого шага».
  var TARGETS = [
    {u:"img-merge.html",n:{ru:"Объединить картинки",en:"Merge Images",es:"Combinar imágenes",uk:"Об’єднати картинки"},i:"🧩",x:["avif","bmp","gif","jpeg","jpg","png","webp"]},
    {u:"pdf-to-images.html",n:{ru:"PDF в картинки",en:"PDF to Images",es:"PDF a imágenes",uk:"PDF у картинки"},i:"🖼️",x:["pdf"]},
    {u:"audio-trim.html",n:{ru:"Обрезать аудио",en:"Trim Audio",es:"Cortar audio",uk:"Обрізати аудіо"},i:"✂️",x:["aac","flac","m4a","mp3","oga","ogg","opus","wav"]},
    {u:"base64-image.html",n:{ru:"Base64 ↔ картинка",en:"Base64 ↔ Image",es:"Base64 ↔ imagen",uk:"Base64 ↔ зображення"},i:"🔀",x:["avif","bmp","gif","jpeg","jpg","png","svg","webp"]},
    {u:"bg-remove.html",n:{ru:"Удаление фона с фото",en:"Background Remover",es:"Quitar fondo de foto",uk:"Видалення фону з фото"},i:"🖼️",x:["jpeg","jpg","png","webp"]},
    {u:"compress-pdf.html",n:{ru:"Сжать PDF",en:"Compress PDF",es:"Comprimir PDF",uk:"Стиснути PDF"},i:"🗜️",x:["pdf"]},
    {u:"compress-to-size.html",n:{ru:"Сжать фото до размера",en:"Compress Photo to Target Size",es:"Comprimir foto a un tamaño exacto",uk:"Стиснути фото до розміру"},i:"🗜️",x:["bmp","jpeg","jpg","png","webp"]},
    {u:"csv-json.html",n:{ru:"CSV ↔ JSON конвертор",en:"CSV ↔ JSON Converter",es:"Conversor CSV ↔ JSON",uk:"CSV ↔ JSON конвертер"},i:"🔄",x:["csv","json","tsv","txt"]},
    {u:"data-viz.html",n:{ru:"Визуализация данных",en:"Data Visualization",es:"Visualización de Datos",uk:"Візуалізація даних"},i:"📊",x:["csv","json","tsv","txt","xls","xlsx"]},
    {u:"exif.html",n:{ru:"EXIF: просмотр и удаление",en:"EXIF: View & Remove",es:"EXIF: ver y eliminar",uk:"EXIF: перегляд і видалення"},i:"🕵️",x:["jpeg","jpg","png","webp"]},
    {u:"favicon-generator.html",n:{ru:"Генератор favicon",en:"Favicon Generator",es:"Generador de favicon",uk:"Генератор favicon"},i:"⭐",x:["avif","bmp","gif","jpeg","jpg","png","svg","webp"]},
    {u:"heic-to-jpg.html",n:{ru:"HEIC → JPG",en:"HEIC → JPG",es:"HEIC → JPG",uk:"HEIC → JPG"},i:"📷",x:["heic","heif"]},
    {u:"img-annotate.html",n:{ru:"Пометки на фото",en:"Photo Annotator",es:"Anotar fotos",uk:"Позначки на фото"},i:"✏️",x:["avif","bmp","gif","jpeg","jpg","png","webp"]},
    {u:"img-compress.html",n:{ru:"Сжатие изображений",en:"Image Compressor",es:"Comprimir imágenes",uk:"Стиснення зображень"},i:"🗜️",x:["jpeg","jpg","png","webp"]},
    {u:"img-convert.html",n:{ru:"Конвертор изображений",en:"Image Converter",es:"Convertidor de imágenes",uk:"Конвертер зображень"},i:"🔄",x:["avif","bmp","gif","jpeg","jpg","png","svg","webp"]},
    {u:"img-crop.html",n:{ru:"Обрезка изображения (crop)",en:"Image Crop",es:"Recortar imagen",uk:"Обрізання зображення (crop)"},i:"✂️",x:["jpeg","jpg","png","webp"]},
    {u:"img-resize.html",n:{ru:"Изменение размера фото",en:"Resize Photo",es:"Redimensionar foto",uk:"Зміна розміру фото"},i:"📐",x:["avif","bmp","gif","jpeg","jpg","png","svg","webp"]},
    {u:"img-rotate.html",n:{ru:"Повернуть фото",en:"Rotate Photo",es:"Girar foto",uk:"Повернути фото"},i:"🔄",x:["avif","bmp","gif","jpeg","jpg","png","svg","webp"]},
    {u:"img-to-pdf.html",n:{ru:"Картинки в PDF",en:"Images to PDF",es:"Imágenes a PDF",uk:"Картинки у PDF"},i:"🖼️",x:["jpeg","jpg","png","webp"]},
    {u:"img-to-svg.html",n:{ru:"Изображение в вектор SVG",en:"Image to SVG Vector",es:"Imagen a vector SVG",uk:"Зображення у вектор SVG"},i:"✏️",x:["bmp","gif","jpeg","jpg","png","webp"]},
    {u:"img-to-text.html",n:{ru:"Картинка в текст (OCR)",en:"Image to Text (OCR)",es:"Imagen a texto (OCR)",uk:"Зображення в текст (OCR)"},i:"🔍",x:["avif","bmp","gif","jpeg","jpg","pdf","png","svg","webp"]},
    {u:"img-upscale.html",n:{ru:"Апскейл изображения",en:"Image Upscaler",es:"Aumentar resolución de imagen",uk:"Апскейл зображення"},i:"🔍",x:["jpeg","jpg","png","webp"]},
    {u:"img-watermark.html",n:{ru:"Водяной знак на фото",en:"Photo Watermark",es:"Marca de agua en foto",uk:"Водяний знак на фото"},i:"💦",x:["jpeg","jpg","png","svg","webp"]},
    {u:"pdf-merge.html",n:{ru:"Объединить PDF",en:"Merge PDF",es:"Combinar PDF",uk:"Об’єднати PDF"},i:"📎",x:["pdf"]},
    {u:"pdf-page-numbers.html",n:{ru:"Нумерация страниц PDF",en:"PDF Page Numbers",es:"Numerar páginas de PDF",uk:"Нумерація сторінок PDF"},i:"🔢",x:["pdf"]},
    {u:"pdf-redact.html",n:{ru:"Затереть данные в PDF",en:"Redact PDF",es:"Tachar datos en PDF",uk:"Приховати дані в PDF"},i:"🖍️",x:["pdf"]},
    {u:"pdf-rotate.html",n:{ru:"Повернуть PDF",en:"Rotate PDF",es:"Girar PDF",uk:"Повернути PDF"},i:"🔄",x:["pdf"]},
    {u:"pdf-split.html",n:{ru:"Разделить PDF",en:"Split PDF",es:"Dividir PDF",uk:"Розділити PDF"},i:"✂️",x:["pdf"]},
    {u:"pdf-to-text.html",n:{ru:"PDF в текст",en:"PDF to Text",es:"PDF a texto",uk:"PDF у текст"},i:"📄",x:["pdf"]},
    {u:"pdf-unlock.html",n:{ru:"Снять пароль с PDF",en:"Unlock PDF",es:"Quitar contraseña a PDF",uk:"Зняти пароль з PDF"},i:"🔓",x:["pdf"]},
    {u:"pdf-watermark.html",n:{ru:"Водяной знак на PDF",en:"PDF Watermark",es:"Marca de agua en PDF",uk:"Водяний знак на PDF"},i:"💧",x:["pdf"]},
    {u:"photo-id.html",n:{ru:"Фото на документы",en:"ID Photo Maker",es:"Foto para documentos",uk:"Фото на документи"},i:"🪪",x:["jpeg","jpg","png","webp"]},
    {u:"qr-scan.html",n:{ru:"Сканер QR-кода",en:"QR Code Scanner",es:"Escáner de código QR",uk:"Сканер QR-коду"},i:"🔍",x:["avif","bmp","gif","jpeg","jpg","png","webp"]},
    {u:"sign-pdf.html",n:{ru:"Подписать PDF",en:"Sign PDF",es:"Firmar PDF",uk:"Підписати PDF"},i:"✍️",x:["pdf"]},
    {u:"transcribe.html",n:{ru:"Речь в текст",en:"Speech to Text",es:"Voz a texto",uk:"Мовлення в текст"},i:"🎙️",x:["m4a","mkv","mov","mp3","mp4","ogg","opus","wav","webm"]},
    {u:"ttf-to-woff.html",n:{ru:"TTF в WOFF (шрифты)",en:"TTF to WOFF (fonts)",es:"TTF a WOFF (fuentes)",uk:"TTF у WOFF (шрифти)"},i:"🔤",x:["otf","ttf"]},
    {u:"video-convert.html",n:{ru:"Конвертор видео",en:"Video Converter",es:"Convertidor de video",uk:"Конвертер відео"},i:"🎬",x:["avi","gif","m4v","mkv","mov","mp4","webm"]},
    {u:"video-mute.html",n:{ru:"Убрать звук из видео",en:"Remove Audio from Video",es:"Quitar audio de video",uk:"Прибрати звук з відео"},i:"🔇",x:["avi","m4v","mkv","mov","mp4","webm"]},
    {u:"video-to-audio.html",n:{ru:"Извлечь звук из видео",en:"Extract Audio from Video",es:"Extraer audio de video",uk:"Витягти звук з відео"},i:"🎵",x:["avi","m4v","mkv","mov","mp4","webm"]},
    {u:"video-to-gif.html",n:{ru:"Видео в GIF",en:"Video to GIF",es:"Video a GIF",uk:"Відео в GIF"},i:"🎞️",x:["avi","m4v","mkv","mov","mp4","webm"]},
    {u:"video-trim.html",n:{ru:"Обрезать видео",en:"Trim Video",es:"Cortar video",uk:"Обрізати відео"},i:"✂️",x:["avi","m4v","mkv","mov","mp4","webm"]},
    {u:"viewer.html",n:{ru:"Открыть файл (просмотр)",en:"Open File (Viewer)",es:"Abrir archivo (visor)",uk:"Відкрити файл (перегляд)"},i:"📂",x:["bmp","csv","docx","gif","jpeg","jpg","json","md","pdf","png","svg","tsv","txt","webp","xls","xlsx","xml"]},
    {u:"encrypt.html",n:{ru:"Зашифровать файл",en:"Encrypt File",es:"Cifrar archivo",uk:"Зашифрувати файл"},i:"🔐",x:["pdf","jpg","jpeg","png","docx","xlsx","zip","txt","mp4","mp3","csv","json"]}
  ];

  function nameOf(t) {
    if (t.n && typeof t.n === 'object') return t.n[L_HO] || t.n.ru;
    return t.n;
  }

  var T_HO = {
    ru: {
      fileSaved: 'Файл сохранён',
      sendNext: 'Отправить дальше без повторной загрузки:',
      close: 'Закрыть',
      transferFailed: 'Не удалось передать файл — сохраните его и загрузите вручную.',
      fromPrevStep: 'Файл из предыдущего шага',
      use: 'Использовать',
      skip: 'Не нужно',
      fromLabel: function (name) { return ' · из «' + name + '»'; },
      injectFailed: 'Не удалось подставить файл автоматически',
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
    en: {
      fileSaved: 'File saved',
      sendNext: 'Send it to another tool without re-uploading:',
      close: 'Close',
      transferFailed: "Couldn't pass the file along — save it and upload manually.",
      fromPrevStep: 'File from the previous step',
      use: 'Use it',
      skip: 'No thanks',
      fromLabel: function (name) { return ' · from "' + name + '"'; },
      injectFailed: "Couldn't insert the file automatically",
      b: 'B', kb: 'KB', mb: 'MB',
    },
    es: {
      fileSaved: 'Archivo guardado',
      sendNext: 'Envíalo a otra herramienta sin volver a subirlo:',
      close: 'Cerrar',
      transferFailed: 'No se pudo pasar el archivo — guárdalo y súbelo manualmente.',
      fromPrevStep: 'Archivo del paso anterior',
      use: 'Usar',
      skip: 'No hace falta',
      fromLabel: function (name) { return ' · de «' + name + '»'; },
      injectFailed: 'No se pudo insertar el archivo automáticamente',
      b: 'B', kb: 'KB', mb: 'MB',
    },
    uk: {
      fileSaved: 'Файл збережено',
      sendNext: 'Надіслати далі без повторного завантаження:',
      close: 'Закрити',
      transferFailed: 'Не вдалося передати файл — збережіть його та завантажте вручну.',
      fromPrevStep: 'Файл з попереднього кроку',
      use: 'Використати',
      skip: 'Не потрібно',
      fromLabel: function (name) { return ' · із «' + name + '»'; },
      injectFailed: 'Не вдалося підставити файл автоматично',
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
  };
  function t_ho(key) {
    var dict = T_HO[L_HO] || T_HO.ru;
    var v = dict[key];
    return v !== undefined ? v : T_HO.ru[key];
  }

  // Отдаём таблицу наружу: приём файла на главной (dropzone.js) должен знать,
  // какие инструменты и какие форматы принимают. Держать второй такой список
  // означало бы чинить его отдельно при каждом новом инструменте.
  window.SolvlyHandoff = window.SolvlyHandoff || {};
  window.SolvlyHandoff.targets = TARGETS;

  var DB = 'solvly-handoff', STORE = 'files', KEY = 'pending';
  var MAX_BYTES = 300 * 1024 * 1024;      // выше этого браузер и сам начнёт спотыкаться
  var TTL = 30 * 60 * 1000;               // получас: дольше держать чужой файл незачем
  var SKIP_EXT = ['zip', '7z', 'rar', 'tar', 'gz'];

  var blobs = [];                          // последние url -> blob
  var current = null;                      // последний сохранённый файл
  var page = location.pathname.split('/').pop() || 'index.html';

  // ---------- 1. запоминаем blob'ы ----------
  // Патчим, только если метод вообще есть: иначе наша обёртка сама станет
  // единственной реализацией и уронит всё, что рассчитывает на createObjectURL.
  var origCreate = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
    ? URL.createObjectURL : null;
  if (origCreate) {
    URL.createObjectURL = function (obj) {
      var url = origCreate.apply(URL, arguments);
      try {
        if (obj instanceof Blob) {
          blobs.push({ url: url, blob: obj });
          if (blobs.length > 25) blobs.shift();
        }
      } catch (e) {}
      return url;
    };
  }

  function findBlob(url) {
    for (var i = blobs.length - 1; i >= 0; i--) if (blobs[i].url === url) return blobs[i].blob;
    return null;
  }

  // ---------- 2. перехватываем сохранение ----------
  var origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    try {
      var name = this.getAttribute('download');
      var href = this.getAttribute('href') || '';
      if (name && href.indexOf('blob:') === 0) {
        var blob = findBlob(href);
        if (blob) setTimeout(function () { offer(blob, name); }, 60);
      }
    } catch (e) {}
    return origClick.apply(this, arguments);
  };

  function extOf(name) {
    var m = /\.([a-z0-9]+)$/i.exec(name || '');
    return m ? m[1].toLowerCase() : '';
  }

  function targetsFor(ext) {
    return TARGETS.filter(function (t) {
      return t.u !== page && t.x.indexOf(ext) !== -1;
    });
  }

  // ---------- 3. панель «отправить дальше» ----------
  function offer(blob, name) {
    var ext = extOf(name);
    if (SKIP_EXT.indexOf(ext) !== -1) return;
    if (blob.size > MAX_BYTES) return;
    var list = targetsFor(ext);
    if (!list.length) return;

    current = { blob: blob, name: name };
    render(list, name, blob.size);
  }

  function render(list, name, size) {
    close();
    var bar = document.createElement('div');
    bar.className = 'sv-ho';
    bar.innerHTML =
      '<div class="sv-ho-in">' +
        '<div class="sv-ho-txt">' +
          '<b>' + t_ho('fileSaved') + '</b>' +
          '<span class="sv-ho-file"></span>' +
        '</div>' +
        '<div class="sv-ho-mid">' + t_ho('sendNext') + '</div>' +
        '<div class="sv-ho-list"></div>' +
        '<button class="sv-ho-x" type="button" aria-label="' + t_ho('close') + '">✕</button>' +
      '</div>';
    bar.querySelector('.sv-ho-file').textContent = name + ' · ' + fmt(size);

    var wrap = bar.querySelector('.sv-ho-list');
    list.slice(0, 6).forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sv-ho-btn';
      b.innerHTML = '<span>' + t.i + '</span>' + escapeHtml(nameOf(t));
      b.addEventListener('click', function () { sendTo(t); });
      wrap.appendChild(b);
    });

    bar.querySelector('.sv-ho-x').addEventListener('click', close);
    document.body.appendChild(bar);
    requestAnimationFrame(function () { bar.classList.add('show'); });
  }

  function close() {
    var old = document.querySelector('.sv-ho');
    if (old) old.remove();
  }

  function sendTo(target) {
    if (!current) return;
    save({
      name: current.name,
      // size и type сохраняем отдельно: после переноса через хранилище
      // у восстановленного Blob эти поля не всегда на месте
      size: current.blob.size,
      type: current.blob.type || '',
      blob: current.blob,
      to: target.u,
      from: document.title.split('—')[0].trim(),
      ts: Date.now()
    }).then(function () {
      location.href = target.u;
    }).catch(function () {
      alert(t_ho('transferFailed'));
    });
  }

  // ---------- IndexedDB ----------
  function db() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () {
        if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE);
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }

  function save(rec) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(rec, KEY);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function load() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction(STORE, 'readonly');
        var q = tx.objectStore(STORE).get(KEY);
        q.onsuccess = function () { res(q.result || null); };
        q.onerror = function () { rej(q.error); };
      });
    }).catch(function () { return null; });
  }

  function drop() {
    return db().then(function (d) {
      var tx = d.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(KEY);
    }).catch(function () {});
  }

  // ---------- 4. приём файла ----------
  function checkIncoming() {
    load().then(function (rec) {
      if (!rec) return;
      if (rec.to !== page || Date.now() - rec.ts > TTL) { drop(); return; }
      if (!rec.blob) { drop(); return; }   // запись побилась — молча выбрасываем
      showIncoming(rec);
    });
  }

  function showIncoming(rec) {
    var box = document.createElement('div');
    box.className = 'sv-in';
    box.innerHTML =
      '<div class="sv-in-i">📥</div>' +
      '<div class="sv-in-t">' +
        '<b>' + t_ho('fromPrevStep') + '</b>' +
        '<span class="sv-in-f"></span>' +
      '</div>' +
      '<button class="sv-in-go" type="button">' + t_ho('use') + '</button>' +
      '<button class="sv-in-no" type="button">' + t_ho('skip') + '</button>';
    box.querySelector('.sv-in-f').textContent =
      rec.name + ' · ' + fmt(rec.size || (rec.blob && rec.blob.size) || 0) +
      (rec.from ? t_ho('fromLabel')(rec.from) : '');

    box.querySelector('.sv-in-go').addEventListener('click', function () {
      if (inject(rec)) { box.remove(); drop(); }
      else {
        box.querySelector('.sv-in-t b').textContent = t_ho('injectFailed');
        box.querySelector('.sv-in-go').style.display = 'none';
      }
    });
    box.querySelector('.sv-in-no').addEventListener('click', function () { box.remove(); drop(); });

    placeBanner(box);
  }

  // У страниц разная обёртка инструмента: у большинства .converter,
  // у bg-remove — .upload-zone. Если не нашли ни одной, ставим сразу после
  // заголовка, а не в начало body: иначе баннер оказывается выше шапки сайта.
  function placeBanner(box) {
    var host = document.querySelector('.converter, .upload-zone');
    if (host) { host.insertBefore(box, host.firstChild); return; }
    var hero = document.querySelector('.tool-hero');
    if (hero && hero.parentNode) { hero.parentNode.insertBefore(box, hero.nextSibling); return; }
    document.body.insertBefore(box, document.body.firstChild);
  }

  function inject(rec) {
    var input = pickInput(rec.name);
    if (!input || typeof DataTransfer === 'undefined') return false;
    try {
      var file = new File([rec.blob], rec.name, {
        type: rec.type || rec.blob.type || 'application/octet-stream',
        lastModified: Date.now()
      });
      var dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Полей загрузки на странице может быть несколько (например, у водяного
  // знака отдельно фото и отдельно логотип). Выбираем то, чей accept реально
  // принимает наше расширение, и лишь в крайнем случае — первое попавшееся.
  function pickInput(name) {
    var ext = extOf(name);
    var inputs = [].slice.call(document.querySelectorAll('input[type="file"]'));
    if (!inputs.length) return null;
    for (var i = 0; i < inputs.length; i++) {
      var acc = (inputs[i].getAttribute('accept') || '').toLowerCase();
      if (acc && acc.indexOf('.' + ext) !== -1) return inputs[i];
    }
    for (var j = 0; j < inputs.length; j++) {
      var a2 = (inputs[j].getAttribute('accept') || '').toLowerCase();
      if (a2 && (a2.indexOf('/' + ext) !== -1 || a2.indexOf('/*') !== -1)) return inputs[j];
    }
    return inputs[0];
  }

  // ---------- утилиты ----------
  function fmt(b) {
    if (b < 1024) return b + ' ' + t_ho('b');
    if (b < 1048576) return (b / 1024).toFixed(0) + ' ' + t_ho('kb');
    return (b / 1048576).toFixed(1) + ' ' + t_ho('mb');
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // ---------- стили ----------
  var css = document.createElement('style');
  css.textContent = [
    '.sv-ho{position:fixed;left:0;right:0;bottom:0;z-index:9000;transform:translateY(110%);',
    'transition:transform .28s cubic-bezier(.2,.8,.3,1);background:#fff;',
    'border-top:1.5px solid var(--border,#E2E8F0);box-shadow:0 -6px 26px rgba(15,23,42,.13)}',
    '.sv-ho.show{transform:none}',
    '.sv-ho-in{max-width:900px;margin:0 auto;padding:14px 20px;display:flex;align-items:center;',
    'gap:14px;flex-wrap:wrap;position:relative}',
    '.sv-ho-txt{display:flex;flex-direction:column;line-height:1.35}',
    '.sv-ho-txt b{font-size:13.5px;color:var(--text,#0F172A)}',
    '.sv-ho-file{font-size:12px;color:var(--muted,#64748B);max-width:230px;overflow:hidden;',
    'text-overflow:ellipsis;white-space:nowrap}',
    '.sv-ho-mid{font-size:12.5px;color:var(--muted,#64748B)}',
    '.sv-ho-list{display:flex;gap:7px;flex-wrap:wrap;flex:1}',
    '.sv-ho-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;font-family:inherit;',
    'font-size:12.5px;font-weight:700;color:var(--text,#0F172A);background:#fff;cursor:pointer;',
    'border:1.5px solid var(--border,#E2E8F0);border-radius:9px;transition:border-color .15s,background .15s}',
    '.sv-ho-btn:hover{border-color:var(--accent,#2563EB);background:var(--accent-light,#EFF6FF);',
    'color:var(--accent,#2563EB)}',
    '.sv-ho-x{position:absolute;top:8px;right:10px;width:26px;height:26px;font-size:12px;cursor:pointer;',
    'color:var(--muted,#64748B);background:transparent;border:none;border-radius:7px}',
    '.sv-ho-x:hover{background:var(--surface,#F1F5F9)}',
    '.sv-in{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:13px 16px;margin-bottom:16px;',
    'background:var(--accent-light,#EFF6FF);border:1.5px solid #BFDBFE;border-radius:14px}',
    '.sv-in-i{font-size:20px}',
    '.sv-in-t{display:flex;flex-direction:column;flex:1;min-width:170px;line-height:1.35}',
    '.sv-in-t b{font-size:13.5px;color:var(--text,#0F172A)}',
    '.sv-in-f{font-size:12px;color:var(--muted,#64748B)}',
    '.sv-in-go,.sv-in-no{padding:8px 15px;font-family:inherit;font-size:13px;font-weight:700;',
    'border-radius:9px;cursor:pointer}',
    '.sv-in-go{color:#fff;background:var(--accent,#2563EB);border:none}',
    '.sv-in-go:hover{background:#1D4ED8}',
    '.sv-in-no{color:var(--muted,#64748B);background:transparent;border:1.5px solid var(--border,#E2E8F0)}',
    '.sv-in-no:hover{background:#fff}',
    /* .toast инструментов живёт внизу по центру — панель бы его накрыла */
    'body:has(.sv-ho.show) .toast{bottom:104px}',
    '@media(max-width:640px){.sv-ho-mid{display:none}.sv-ho-in{padding:12px 14px;gap:10px}',
    '.sv-ho-list{width:100%}.sv-ho-btn{flex:1;justify-content:center}}'
  ].join('');
  document.head.appendChild(css);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkIncoming);
  } else {
    checkIncoming();
  }
})();
