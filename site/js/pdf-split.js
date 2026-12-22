(function () {
  'use strict';

  var PDFLib = window.PDFLib;

  var dropzone   = document.getElementById('dropzone');
  var fileInput  = document.getElementById('file-input');
  var panel      = document.getElementById('panel');
  var notice     = document.getElementById('notice');
  var fileMeta   = document.getElementById('file-meta');
  var pagesWrap  = document.getElementById('pages');
  var selCount   = document.getElementById('selected-count');
  var rangeInput = document.getElementById('range-input');
  var rangeHint  = document.getElementById('range-hint');
  var rangeSep   = document.getElementById('range-separate');
  var everyInput = document.getElementById('every-input');
  var everyHint  = document.getElementById('every-hint');
  var boxRange   = document.getElementById('box-range');
  var boxEvery   = document.getElementById('box-every');
  var toast      = document.getElementById('toast');

  var L_PS = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_PS = {
    ru: {
      needPdf: 'Нужен файл формата PDF',
      onlyOnePage: 'В документе всего одна страница — делить нечего',
      encrypted: 'PDF защищён паролем — сначала снимите защиту',
      cantRead: 'Не удалось прочитать PDF. Возможно, файл повреждён',
      selectModeOnly: 'Выбор страниц работает в режиме «Выбранные страницы»',
      selectedCount: n => 'выбрано: ' + n,
      rangeHint: total => 'Через запятую, диапазон — через дефис. Всего страниц: ' + total,
      everyHint: parts => 'Получится файлов: ' + parts,
      specifyPages: 'Укажите страницы — например 1-3, 5',
      processing: 'Обрабатываю…',
      fileDownloaded: 'Готово — файл скачан',
      archiveDownloaded: 'Готово — архив скачан',
      splitFailed: msg => 'Не удалось разделить: ' + msg,
      unknownError: 'неизвестная ошибка',
      unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ',
      page1: 'страница', page24: 'страницы', page5: 'страниц',
    },
    en: {
      needPdf: 'A PDF file is required',
      onlyOnePage: 'The document has only one page — nothing to split',
      encrypted: 'The PDF is password-protected — remove the protection first',
      cantRead: "Couldn't read the PDF. The file may be corrupted",
      selectModeOnly: 'Page selection works in "Selected pages" mode',
      selectedCount: n => 'selected: ' + n,
      rangeHint: total => 'Comma-separated, range with a hyphen. Total pages: ' + total,
      everyHint: parts => 'Files you\'ll get: ' + parts,
      specifyPages: 'Enter pages — e.g. 1-3, 5',
      processing: 'Processing…',
      fileDownloaded: 'Done — file downloaded',
      archiveDownloaded: 'Done — archive downloaded',
      splitFailed: msg => "Couldn't split: " + msg,
      unknownError: 'unknown error',
      unitB: 'B', unitKB: 'KB', unitMB: 'MB',
      page1: 'page', page24: 'pages', page5: 'pages',
    },
    es: {
      needPdf: 'Se necesita un archivo PDF',
      onlyOnePage: 'El documento tiene una sola página — no hay nada que dividir',
      encrypted: 'El PDF está protegido con contraseña — primero quita la protección',
      cantRead: 'No se pudo leer el PDF. Puede que el archivo esté dañado',
      selectModeOnly: 'La selección de páginas funciona en el modo «Páginas seleccionadas»',
      selectedCount: n => 'seleccionadas: ' + n,
      rangeHint: total => 'Separadas por comas, rango con guion. Total de páginas: ' + total,
      everyHint: parts => 'Archivos que obtendrás: ' + parts,
      specifyPages: 'Indica las páginas — por ejemplo 1-3, 5',
      processing: 'Procesando…',
      fileDownloaded: 'Listo — archivo descargado',
      archiveDownloaded: 'Listo — archivo ZIP descargado',
      splitFailed: msg => 'No se pudo dividir: ' + msg,
      unknownError: 'error desconocido',
      unitB: 'B', unitKB: 'KB', unitMB: 'MB',
      page1: 'página', page24: 'páginas', page5: 'páginas',
    },
    uk: {
      needPdf: 'Потрібен файл формату PDF',
      onlyOnePage: 'У документі лише одна сторінка — ділити нічого',
      encrypted: 'PDF захищено паролем — спершу зніміть захист',
      cantRead: 'Не вдалося прочитати PDF. Можливо, файл пошкоджено',
      selectModeOnly: 'Вибір сторінок працює в режимі «Вибрані сторінки»',
      selectedCount: n => 'вибрано: ' + n,
      rangeHint: total => 'Через кому, діапазон — через дефіс. Усього сторінок: ' + total,
      everyHint: parts => 'Вийде файлів: ' + parts,
      specifyPages: 'Вкажіть сторінки — наприклад 1-3, 5',
      processing: 'Обробляю…',
      fileDownloaded: 'Готово — файл завантажено',
      archiveDownloaded: 'Готово — архів завантажено',
      splitFailed: msg => 'Не вдалося розділити: ' + msg,
      unknownError: 'невідома помилка',
      unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ',
      page1: 'сторінка', page24: 'сторінки', page5: 'сторінок',
    },
  };
  function t_ps(key) {
    var dict = T_PS[L_PS] || T_PS.ru;
    var v = dict[key];
    return v !== undefined ? v : T_PS.ru[key];
  }

  var srcBytes = null;
  var pageCount = 0;
  var fileName = '';
  var mode = 'each';
  var selected = new Set();   // выбранные страницы (1-based) в режиме range

  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  function showNotice(msg) {
    notice.textContent = '⚠️ ' + msg;
    notice.style.display = 'block';
    setTimeout(function () { notice.style.display = 'none'; }, 6000);
  }

  function fmtSize(b) {
    if (b < 1024) return b + ' ' + t_ps('unitB');
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_ps('unitKB');
    return (b / 1024 / 1024).toFixed(2) + ' ' + t_ps('unitMB');
  }

  function pluralPages(n) {
    if (L_PS === 'ru') {
      var n10 = n % 10, n100 = n % 100;
      if (n10 === 1 && n100 !== 11) return n + ' ' + t_ps('page1');
      if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return n + ' ' + t_ps('page24');
      return n + ' ' + t_ps('page5');
    }
    return n + ' ' + (n === 1 ? t_ps('page1') : t_ps('page5'));
  }

  // ---- Загрузка ----
  function handleFile(file) {
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      showNotice(t_ps('needPdf'));
      return;
    }
    fileName = file.name.replace(/\.pdf$/i, '');
    file.arrayBuffer().then(function (buf) {
      srcBytes = buf;
      return PDFLib.PDFDocument.load(buf);
    }).then(function (doc) {
      pageCount = doc.getPageCount();
      if (pageCount < 2) {
        showNotice(t_ps('onlyOnePage'));
      }
      fileMeta.innerHTML = '<strong>' + escapeHtml(file.name) + '</strong> · ' +
        pluralPages(pageCount) + ' · ' + fmtSize(file.size);
      selected = new Set();
      renderPages();
      updateHints();
      panel.style.display = 'block';
    }).catch(function (e) {
      console.error(e);
      if (/encrypt/i.test(e.message || '')) {
        showNotice(t_ps('encrypted'));
      } else {
        showNotice(t_ps('cantRead'));
      }
    });
  }

  fileInput.addEventListener('change', function () {
    if (fileInput.files[0]) handleFile(fileInput.files[0]);
  });
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---- Превью страниц (номерами, клик = выбор) ----
  function renderPages() {
    pagesWrap.innerHTML = '';
    for (var i = 1; i <= pageCount; i++) {
      var chip = document.createElement('button');
      chip.className = 'pdfs-page' + (selected.has(i) ? ' selected' : '');
      chip.textContent = i;
      chip.dataset.page = i;
      chip.type = 'button';
      pagesWrap.appendChild(chip);
    }
    pagesWrap.querySelectorAll('.pdfs-page').forEach(function (chip) {
      chip.addEventListener('click', function () {
        if (mode !== 'range') {
          // в других режимах клики только подсвечивают, но выбор не используется
          showToast(t_ps('selectModeOnly'));
          return;
        }
        var p = +chip.dataset.page;
        if (selected.has(p)) selected.delete(p); else selected.add(p);
        chip.classList.toggle('selected');
        syncInputFromSelection();
        updateSelCount();
      });
    });
    updateSelCount();
  }

  function updateSelCount() {
    if (mode === 'range' && selected.size) {
      selCount.textContent = t_ps('selectedCount')(selected.size);
    } else {
      selCount.textContent = '';
    }
  }

  // выбор чипами -> строка в инпут
  function syncInputFromSelection() {
    var arr = Array.from(selected).sort(function (a, b) { return a - b; });
    rangeInput.value = compress(arr);
  }

  // строка в инпуте -> выбор чипов
  function syncSelectionFromInput() {
    var arr = parseRanges(rangeInput.value, pageCount);
    selected = new Set(arr);
    pagesWrap.querySelectorAll('.pdfs-page').forEach(function (chip) {
      chip.classList.toggle('selected', selected.has(+chip.dataset.page));
    });
    updateSelCount();
  }

  // [1,2,3,5,8,9] -> "1-3, 5, 8-9"
  function compress(arr) {
    if (!arr.length) return '';
    var out = [], start = arr[0], prev = arr[0];
    for (var i = 1; i <= arr.length; i++) {
      var cur = arr[i];
      if (cur !== prev + 1) {
        out.push(start === prev ? String(start) : start + '-' + prev);
        start = cur;
      }
      prev = cur;
    }
    return out.join(', ');
  }

  // "1-3, 5, 8-10" -> [1,2,3,5,8,9,10]
  function parseRanges(str, max) {
    var set = new Set();
    String(str).split(',').forEach(function (part) {
      part = part.trim();
      if (!part) return;
      var m = part.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        var a = +m[1], b = +m[2];
        if (a > b) { var t = a; a = b; b = t; }
        for (var i = a; i <= b; i++) if (i >= 1 && i <= max) set.add(i);
      } else if (/^\d+$/.test(part)) {
        var n = +part;
        if (n >= 1 && n <= max) set.add(n);
      }
    });
    return Array.from(set).sort(function (a, b) { return a - b; });
  }

  rangeInput.addEventListener('input', syncSelectionFromInput);

  // ---- Режимы ----
  document.querySelectorAll('#mode-tabs .vat-mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('#mode-tabs .vat-mode-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      mode = tab.dataset.mode;
      boxRange.style.display = mode === 'range' ? 'block' : 'none';
      boxEvery.style.display = mode === 'every' ? 'block' : 'none';
      updateHints();
      updateSelCount();
    });
  });

  function updateHints() {
    if (!pageCount) return;
    rangeHint.textContent = t_ps('rangeHint')(pageCount);
    everyInput.max = pageCount;
    var n = Math.max(1, Math.min(pageCount, +everyInput.value || 1));
    var parts = Math.ceil(pageCount / n);
    everyHint.textContent = t_ps('everyHint')(parts);
  }
  everyInput.addEventListener('input', updateHints);

  // ---- ZIP (store) ----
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

  function strBytes(s) {
    // имена файлов латиницей/цифрами — safe
    var a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xFF;
    return a;
  }

  function buildZip(files) {
    var chunks = [], central = [], offset = 0;
    files.forEach(function (f) {
      var nameB = strBytes(f.name);
      var crc = crc32(f.bytes);
      var size = f.bytes.length;

      var lh = new Uint8Array(30 + nameB.length);
      var dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true); dv.setUint16(6, 0, true); dv.setUint16(8, 0, true);
      dv.setUint16(10, 0, true); dv.setUint16(12, 0, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, size, true); dv.setUint32(22, size, true);
      dv.setUint16(26, nameB.length, true); dv.setUint16(28, 0, true);
      lh.set(nameB, 30);
      chunks.push(lh, f.bytes);

      var ch = new Uint8Array(46 + nameB.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true); cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true); cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, size, true); cv.setUint32(24, size, true);
      cv.setUint16(28, nameB.length, true);
      cv.setUint16(30, 0, true); cv.setUint16(32, 0, true); cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true);
      ch.set(nameB, 46);
      central.push(ch);

      offset += lh.length + f.bytes.length;
    });

    var centralSize = central.reduce(function (s, c) { return s + c.length; }, 0);
    var end = new Uint8Array(22);
    var ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true); ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(chunks.concat(central, [end]), { type: 'application/zip' });
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // Создать PDF из списка страниц (1-based)
  function makePdf(pages1) {
    return PDFLib.PDFDocument.load(srcBytes).then(function (src) {
      return PDFLib.PDFDocument.create().then(function (out) {
        var idx = pages1.map(function (p) { return p - 1; });
        return out.copyPages(src, idx).then(function (copied) {
          copied.forEach(function (p) { out.addPage(p); });
          return out.save();
        });
      });
    });
  }

  // ---- Разделение ----
  document.getElementById('btn-split').addEventListener('click', function () {
    if (!srcBytes) return;

    var groups = [];   // [{name, pages:[1,2,3]}]

    if (mode === 'each') {
      for (var i = 1; i <= pageCount; i++) {
        groups.push({ name: 'page_' + String(i).padStart(3, '0') + '.pdf', pages: [i] });
      }
    } else if (mode === 'range') {
      var arr = parseRanges(rangeInput.value, pageCount);
      if (!arr.length) { showNotice(t_ps('specifyPages')); return; }
      if (rangeSep.checked) {
        arr.forEach(function (p) {
          groups.push({ name: 'page_' + String(p).padStart(3, '0') + '.pdf', pages: [p] });
        });
      } else {
        groups.push({ name: 'selected.pdf', pages: arr });
      }
    } else { // every
      var n = Math.max(1, Math.min(pageCount, +everyInput.value || 1));
      for (var start = 1; start <= pageCount; start += n) {
        var chunk = [];
        for (var p = start; p < start + n && p <= pageCount; p++) chunk.push(p);
        var last = chunk[chunk.length - 1];
        groups.push({
          name: 'part_' + String(chunk[0]).padStart(3, '0') + '-' + String(last).padStart(3, '0') + '.pdf',
          pages: chunk
        });
      }
    }

    showToast(t_ps('processing'));

    // Один файл — сразу скачиваем PDF; несколько — ZIP
    if (groups.length === 1) {
      makePdf(groups[0].pages).then(function (bytes) {
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), fileName + '_' + groups[0].name);
        showToast(t_ps('fileDownloaded'));
      }).catch(fail);
      return;
    }

    var chain = Promise.resolve();
    var outFiles = [];
    groups.forEach(function (g) {
      chain = chain.then(function () {
        return makePdf(g.pages).then(function (bytes) {
          outFiles.push({ name: g.name, bytes: new Uint8Array(bytes) });
        });
      });
    });
    chain.then(function () {
      downloadBlob(buildZip(outFiles), fileName + '_split.zip');
      showToast(t_ps('archiveDownloaded'));
    }).catch(fail);
  });

  function fail(e) {
    console.error(e);
    showNotice(t_ps('splitFailed')(e.message || t_ps('unknownError')));
  }

  document.getElementById('btn-clear').addEventListener('click', function () {
    srcBytes = null; pageCount = 0; selected = new Set();
    fileInput.value = '';
    rangeInput.value = '';
    panel.style.display = 'none';
  });

})();
