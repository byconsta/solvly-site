// ============================================================
// Приём файла на главной.
//
// Смысл: чтобы что-то сделать с файлом, сейчас нужно сначала догадаться,
// как называется нужный инструмент. Здесь наоборот — человек бросает файл
// на страницу, и сайт сам предлагает, что с ним можно сделать.
//
// Список инструментов НЕ дублируется: берётся из каталога main.js, который
// уже загружен на главной. Иначе при каждом новом инструменте пришлось бы
// править ещё и этот файл, и списки рано или поздно разъехались бы.
//
// Дальше файл кладётся в то же хранилище, которым пользуется эстафета
// между инструментами (handoff.js), и открывается нужная страница —
// там файл подставится сам.
// ============================================================

(function () {
  'use strict';

  // Работаем только на главной: у страниц инструментов свои зоны приёма
  if (!document.getElementById('grid')) return;

  var DB = 'solvly-handoff', STORE = 'files', KEY = 'pending';
  var MAX_BYTES = 300 * 1024 * 1024;

  var L_DZ = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  // Форматы, с которыми работает категория целиком
  var EXT_BY_CAT = {
    images: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'avif', 'svg', 'heic', 'heif', 'ico'],
    pdf:    ['pdf'],
    video:  ['mp4', 'webm', 'mov', 'mkv', 'avi', 'm4v', 'mp3', 'wav', 'm4a', 'ogg', 'opus'],
    text:   ['txt', 'md', 'srt'],
    dev:    ['json', 'xml', 'js', 'css', 'html', 'yml', 'yaml', 'sql'],
    numbers: []
  };

  // Ключи KIND стабильны на всех языках (используются как внутренние id
  // для подбора иконки); подписи берём из T_DZ.kindLabels по текущему языку.
  var KIND = {
    image: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'avif', 'svg', 'heic', 'heif', 'ico'],
    pdf: ['pdf'],
    video: ['mp4', 'webm', 'mov', 'mkv', 'avi', 'm4v'],
    audio: ['mp3', 'wav', 'm4a', 'ogg', 'opus', 'flac'],
    table: ['csv', 'tsv', 'xlsx', 'xls'],
    word: ['docx', 'doc'],
    font: ['ttf', 'otf', 'woff', 'woff2'],
    archive: ['zip', '7z', 'rar', 'tar', 'gz'],
    text: ['txt', 'md', 'json', 'xml', 'html', 'css', 'js', 'srt', 'log']
  };

  var T_DZ = {
    ru: {
      kindLabels: { image: 'Изображение', pdf: 'Документ PDF', video: 'Видео', audio: 'Аудио', table: 'Таблица', word: 'Документ Word', font: 'Шрифт', archive: 'Архив', text: 'Текст', file: 'Файл' },
      hintTitle: 'Отпустите файл',
      hintSub: 'Подберём инструменты, которые с ним работают',
      close: 'Закрыть',
      tooBig: 'Файл больше 300 МБ — браузер такой не потянет.',
      noTools: function (ext) { return 'Для файлов <b>.' + ext + '</b> подходящих инструментов не нашлось. Посмотрите каталог ниже — возможно, нужный есть, но принимает другой формат.'; },
      whatToDo: 'Что сделать с файлом?',
      transferFailed: 'Не удалось передать файл. Откройте инструмент и загрузите файл вручную.',
      homeLabel: 'Главная страница',
      tip: 'Перетащите файл сюда — подберём инструменты, которые с ним работают',
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
    en: {
      kindLabels: { image: 'Image', pdf: 'PDF document', video: 'Video', audio: 'Audio', table: 'Spreadsheet', word: 'Word document', font: 'Font', archive: 'Archive', text: 'Text', file: 'File' },
      hintTitle: 'Drop the file',
      hintSub: "We'll suggest tools that work with it",
      close: 'Close',
      tooBig: "The file is over 300 MB — the browser can't handle that.",
      noTools: function (ext) { return 'No suitable tools found for <b>.' + ext + '</b> files. Check the catalog below — there might be one that accepts a different format.'; },
      whatToDo: 'What do you want to do with the file?',
      transferFailed: "Couldn't pass the file along. Open the tool and upload the file manually.",
      homeLabel: 'Homepage',
      tip: "Drag a file here — we'll suggest tools that work with it",
      b: 'B', kb: 'KB', mb: 'MB',
    },
    es: {
      kindLabels: { image: 'Imagen', pdf: 'Documento PDF', video: 'Vídeo', audio: 'Audio', table: 'Hoja de cálculo', word: 'Documento Word', font: 'Fuente', archive: 'Archivo comprimido', text: 'Texto', file: 'Archivo' },
      hintTitle: 'Suelta el archivo',
      hintSub: 'Te sugeriremos herramientas que funcionan con él',
      close: 'Cerrar',
      tooBig: 'El archivo pesa más de 300 MB — el navegador no podrá con eso.',
      noTools: function (ext) { return 'No se encontraron herramientas adecuadas para archivos <b>.' + ext + '</b>. Consulta el catálogo de abajo — quizá haya una que acepte otro formato.'; },
      whatToDo: '¿Qué quieres hacer con el archivo?',
      transferFailed: 'No se pudo pasar el archivo. Abre la herramienta y súbelo manualmente.',
      homeLabel: 'Página principal',
      tip: 'Arrastra un archivo aquí — te sugeriremos herramientas que funcionan con él',
      b: 'B', kb: 'KB', mb: 'MB',
    },
    uk: {
      kindLabels: { image: 'Зображення', pdf: 'Документ PDF', video: 'Відео', audio: 'Аудіо', table: 'Таблиця', word: 'Документ Word', font: 'Шрифт', archive: 'Архів', text: 'Текст', file: 'Файл' },
      hintTitle: 'Відпустіть файл',
      hintSub: 'Підберемо інструменти, які з ним працюють',
      close: 'Закрити',
      tooBig: 'Файл більший за 300 МБ — браузер такого не потягне.',
      noTools: function (ext) { return 'Для файлів <b>.' + ext + '</b> відповідних інструментів не знайшлося. Перегляньте каталог нижче — можливо, потрібний є, але приймає інший формат.'; },
      whatToDo: 'Що зробити з файлом?',
      transferFailed: 'Не вдалося передати файл. Відкрийте інструмент і завантажте файл вручну.',
      homeLabel: 'Головна сторінка',
      tip: 'Перетягніть файл сюди — підберемо інструменти, які з ним працюють',
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
  };
  function t_dz(key) {
    var dict = T_DZ[L_DZ] || T_DZ.ru;
    var v = dict[key];
    return v !== undefined ? v : T_DZ.ru[key];
  }

  function nameOf(t) {
    if (t.name && typeof t.name === 'object') return t.name[L_DZ] || t.name.ru;
    return t.name;
  }

  var overlay, panel, current = null;

  // ---------- подбор инструментов ----------
  function extOf(name) {
    var m = /\.([a-z0-9]+)$/i.exec(name || '');
    return m ? m[1].toLowerCase() : '';
  }

  function kindKeyOf(ext) {
    for (var k in KIND) if (KIND[k].indexOf(ext) !== -1) return k;
    return 'file';
  }

  function kindOf(ext) {
    return t_dz('kindLabels')[kindKeyOf(ext)];
  }

  function catalog() {
    return (typeof tools !== 'undefined' && tools.length) ? tools : [];
  }

  // Таблицу принимающих инструментов ведёт handoff.js — используем её,
  // если она уже загрузилась. Если нет, довольствуемся оценкой по каталогу.
  function targets() {
    return (window.SolvlyHandoff && window.SolvlyHandoff.targets) || null;
  }

  function accepts(url, ext) {
    var list = targets();
    if (!list) return true;                 // таблицы нет — не отсекаем
    for (var i = 0; i < list.length; i++) {
      if (list[i].u === url) return list[i].x.indexOf(ext) !== -1;
    }
    return false;                            // инструмента в таблице нет — файлы не принимает
  }

  function pickTools(ext) {
    var list = catalog();
    if (!list.length) return [];

    var scored = [];
    list.forEach(function (t) {
      if (t.cat === 'games') return;              // игры файлы не принимают
      // Берём только те, что реально умеют принимать файл. Список ведёт
      // эстафета (handoff.js) — там он уже выверен и обновляется вместе с
      // новыми инструментами. Свой перечень пришлось бы чинить отдельно.
      if (!accepts(t.url, ext)) return;
      var score = 0;
      var tags = (t.tags || '').toLowerCase();
      var name = (nameOf(t) || '').toLowerCase();

      // Ищем расширение как ОТДЕЛЬНОЕ слово. Простое вхождение подстроки
      // давало мусор: «ttf» находилось внутри «timestamp», и в подсказках
      // появлялся конвертер Unix-времени.
      var word = new RegExp('(^|[^a-zа-я0-9])' + ext + '($|[^a-zа-я0-9])', 'i');
      if (word.test(name)) score += 6;
      if (word.test(tags)) score += 4;

      // Категория — самостоятельный признак, но только профильная: все
      // видеоинструменты работают с mp4, все PDF-инструменты с pdf.
      // Для «Разработчикам» и «Чисел» так нельзя — там формат случайный.
      var byCat = EXT_BY_CAT[t.cat];
      if (byCat && byCat.indexOf(ext) !== -1) {
        score += (t.cat === 'video' || t.cat === 'pdf' || t.cat === 'images') ? 4 : 2;
      }

      // Одной слабой зацепки мало — иначе в подсказки попадает вся категория
      if (score >= 4) scored.push({ t: t, score: score });
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, 8).map(function (s) { return s.t; });
  }

  // ---------- перетаскивание ----------
  var depth = 0;

  window.addEventListener('dragenter', function (e) {
    if (!hasFiles(e)) return;
    depth++;
    showHint();
  });

  window.addEventListener('dragover', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();                 // без этого браузер откроет файл сам
    e.dataTransfer.dropEffect = 'copy';
  });

  window.addEventListener('dragleave', function () {
    depth--;
    if (depth <= 0) { depth = 0; hideHint(); }
  });

  window.addEventListener('drop', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    depth = 0;
    hideHint();
    var f = e.dataTransfer.files[0];
    if (f) offer(f);
  });

  function hasFiles(e) {
    var dt = e.dataTransfer;
    if (!dt || !dt.types) return false;
    for (var i = 0; i < dt.types.length; i++) if (dt.types[i] === 'Files') return true;
    return false;
  }

  // ---------- подсказка во время перетаскивания ----------
  function showHint() {
    if (overlay) { overlay.classList.add('show'); return; }
    overlay = document.createElement('div');
    overlay.className = 'dz-hint show';
    overlay.innerHTML =
      '<div class="dz-hint-box">' +
        '<div class="dz-hint-i">📥</div>' +
        '<div class="dz-hint-t">' + t_dz('hintTitle') + '</div>' +
        '<div class="dz-hint-x">' + t_dz('hintSub') + '</div>' +
      '</div>';
    document.body.appendChild(overlay);
  }
  function hideHint() { if (overlay) overlay.classList.remove('show'); }

  // ---------- панель выбора ----------
  function offer(file) {
    var ext = extOf(file.name);
    var list = pickTools(ext);
    current = file;

    closePanel();
    panel = document.createElement('div');
    panel.className = 'dz-panel';

    var head =
      '<div class="dz-head">' +
        '<div class="dz-file">' +
          '<span class="dz-file-i">' + iconFor(ext) + '</span>' +
          '<div class="dz-file-t"><b></b><span>' + kindOf(ext) + ' · ' + fmtSize(file.size) + '</span></div>' +
        '</div>' +
        '<button class="dz-close" type="button" aria-label="' + t_dz('close') + '">✕</button>' +
      '</div>';

    var body;
    if (file.size > MAX_BYTES) {
      body = '<div class="dz-none">' + t_dz('tooBig') + '</div>';
    } else if (!list.length) {
      body = '<div class="dz-none">' + t_dz('noTools')(esc(ext || '?')) + '</div>';
    } else {
      body = '<div class="dz-sub">' + t_dz('whatToDo') + '</div><div class="dz-list">' +
        list.map(function (t) {
          return '<button class="dz-tool" type="button" data-url="' + esc(t.url) + '">' +
            '<span class="dz-tool-i">' + (t.icon || '🔧') + '</span>' +
            '<span class="dz-tool-n">' + esc(nameOf(t)) + '</span></button>';
        }).join('') + '</div>';
    }

    panel.innerHTML = head + body;
    panel.querySelector('.dz-file-t b').textContent = file.name;
    document.body.appendChild(panel);
    requestAnimationFrame(function () { panel.classList.add('show'); });

    panel.querySelector('.dz-close').addEventListener('click', closePanel);
    panel.querySelectorAll('.dz-tool').forEach(function (b) {
      b.addEventListener('click', function () { sendTo(b.dataset.url, b); });
    });
  }

  function closePanel() {
    if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
    panel = null;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePanel();
  });

  // ---------- передача файла ----------
  function sendTo(url, btn) {
    if (!current || !url) return;
    btn.classList.add('is-busy');
    save({
      name: current.name,
      size: current.size,
      type: current.type || '',
      blob: current,
      to: url,
      from: t_dz('homeLabel'),
      ts: Date.now()
    }).then(function () {
      location.href = url;
    })['catch'](function () {
      btn.classList.remove('is-busy');
      alert(t_dz('transferFailed'));
    });
  }

  // Пишем в то же хранилище, что использует эстафета между инструментами
  function save(rec) {
    return openDb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(rec, KEY);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function openDb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () {
        if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE);
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }

  // ---------- мелочи ----------
  function iconFor(ext) {
    return { image: '🖼️', pdf: '📄', video: '🎬', audio: '🎵',
             table: '📊', word: '📝', font: '🔤', archive: '🗜️',
             text: '📃' }[kindKeyOf(ext)] || '📁';
  }

  function fmtSize(b) {
    if (b < 1024) return b + ' ' + t_dz('b');
    if (b < 1048576) return (b / 1024).toFixed(0) + ' ' + t_dz('kb');
    return (b / 1048576).toFixed(1) + ' ' + t_dz('mb');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // ---------- подсказка под поиском ----------
  // Без неё о возможности никто не узнает: перетаскивать файл на страницу
  // каталога людям просто не приходит в голову.
  var searchWrap = document.querySelector('.search-wrap');
  if (searchWrap && searchWrap.parentNode && !document.querySelector('.dz-tip')) {
    var tip = document.createElement('div');
    tip.className = 'dz-tip';
    tip.innerHTML = '<span>📥</span> ' + t_dz('tip');
    searchWrap.parentNode.insertBefore(tip, searchWrap.nextSibling);
  }
})();
