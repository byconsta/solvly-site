(function () {
  'use strict';

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  var w1 = document.getElementById('w1');
  var h1 = document.getElementById('h1');
  var w2 = document.getElementById('w2');
  var h2 = document.getElementById('h2');
  var roundInt   = document.getElementById('round-int');
  var targetGrp  = document.getElementById('target-group');
  var srcLabel   = document.getElementById('src-label');
  var arBox      = document.getElementById('ar-box');
  var arBoxLabel = document.getElementById('ar-box-label');
  var resRatio   = document.getElementById('res-ratio');
  var resDecimal = document.getElementById('res-decimal');
  var resMp      = document.getElementById('res-mp');
  var arKnown    = document.getElementById('ar-known');

  var mode = 'resize';
  var lastEdited = null; // 'w2' | 'h2'

  var T_AR = {
    ru: {
      locale: 'ru-RU',
      names: ['Видео и мониторы', 'Вертикальное видео, сторис', 'Старые экраны, фотокамеры', 'Вертикальный кадр 4:3', 'Квадрат', 'Классическая фотография', 'Вертикальное фото', 'Кинокадр, ультраширокий монитор', 'Вертикальный пост', 'Формат 5:4', 'Панорама', 'Широкий экран (кино)', 'Анаморфный кинокадр'],
      standardFormat: function (name) { return 'Стандартный формат: ' + name.toLowerCase(); },
      closeFormat: function (r, name) { return 'Близко к формату ' + r + ' (' + name.toLowerCase() + '), но не точно'; },
      nonStandard: 'Нестандартное соотношение',
      srcLabelResize: 'Исходный размер',
      srcLabelRatio: 'Размер изображения',
      mp: ' Мп',
      px: ' px',
      ratioToast: function (r) { return 'Пропорция ' + r; },
    },
    en: {
      locale: 'en-US',
      names: ['Video and monitors', 'Vertical video, stories', 'Old screens, cameras', 'Vertical 4:3 frame', 'Square', 'Classic photography', 'Vertical photo', 'Cinema frame, ultrawide monitor', 'Vertical post', 'Format 5:4', 'Panorama', 'Widescreen (cinema)', 'Anamorphic cinema frame'],
      standardFormat: function (name) { return 'Standard format: ' + name.toLowerCase(); },
      closeFormat: function (r, name) { return 'Close to ' + r + ' (' + name.toLowerCase() + '), but not exact'; },
      nonStandard: 'Non-standard ratio',
      srcLabelResize: 'Original size',
      srcLabelRatio: 'Image size',
      mp: ' MP',
      px: ' px',
      ratioToast: function (r) { return 'Ratio ' + r; },
    },
    es: {
      locale: 'es-ES',
      names: ['Vídeo y monitores', 'Vídeo vertical, historias', 'Pantallas antiguas, cámaras', 'Encuadre vertical 4:3', 'Cuadrado', 'Fotografía clásica', 'Foto vertical', 'Encuadre de cine, monitor ultraancho', 'Publicación vertical', 'Formato 5:4', 'Panorama', 'Pantalla ancha (cine)', 'Encuadre de cine anamórfico'],
      standardFormat: function (name) { return 'Formato estándar: ' + name.toLowerCase(); },
      closeFormat: function (r, name) { return 'Cercano al formato ' + r + ' (' + name.toLowerCase() + '), pero no exacto'; },
      nonStandard: 'Proporción no estándar',
      srcLabelResize: 'Tamaño original',
      srcLabelRatio: 'Tamaño de la imagen',
      mp: ' MP',
      px: ' px',
      ratioToast: function (r) { return 'Proporción ' + r; },
    },
    uk: {
      locale: 'ru-RU',
      names: ['Відео та монітори', 'Вертикальне відео, сторіс', 'Старі екрани, фотокамери', 'Вертикальний кадр 4:3', 'Квадрат', 'Класична фотографія', 'Вертикальне фото', 'Кінокадр, надширокий монітор', 'Вертикальний пост', 'Формат 5:4', 'Панорама', 'Широкий екран (кіно)', 'Анаморфний кінокадр'],
      standardFormat: function (name) { return 'Стандартний формат: ' + name.toLowerCase(); },
      closeFormat: function (r, name) { return 'Близько до формату ' + r + ' (' + name.toLowerCase() + '), але не точно'; },
      nonStandard: 'Нестандартне співвідношення',
      srcLabelResize: 'Вихідний розмір',
      srcLabelRatio: 'Розмір зображення',
      mp: ' Мп',
      px: ' px',
      ratioToast: function (r) { return 'Пропорція ' + r; },
    },
  };
  var L_AR = (typeof SOLVLY_LANG !== 'undefined' && T_AR[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_ar(key) {
    var v = T_AR[L_AR][key];
    return v !== undefined ? v : T_AR.ru[key];
  }

  // Известные форматы
  var KNOWN = [
    { r: '16:9',  v: 16 / 9,  name: t_ar('names')[0] },
    { r: '9:16',  v: 9 / 16,  name: t_ar('names')[1] },
    { r: '4:3',   v: 4 / 3,   name: t_ar('names')[2] },
    { r: '3:4',   v: 3 / 4,   name: t_ar('names')[3] },
    { r: '1:1',   v: 1,       name: t_ar('names')[4] },
    { r: '3:2',   v: 3 / 2,   name: t_ar('names')[5] },
    { r: '2:3',   v: 2 / 3,   name: t_ar('names')[6] },
    { r: '21:9',  v: 21 / 9,  name: t_ar('names')[7] },
    { r: '4:5',   v: 4 / 5,   name: t_ar('names')[8] },
    { r: '5:4',   v: 5 / 4,   name: t_ar('names')[9] },
    { r: '2:1',   v: 2,       name: t_ar('names')[10] },
    { r: '1.85:1',v: 1.85,    name: t_ar('names')[11] },
    { r: '2.39:1',v: 2.39,    name: t_ar('names')[12] }
  ];

  function gcd(a, b) {
    a = Math.round(Math.abs(a));
    b = Math.round(Math.abs(b));
    while (b) { var t = b; b = a % b; a = t; }
    return a || 1;
  }

  function getSrc() {
    var w = parseFloat(w1.value);
    var h = parseFloat(h1.value);
    if (!isFinite(w) || !isFinite(h) || w <= 0 || h <= 0) return null;
    return { w: w, h: h };
  }

  // ============================================================
  // Пропорция
  // ============================================================
  function ratioOf(w, h) {
    // работаем с целыми — дробные приводим домножением
    var W = w, H = h;
    if (!Number.isInteger(W) || !Number.isInteger(H)) {
      W = Math.round(w * 1000);
      H = Math.round(h * 1000);
    }
    var g = gcd(W, H);
    return { a: W / g, b: H / g };
  }

  function ratioText(w, h) {
    var r = ratioOf(w, h);
    // слишком некрасивая дробь — показываем десятичную форму
    if (r.a > 999 || r.b > 999) {
      var d = w / h;
      return d >= 1 ? (Math.round(d * 100) / 100) + ':1' : '1:' + (Math.round(h / w * 100) / 100);
    }
    return r.a + ':' + r.b;
  }

  function findKnown(w, h) {
    var v = w / h;
    var best = null, bestDiff = Infinity;
    KNOWN.forEach(function (k) {
      var diff = Math.abs(k.v - v);
      if (diff < bestDiff) { bestDiff = diff; best = k; }
    });
    if (!best) return null;
    // относительная погрешность
    var rel = bestDiff / best.v;
    if (rel < 0.005) return { k: best, exact: true };
    if (rel < 0.03)  return { k: best, exact: false };
    return null;
  }

  // ============================================================
  // Обновление
  // ============================================================
  function update() {
    var src = getSrc();

    if (!src) {
      resRatio.textContent = '—';
      resDecimal.textContent = '—';
      resMp.textContent = '—';
      arKnown.innerHTML = '';
      arBoxLabel.textContent = '—';
      return;
    }

    var rt = ratioText(src.w, src.h);
    var dec = src.w / src.h;

    resRatio.textContent = rt;
    resDecimal.textContent = (Math.round(dec * 1000) / 1000).toFixed(3);

    var px = src.w * src.h;
    resMp.textContent = px >= 1000000
      ? (Math.round(px / 10000) / 100).toFixed(2) + t_ar('mp')
      : Math.round(px).toLocaleString(t_ar('locale')) + t_ar('px');

    // Известный формат
    var known = findKnown(src.w, src.h);
    if (known) {
      arKnown.innerHTML = known.exact
        ? '<span class="ar-known-badge">✓ ' + known.k.r + '</span>' +
          '<span class="ar-known-text">' + t_ar('standardFormat')(known.k.name) + '</span>'
        : '<span class="ar-known-badge ar-known-badge--near">≈ ' + known.k.r + '</span>' +
          '<span class="ar-known-text">' + t_ar('closeFormat')(known.k.r, known.k.name) + '</span>';
    } else {
      arKnown.innerHTML = '<span class="ar-known-text">' + t_ar('nonStandard') + '</span>';
    }

    drawPreview(src.w, src.h, rt);
    recalcTarget();
  }

  function drawPreview(w, h, label) {
    var maxW = 260, maxH = 150;
    var scale = Math.min(maxW / w, maxH / h);
    var bw = Math.max(24, Math.round(w * scale));
    var bh = Math.max(24, Math.round(h * scale));
    arBox.style.width = bw + 'px';
    arBox.style.height = bh + 'px';
    arBoxLabel.textContent = label;
  }

  // ============================================================
  // Пересчёт нового размера
  // ============================================================
  function recalcTarget() {
    if (mode !== 'resize') return;
    var src = getSrc();
    if (!src) return;

    var ratio = src.w / src.h;

    if (lastEdited === 'w2') {
      var vw = parseFloat(w2.value);
      if (isFinite(vw) && vw > 0) {
        var nh = vw / ratio;
        h2.value = fmtNum(nh);
      } else if (w2.value === '') {
        h2.value = '';
      }
    } else if (lastEdited === 'h2') {
      var vh = parseFloat(h2.value);
      if (isFinite(vh) && vh > 0) {
        var nw = vh * ratio;
        w2.value = fmtNum(nw);
      } else if (h2.value === '') {
        w2.value = '';
      }
    }
  }

  function fmtNum(v) {
    if (roundInt.checked) return String(Math.round(v));
    return String(Math.round(v * 100) / 100);
  }

  // ============================================================
  // События
  // ============================================================
  [w1, h1].forEach(function (el) {
    el.addEventListener('input', update);
  });

  w2.addEventListener('input', function () { lastEdited = 'w2'; recalcTarget(); });
  h2.addEventListener('input', function () { lastEdited = 'h2'; recalcTarget(); });
  roundInt.addEventListener('change', recalcTarget);

  document.getElementById('btn-swap').addEventListener('click', function () {
    var t = w1.value; w1.value = h1.value; h1.value = t;
    update();
  });

  document.getElementById('btn-clear').addEventListener('click', function () {
    w2.value = ''; h2.value = ''; lastEdited = null;
  });

  // Режимы
  document.querySelectorAll('#mode-tabs .vat-mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('#mode-tabs .vat-mode-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      mode = tab.dataset.mode;
      targetGrp.style.display = mode === 'resize' ? 'block' : 'none';
      srcLabel.textContent = mode === 'resize' ? t_ar('srcLabelResize') : t_ar('srcLabelRatio');
      update();
    });
  });

  // Пресеты пропорций — подставляем размер с этой пропорцией
  document.querySelectorAll('[data-ratio]').forEach(function (b) {
    b.addEventListener('click', function () {
      var parts = b.dataset.ratio.split(':');
      var a = parseFloat(parts[0]), c = parseFloat(parts[1]);
      // подбираем «круглый» размер: масштабируем к ширине ~1920 по большей стороне
      var scale = a >= c ? 1920 / a : 1080 / c;
      w1.value = Math.round(a * scale);
      h1.value = Math.round(c * scale);
      update();
      showToast(t_ar('ratioToast')(b.dataset.ratio));
    });
  });

  // Пресеты размеров
  document.querySelectorAll('[data-size]').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = b.dataset.size.split('x');
      w1.value = s[0];
      h1.value = s[1];
      update();
    });
  });

  update();

})();
