(function () {
  'use strict';

  var T_FAV = {
    ru: {
      notImage: 'Это не изображение',
      loadFail: 'Не удалось открыть картинку',
      downloadPng: 'Скачать PNG',
      buildingZip: 'Собираю архив...',
      zipReady: 'Архив готов',
      htmlCopied: 'HTML-теги скопированы'
    },
    en: {
      notImage: 'This is not an image',
      loadFail: 'Could not open the image',
      downloadPng: 'Download PNG',
      buildingZip: 'Building the archive...',
      zipReady: 'Archive ready',
      htmlCopied: 'HTML tags copied'
    },
    es: {
      notImage: 'Esto no es una imagen',
      loadFail: 'No se pudo abrir la imagen',
      downloadPng: 'Descargar PNG',
      buildingZip: 'Generando el archivo...',
      zipReady: 'Archivo listo',
      htmlCopied: 'Etiquetas HTML copiadas'
    },
    uk: {
      notImage: 'Це не зображення',
      loadFail: 'Не вдалося відкрити картинку',
      downloadPng: 'Завантажити PNG',
      buildingZip: 'Збираю архів...',
      zipReady: 'Архів готовий',
      htmlCopied: 'HTML-теги скопійовано'
    }
  };
  var L_FAV = (typeof SOLVLY_LANG !== 'undefined' && T_FAV[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_fav(key) {
    var v = T_FAV[L_FAV][key];
    return v !== undefined ? v : T_FAV.ru[key];
  }

  var SIZES = [16, 32, 48, 180, 192, 512];      // PNG-набор
  var ICO_SIZES = [16, 32, 48];                 // что кладём в favicon.ico

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var result    = document.getElementById('result');
  var favSizes  = document.getElementById('fav-sizes');
  var favHtml   = document.getElementById('fav-html');
  var bgColorEl = document.getElementById('bg-color');

  var sourceImg = null;   // загруженный Image
  var fit = 'contain';
  var bg = 'transparent';
  var pngCache = {};       // size -> {canvas, blob, url}

  // ---- Загрузка ----
  function loadFile(file) {
    if (!file || !file.type.startsWith('image/')) { showToast(t_fav('notImage')); return; }
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        sourceImg = img;
        renderAll();
        result.style.display = 'block';
      };
      img.onerror = function () { showToast(t_fav('loadFail')); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  fileInput.addEventListener('change', function () {
    if (fileInput.files[0]) loadFile(fileInput.files[0]);
  });
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
  });
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData || {}).items || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') === 0) { loadFile(items[i].getAsFile()); e.preventDefault(); return; }
    }
  });

  // ---- Рисуем один размер на canvas ----
  function drawSize(size) {
    var c = document.createElement('canvas');
    c.width = size; c.height = size;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (bg !== 'transparent') {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);
    }

    var iw = sourceImg.naturalWidth, ih = sourceImg.naturalHeight;
    var scale, dw, dh, dx, dy;

    if (fit === 'cover') {
      scale = Math.max(size / iw, size / ih);
    } else { // contain
      scale = Math.min(size / iw, size / ih);
    }
    dw = iw * scale; dh = ih * scale;
    dx = (size - dw) / 2; dy = (size - dh) / 2;
    ctx.drawImage(sourceImg, dx, dy, dw, dh);
    return c;
  }

  // ---- Перерисовать всё ----
  function renderAll() {
    // чистим старые url
    Object.keys(pngCache).forEach(function (k) {
      if (pngCache[k].url) URL.revokeObjectURL(pngCache[k].url);
    });
    pngCache = {};
    favSizes.innerHTML = '';

    SIZES.forEach(function (size) {
      var canvas = drawSize(size);
      pngCache[size] = { canvas: canvas, url: canvas.toDataURL('image/png') };

      var cell = document.createElement('div');
      cell.className = 'fav-size-cell';
      var previewSize = Math.min(size, 96);
      cell.innerHTML =
        '<div class="fav-size-preview" style="width:' + previewSize + 'px;height:' + previewSize + 'px;">' +
          '<img src="' + pngCache[size].url + '" width="' + previewSize + '" height="' + previewSize + '" alt="">' +
        '</div>' +
        '<div class="fav-size-label">' + size + '×' + size + '</div>' +
        '<button class="btn-copy fav-dl-one" data-size="' + size + '">' + t_fav('downloadPng') + '</button>';
      favSizes.appendChild(cell);
    });

    // HTML-теги
    favHtml.textContent =
      '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n' +
      '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n' +
      '<link rel="icon" href="/favicon.ico" sizes="any">\n' +
      '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n' +
      '<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">';

    // скачивание одного PNG
    favSizes.querySelectorAll('.fav-dl-one').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var size = +btn.dataset.size;
        pngCache[size].canvas.toBlob(function (blob) {
          downloadBlob(blob, filenameForSize(size));
        }, 'image/png');
      });
    });
  }

  function filenameForSize(size) {
    if (size === 180) return 'apple-touch-icon.png';
    if (size === 16)  return 'favicon-16x16.png';
    if (size === 32)  return 'favicon-32x32.png';
    return 'icon-' + size + '.png';
  }

  // ---- Опции ----
  document.querySelectorAll('[data-fit]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-fit]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      fit = btn.dataset.fit;
      if (sourceImg) renderAll();
    });
  });
  document.querySelectorAll('[data-bg]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-bg]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      bg = btn.dataset.bg;
      if (sourceImg) renderAll();
    });
  });
  bgColorEl.addEventListener('input', function () {
    document.querySelectorAll('[data-bg]').forEach(function (b) { b.classList.remove('active'); });
    bg = bgColorEl.value;
    if (sourceImg) renderAll();
  });

  // ---- Скачивание blob ----
  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // Получить PNG-байты (Uint8Array) для размера
  function pngBytes(size) {
    return new Promise(function (resolve) {
      drawSize(size).toBlob(function (blob) {
        blob.arrayBuffer().then(function (buf) { resolve(new Uint8Array(buf)); });
      }, 'image/png');
    });
  }

  // ============================================================
  // Сборка .ICO из нескольких PNG (ICO умеет содержать PNG-кадры)
  // ============================================================
  function buildIco(pngList) {
    // pngList: [{size, bytes}]
    var count = pngList.length;
    var header = 6 + count * 16;
    var totalData = pngList.reduce(function (s, p) { return s + p.bytes.length; }, 0);
    var buf = new Uint8Array(header + totalData);
    var dv = new DataView(buf.buffer);

    dv.setUint16(0, 0, true);      // reserved
    dv.setUint16(2, 1, true);      // type 1 = icon
    dv.setUint16(4, count, true);  // count

    var offset = header;
    pngList.forEach(function (p, i) {
      var e = 6 + i * 16;
      var dim = p.size >= 256 ? 0 : p.size;   // 0 означает 256
      buf[e] = dim;                 // width
      buf[e + 1] = dim;             // height
      buf[e + 2] = 0;               // palette
      buf[e + 3] = 0;               // reserved
      dv.setUint16(e + 4, 1, true); // color planes
      dv.setUint16(e + 6, 32, true);// bpp
      dv.setUint32(e + 8, p.bytes.length, true);  // size of data
      dv.setUint32(e + 12, offset, true);         // offset
      buf.set(p.bytes, offset);
      offset += p.bytes.length;
    });
    return new Blob([buf], { type: 'image/x-icon' });
  }

  function makeIco() {
    return Promise.all(ICO_SIZES.map(function (size) {
      return pngBytes(size).then(function (bytes) { return { size: size, bytes: bytes }; });
    })).then(buildIco);
  }

  document.getElementById('btn-ico').addEventListener('click', function () {
    if (!sourceImg) return;
    makeIco().then(function (blob) { downloadBlob(blob, 'favicon.ico'); });
  });

  // ============================================================
  // ZIP (store, без сжатия) — PNG уже сжаты, поэтому store ок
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

  function strBytes(s) {
    var a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xFF;
    return a;
  }

  function buildZip(files) {
    // files: [{name, bytes}]
    var chunks = [];
    var central = [];
    var offset = 0;

    files.forEach(function (f) {
      var nameB = strBytes(f.name);
      var crc = crc32(f.bytes);
      var size = f.bytes.length;

      // local file header
      var lh = new Uint8Array(30 + nameB.length);
      var dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);        // version
      dv.setUint16(6, 0, true);         // flags
      dv.setUint16(8, 0, true);         // method 0 = store
      dv.setUint16(10, 0, true);        // time
      dv.setUint16(12, 0, true);        // date
      dv.setUint32(14, crc, true);
      dv.setUint32(18, size, true);     // comp size
      dv.setUint32(22, size, true);     // uncomp size
      dv.setUint16(26, nameB.length, true);
      dv.setUint16(28, 0, true);
      lh.set(nameB, 30);

      chunks.push(lh, f.bytes);

      // central directory record
      var ch = new Uint8Array(46 + nameB.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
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

      offset += lh.length + f.bytes.length;
    });

    var centralSize = central.reduce(function (s, c) { return s + c.length; }, 0);
    var centralOffset = offset;

    var end = new Uint8Array(22);
    var ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, centralOffset, true);
    ev.setUint16(20, 0, true);

    return new Blob(chunks.concat(central, [end]), { type: 'application/zip' });
  }

  document.getElementById('btn-zip').addEventListener('click', function () {
    if (!sourceImg) return;
    showToast(t_fav('buildingZip'));

    var jobs = SIZES.map(function (size) {
      return pngBytes(size).then(function (bytes) {
        return { name: filenameForSize(size), bytes: bytes };
      });
    });
    // + ico + html-сниппет
    Promise.all(jobs).then(function (pngFiles) {
      return makeIco().then(function (icoBlob) {
        return icoBlob.arrayBuffer().then(function (buf) {
          pngFiles.push({ name: 'favicon.ico', bytes: new Uint8Array(buf) });
          pngFiles.push({ name: 'favicon-tags.html', bytes: strBytes(favHtml.textContent) });
          return pngFiles;
        });
      });
    }).then(function (allFiles) {
      var zip = buildZip(allFiles);
      downloadBlob(zip, 'favicons.zip');
      showToast(t_fav('zipReady'));
    });
  });

  // копировать html-теги
  document.getElementById('btn-copy-html').addEventListener('click', function () {
    navigator.clipboard.writeText(favHtml.textContent).then(function () {
      showToast(t_fav('htmlCopied'));
    });
  });

  // очистить
  document.getElementById('btn-clear').addEventListener('click', function () {
    sourceImg = null;
    fileInput.value = '';
    favSizes.innerHTML = '';
    result.style.display = 'none';
  });

})();
