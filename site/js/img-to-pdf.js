// ============================================================
// Картинки → PDF. Всё в браузере через pdf-lib.
//
// JPEG и PNG вкладываются в документ КАК ЕСТЬ (embedJpg/embedPng) —
// без пересжатия, качество исходника сохраняется. WebP pdf-lib не умеет,
// такие кадры прогоняются через canvas в JPEG (об этом честно пишем в UI).
// Порядок страниц меняется перетаскиванием и стрелками (стрелки нужны:
// на тачскрине drag&drop работает через раз).
// ============================================================

(function () {
  'use strict';

  var T_IP = {
    ru: {
      onlyFormats: (n) => 'поддерживаются JPG, PNG и WebP — пропущено: ' + n,
      tooBig: (n) => 'слишком больших: ' + n,
      overLimit: (max, n) => 'сверх лимита ' + max + ': ' + n,
      dragHint: 'Перетащите, чтобы изменить порядок',
      up: 'Выше',
      down: 'Ниже',
      rotate: 'Повернуть на 90°',
      remove: 'Убрать',
      brokenFile: 'Файл не открывается',
      rotated: (deg) => 'поворот ' + deg + '°',
      webpToJpeg: 'WebP → JPEG',
      building: 'Собираем…',
      libFailed: 'библиотека pdf-lib не загрузилась — проверьте соединение',
      convertFailed: (name) => 'не удалось преобразовать ' + name,
      openFailed: (name) => 'не удалось открыть ' + name,
      buildFailed: 'не удалось собрать PDF',
      summary: (n, size) => 'Страниц: ' + n + ' · ' + size,
      buildBtn: (n) => n === 0 ? '⬇ Собрать PDF'
        : '⬇ Собрать PDF (' + n + ' ' + plural(n, 'страница', 'страницы', 'страниц') + ')',
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
    en: {
      onlyFormats: (n) => 'only JPG, PNG and WebP are supported — skipped: ' + n,
      tooBig: (n) => 'too large: ' + n,
      overLimit: (max, n) => 'over the ' + max + ' limit: ' + n,
      dragHint: 'Drag to reorder',
      up: 'Up',
      down: 'Down',
      rotate: 'Rotate 90°',
      remove: 'Remove',
      brokenFile: "The file won't open",
      rotated: (deg) => 'rotated ' + deg + '°',
      webpToJpeg: 'WebP → JPEG',
      building: 'Building…',
      libFailed: 'the pdf-lib library failed to load — check your connection',
      convertFailed: (name) => 'could not convert ' + name,
      openFailed: (name) => 'could not open ' + name,
      buildFailed: 'could not build the PDF',
      summary: (n, size) => 'Pages: ' + n + ' · ' + size,
      buildBtn: (n) => n === 0 ? '⬇ Build PDF'
        : '⬇ Build PDF (' + n + ' ' + (n === 1 ? 'page' : 'pages') + ')',
      b: 'B', kb: 'KB', mb: 'MB',
    },
    es: {
      onlyFormats: (n) => 'solo se admiten JPG, PNG y WebP — omitidos: ' + n,
      tooBig: (n) => 'demasiado grandes: ' + n,
      overLimit: (max, n) => 'por encima del límite de ' + max + ': ' + n,
      dragHint: 'Arrastra para reordenar',
      up: 'Subir',
      down: 'Bajar',
      rotate: 'Girar 90°',
      remove: 'Quitar',
      brokenFile: 'El archivo no se puede abrir',
      rotated: (deg) => 'giro ' + deg + '°',
      webpToJpeg: 'WebP → JPEG',
      building: 'Generando…',
      libFailed: 'no se pudo cargar la librería pdf-lib — revisa tu conexión',
      convertFailed: (name) => 'no se pudo convertir ' + name,
      openFailed: (name) => 'no se pudo abrir ' + name,
      buildFailed: 'no se pudo generar el PDF',
      summary: (n, size) => 'Páginas: ' + n + ' · ' + size,
      buildBtn: (n) => n === 0 ? '⬇ Generar PDF'
        : '⬇ Generar PDF (' + n + ' ' + (n === 1 ? 'página' : 'páginas') + ')',
      b: 'B', kb: 'KB', mb: 'MB',
    },
    uk: {
      onlyFormats: (n) => 'підтримуються JPG, PNG і WebP — пропущено: ' + n,
      tooBig: (n) => 'завеликих: ' + n,
      overLimit: (max, n) => 'понад ліміт ' + max + ': ' + n,
      dragHint: 'Перетягніть, щоб змінити порядок',
      up: 'Вище',
      down: 'Нижче',
      rotate: 'Повернути на 90°',
      remove: 'Прибрати',
      brokenFile: 'Файл не відкривається',
      rotated: (deg) => 'поворот ' + deg + '°',
      webpToJpeg: 'WebP → JPEG',
      building: 'Збираємо…',
      libFailed: 'бібліотека pdf-lib не завантажилась — перевірте з’єднання',
      convertFailed: (name) => 'не вдалося перетворити ' + name,
      openFailed: (name) => 'не вдалося відкрити ' + name,
      buildFailed: 'не вдалося зібрати PDF',
      summary: (n, size) => 'Сторінок: ' + n + ' · ' + size,
      buildBtn: (n) => n === 0 ? '⬇ Зібрати PDF'
        : '⬇ Зібрати PDF (' + n + ' ' + plural(n, 'сторінка', 'сторінки', 'сторінок') + ')',
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
  };
  var L_IP = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  function t_ip(key) {
    var args = Array.prototype.slice.call(arguments, 1);
    var dict = T_IP[L_IP] || T_IP.ru;
    var v = dict[key] !== undefined ? dict[key] : T_IP.ru[key];
    return typeof v === 'function' ? v.apply(null, args) : v;
  }
  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  var dropzone   = document.getElementById('dropzone');
  var fileInput  = document.getElementById('file-input');
  var stage      = document.getElementById('pdf-stage');
  var listEl     = document.getElementById('img-list');
  var summaryEl  = document.getElementById('img-summary');
  var btnBuild   = document.getElementById('btn-build');
  var btnAddMore = document.getElementById('btn-add-more');
  var btnClear   = document.getElementById('btn-clear');
  var selSize    = document.getElementById('sel-size');
  var selOrient  = document.getElementById('sel-orient');
  var selMargin  = document.getElementById('sel-margin');
  var inpName    = document.getElementById('inp-name');
  var toast      = document.getElementById('toast');

  var MAX_FILES = 100;
  var MAX_SIZE = 40 * 1024 * 1024;

  // размеры в пунктах (1 pt = 1/72")
  var SIZES = {
    a4:     [595.28, 841.89],
    letter: [612, 792],
    a5:     [419.53, 595.28],
    a3:     [841.89, 1190.55]
  };
  var MARGINS = { none: 0, small: 20, large: 45 };

  var items = [];
  var seq = 0;
  var dragId = null;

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

  btnClear.addEventListener('click', function () {
    items.forEach(function (it) { URL.revokeObjectURL(it.url); });
    items = [];
    listEl.innerHTML = '';
    stage.classList.remove('show');
    dropzone.style.display = '';
    render();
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
    if (skipType) msgs.push(t_ip('onlyFormats', skipType));
    if (skipSize) msgs.push(t_ip('tooBig', skipSize));
    if (skipLimit) msgs.push(t_ip('overLimit', MAX_FILES, skipLimit));
    if (msgs.length) showToast(msgs.join(', '));
    if (!accepted.length) return;

    // по имени: file2 раньше file10 — обычная сортировка ставит наоборот
    accepted.sort(function (a, b) {
      return a.name.localeCompare(b.name, 'ru', { numeric: true, sensitivity: 'base' });
    });

    dropzone.style.display = 'none';
    stage.classList.add('show');

    accepted.forEach(function (file) {
      var it = {
        id: ++seq,
        file: file,
        url: URL.createObjectURL(file),
        w: 0, h: 0,
        rotate: 0,
        rowEl: null
      };
      items.push(it);
      listEl.appendChild(buildRow(it));
      measure(it);
    });
    render();
  }

  function measure(it) {
    var img = new Image();
    img.onload = function () {
      it.w = img.naturalWidth; it.h = img.naturalHeight;
      updateRow(it);
    };
    img.onerror = function () { it.broken = true; updateRow(it); };
    img.src = it.url;
  }

  // ---------- Строка ----------
  function buildRow(it) {
    var row = document.createElement('div');
    row.className = 'ip-row';
    row.draggable = true;
    row.dataset.id = it.id;
    row.innerHTML =
      '<span class="ip-handle" title="' + t_ip('dragHint') + '">⠿</span>' +
      '<span class="ip-num"></span>' +
      '<img class="ip-thumb" alt="">' +
      '<div class="ip-info">' +
        '<div class="ip-name"></div>' +
        '<div class="ip-meta"></div>' +
      '</div>' +
      '<div class="ip-actions">' +
        '<button class="ip-btn ip-up" type="button" title="' + t_ip('up') + '">↑</button>' +
        '<button class="ip-btn ip-down" type="button" title="' + t_ip('down') + '">↓</button>' +
        '<button class="ip-btn ip-rot" type="button" title="' + t_ip('rotate') + '">↻</button>' +
        '<button class="ip-btn ip-del" type="button" title="' + t_ip('remove') + '">✕</button>' +
      '</div>';

    row.querySelector('.ip-thumb').src = it.url;
    row.querySelector('.ip-name').textContent = it.file.name;

    row.querySelector('.ip-del').addEventListener('click', function () {
      items = items.filter(function (x) { return x.id !== it.id; });
      URL.revokeObjectURL(it.url);
      row.remove();
      if (!items.length) { stage.classList.remove('show'); dropzone.style.display = ''; }
      render();
    });
    row.querySelector('.ip-rot').addEventListener('click', function () {
      it.rotate = (it.rotate + 90) % 360;
      updateRow(it);
    });
    row.querySelector('.ip-up').addEventListener('click', function () { move(it, -1); });
    row.querySelector('.ip-down').addEventListener('click', function () { move(it, 1); });

    row.addEventListener('dragstart', function (e) {
      dragId = it.id;
      row.classList.add('dragging');
      try { e.dataTransfer.setData('text/plain', String(it.id)); } catch (err) {}
      e.dataTransfer.effectAllowed = 'move';
    });
    row.addEventListener('dragend', function () {
      dragId = null;
      row.classList.remove('dragging');
      listEl.querySelectorAll('.ip-row').forEach(function (r) { r.classList.remove('drop-before', 'drop-after'); });
    });
    row.addEventListener('dragover', function (e) {
      if (dragId === null || dragId === it.id) return;
      e.preventDefault();
      var rect = row.getBoundingClientRect();
      var after = e.clientY > rect.top + rect.height / 2;
      row.classList.toggle('drop-after', after);
      row.classList.toggle('drop-before', !after);
    });
    row.addEventListener('dragleave', function () {
      row.classList.remove('drop-before', 'drop-after');
    });
    row.addEventListener('drop', function (e) {
      e.preventDefault();
      if (dragId === null || dragId === it.id) return;
      var rect = row.getBoundingClientRect();
      var after = e.clientY > rect.top + rect.height / 2;
      reorder(dragId, it.id, after);
      row.classList.remove('drop-before', 'drop-after');
    });

    it.rowEl = row;
    updateRow(it, row);
    return row;
  }

  function move(it, delta) {
    var i = items.indexOf(it);
    var j = i + delta;
    if (j < 0 || j >= items.length) return;
    items.splice(i, 1);
    items.splice(j, 0, it);
    redrawList();
  }

  function reorder(fromId, toId, after) {
    var from = items.filter(function (x) { return x.id === fromId; })[0];
    if (!from) return;
    items = items.filter(function (x) { return x.id !== fromId; });
    var idx = items.map(function (x) { return x.id; }).indexOf(toId);
    items.splice(after ? idx + 1 : idx, 0, from);
    redrawList();
  }

  function redrawList() {
    items.forEach(function (it) { listEl.appendChild(it.rowEl); });
    render();
  }

  function updateRow(it, rowRef) {
    var row = rowRef || it.rowEl;
    if (!row) return;
    var meta = row.querySelector('.ip-meta');
    var thumb = row.querySelector('.ip-thumb');
    thumb.style.transform = 'rotate(' + it.rotate + 'deg)';

    if (it.broken) {
      meta.textContent = t_ip('brokenFile');
      row.classList.add('is-err');
      return;
    }
    var bits = [fmtSize(it.file.size)];
    if (it.w) bits.push(it.w + '×' + it.h + ' px');
    if (it.rotate) bits.push(t_ip('rotated', it.rotate));
    if (/\.webp$/i.test(it.file.name)) bits.push(t_ip('webpToJpeg'));
    meta.textContent = bits.join(' · ');
  }

  // ---------- Сборка PDF ----------
  btnBuild.addEventListener('click', function () {
    var usable = items.filter(function (x) { return !x.broken; });
    if (!usable.length) return;
    btnBuild.disabled = true;
    btnBuild.textContent = t_ip('building');
    build(usable).then(function (bytes) {
      var name = (inpName.value.trim() || 'images') .replace(/\.pdf$/i, '');
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), name + '.pdf');
    }).catch(function (e) {
      showToast(e && e.message ? e.message : t_ip('buildFailed'));
    }).then(function () {
      btnBuild.disabled = false;
      render();
    });
  });

  function build(list) {
    if (typeof PDFLib === 'undefined') {
      return Promise.reject(new Error(t_ip('libFailed')));
    }
    return PDFLib.PDFDocument.create().then(function (doc) {
      var chain = Promise.resolve();
      list.forEach(function (it) {
        chain = chain.then(function () { return addPage(doc, it); });
      });
      return chain.then(function () { return doc.save(); });
    });
  }

  function addPage(doc, it) {
    return embedImage(doc, it).then(function (img) {
      // поворот применяем к габаритам: повёрнутый кадр меняет пропорции
      var iw = img.width, ih = img.height;
      if (it.rotate === 90 || it.rotate === 270) { var t = iw; iw = ih; ih = t; }

      var margin = MARGINS[selMargin.value] || 0;
      var page, pw, ph;

      if (selSize.value === 'auto') {
        // страница по размеру картинки: пиксели считаем при 96 dpi
        pw = iw * 0.75 + margin * 2;
        ph = ih * 0.75 + margin * 2;
        page = doc.addPage([pw, ph]);
      } else {
        var s = SIZES[selSize.value] || SIZES.a4;
        var orient = selOrient.value;
        var landscape = orient === 'landscape' || (orient === 'auto' && iw > ih);
        pw = landscape ? s[1] : s[0];
        ph = landscape ? s[0] : s[1];
        page = doc.addPage([pw, ph]);
      }

      var boxW = pw - margin * 2, boxH = ph - margin * 2;
      var scale = Math.min(boxW / iw, boxH / ih);
      var dw = iw * scale, dh = ih * scale;
      var x = (pw - dw) / 2, y = (ph - dh) / 2;

      // it.rotate — по часовой (как крутится превью через CSS transform).
      // В PDF положительный угол отсчитывается ПРОТИВ часовой, поэтому
      // инвертируем: иначе картинка в файле лежит зеркально тому, что видел
      // пользователь на экране.
      var pdfDeg = (360 - it.rotate) % 360;
      var opts = { width: dw, height: dh, rotate: PDFLib.degrees(pdfDeg) };
      if (pdfDeg === 90)       { opts.x = x + dw; opts.y = y;      opts.width = dh; opts.height = dw; }
      else if (pdfDeg === 180) { opts.x = x + dw; opts.y = y + dh; }
      else if (pdfDeg === 270) { opts.x = x;      opts.y = y + dh; opts.width = dh; opts.height = dw; }
      else                     { opts.x = x;      opts.y = y; }

      page.drawImage(img, opts);
    });
  }

  function embedImage(doc, it) {
    return it.file.arrayBuffer().then(function (buf) {
      var b = new Uint8Array(buf);
      if (b[0] === 0xFF && b[1] === 0xD8) return doc.embedJpg(b);
      if (b[0] === 0x89 && b[1] === 0x50) return doc.embedPng(b);
      // WebP и всё прочее — через canvas в JPEG
      return toJpeg(it).then(function (jpg) { return doc.embedJpg(jpg); });
    });
  }

  function toJpeg(it) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var cv = document.createElement('canvas');
        cv.width = img.naturalWidth; cv.height = img.naturalHeight;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#fff';                 // прозрачность иначе станет чёрной
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(img, 0, 0);
        cv.toBlob(function (blob) {
          if (!blob) { reject(new Error(t_ip('convertFailed', it.file.name))); return; }
          blob.arrayBuffer().then(function (b) { resolve(new Uint8Array(b)); });
        }, 'image/jpeg', 0.92);
      };
      img.onerror = function () { reject(new Error(t_ip('openFailed', it.file.name))); };
      img.src = it.url;
    });
  }

  // ---------- Итоги ----------
  [selSize, selOrient, selMargin].forEach(function (el) {
    el.addEventListener('change', render);
  });

  function render() {
    var ok = items.filter(function (x) { return !x.broken; });
    var total = items.reduce(function (s, x) { return s + x.file.size; }, 0);
    summaryEl.textContent = t_ip('summary', ok.length, fmtSize(total));

    // «Ориентация» имеет смысл только для фиксированного формата
    selOrient.disabled = selSize.value === 'auto';
    document.getElementById('orient-wrap').classList.toggle('is-off', selSize.value === 'auto');

    btnBuild.disabled = ok.length === 0;
    btnBuild.textContent = t_ip('buildBtn', ok.length);

    listEl.querySelectorAll('.ip-row').forEach(function (r, i) {
      r.querySelector('.ip-num').textContent = i + 1;
    });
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
    if (bytes < 1024) return bytes + ' ' + t_ip('b');
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ' + t_ip('kb');
    return (bytes / 1024 / 1024).toFixed(2) + ' ' + t_ip('mb');
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3000);
  }

  render();
})();
