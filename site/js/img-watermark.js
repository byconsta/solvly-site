(function () {
  'use strict';

  var T_IW = {
    ru: {
      needImages: 'Нужны изображения',
      defaultText: '© Ваше имя',
      chooseLogoHint: 'выберите логотип',
      logoFail: 'Не удалось открыть логотип',
      chooseLogoFirst: 'Сначала выберите логотип',
      processingN: function (n) { return 'Обрабатываю ' + n + ' фото…'; },
      zipDone: 'Готово — архив скачан'
    },
    en: {
      needImages: 'Images are needed',
      defaultText: '© Your Name',
      chooseLogoHint: 'choose a logo',
      logoFail: 'Could not open the logo',
      chooseLogoFirst: 'Choose a logo first',
      processingN: function (n) { return 'Processing ' + n + ' photos…'; },
      zipDone: 'Done — archive downloaded'
    },
    es: {
      needImages: 'Se necesitan imágenes',
      defaultText: '© Tu nombre',
      chooseLogoHint: 'elige un logotipo',
      logoFail: 'No se pudo abrir el logotipo',
      chooseLogoFirst: 'Elige primero un logotipo',
      processingN: function (n) { return 'Procesando ' + n + ' fotos…'; },
      zipDone: 'Listo — archivo descargado'
    },
    uk: {
      needImages: 'Потрібні зображення',
      defaultText: '© Ваше ім’я',
      chooseLogoHint: 'виберіть логотип',
      logoFail: 'Не вдалося відкрити логотип',
      chooseLogoFirst: 'Спершу виберіть логотип',
      processingN: function (n) { return 'Обробляю ' + n + ' фото…'; },
      zipDone: 'Готово — архів завантажено'
    }
  };
  var L_IW = (typeof SOLVLY_LANG !== 'undefined' && T_IW[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_iw(key) {
    var v = T_IW[L_IW][key];
    return v !== undefined ? v : T_IW.ru[key];
  }

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var panel     = document.getElementById('panel');
  var stage     = document.getElementById('stage');
  var canvas    = document.getElementById('canvas');
  var mark      = document.getElementById('mark');
  var filesEl   = document.getElementById('files');
  var fileName  = document.getElementById('file-name');
  var fText     = document.getElementById('f-text');
  var fFont     = document.getElementById('f-font');
  var fBold     = document.getElementById('f-bold');
  var fSize     = document.getElementById('f-size');
  var fOpacity  = document.getElementById('f-opacity');
  var fAngle    = document.getElementById('f-angle');
  var fColor    = document.getElementById('f-color');
  var fShadow   = document.getElementById('f-shadow');
  var logoInput = document.getElementById('logo-input');
  var logoLabel = document.getElementById('logo-label');

  var images = [];        // { file, img, name }
  var current = 0;
  var type = 'text';
  var logoImg = null;
  var outFormat = 'original';

  // Позиция знака в долях (0..1) от размеров фото — центр знака
  var posX = 0.88, posY = 0.92;
  var previewScale = 1;

  // ============================================================
  // Загрузка
  // ============================================================
  function addFiles(list) {
    var arr = Array.prototype.filter.call(list, function (f) {
      return f.type.indexOf('image/') === 0;
    });
    if (!arr.length) { showToast(t_iw('needImages')); return; }

    var loaded = 0;
    arr.forEach(function (file) {
      var img = new Image();
      img.onload = function () {
        images.push({ file: file, img: img, name: file.name });
        loaded++;
        if (loaded === arr.length) {
          dropzone.style.display = 'none';
          panel.style.display = 'block';
          document.getElementById('btn-save-all').style.display = images.length > 1 ? 'inline-flex' : 'none';
          renderFileList();
          showCurrent();
        }
      };
      img.onerror = function () { loaded++; };
      img.src = URL.createObjectURL(file);
    });
  }

  fileInput.addEventListener('change', function () {
    if (fileInput.files.length) addFiles(fileInput.files);
    fileInput.value = '';
  });
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  });
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData || {}).items || [];
    var files = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') === 0) files.push(items[i].getAsFile());
    }
    if (files.length) { addFiles(files); e.preventDefault(); }
  });

  // ============================================================
  // Список файлов
  // ============================================================
  function renderFileList() {
    if (images.length <= 1) { filesEl.innerHTML = ''; return; }
    filesEl.innerHTML = images.map(function (it, i) {
      return '<button class="iw-file-chip' + (i === current ? ' active' : '') + '" data-idx="' + i + '">' +
        (i + 1) + '</button>';
    }).join('');
    filesEl.querySelectorAll('[data-idx]').forEach(function (b) {
      b.addEventListener('click', function () {
        current = +b.dataset.idx;
        renderFileList();
        showCurrent();
      });
    });
  }

  // ============================================================
  // Превью
  // ============================================================
  function showCurrent() {
    var it = images[current];
    if (!it) return;

    var maxW = 460, maxH = 420;
    previewScale = Math.min(maxW / it.img.width, maxH / it.img.height, 1);

    var w = Math.round(it.img.width * previewScale);
    var h = Math.round(it.img.height * previewScale);

    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(it.img, 0, 0, w, h);

    stage.style.width = w + 'px';
    stage.style.height = h + 'px';

    fileName.textContent = it.name + ' · ' + it.img.width + '×' + it.img.height;
    updateMark();
  }

  function updateMark() {
    var it = images[current];
    if (!it) return;

    var opacity = +fOpacity.value / 100;
    var angle = +fAngle.value;

    mark.style.opacity = opacity;
    mark.style.transform = 'translate(-50%, -50%) rotate(' + angle + 'deg)';
    mark.style.left = (posX * 100) + '%';
    mark.style.top = (posY * 100) + '%';

    if (type === 'text') {
      var text = fText.value || t_iw('defaultText');
      // размер шрифта = % от ширины фото, масштабированный под превью
      var fs = it.img.width * (+fSize.value / 100) * previewScale;
      mark.innerHTML = '';
      mark.textContent = text;
      mark.style.fontFamily = fFont.value;
      mark.style.fontWeight = fBold.checked ? '700' : '400';
      mark.style.fontSize = fs + 'px';
      mark.style.color = fColor.value;
      mark.style.textShadow = fShadow.checked
        ? '0 1px 3px rgba(0,0,0,0.6), 0 0 1px rgba(0,0,0,0.8)' : 'none';
    } else {
      if (!logoImg) { mark.innerHTML = '<span class="iw-mark-empty">' + t_iw('chooseLogoHint') + '</span>'; return; }
      var lw = it.img.width * (+fSize.value / 100) * 3 * previewScale;
      mark.innerHTML = '<img src="' + logoImg.src + '" style="width:' + lw + 'px;display:block;">';
      mark.style.textShadow = 'none';
    }
  }

  // ============================================================
  // Перетаскивание
  // ============================================================
  var dragging = false;

  function startDrag(e) {
    dragging = true;
    mark.classList.add('iw-mark--drag');
    moveDrag(e);
    e.preventDefault();
  }

  function moveDrag(e) {
    if (!dragging) return;
    var rect = stage.getBoundingClientRect();
    var cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    var cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    posX = Math.max(0, Math.min(1, cx / rect.width));
    posY = Math.max(0, Math.min(1, cy / rect.height));
    // снимаем активную быструю позицию
    document.querySelectorAll('.iw-pos').forEach(function (b) { b.classList.remove('active'); });
    updateMark();
  }

  function endDrag() {
    dragging = false;
    mark.classList.remove('iw-mark--drag');
  }

  mark.addEventListener('mousedown', startDrag);
  stage.addEventListener('mousedown', startDrag);
  document.addEventListener('mousemove', moveDrag);
  document.addEventListener('mouseup', endDrag);

  mark.addEventListener('touchstart', startDrag, { passive: false });
  document.addEventListener('touchmove', moveDrag, { passive: false });
  document.addEventListener('touchend', endDrag);

  // ============================================================
  // Настройки
  // ============================================================
  document.querySelectorAll('#type-tabs .vat-mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('#type-tabs .vat-mode-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      type = tab.dataset.type;
      document.getElementById('grp-text').style.display = type === 'text' ? 'block' : 'none';
      document.getElementById('grp-logo').style.display = type === 'logo' ? 'block' : 'none';
      document.getElementById('grp-color').style.display = type === 'text' ? 'block' : 'none';
      updateMark();
    });
  });

  logoInput.addEventListener('change', function () {
    var f = logoInput.files[0];
    if (!f) return;
    var img = new Image();
    img.onload = function () {
      logoImg = img;
      logoLabel.textContent = f.name;
      updateMark();
    };
    img.onerror = function () { showToast(t_iw('logoFail')); };
    img.src = URL.createObjectURL(f);
  });

  [fText, fColor].forEach(function (el) { el.addEventListener('input', updateMark); });
  [fFont].forEach(function (el) { el.addEventListener('change', updateMark); });
  [fBold, fShadow].forEach(function (el) { el.addEventListener('change', updateMark); });

  fSize.addEventListener('input', function () {
    document.getElementById('size-val').textContent = fSize.value;
    updateMark();
  });
  fOpacity.addEventListener('input', function () {
    document.getElementById('opacity-val').textContent = fOpacity.value;
    updateMark();
  });
  fAngle.addEventListener('input', function () {
    document.getElementById('angle-val').textContent = fAngle.value;
    updateMark();
  });

  document.querySelectorAll('[data-color]').forEach(function (b) {
    b.addEventListener('click', function () { fColor.value = b.dataset.color; updateMark(); });
  });

  // Быстрые позиции
  var POS = {
    tl: [0.10, 0.08], tc: [0.50, 0.08], tr: [0.90, 0.08],
    ml: [0.10, 0.50], mc: [0.50, 0.50], mr: [0.90, 0.50],
    bl: [0.10, 0.92], bc: [0.50, 0.92], br: [0.88, 0.92]
  };
  document.querySelectorAll('.iw-pos').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.iw-pos').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      var p = POS[b.dataset.pos];
      posX = p[0]; posY = p[1];
      updateMark();
    });
  });

  document.querySelectorAll('#fmt-tabs .img-format-tab').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#fmt-tabs .img-format-tab').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      outFormat = b.dataset.fmt;
    });
  });

  // ============================================================
  // Рендер в полном размере
  // ============================================================
  function renderFull(item) {
    var c = document.createElement('canvas');
    c.width = item.img.width;
    c.height = item.img.height;
    var ctx = c.getContext('2d');
    ctx.drawImage(item.img, 0, 0);

    ctx.save();
    ctx.globalAlpha = +fOpacity.value / 100;
    ctx.translate(posX * c.width, posY * c.height);
    ctx.rotate(+fAngle.value * Math.PI / 180);

    if (type === 'text') {
      var text = fText.value || t_iw('defaultText');
      var fs = c.width * (+fSize.value / 100);
      ctx.font = (fBold.checked ? '700 ' : '400 ') + fs + 'px ' + fFont.value;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (fShadow.checked) {
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = fs * 0.12;
        ctx.shadowOffsetY = fs * 0.03;
      }
      ctx.fillStyle = fColor.value;
      ctx.fillText(text, 0, 0);

    } else if (logoImg) {
      var lw = c.width * (+fSize.value / 100) * 3;
      var lh = lw * logoImg.height / logoImg.width;
      ctx.drawImage(logoImg, -lw / 2, -lh / 2, lw, lh);
    }

    ctx.restore();
    return c;
  }

  function mimeFor(item) {
    if (outFormat === 'original') {
      return item.file.type === 'image/png' ? 'image/png'
           : item.file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    }
    return 'image/' + outFormat;
  }

  function extFor(mime) {
    return mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  }

  // ============================================================
  // Скачивание
  // ============================================================
  document.getElementById('btn-save').addEventListener('click', function () {
    var it = images[current];
    if (!it) return;
    if (type === 'logo' && !logoImg) { showToast(t_iw('chooseLogoFirst')); return; }

    var c = renderFull(it);
    var mime = mimeFor(it);
    c.toBlob(function (blob) {
      downloadBlob(blob, baseName(it.name) + '_wm.' + extFor(mime));
    }, mime, 0.92);
  });

  document.getElementById('btn-save-all').addEventListener('click', function () {
    if (type === 'logo' && !logoImg) { showToast(t_iw('chooseLogoFirst')); return; }
    showToast(t_iw('processingN')(images.length));

    var jobs = images.map(function (it) {
      return new Promise(function (resolve) {
        var c = renderFull(it);
        var mime = mimeFor(it);
        c.toBlob(function (blob) {
          blob.arrayBuffer().then(function (buf) {
            resolve({ name: translit(baseName(it.name)) + '_wm.' + extFor(mime), bytes: new Uint8Array(buf) });
          });
        }, mime, 0.92);
      });
    });

    Promise.all(jobs).then(function (files) {
      downloadBlob(buildZip(files), 'watermarked.zip');
      showToast(t_iw('zipDone'));
    });
  });

  document.getElementById('btn-clear').addEventListener('click', function () {
    images.forEach(function (it) { URL.revokeObjectURL(it.img.src); });
    images = [];
    current = 0;
    logoImg = null;
    fileInput.value = '';
    filesEl.innerHTML = '';
    dropzone.style.display = 'block';
    panel.style.display = 'none';
  });

  function baseName(n) { return String(n).replace(/\.[^.]+$/, ''); }

  // Имена в ZIP — латиницей (архив со store не хранит кодировку)
  function translit(s) {
    var map = { 'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'y',
      'к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h',
      'ц':'ts','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya' };
    return String(s).toLowerCase().split('').map(function (ch) {
      if (map[ch] !== undefined) return map[ch];
      return /[a-z0-9._-]/.test(ch) ? ch : '_';
    }).join('') || 'image';
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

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

  function strBytes(s) {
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

})();
