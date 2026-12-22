// ============================================================
// Сжатие фото под ТОЧНЫЙ лимит веса.
//
// Обычные сжималки дают ползунок качества: человек двигает его наугад,
// смотрит на вес, двигает снова. Здесь наоборот — задаётся цифра («не
// больше 200 КБ»), а качество подбирает программа.
//
// Алгоритм: двоичный поиск по качеству JPEG (около 8 проб вместо сотни
// перебором). Если даже на минимальном качестве файл не влезает — уменьшаем
// разрешение и ищем снова: лучше отдать снимок поменьше, но чёткий, чем
// исходного размера и в квадратиках.
//
// Побочный полезный эффект: пересборка через canvas выбрасывает EXIF,
// включая геометку. Поворот при этом не теряется — браузеры применяют
// EXIF-ориентацию при отрисовке, так что в пиксели он попадает уже верным.
// ============================================================

(function () {
  'use strict';

  var T_CTS = {
    ru: {
      skippedPrefix: 'Пропущено — ',
      skipType: function (n) { return 'не картинок: ' + n; },
      skipSize: function (n) { return 'слишком больших: ' + n; },
      skipLimit: function (max, n) { return 'сверх лимита ' + max + ': ' + n; },
      pickingQuality: 'Подбираем качество…',
      needTarget: 'Укажите целевой размер — минимум 5 КБ',
      allDone: 'Всё уже сжато',
      fileOpenFail: 'файл не открывается',
      shrunkNote: function (w, h) { return 'уменьшено до ' + w + '×' + h + ' · '; },
      qualityNote: function (q) { return 'качество ' + q + '%'; },
      noShrinkFail: 'без уменьшения размеров в лимит не уложиться',
      limitForPhoto: 'предел для этого снимка',
      processingError: 'ошибка обработки',
      errorPrefix: 'Ошибка: ',
      removeTitle: 'Убрать',
      filesCountLabel: function (n) { return 'Файлов: ' + n; },
      limitLabel: function (s) { return 'лимит ' + s; },
      readyLabel: function (n, was, now) { return 'готово: ' + n + ' · ' + was + ' → ' + now; },
      btnRunDefault: '⚙ Сжать под лимит',
      btnRunAgain: 'Сжать заново',
      btnZipOne: '⬇ Скачать ZIP',
      btnZipMany: function (n) { return '⬇ Скачать все (' + n + ') в ZIP'; },
      unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ'
    },
    en: {
      skippedPrefix: 'Skipped — ',
      skipType: function (n) { return 'not images: ' + n; },
      skipSize: function (n) { return 'too large: ' + n; },
      skipLimit: function (max, n) { return 'over the ' + max + ' limit: ' + n; },
      pickingQuality: 'Finding the right quality…',
      needTarget: 'Enter a target size — at least 5 KB',
      allDone: 'Everything is already compressed',
      fileOpenFail: "the file won't open",
      shrunkNote: function (w, h) { return 'shrunk to ' + w + '×' + h + ' · '; },
      qualityNote: function (q) { return 'quality ' + q + '%'; },
      noShrinkFail: "couldn't fit the limit without shrinking the image",
      limitForPhoto: 'limit for this photo',
      processingError: 'processing error',
      errorPrefix: 'Error: ',
      removeTitle: 'Remove',
      filesCountLabel: function (n) { return 'Files: ' + n; },
      limitLabel: function (s) { return 'limit ' + s; },
      readyLabel: function (n, was, now) { return 'done: ' + n + ' · ' + was + ' → ' + now; },
      btnRunDefault: '⚙ Compress to limit',
      btnRunAgain: 'Compress again',
      btnZipOne: '⬇ Download ZIP',
      btnZipMany: function (n) { return '⬇ Download all (' + n + ') as ZIP'; },
      unitB: 'B', unitKB: 'KB', unitMB: 'MB'
    },
    es: {
      skippedPrefix: 'Omitidos — ',
      skipType: function (n) { return 'no son imágenes: ' + n; },
      skipSize: function (n) { return 'demasiado grandes: ' + n; },
      skipLimit: function (max, n) { return 'superan el límite de ' + max + ': ' + n; },
      pickingQuality: 'Ajustando la calidad…',
      needTarget: 'Indica un tamaño objetivo — mínimo 5 KB',
      allDone: 'Todo ya está comprimido',
      fileOpenFail: 'el archivo no se puede abrir',
      shrunkNote: function (w, h) { return 'reducido a ' + w + '×' + h + ' · '; },
      qualityNote: function (q) { return 'calidad ' + q + '%'; },
      noShrinkFail: 'no se pudo ajustar al límite sin reducir el tamaño',
      limitForPhoto: 'límite para esta foto',
      processingError: 'error de procesamiento',
      errorPrefix: 'Error: ',
      removeTitle: 'Quitar',
      filesCountLabel: function (n) { return 'Archivos: ' + n; },
      limitLabel: function (s) { return 'límite ' + s; },
      readyLabel: function (n, was, now) { return 'listo: ' + n + ' · ' + was + ' → ' + now; },
      btnRunDefault: '⚙ Comprimir al límite',
      btnRunAgain: 'Comprimir de nuevo',
      btnZipOne: '⬇ Descargar ZIP',
      btnZipMany: function (n) { return '⬇ Descargar todo (' + n + ') en ZIP'; },
      unitB: 'B', unitKB: 'KB', unitMB: 'MB'
    },
    uk: {
      skippedPrefix: 'Пропущено — ',
      skipType: function (n) { return 'не зображень: ' + n; },
      skipSize: function (n) { return 'завеликих: ' + n; },
      skipLimit: function (max, n) { return 'понад ліміт ' + max + ': ' + n; },
      pickingQuality: 'Добираємо якість…',
      needTarget: 'Вкажіть цільовий розмір — мінімум 5 КБ',
      allDone: 'Усе вже стиснуто',
      fileOpenFail: 'файл не відкривається',
      shrunkNote: function (w, h) { return 'зменшено до ' + w + '×' + h + ' · '; },
      qualityNote: function (q) { return 'якість ' + q + '%'; },
      noShrinkFail: 'без зменшення розмірів у ліміт не вкластися',
      limitForPhoto: 'межа для цього знімка',
      processingError: 'помилка обробки',
      errorPrefix: 'Помилка: ',
      removeTitle: 'Прибрати',
      filesCountLabel: function (n) { return 'Файлів: ' + n; },
      limitLabel: function (s) { return 'ліміт ' + s; },
      readyLabel: function (n, was, now) { return 'готово: ' + n + ' · ' + was + ' → ' + now; },
      btnRunDefault: '⚙ Стиснути під ліміт',
      btnRunAgain: 'Стиснути заново',
      btnZipOne: '⬇ Завантажити ZIP',
      btnZipMany: function (n) { return '⬇ Завантажити всі (' + n + ') у ZIP'; },
      unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ'
    }
  };
  var L_CTS = (typeof SOLVLY_LANG !== 'undefined' && T_CTS[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_cts(key) {
    var v = T_CTS[L_CTS][key];
    return v !== undefined ? v : T_CTS.ru[key];
  }

  var dropzone   = document.getElementById('dropzone');
  var fileInput  = document.getElementById('file-input');
  var stage      = document.getElementById('cmp-stage');
  var listEl     = document.getElementById('cmp-list');
  var summaryEl  = document.getElementById('cmp-summary');
  var btnAddMore = document.getElementById('btn-add-more');
  var btnClear   = document.getElementById('btn-clear');
  var btnRun     = document.getElementById('btn-run');
  var btnZip     = document.getElementById('btn-zip');
  var selTarget  = document.getElementById('sel-target');
  var inpCustom  = document.getElementById('inp-custom');
  var selMaxDim  = document.getElementById('sel-maxdim');
  var chkKeepDim = document.getElementById('chk-keepdim');
  var toast      = document.getElementById('toast');

  var MAX_FILES = 60;
  var MAX_SIZE = 60 * 1024 * 1024;
  var Q_MAX = 0.95;    // выше смысла нет: вес растёт, глазу разницы уже не видно
  var Q_KEEP = 0.5;    // ниже этого JPEG идёт квадратами — лучше уменьшить снимок
  var Q_AIM = 0.72;    // к какому качеству стремимся, когда уменьшаем
  var STEPS = 6;

  var items = [];
  var seq = 0;
  var running = false;

  // ---------- загрузка ----------
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    addFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener('change', function () { addFiles(fileInput.files); fileInput.value = ''; });
  btnAddMore.addEventListener('click', function () { fileInput.click(); });

  btnClear.addEventListener('click', function () {
    items.forEach(function (it) { URL.revokeObjectURL(it.url); });
    items = []; listEl.innerHTML = '';
    stage.classList.remove('show');
    dropzone.style.display = '';
    render();
  });

  function addFiles(fileList) {
    var incoming = Array.prototype.slice.call(fileList || []);
    if (!incoming.length) return;
    var skipType = 0, skipSize = 0, skipLimit = 0, accepted = [];
    incoming.forEach(function (f) {
      if (!/\.(jpe?g|png|webp|bmp)$/i.test(f.name)) { skipType++; return; }
      if (f.size > MAX_SIZE) { skipSize++; return; }
      if (items.length + accepted.length >= MAX_FILES) { skipLimit++; return; }
      accepted.push(f);
    });
    var msgs = [];
    if (skipType) msgs.push(t_cts('skipType')(skipType));
    if (skipSize) msgs.push(t_cts('skipSize')(skipSize));
    if (skipLimit) msgs.push(t_cts('skipLimit')(MAX_FILES, skipLimit));
    if (msgs.length) showToast(t_cts('skippedPrefix') + msgs.join(', '));
    if (!accepted.length) return;

    dropzone.style.display = 'none';
    stage.classList.add('show');

    accepted.forEach(function (file) {
      var it = {
        id: ++seq, file: file,
        baseName: file.name.replace(/\.[^.]+$/, ''),
        url: URL.createObjectURL(file),
        out: null, status: 'wait', note: '', rowEl: null
      };
      items.push(it);
      listEl.appendChild(buildRow(it));
    });
    render();
  }

  // ---------- целевой вес ----------
  selTarget.addEventListener('change', function () {
    inpCustom.classList.toggle('show', selTarget.value === 'custom');
    if (selTarget.value === 'custom') inpCustom.focus();
    resetResults();
    render();
  });
  inpCustom.addEventListener('input', function () { resetResults(); render(); });
  selMaxDim.addEventListener('change', function () { resetResults(); render(); });
  chkKeepDim.addEventListener('change', function () {
    selMaxDim.disabled = chkKeepDim.checked;
    resetResults(); render();
  });

  function targetBytes() {
    var v = selTarget.value === 'custom'
      ? parseFloat((inpCustom.value || '').replace(',', '.')) || 0
      : parseFloat(selTarget.value);
    return Math.round(v * 1024);
  }

  function resetResults() {
    items.forEach(function (it) {
      if (it.status === 'done' || it.status === 'partial') { it.status = 'wait'; it.out = null; it.note = ''; updateRow(it); }
    });
  }

  // ---------- сжатие ----------
  btnRun.addEventListener('click', function () {
    if (running) return;
    var target = targetBytes();
    if (!target || target < 5 * 1024) { showToast(t_cts('needTarget')); return; }
    var queue = items.filter(function (it) { return it.status !== 'done'; });
    if (!queue.length) { showToast(t_cts('allDone')); return; }

    running = true;
    btnRun.disabled = true;
    btnRun.textContent = t_cts('pickingQuality');

    queue.reduce(function (chain, it) {
      return chain.then(function () {
        it.status = 'work'; updateRow(it);
        return compress(it, target).then(function () { updateRow(it); render(); });
      });
    }, Promise.resolve()).then(function () {
      running = false;
      btnRun.disabled = false;
      render();
    });
  });

  function loadImage(it) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { rej(new Error(t_cts('fileOpenFail'))); };
      im.src = it.url;
    });
  }

  function draw(im, scale) {
    var w = Math.max(1, Math.round(im.naturalWidth * scale));
    var h = Math.max(1, Math.round(im.naturalHeight * scale));
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';                  // прозрачный PNG иначе почернеет в JPEG
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, 0, 0, w, h);
    return cv;
  }

  function encode(cv, q) {
    return new Promise(function (res) {
      cv.toBlob(function (b) { res(b); }, 'image/jpeg', q);
    });
  }

  // Двоичный поиск лучшего качества, которое ещё влезает в лимит.
  function searchQuality(cv, target, floor) {
    var lo = floor, hi = Q_MAX, best = null, bestQ = floor, step = 0;
    function iterate() {
      var q = (lo + hi) / 2;
      return encode(cv, q).then(function (blob) {
        if (blob && blob.size <= target) { best = blob; bestQ = q; lo = q; }
        else { hi = q; }
        step++;
        if (step < STEPS && hi - lo > 0.015) return iterate();
        return { blob: best, q: bestQ };
      });
    }
    return iterate();
  }

  // Главная логика подбора.
  //
  // Наивный путь — уменьшать снимок шагами по 20%, пока не влезет, — стоит
  // 35–60 кодирований на файл, а это десятки секунд на 12-мегапиксельном фото.
  // Вместо этого пользуемся тем, что вес JPEG растёт примерно как КВАДРАТ
  // масштаба: одна проба даёт достаточно, чтобы вычислить нужный масштаб
  // сразу. Выходит 8–10 кодирований вместо шестидесяти.
  //
  // Порядок предпочтений: сначала пытаемся сохранить исходное разрешение,
  // опуская качество до 50%; ниже этого JPEG рассыпается на квадраты, и
  // уменьшенный, но чистый снимок выглядит заметно лучше, чем полноразмерная
  // каша. Поэтому дальше уменьшаем разрешение, целясь в качество около 72%.
  function compress(it, target) {
    return loadImage(it).then(function (im) {
      var cap = chkKeepDim.checked ? 0 : parseInt(selMaxDim.value, 10) || 0;
      var scale = 1;
      if (cap) {
        var longest = Math.max(im.naturalWidth, im.naturalHeight);
        if (longest > cap) scale = cap / longest;
      }

      var attempt = 0;
      var fallback = null;

      function step() {
        var cv = draw(im, scale);

        return encode(cv, Q_MAX).then(function (top) {
          // влезает даже на максимуме — ничего подбирать не нужно
          if (top && top.size <= target) {
            return finish(cv, { blob: top, q: Q_MAX });
          }
          var floor = (attempt === 0 && !cap) ? Q_KEEP : Q_AIM;
          return encode(cv, floor).then(function (probe) {
            if (probe && probe.size <= target) {
              return searchQuality(cv, target, floor).then(function (r) {
                return finish(cv, r.blob ? r : { blob: probe, q: floor });
              });
            }
            // не влезли: запоминаем лучший результат и считаем нужный масштаб
            if (probe && (!fallback || probe.size < fallback.blob.size)) {
              fallback = { blob: probe, q: floor, w: cv.width, h: cv.height };
            }
            if (chkKeepDim.checked || attempt >= 4 || !probe) {
              it.out = fallback;
              it.status = 'partial';
              it.note = chkKeepDim.checked
                ? t_cts('noShrinkFail')
                : t_cts('limitForPhoto');
              return;
            }
            attempt++;
            var k = Math.sqrt(target / probe.size) * 0.98;
            scale = Math.max(0.04, scale * Math.max(0.2, Math.min(0.95, k)));
            return step();
          });
        });
      }

      function finish(cv, r) {
        it.out = { blob: r.blob, q: r.q, w: cv.width, h: cv.height };
        it.status = 'done';
        var shrunk = cv.width !== im.naturalWidth;
        it.note = (shrunk ? t_cts('shrunkNote')(cv.width, cv.height) : '') +
                  t_cts('qualityNote')(Math.round(r.q * 100));
      }

      return step();
    }).catch(function (e) {
      it.status = 'err';
      it.note = (e && e.message) || t_cts('processingError');
    });
  }

  // ---------- строки ----------
  function buildRow(it) {
    var row = document.createElement('div');
    row.className = 'cmp-row';
    row.innerHTML =
      '<img class="cmp-thumb" alt="">' +
      '<div class="cmp-info">' +
        '<div class="cmp-name"></div>' +
        '<div class="cmp-meta"></div>' +
        '<div class="cmp-prog"><span></span></div>' +
      '</div>' +
      '<button class="cmp-dl" type="button">⬇</button>' +
      '<button class="cmp-del" type="button" title="' + t_cts('removeTitle') + '">✕</button>';

    row.querySelector('.cmp-thumb').src = it.url;
    row.querySelector('.cmp-name').textContent = it.file.name;
    row.querySelector('.cmp-del').addEventListener('click', function () {
      items = items.filter(function (x) { return x.id !== it.id; });
      URL.revokeObjectURL(it.url);
      row.remove();
      if (!items.length) { stage.classList.remove('show'); dropzone.style.display = ''; }
      render();
    });
    row.querySelector('.cmp-dl').addEventListener('click', function () {
      if (!it.out) return;
      download(it.out.blob, it.baseName + '.jpg');
    });

    it.rowEl = row;
    updateRow(it, row);
    return row;
  }

  function updateRow(it, rowRef) {
    var row = rowRef || it.rowEl;
    if (!row) return;
    row.className = 'cmp-row' + (it.status === 'err' ? ' is-err' : '') +
      (it.status === 'partial' ? ' is-partial' : '') + (it.status === 'work' ? ' is-work' : '');

    var meta = row.querySelector('.cmp-meta');
    var dl = row.querySelector('.cmp-dl');
    var bar = row.querySelector('.cmp-prog span');

    if (it.status === 'wait') { meta.textContent = fmt(it.file.size); dl.disabled = true; bar.style.width = '0'; return; }
    if (it.status === 'work') { meta.textContent = t_cts('pickingQuality'); dl.disabled = true; bar.style.width = '45%'; return; }
    if (it.status === 'err')  { meta.textContent = t_cts('errorPrefix') + it.note; dl.disabled = true; bar.style.width = '0'; return; }

    var was = it.file.size, now = it.out.blob.size;
    var pct = Math.max(0, Math.round((1 - now / was) * 100));
    meta.textContent = fmt(was) + ' → ' + fmt(now) + ' · −' + pct + '% · ' + it.note;
    dl.disabled = false;
    bar.style.width = Math.min(100, Math.round(now / was * 100)) + '%';
  }

  // ---------- итоги ----------
  function render() {
    var done = items.filter(function (it) { return it.out; });
    var target = targetBytes();
    var was = items.reduce(function (s, it) { return s + it.file.size; }, 0);
    var now = done.reduce(function (s, it) { return s + it.out.blob.size; }, 0);

    var parts = [t_cts('filesCountLabel')(items.length)];
    if (target) parts.push(t_cts('limitLabel')(fmt(target)));
    if (done.length) parts.push(t_cts('readyLabel')(done.length, fmt(was), fmt(now)));
    summaryEl.textContent = parts.join(' · ');

    btnRun.disabled = running || !items.length;
    btnRun.textContent = running ? t_cts('pickingQuality')
      : (done.length && done.length === items.length ? t_cts('btnRunAgain') : t_cts('btnRunDefault'));
    btnZip.disabled = done.length < 1;
    btnZip.textContent = done.length > 1 ? t_cts('btnZipMany')(done.length) : t_cts('btnZipOne');
  }

  // ---------- ZIP ----------
  btnZip.addEventListener('click', function () {
    var done = items.filter(function (it) { return it.out; });
    if (!done.length) return;
    var used = {};
    Promise.all(done.map(function (it) {
      return it.out.blob.arrayBuffer().then(function (b) {
        var name = it.baseName + '.jpg';
        if (used[name]) name = it.baseName + '-' + (++used[it.baseName]) + '.jpg';
        else { used[name] = 1; used[it.baseName] = 1; }
        return { name: name, bytes: new Uint8Array(b) };
      });
    })).then(function (files) {
      download(buildZip(files), 'compressed.zip');
    });
  });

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
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
    var a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xFF;
    return a;
  }
  function buildZip(files) {
    var chunks = [], central = [], offset = 0;
    files.forEach(function (f) {
      var nameB = strBytes(f.name), crc = crc32(f.bytes), size = f.bytes.length;
      var lh = new Uint8Array(30 + nameB.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true); dv.setUint32(14, crc, true);
      dv.setUint32(18, size, true); dv.setUint32(22, size, true);
      dv.setUint16(26, nameB.length, true);
      lh.set(nameB, 30); chunks.push(lh, f.bytes);
      var ch = new Uint8Array(46 + nameB.length), cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true); cv.setUint32(24, size, true);
      cv.setUint16(28, nameB.length, true); cv.setUint32(42, offset, true);
      ch.set(nameB, 46); central.push(ch);
      offset += lh.length + size;
    });
    var cs = central.reduce(function (s, c) { return s + c.length; }, 0);
    var end = new Uint8Array(22), ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, cs, true); ev.setUint32(16, offset, true);
    return new Blob(chunks.concat(central, [end]), { type: 'application/zip' });
  }

  // ---------- утилиты ----------
  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function fmt(b) {
    if (b < 1024) return b + ' ' + t_cts('unitB');
    if (b < 1048576) return (b / 1024).toFixed(0) + ' ' + t_cts('unitKB');
    return (b / 1048576).toFixed(2) + ' ' + t_cts('unitMB');
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }

  render();
})();
