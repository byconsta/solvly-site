// ============================================================
// TTF/OTF → WOFF — пакетная конвертация шрифтов прямо в браузере.
// WOFF = обёртка над sfnt-таблицами по спецификации W3C WOFF 1.0.
// Таблицы сжимаются zlib через CompressionStream('deflate');
// если сжатая версия не меньше исходной — таблица пишется как есть
// (спецификация это разрешает). Без CompressionStream — store.
// ZIP для «скачать все» — store, собирается вручную (как в favicon-generator).
// ============================================================

const T_TW = {
  ru: {
    skippedType: n => 'пропущено не-шрифтов: ' + n,
    skippedSize: n => 'слишком больших: ' + n,
    skippedLimit: (max, n) => 'сверх лимита ' + max + ': ' + n,
    dlTitle: 'Скачать WOFF',
    delTitle: 'Убрать из списка',
    converting: 'Конвертация…',
    errorPrefix: e => 'Ошибка: ' + e,
    sizeChange: (from, to, diff) => from + ' → ' + to + (diff > 0 ? ' · −' + diff + '%' : ''),
    downloadAllZip: n => '⬇ Скачать все (' + n + ') в ZIP',
    downloadZip: '⬇ Скачать ZIP',
    cssPlaceholder: '/* Здесь появится готовый @font-face */',
    cssCopied: 'CSS скопирован',
    copyFail: 'Не удалось скопировать',
    fileTooSmall: 'файл слишком мал',
    isTtc: 'это коллекция TTC, а не одиночный шрифт',
    notTtfOtf: 'не похоже на TTF/OTF',
    badTableDir: 'повреждена директория таблиц',
    tableOutOfBounds: 'таблица выходит за границы файла',
    browserRejected: 'браузер отклонил результат — возможно, файл повреждён',
    parseFail: 'не удалось разобрать шрифт',
    summary: n => 'Шрифтов: ' + n,
    summaryOk: n => 'готово: ' + n,
    summaryWork: n => 'в работе: ' + n,
    summaryErr: n => 'с ошибкой: ' + n,
    sizeB: ' Б',
    sizeKB: ' КБ',
    sizeMB: ' МБ',
    defaultSample: 'Съешь же ещё этих мягких булок 0123456789',
  },
  en: {
    skippedType: n => 'skipped non-fonts: ' + n,
    skippedSize: n => 'too large: ' + n,
    skippedLimit: (max, n) => 'over the ' + max + ' limit: ' + n,
    dlTitle: 'Download WOFF',
    delTitle: 'Remove from list',
    converting: 'Converting…',
    errorPrefix: e => 'Error: ' + e,
    sizeChange: (from, to, diff) => from + ' → ' + to + (diff > 0 ? ' · −' + diff + '%' : ''),
    downloadAllZip: n => '⬇ Download all (' + n + ') as ZIP',
    downloadZip: '⬇ Download ZIP',
    cssPlaceholder: '/* The finished @font-face rules will appear here */',
    cssCopied: 'CSS copied',
    copyFail: 'Couldn\'t copy',
    fileTooSmall: 'file is too small',
    isTtc: 'this is a TTC collection, not a single font',
    notTtfOtf: 'doesn\'t look like TTF/OTF',
    badTableDir: 'the table directory is corrupted',
    tableOutOfBounds: 'a table extends beyond the end of the file',
    browserRejected: 'the browser rejected the result — the file may be corrupted',
    parseFail: 'couldn\'t parse the font',
    summary: n => 'Fonts: ' + n,
    summaryOk: n => 'done: ' + n,
    summaryWork: n => 'processing: ' + n,
    summaryErr: n => 'with errors: ' + n,
    sizeB: ' B',
    sizeKB: ' KB',
    sizeMB: ' MB',
    defaultSample: 'The quick brown fox jumps over the lazy dog 0123456789',
  },
  es: {
    skippedType: n => 'omitidos (no son fuentes): ' + n,
    skippedSize: n => 'demasiado grandes: ' + n,
    skippedLimit: (max, n) => 'por encima del límite de ' + max + ': ' + n,
    dlTitle: 'Descargar WOFF',
    delTitle: 'Quitar de la lista',
    converting: 'Convirtiendo…',
    errorPrefix: e => 'Error: ' + e,
    sizeChange: (from, to, diff) => from + ' → ' + to + (diff > 0 ? ' · −' + diff + '%' : ''),
    downloadAllZip: n => '⬇ Descargar todo (' + n + ') en ZIP',
    downloadZip: '⬇ Descargar ZIP',
    cssPlaceholder: '/* Aquí aparecerá el @font-face listo */',
    cssCopied: 'CSS copiado',
    copyFail: 'No se pudo copiar',
    fileTooSmall: 'el archivo es demasiado pequeño',
    isTtc: 'esto es una colección TTC, no una fuente individual',
    notTtfOtf: 'no parece un TTF/OTF',
    badTableDir: 'el directorio de tablas está dañado',
    tableOutOfBounds: 'una tabla se sale de los límites del archivo',
    browserRejected: 'el navegador rechazó el resultado — puede que el archivo esté dañado',
    parseFail: 'no se pudo analizar la fuente',
    summary: n => 'Fuentes: ' + n,
    summaryOk: n => 'listas: ' + n,
    summaryWork: n => 'procesando: ' + n,
    summaryErr: n => 'con error: ' + n,
    sizeB: ' B',
    sizeKB: ' KB',
    sizeMB: ' MB',
    defaultSample: 'El veloz murciélago hindú comía feliz cardillo y kiwi 0123456789',
  },
    uk: {
    skippedType: n => 'пропущено не-шрифтів: ' + n,
    skippedSize: n => 'завеликих: ' + n,
    skippedLimit: (max, n) => 'понад ліміт ' + max + ': ' + n,
    dlTitle: 'Завантажити WOFF',
    delTitle: 'Прибрати зі списку',
    converting: 'Конвертація…',
    errorPrefix: e => 'Помилка: ' + e,
    sizeChange: (from, to, diff) => from + ' → ' + to + (diff > 0 ? ' · −' + diff + '%' : ''),
    downloadAllZip: n => '⬇ Завантажити все (' + n + ') у ZIP',
    downloadZip: '⬇ Завантажити ZIP',
    cssPlaceholder: '/* Тут з’явиться готовий @font-face */',
    cssCopied: 'CSS скопійовано',
    copyFail: 'Не вдалося скопіювати',
    fileTooSmall: 'файл замалий',
    isTtc: 'це колекція TTC, а не одиночний шрифт',
    notTtfOtf: 'не схоже на TTF/OTF',
    badTableDir: 'пошкоджено директорію таблиць',
    tableOutOfBounds: 'таблиця виходить за межі файлу',
    browserRejected: 'браузер відхилив результат — можливо, файл пошкоджено',
    parseFail: 'не вдалося розібрати шрифт',
    summary: n => 'Шрифтів: ' + n,
    summaryOk: n => 'готово: ' + n,
    summaryWork: n => 'у роботі: ' + n,
    summaryErr: n => 'з помилкою: ' + n,
    sizeB: ' Б',
    sizeKB: ' КБ',
    sizeMB: ' МБ',
    defaultSample: 'Чуєш їх, доцю, га? Кумедна ж ти, прощайся без ґольфів 0123456789',
  },
};
const L_TW = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_tw(key, ...args) {
  const entry = (T_TW[L_TW] && T_TW[L_TW][key] !== undefined) ? T_TW[L_TW][key] : T_TW.ru[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}

(function () {
  'use strict';

  var dropzone     = document.getElementById('dropzone');
  var fileInput    = document.getElementById('file-input');
  var stage        = document.getElementById('font-stage');
  var listEl       = document.getElementById('font-list');
  var summaryEl    = document.getElementById('font-summary');
  var previewInput = document.getElementById('preview-input');
  var cssHint      = document.getElementById('css-hint');
  var btnZip       = document.getElementById('btn-zip');
  var btnCopyCss   = document.getElementById('btn-copy-css');
  var btnAddMore   = document.getElementById('btn-add-more');
  var btnClearAll  = document.getElementById('btn-clear-all');
  var toast        = document.getElementById('toast');

  var MAX_FILES = 40;
  var MAX_SIZE  = 30 * 1024 * 1024;
  var DEFAULT_SAMPLE = t_tw('defaultSample');

  var fonts = [];   // [{id, file, baseName, woff, status, error, family, rowEl}]
  var seq = 0;
  var styleEl = null;

  // ---------- Загрузка файлов ----------
  dropzone.addEventListener('dragover', function (e) {
    e.preventDefault(); dropzone.classList.add('drag-over');
  });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    addFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener('change', function () {
    addFiles(fileInput.files);
    fileInput.value = '';
  });

  btnAddMore.addEventListener('click', function () { fileInput.click(); });

  btnClearAll.addEventListener('click', function () {
    fonts = [];
    listEl.innerHTML = '';
    stage.classList.remove('show');
    dropzone.style.display = '';
    if (styleEl) { styleEl.remove(); styleEl = null; }
    render();
  });

  function addFiles(fileList) {
    var incoming = Array.prototype.slice.call(fileList || []);
    if (!incoming.length) return;

    var skippedType = 0, skippedSize = 0, skippedLimit = 0;
    var accepted = [];

    incoming.forEach(function (f) {
      if (!/\.(ttf|otf)$/i.test(f.name)) { skippedType++; return; }
      if (f.size > MAX_SIZE) { skippedSize++; return; }
      if (fonts.length + accepted.length >= MAX_FILES) { skippedLimit++; return; }
      accepted.push(f);
    });

    var msgs = [];
    if (skippedType)  msgs.push(t_tw('skippedType', skippedType));
    if (skippedSize)  msgs.push(t_tw('skippedSize', skippedSize));
    if (skippedLimit) msgs.push(t_tw('skippedLimit', MAX_FILES, skippedLimit));
    if (msgs.length) showToast(msgs.join(', '));
    if (!accepted.length) return;

    dropzone.style.display = 'none';
    stage.classList.add('show');

    accepted.forEach(function (file) {
      var item = {
        id: ++seq,
        file: file,
        baseName: file.name.replace(/\.(ttf|otf)$/i, ''),
        woff: null,
        status: 'work',        // work | ok | err
        error: '',
        family: 'SolvlyF' + seq,
        rowEl: null
      };
      fonts.push(item);
      listEl.appendChild(buildRow(item));
      convert(item);
    });

    render();
  }

  // ---------- Конвертация одного шрифта ----------
  function convert(item) {
    item.file.arrayBuffer().then(function (buf) {
      return ttfToWoff(new Uint8Array(buf));
    }).then(function (woff) {
      item.woff = woff;
      return registerPreview(item, woff);
    }).then(function () {
      item.status = 'ok';
      updateRow(item);
      render();
    }).catch(function (e) {
      item.status = 'err';
      item.error = (e && e.message) || t_tw('parseFail');
      updateRow(item);
      render();
    });
  }

  // Предпросмотр показываем УЖЕ сконвертированным WOFF —
  // пользователь сразу видит, что результат рабочий.
  function registerPreview(item, woff) {
    var url = URL.createObjectURL(new Blob([woff], { type: 'font/woff' }));
    if (typeof FontFace === 'undefined' || !document.fonts) {
      ensureStyle().appendChild(document.createTextNode(
        "@font-face{font-family:'" + item.family + "';src:url('" + url + "') format('woff');}"
      ));
      return Promise.resolve();
    }
    var ff = new FontFace(item.family, "url('" + url + "') format('woff')");
    return ff.load().then(function (loaded) {
      document.fonts.add(loaded);
    }).catch(function () {
      throw new Error(t_tw('browserRejected'));
    });
  }

  function ensureStyle() {
    if (!styleEl) { styleEl = document.createElement('style'); document.head.appendChild(styleEl); }
    return styleEl;
  }

  // ---------- Строка списка ----------
  function buildRow(item) {
    var row = document.createElement('div');
    row.className = 'font-row';
    row.innerHTML =
      '<div class="font-row-head">' +
        '<span class="font-row-icon">🔤</span>' +
        '<div class="font-row-info">' +
          '<div class="font-row-name"></div>' +
          '<div class="font-row-meta"></div>' +
        '</div>' +
        '<button class="font-row-dl" type="button" title="' + t_tw('dlTitle') + '">⬇ WOFF</button>' +
        '<button class="font-row-del" type="button" title="' + t_tw('delTitle') + '">✕</button>' +
      '</div>' +
      '<div class="font-row-sample"></div>';

    row.querySelector('.font-row-name').textContent = item.file.name;
    var sample = row.querySelector('.font-row-sample');
    sample.style.fontFamily = "'" + item.family + "', sans-serif";
    sample.textContent = sampleText();

    row.querySelector('.font-row-del').addEventListener('click', function () {
      fonts = fonts.filter(function (f) { return f.id !== item.id; });
      row.remove();
      if (!fonts.length) {
        stage.classList.remove('show');
        dropzone.style.display = '';
      }
      render();
    });

    row.querySelector('.font-row-dl').addEventListener('click', function () {
      if (!item.woff) return;
      downloadBlob(new Blob([item.woff], { type: 'font/woff' }), item.baseName + '.woff');
    });

    item.rowEl = row;
    updateRow(item, row);
    return row;
  }

  function updateRow(item, rowRef) {
    var row = rowRef || item.rowEl;
    if (!row) return;
    row.classList.toggle('is-err', item.status === 'err');
    row.classList.toggle('is-work', item.status === 'work');

    var meta = row.querySelector('.font-row-meta');
    var dl = row.querySelector('.font-row-dl');

    if (item.status === 'work') {
      meta.textContent = t_tw('converting');
      dl.disabled = true;
    } else if (item.status === 'err') {
      meta.textContent = t_tw('errorPrefix', item.error);
      dl.disabled = true;
    } else {
      var diff = item.file.size ? Math.round((1 - item.woff.length / item.file.size) * 100) : 0;
      meta.textContent = t_tw('sizeChange', fmtSize(item.file.size), fmtSize(item.woff.length), diff);
      dl.disabled = false;
    }
  }

  // ---------- Общий текст предпросмотра ----------
  previewInput.addEventListener('input', function () {
    var t = sampleText();
    Array.prototype.forEach.call(listEl.querySelectorAll('.font-row-sample'), function (el) {
      el.textContent = t;
    });
  });

  function sampleText() {
    return previewInput.value.trim() || DEFAULT_SAMPLE;
  }

  // ---------- Итоги, CSS, кнопки ----------
  function render() {
    var ok = fonts.filter(function (f) { return f.status === 'ok'; });
    var work = fonts.filter(function (f) { return f.status === 'work'; }).length;
    var err = fonts.filter(function (f) { return f.status === 'err'; }).length;

    var parts = [t_tw('summary', fonts.length)];
    if (ok.length) parts.push(t_tw('summaryOk', ok.length));
    if (work) parts.push(t_tw('summaryWork', work));
    if (err) parts.push(t_tw('summaryErr', err));
    summaryEl.textContent = parts.join(' · ');

    btnZip.disabled = ok.length === 0;
    btnZip.textContent = ok.length > 1
      ? t_tw('downloadAllZip', ok.length)
      : t_tw('downloadZip');

    if (!ok.length) {
      cssHint.innerHTML = '<span class="c">' + escapeHtml(t_tw('cssPlaceholder')) + '</span>';
      btnCopyCss.disabled = true;
      return;
    }
    btnCopyCss.disabled = false;
    cssHint.innerHTML = ok.map(function (f) {
      var n = escapeHtml(f.baseName);
      return '<span class="k">@font-face</span> {\n' +
             '  <span class="k">font-family</span>: <span class="s">\'' + n + '\'</span>;\n' +
             '  <span class="k">src</span>: <span class="k">url</span>(<span class="s">\'/fonts/' + n + '.woff\'</span>) <span class="k">format</span>(<span class="s">\'woff\'</span>);\n' +
             '  <span class="k">font-display</span>: <span class="s">swap</span>;\n' +
             '}';
    }).join('\n\n');
  }

  function cssPlain() {
    return fonts.filter(function (f) { return f.status === 'ok'; }).map(function (f) {
      return '@font-face {\n' +
             '  font-family: \'' + f.baseName + '\';\n' +
             '  src: url(\'/fonts/' + f.baseName + '.woff\') format(\'woff\');\n' +
             '  font-display: swap;\n}';
    }).join('\n\n');
  }

  btnCopyCss.addEventListener('click', function () {
    var text = cssPlain();
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(t_tw('cssCopied')); },
        function () { fallbackCopy(text); }
      );
    } else fallbackCopy(text);
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast(t_tw('cssCopied')); }
    catch (e) { showToast(t_tw('copyFail')); }
    ta.remove();
  }

  btnZip.addEventListener('click', function () {
    var ok = fonts.filter(function (f) { return f.status === 'ok'; });
    if (!ok.length) return;
    var used = {};
    var files = ok.map(function (f) {
      var name = f.baseName + '.woff';
      if (used[name]) { name = f.baseName + '-' + (++used[f.baseName]) + '.woff'; }
      else { used[name] = 1; used[f.baseName] = 1; }
      return { name: name, bytes: f.woff };
    });
    files.push({ name: 'fonts.css', bytes: strBytesUtf8(cssPlain()) });
    downloadBlob(buildZip(files), 'woff-fonts.zip');
  });

  // ============================================================
  // TTF/OTF → WOFF 1.0
  // ============================================================
  function ttfToWoff(ttf) {
    if (ttf.length < 12) return Promise.reject(new Error(t_tw('fileTooSmall')));
    var dv = new DataView(ttf.buffer, ttf.byteOffset, ttf.byteLength);

    var flavor = dv.getUint32(0);
    // 0x00010000 (TrueType), 'OTTO' (CFF), 'true' (старый Mac)
    if (flavor !== 0x00010000 && flavor !== 0x4F54544F && flavor !== 0x74727565) {
      if (flavor === 0x74746366) return Promise.reject(new Error(t_tw('isTtc')));
      return Promise.reject(new Error(t_tw('notTtfOtf')));
    }

    var numTables = dv.getUint16(4);
    if (!numTables || 12 + numTables * 16 > ttf.length) {
      return Promise.reject(new Error(t_tw('badTableDir')));
    }

    var tables = [];
    var p = 12;
    for (var i = 0; i < numTables; i++) {
      var tag = dv.getUint32(p);
      var checksum = dv.getUint32(p + 4);
      var offset = dv.getUint32(p + 8);
      var length = dv.getUint32(p + 12);
      if (offset + length > ttf.length) return Promise.reject(new Error(t_tw('tableOutOfBounds')));
      tables.push({
        tag: tag, checksum: checksum, length: length,
        data: ttf.subarray(offset, offset + length)
      });
      p += 16;
    }
    // директория WOFF должна идти по возрастанию тега
    tables.sort(function (a, b) { return a.tag - b.tag; });

    // исходный размер sfnt — для поля totalSfntSize
    var sfntSize = 12 + numTables * 16;
    tables.forEach(function (t) { sfntSize += pad4(t.length); });

    // последовательно сжимаем таблицы
    return tables.reduce(function (chain, t) {
      return chain.then(function () {
        return deflate(t.data).then(function (comp) {
          t.comp = (comp && comp.length < t.length) ? comp : t.data;
        });
      });
    }, Promise.resolve()).then(function () {
      var headerSize = 44;
      var dirSize = numTables * 20;
      var dataSize = 0;
      tables.forEach(function (t) { dataSize += pad4(t.comp.length); });
      var totalSize = headerSize + dirSize + dataSize;

      var out = new Uint8Array(totalSize);
      var odv = new DataView(out.buffer);

      odv.setUint32(0, 0x774F4646);   // 'wOFF'
      odv.setUint32(4, flavor);       // flavor = sfnt version исходного
      odv.setUint32(8, totalSize);
      odv.setUint16(12, numTables);
      odv.setUint16(14, 0);           // reserved
      odv.setUint32(16, sfntSize);    // totalSfntSize
      odv.setUint16(20, 1);           // majorVersion
      odv.setUint16(22, 0);           // minorVersion
      odv.setUint32(24, 0);           // metaOffset
      odv.setUint32(28, 0);           // metaLength
      odv.setUint32(32, 0);           // metaOrigLength
      odv.setUint32(36, 0);           // privOffset
      odv.setUint32(40, 0);           // privLength

      var dirP = headerSize;
      var dataP = headerSize + dirSize;
      tables.forEach(function (t) {
        odv.setUint32(dirP, t.tag);
        odv.setUint32(dirP + 4, dataP);
        odv.setUint32(dirP + 8, t.comp.length);  // compLength
        odv.setUint32(dirP + 12, t.length);      // origLength
        odv.setUint32(dirP + 16, t.checksum);    // origChecksum
        dirP += 20;

        out.set(t.comp, dataP);
        dataP += pad4(t.comp.length);            // выравнивание нулями
      });

      return out;
    });
  }

  function pad4(n) { return (n + 3) & ~3; }

  // zlib-сжатие: WOFF требует именно zlib-обёртку (RFC1950), её даёт 'deflate'
  function deflate(bytes) {
    if (typeof CompressionStream === 'undefined') return Promise.resolve(null);
    try {
      var stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
      return new Response(stream).arrayBuffer().then(function (buf) {
        return new Uint8Array(buf);
      }).catch(function () { return null; });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  // ============================================================
  // ZIP (store — WOFF уже сжат)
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
      var crc = crc32(f.bytes);
      var size = f.bytes.length;

      var lh = new Uint8Array(30 + nameB.length);
      var dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);   // UTF-8 имена
      dv.setUint16(8, 0, true);        // method 0 = store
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
  function downloadBlob(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function fmtSize(bytes) {
    if (bytes < 1024) return bytes + t_tw('sizeB');
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + t_tw('sizeKB');
    return (bytes / 1024 / 1024).toFixed(2) + t_tw('sizeMB');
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
