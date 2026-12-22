// ============================================================
// Фото на документы: кадрирование под официальные форматы.
//
// Ключевое здесь не «обрезать до 35×45», а попасть в требования по
// РАЗМЕРУ ГОЛОВЫ — именно из-за него заворачивают снимки. Поэтому у каждого
// формата задана рамка головы (макушка/подбородок в долях высоты кадра),
// пользователь подгоняет лицо под неё, а мы считаем миллиметры и показываем,
// проходит ли результат.
//
// Всё в браузере: фото никуда не отправляется. Фон не подменяем — это
// отдельная задача, для неё на сайте есть удаление фона.
// ============================================================

(function () {
  'use strict';

  var T_PID = {
    ru: {
      presets: {
        'ru-35x45': { label: '35×45 мм — загранпаспорт, Шенген, виза UK, Австралия', note: 'От макушки до подбородка 32–36 мм, над головой не менее 2 мм.' },
        'ru-passport': { label: '35×45 мм — паспорт РФ', note: 'Лицо занимает 70–80 % кадра, овал лица строго по центру.' },
        'ru-3x4': { label: '30×40 мм — справки, личное дело, студенческий', note: 'Самый ходовой «школьный» формат 3×4 см.' },
        'us-visa': { label: '51×51 мм (2×2") — виза США, грин-карта, DV-лотерея', note: 'Голова 50–69 % высоты, глаза на 56–69 % от нижнего края. Файл JPEG до 240 КБ.' },
        'in-51x51': { label: '51×51 мм — виза Индии, OCI', note: 'Квадратный кадр, лицо по центру.' },
        'cn-33x48': { label: '33×48 мм — виза Китая', note: 'От макушки до подбородка 28–33 мм.' },
        'jp-45x45': { label: '45×45 мм — виза Японии', note: 'От макушки до подбородка 32–36 мм.' },
        'ca-50x70': { label: '50×70 мм — виза и паспорт Канады', note: 'Голова 31–36 мм — заметно меньше европейского стандарта.' }
      },
      needImage: 'Нужен JPG, PNG или WebP',
      loadFail: 'Не удалось открыть изображение',
      crownLabel: 'макушка',
      chinLabel: 'подбородок',
      eyeLabel: 'глаза',
      unitMm: 'мм',
      headWord: function (mm) { return 'голова ' + mm.toFixed(0) + ' мм'; },
      upToKB: function (kb) { return 'до ' + kb + ' КБ'; },
      tooSmallWarn: ' · исходник маловат, фото будет мыльным',
      kbFail: function (kb) { return 'Не удалось уложиться в ' + kb + ' КБ — уменьшите разрешение'; },
      sheetTooSmall: 'Формат не помещается на лист',
      sheetWord: 'лист',
      sheetToast: function (count, w, h) { return 'На листе ' + count + ' фото ' + w + '×' + h + ' мм'; }
    },
    en: {
      presets: {
        'ru-35x45': { label: '35×45 mm — passport, Schengen visa, UK visa, Australia', note: 'Crown to chin 32–36 mm, at least 2 mm of space above the head.' },
        'ru-passport': { label: '35×45 mm — Russian passport', note: 'Face takes up 70–80% of the frame, centered.' },
        'ru-3x4': { label: '30×40 mm — certificates, personal file, student ID', note: 'The most common "3×4 cm" school format.' },
        'us-visa': { label: '51×51 mm (2×2") — US visa, green card, DV lottery', note: 'Head 50–69% of height, eyes at 56–69% from the bottom edge. JPEG file up to 240 KB.' },
        'in-51x51': { label: '51×51 mm — India visa, OCI', note: 'Square frame, face centered.' },
        'cn-33x48': { label: '33×48 mm — China visa', note: 'Crown to chin 28–33 mm.' },
        'jp-45x45': { label: '45×45 mm — Japan visa', note: 'Crown to chin 32–36 mm.' },
        'ca-50x70': { label: '50×70 mm — Canada visa and passport', note: 'Head 31–36 mm — noticeably smaller than the European standard.' }
      },
      needImage: 'Please use a JPG, PNG or WebP file',
      loadFail: 'Could not open the image',
      crownLabel: 'crown',
      chinLabel: 'chin',
      eyeLabel: 'eyes',
      unitMm: 'mm',
      headWord: function (mm) { return 'head ' + mm.toFixed(0) + ' mm'; },
      upToKB: function (kb) { return 'up to ' + kb + ' KB'; },
      tooSmallWarn: ' · source image is too small, the photo will look blurry',
      kbFail: function (kb) { return 'Could not fit under ' + kb + ' KB — lower the resolution'; },
      sheetTooSmall: 'This format does not fit on the sheet',
      sheetWord: 'sheet',
      sheetToast: function (count, w, h) { return count + ' photos ' + w + '×' + h + ' mm fit on the sheet'; }
    },
    es: {
      presets: {
        'ru-35x45': { label: '35×45 mm — pasaporte, Schengen, visa Reino Unido, Australia', note: 'De la coronilla al mentón 32–36 mm, al menos 2 mm de margen sobre la cabeza.' },
        'ru-passport': { label: '35×45 mm — pasaporte ruso', note: 'El rostro ocupa el 70–80 % del encuadre, centrado.' },
        'ru-3x4': { label: '30×40 mm — certificados, expediente, carné de estudiante', note: 'El formato escolar más habitual, 3×4 cm.' },
        'us-visa': { label: '51×51 mm (2×2") — visa de EE. UU., green card, lotería DV', note: 'Cabeza 50–69 % de la altura, ojos entre 56–69 % desde el borde inferior. Archivo JPEG de hasta 240 KB.' },
        'in-51x51': { label: '51×51 mm — visa de la India, OCI', note: 'Encuadre cuadrado, rostro centrado.' },
        'cn-33x48': { label: '33×48 mm — visa de China', note: 'De la coronilla al mentón 28–33 mm.' },
        'jp-45x45': { label: '45×45 mm — visa de Japón', note: 'De la coronilla al mentón 32–36 mm.' },
        'ca-50x70': { label: '50×70 mm — visa y pasaporte de Canadá', note: 'Cabeza 31–36 mm, notablemente menor que el estándar europeo.' }
      },
      needImage: 'Se necesita un archivo JPG, PNG o WebP',
      loadFail: 'No se pudo abrir la imagen',
      crownLabel: 'coronilla',
      chinLabel: 'mentón',
      eyeLabel: 'ojos',
      unitMm: 'mm',
      headWord: function (mm) { return 'cabeza ' + mm.toFixed(0) + ' mm'; },
      upToKB: function (kb) { return 'hasta ' + kb + ' KB'; },
      tooSmallWarn: ' · la imagen original es demasiado pequeña, la foto saldrá borrosa',
      kbFail: function (kb) { return 'No se pudo bajar de ' + kb + ' KB — reduce la resolución'; },
      sheetTooSmall: 'El formato no cabe en la hoja',
      sheetWord: 'hoja',
      sheetToast: function (count, w, h) { return count + ' fotos de ' + w + '×' + h + ' mm en la hoja'; }
    },
    uk: {
      presets: {
        'ru-35x45': { label: '35×45 мм — закордонний паспорт, Шенген, віза UK, Австралія', note: 'Від тімені до підборіддя 32–36 мм, над головою не менше 2 мм.' },
        'ru-passport': { label: '35×45 мм — паспорт України, ID-картка', note: 'Обличчя займає 70–80 % кадру, овал обличчя строго по центру.' },
        'ru-3x4': { label: '30×40 мм — довідки, особова справа, студентський', note: 'Найпоширеніший «шкільний» формат 3×4 см.' },
        'us-visa': { label: '51×51 мм (2×2") — віза США, грін-карта, DV-лотерея', note: 'Голова 50–69 % висоти, очі на 56–69 % від нижнього краю. Файл JPEG до 240 КБ.' },
        'in-51x51': { label: '51×51 мм — віза Індії, OCI', note: 'Квадратний кадр, обличчя по центру.' },
        'cn-33x48': { label: '33×48 мм — віза Китаю', note: 'Від тімені до підборіддя 28–33 мм.' },
        'jp-45x45': { label: '45×45 мм — віза Японії', note: 'Від тімені до підборіддя 32–36 мм.' },
        'ca-50x70': { label: '50×70 мм — віза й паспорт Канади', note: 'Голова 31–36 мм — помітно менше за європейський стандарт.' }
      },
      needImage: 'Потрібен JPG, PNG або WebP',
      loadFail: 'Не вдалося відкрити зображення',
      crownLabel: 'тім’я',
      chinLabel: 'підборіддя',
      eyeLabel: 'очі',
      unitMm: 'мм',
      headWord: function (mm) { return 'голова ' + mm.toFixed(0) + ' мм'; },
      upToKB: function (kb) { return 'до ' + kb + ' КБ'; },
      tooSmallWarn: ' · першоджерело замале, фото буде мильним',
      kbFail: function (kb) { return 'Не вдалося вкластися в ' + kb + ' КБ — зменште роздільність'; },
      sheetTooSmall: 'Формат не вміщується на аркуш',
      sheetWord: 'аркуш',
      sheetToast: function (count, w, h) { return 'На аркуші ' + count + ' фото ' + w + '×' + h + ' мм'; }
    }
  };
  var L_PID = (typeof SOLVLY_LANG !== 'undefined' && T_PID[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_pid(key) {
    var v = T_PID[L_PID][key];
    return v !== undefined ? v : T_PID.ru[key];
  }

  // Рамка головы: crown/chin — доли высоты кадра (от верха).
  // headMin/headMax — допустимая высота головы в долях высоты кадра.
  var PRESETS = {
    'ru-35x45': {
      mm: [35, 45], crown: 0.089, chin: 0.844, headMin: 0.71, headMax: 0.80,
      get label() { return t_pid('presets')['ru-35x45'].label; },
      get note() { return t_pid('presets')['ru-35x45'].note; }
    },
    'ru-passport': {
      mm: [35, 45], crown: 0.089, chin: 0.844, headMin: 0.70, headMax: 0.80,
      get label() { return t_pid('presets')['ru-passport'].label; },
      get note() { return t_pid('presets')['ru-passport'].note; }
    },
    'ru-3x4': {
      mm: [30, 40], crown: 0.08, chin: 0.83, headMin: 0.65, headMax: 0.80,
      get label() { return t_pid('presets')['ru-3x4'].label; },
      get note() { return t_pid('presets')['ru-3x4'].note; }
    },
    'us-visa': {
      mm: [51, 51], crown: 0.15, chin: 0.745, headMin: 0.50, headMax: 0.69,
      px: 600, maxKB: 240, eye: [0.31, 0.44],
      get label() { return t_pid('presets')['us-visa'].label; },
      get note() { return t_pid('presets')['us-visa'].note; }
    },
    'in-51x51': {
      mm: [51, 51], crown: 0.15, chin: 0.745, headMin: 0.50, headMax: 0.69,
      get label() { return t_pid('presets')['in-51x51'].label; },
      get note() { return t_pid('presets')['in-51x51'].note; }
    },
    'cn-33x48': {
      mm: [33, 48], crown: 0.10, chin: 0.73, headMin: 0.58, headMax: 0.69,
      get label() { return t_pid('presets')['cn-33x48'].label; },
      get note() { return t_pid('presets')['cn-33x48'].note; }
    },
    'jp-45x45': {
      mm: [45, 45], crown: 0.09, chin: 0.84, headMin: 0.71, headMax: 0.80,
      get label() { return t_pid('presets')['jp-45x45'].label; },
      get note() { return t_pid('presets')['jp-45x45'].note; }
    },
    'ca-50x70': {
      mm: [50, 70], crown: 0.13, chin: 0.60, headMin: 0.44, headMax: 0.51,
      get label() { return t_pid('presets')['ca-50x70'].label; },
      get note() { return t_pid('presets')['ca-50x70'].note; }
    }
  };

  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var stage     = document.getElementById('doc-stage');
  var canvas    = document.getElementById('preview');
  var overlay   = document.getElementById('overlay');
  var selPreset = document.getElementById('sel-preset');
  var selDpi    = document.getElementById('sel-dpi');
  var rngZoom   = document.getElementById('rng-zoom');
  var btnRotL   = document.getElementById('btn-rot-l');
  var btnRotR   = document.getElementById('btn-rot-r');
  var btnReset  = document.getElementById('btn-reset');
  var btnPhoto  = document.getElementById('btn-photo');
  var btnSheet  = document.getElementById('btn-sheet');
  var btnNew    = document.getElementById('btn-new');
  var selSheet  = document.getElementById('sel-sheet');
  var infoEl    = document.getElementById('info');
  var noteEl    = document.getElementById('preset-note');
  var chkGuides = document.getElementById('chk-guides');
  var toast     = document.getElementById('toast');

  var VIEW_W = 300;                 // ширина области предпросмотра, css-px
  var img = null;
  var st = { scale: 1, cx: 0, cy: 0, rot: 0 };
  var baseName = 'photo';

  // ---------- загрузка ----------
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    load(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', function () { load(fileInput.files[0]); fileInput.value = ''; });
  btnNew.addEventListener('click', function () { fileInput.click(); });

  function load(file) {
    if (!file) return;
    if (!/\.(jpe?g|png|webp)$/i.test(file.name)) { showToast(t_pid('needImage')); return; }
    baseName = file.name.replace(/\.[^.]+$/, '');
    var url = URL.createObjectURL(file);
    var im = new Image();
    im.onload = function () {
      img = im;
      dropzone.style.display = 'none';
      stage.classList.add('show');
      resetView();
    };
    im.onerror = function () { showToast(t_pid('loadFail')); };
    im.src = url;
  }

  // ---------- геометрия ----------
  function preset() { return PRESETS[selPreset.value]; }

  function viewSize() {
    var p = preset();
    return { w: VIEW_W, h: Math.round(VIEW_W * p.mm[1] / p.mm[0]) };
  }

  function outSize() {
    var p = preset();
    if (p.px) {
      var side = parseInt(selDpi.value, 10) >= 600 ? 1200 : 600;
      return { w: side, h: side };
    }
    var dpi = parseInt(selDpi.value, 10) || 300;
    return {
      w: Math.round(p.mm[0] / 25.4 * dpi),
      h: Math.round(p.mm[1] / 25.4 * dpi)
    };
  }

  function resetView() {
    if (!img) return;
    var v = viewSize();
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (st.rot === 90 || st.rot === 270) { var t = iw; iw = ih; ih = t; }
    st.scale = Math.max(v.w / iw, v.h / ih);
    st.cx = img.naturalWidth / 2;
    st.cy = img.naturalHeight / 2;
    rngZoom.value = 100;
    draw();
  }

  // Рисуем кадр: k — множитель для экспорта в реальный размер
  function paint(ctx, W, H, k) {
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2);
    ctx.rotate(st.rot * Math.PI / 180);
    var s = st.scale * k;
    ctx.scale(s, s);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, -st.cx, -st.cy);
    ctx.restore();
  }

  function draw() {
    if (!img) return;
    var v = viewSize();
    var dpr = window.devicePixelRatio || 1;
    canvas.style.width = v.w + 'px';
    canvas.style.height = v.h + 'px';
    canvas.width = Math.round(v.w * dpr);
    canvas.height = Math.round(v.h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(ctx, v.w, v.h, 1);
    drawGuides(v);
    updateInfo();
  }

  function drawGuides(v) {
    var p = preset();
    overlay.style.width = v.w + 'px';
    overlay.style.height = v.h + 'px';
    if (!chkGuides.checked) { overlay.innerHTML = ''; return; }

    var crownY = (p.crown * 100).toFixed(2);
    var chinY = (p.chin * 100).toFixed(2);
    var boxH = ((p.chin - p.crown) * 100).toFixed(2);
    var html =
      '<div class="g-head" style="top:' + crownY + '%;height:' + boxH + '%"></div>' +
      '<div class="g-line g-crown" style="top:' + crownY + '%"><span>' + t_pid('crownLabel') + '</span></div>' +
      '<div class="g-line g-chin" style="top:' + chinY + '%"><span>' + t_pid('chinLabel') + '</span></div>' +
      '<div class="g-center"></div>';
    if (p.eye) {
      html += '<div class="g-eye" style="top:' + (p.eye[0] * 100).toFixed(2) + '%;height:' +
        ((p.eye[1] - p.eye[0]) * 100).toFixed(2) + '%"><span>' + t_pid('eyeLabel') + '</span></div>';
    }
    overlay.innerHTML = html;
  }

  function updateInfo() {
    var p = preset();
    var o = outSize();
    var headMm = (p.chin - p.crown) * p.mm[1];
    var bits = [];
    bits.push(o.w + '×' + o.h + ' px');
    bits.push(p.mm[0] + '×' + p.mm[1] + ' ' + t_pid('unitMm'));
    bits.push(t_pid('headWord')(headMm));
    if (p.maxKB) bits.push(t_pid('upToKB')(p.maxKB));
    infoEl.textContent = bits.join(' · ');
    noteEl.textContent = p.note;

    // предупреждаем, если исходник слишком мелкий для нужного разрешения
    var v = viewSize();
    var need = o.w / v.w;                    // во сколько раз увеличиваем при экспорте
    var realPx = st.scale * need;            // сколько выходных px на 1 px оригинала
    infoEl.classList.toggle('is-warn', realPx > 1.35);
    if (realPx > 1.35) {
      infoEl.textContent += t_pid('tooSmallWarn');
    }
  }

  // ---------- управление ----------
  selPreset.addEventListener('change', function () { resetView(); });
  selDpi.addEventListener('change', draw);
  chkGuides.addEventListener('change', draw);

  rngZoom.addEventListener('input', function () {
    if (!img) return;
    var v = viewSize();
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (st.rot === 90 || st.rot === 270) { var t = iw; iw = ih; ih = t; }
    var base = Math.max(v.w / iw, v.h / ih);
    st.scale = base * (parseInt(rngZoom.value, 10) / 100);
    draw();
  });

  btnRotL.addEventListener('click', function () { st.rot = (st.rot + 270) % 360; resetView(); });
  btnRotR.addEventListener('click', function () { st.rot = (st.rot + 90) % 360; resetView(); });
  btnReset.addEventListener('click', resetView);

  // перетаскивание и щипок
  var pointers = {};
  var lastDist = 0;

  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!pointers[e.pointerId] || !img) return;
    var ids = Object.keys(pointers);

    if (ids.length === 1) {
      var prev = pointers[e.pointerId];
      var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pan(dx, dy);
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    } else if (ids.length === 2) {
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var a = pointers[ids[0]], b = pointers[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastDist) {
        st.scale *= d / lastDist;
        syncZoomInput();
        draw();
      }
      lastDist = d;
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
    canvas.addEventListener(ev, function (e) {
      delete pointers[e.pointerId];
      lastDist = 0;
    });
  });
  canvas.addEventListener('wheel', function (e) {
    if (!img) return;
    e.preventDefault();
    st.scale *= e.deltaY < 0 ? 1.06 : 1 / 1.06;
    syncZoomInput();
    draw();
  }, { passive: false });

  function pan(dx, dy) {
    // сдвиг мыши — в координатах кадра; переводим в координаты картинки
    var r = -st.rot * Math.PI / 180;
    var rx = dx * Math.cos(r) - dy * Math.sin(r);
    var ry = dx * Math.sin(r) + dy * Math.cos(r);
    st.cx -= rx / st.scale;
    st.cy -= ry / st.scale;
    draw();
  }

  function syncZoomInput() {
    var v = viewSize();
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (st.rot === 90 || st.rot === 270) { var t = iw; iw = ih; ih = t; }
    var base = Math.max(v.w / iw, v.h / ih);
    rngZoom.value = Math.round(st.scale / base * 100);
  }

  // ---------- экспорт ----------
  function renderPhoto() {
    var o = outSize();
    var v = viewSize();
    var cv = document.createElement('canvas');
    cv.width = o.w; cv.height = o.h;
    paint(cv.getContext('2d'), o.w, o.h, o.w / v.w);
    return cv;
  }

  // подгон под лимит КБ: бинарный поиск по качеству
  function toJpegUnder(cv, maxKB) {
    return new Promise(function (resolve) {
      if (!maxKB) {
        cv.toBlob(function (b) { resolve(b); }, 'image/jpeg', 0.94);
        return;
      }
      var lo = 0.4, hi = 0.96, best = null;
      var step = 0;
      (function iterate() {
        var q = (lo + hi) / 2;
        cv.toBlob(function (b) {
          if (b && b.size <= maxKB * 1024) { best = b; lo = q; } else { hi = q; }
          if (++step < 8 && hi - lo > 0.01) { iterate(); return; }
          if (best) { resolve(best); return; }
          cv.toBlob(function (b2) { resolve(b2); }, 'image/jpeg', 0.4);
        }, 'image/jpeg', q);
      })();
    });
  }

  btnPhoto.addEventListener('click', function () {
    if (!img) return;
    var p = preset();
    toJpegUnder(renderPhoto(), p.maxKB).then(function (blob) {
      if (p.maxKB && blob.size > p.maxKB * 1024) {
        showToast(t_pid('kbFail')(p.maxKB));
      }
      download(blob, baseName + '-' + p.mm[0] + 'x' + p.mm[1] + '.jpg');
    });
  });

  // лист для печати с линиями реза
  btnSheet.addEventListener('click', function () {
    if (!img) return;
    var dpi = 300;
    var sheet = selSheet.value === 'a4' ? [210, 297] : [102, 152];  // 10×15 см
    var p = preset();
    var W = Math.round(sheet[0] / 25.4 * dpi), H = Math.round(sheet[1] / 25.4 * dpi);
    var pad = Math.round(3 / 25.4 * dpi);        // поле листа 3 мм
    var gap = Math.round(2 / 25.4 * dpi);        // промежуток между фото 2 мм
    var pw = Math.round(p.mm[0] / 25.4 * dpi), ph = Math.round(p.mm[1] / 25.4 * dpi);

    var cols = Math.floor((W - pad * 2 + gap) / (pw + gap));
    var rows = Math.floor((H - pad * 2 + gap) / (ph + gap));
    if (cols < 1 || rows < 1) { showToast(t_pid('sheetTooSmall')); return; }

    var photo = renderPhoto();
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);

    var totalW = cols * pw + (cols - 1) * gap;
    var totalH = rows * ph + (rows - 1) * gap;
    var ox = Math.round((W - totalW) / 2), oy = Math.round((H - totalH) / 2);

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = ox + c * (pw + gap), y = oy + r * (ph + gap);
        ctx.drawImage(photo, x, y, pw, ph);
        ctx.strokeStyle = '#c8c8c8';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
      }
    }

    cv.toBlob(function (blob) {
      download(blob, baseName + '-' + t_pid('sheetWord') + '-' + sheet[0] + 'x' + sheet[1] + '.jpg');
      showToast(t_pid('sheetToast')(cols * rows, p.mm[0], p.mm[1]));
    }, 'image/jpeg', 0.95);
  });

  // ---------- утилиты ----------
  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }

  // список форматов в select
  Object.keys(PRESETS).forEach(function (k) {
    var o = document.createElement('option');
    o.value = k; o.textContent = PRESETS[k].label;
    selPreset.appendChild(o);
  });
  noteEl.textContent = preset().note;

  window.addEventListener('resize', function () { if (img) draw(); });
})();
