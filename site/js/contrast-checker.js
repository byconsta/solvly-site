(function () {
  'use strict';

  var L_CTR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var T_CTR = {
    ru: {
      enterValid: 'Введите корректные цвета',
      great: 'Отличный контраст',
      ok: 'Хороший контраст',
      weak: 'Слабый контраст',
      bad: 'Плохой контраст',
      normalText: 'Обычный текст',
      largeText: 'Крупный текст',
      uiIcons: 'Интерфейс и иконки',
      need: function (n) { return 'нужно ' + n; },
      pass: '✓ проходит',
      fail: '✗ не проходит',
      darker: 'Темнее',
      lighter: 'Светлее',
      noFix: 'На этом фоне не удалось подобрать оттенок того же тона. Попробуйте изменить цвет фона.',
      ratio: function (r) { return 'контраст ' + r; },
      apply: 'Применить',
      applied: 'Цвет текста применён',
    },
    en: {
      enterValid: 'Enter valid colors',
      great: 'Great contrast',
      ok: 'Good contrast',
      weak: 'Weak contrast',
      bad: 'Poor contrast',
      normalText: 'Normal text',
      largeText: 'Large text',
      uiIcons: 'UI components and icons',
      need: function (n) { return 'needs ' + n; },
      pass: '✓ passes',
      fail: '✗ fails',
      darker: 'Darker',
      lighter: 'Lighter',
      noFix: "Couldn't find a passing shade of the same hue on this background. Try a different background color.",
      ratio: function (r) { return 'contrast ' + r; },
      apply: 'Apply',
      applied: 'Text color applied',
    },
    es: {
      enterValid: 'Introduce colores válidos',
      great: 'Contraste excelente',
      ok: 'Buen contraste',
      weak: 'Contraste débil',
      bad: 'Contraste deficiente',
      normalText: 'Texto normal',
      largeText: 'Texto grande',
      uiIcons: 'Interfaz e iconos',
      need: function (n) { return 'necesita ' + n; },
      pass: '✓ aprueba',
      fail: '✗ no aprueba',
      darker: 'Más oscuro',
      lighter: 'Más claro',
      noFix: 'No se encontró un tono del mismo matiz que apruebe sobre este fondo. Prueba con otro color de fondo.',
      ratio: function (r) { return 'contraste ' + r; },
      apply: 'Aplicar',
      applied: 'Color de texto aplicado',
    },
    uk: {
      enterValid: 'Введіть коректні кольори',
      great: 'Відмінний контраст',
      ok: 'Добрий контраст',
      weak: 'Слабкий контраст',
      bad: 'Поганий контраст',
      normalText: 'Звичайний текст',
      largeText: 'Великий текст',
      uiIcons: 'Інтерфейс та іконки',
      need: function (n) { return 'потрібно ' + n; },
      pass: '✓ проходить',
      fail: '✗ не проходить',
      darker: 'Темніше',
      lighter: 'Світліше',
      noFix: 'На цьому тлі не вдалося підібрати відтінок того самого тону. Спробуйте змінити колір тла.',
      ratio: function (r) { return 'контраст ' + r; },
      apply: 'Застосувати',
      applied: 'Колір тексту застосовано',
    },
  };
  function t_ctr(key) {
    var dict = T_CTR[L_CTR] || T_CTR.ru;
    var v = dict[key];
    return v !== undefined ? v : T_CTR.ru[key];
  }

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  var fgPicker = document.getElementById('fg-picker');
  var fgText   = document.getElementById('fg-text');
  var bgPicker = document.getElementById('bg-picker');
  var bgText   = document.getElementById('bg-text');
  var ratioNum = document.getElementById('ratio-num');
  var ratioBox = document.getElementById('ratio-box');
  var verdict  = document.getElementById('verdict');
  var grades   = document.getElementById('grades');
  var preview  = document.getElementById('preview');
  var fixBox   = document.getElementById('fix-box');
  var fixItems = document.getElementById('fix-items');

  // ============================================================
  // Цвета: парсинг и конвертация
  // ============================================================

  // Принимает #abc, #aabbcc, rgb(1,2,3) → {r,g,b} или null
  function parseColor(str) {
    var s = String(str).trim().toLowerCase();

    var m = s.match(/^#?([0-9a-f]{3})$/);
    if (m) {
      var h = m[1];
      return {
        r: parseInt(h[0] + h[0], 16),
        g: parseInt(h[1] + h[1], 16),
        b: parseInt(h[2] + h[2], 16)
      };
    }

    m = s.match(/^#?([0-9a-f]{6})$/);
    if (m) {
      var x = m[1];
      return {
        r: parseInt(x.slice(0, 2), 16),
        g: parseInt(x.slice(2, 4), 16),
        b: parseInt(x.slice(4, 6), 16)
      };
    }

    m = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (m) {
      var r = +m[1], g = +m[2], b = +m[3];
      if (r <= 255 && g <= 255 && b <= 255) return { r: r, g: g, b: b };
    }

    return null;
  }

  function toHex(c) {
    function h(v) {
      var s = Math.round(Math.max(0, Math.min(255, v))).toString(16);
      return s.length === 1 ? '0' + s : s;
    }
    return '#' + h(c.r) + h(c.g) + h(c.b);
  }

  // ============================================================
  // WCAG: относительная яркость и коэффициент контраста
  // Формула из спецификации W3C
  // ============================================================
  function luminance(c) {
    function channel(v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
  }

  function contrast(c1, c2) {
    var l1 = luminance(c1);
    var l2 = luminance(c2);
    var light = Math.max(l1, l2);
    var dark = Math.min(l1, l2);
    return (light + 0.05) / (dark + 0.05);
  }

  // ============================================================
  // Отрисовка
  // ============================================================
  function update() {
    var fg = parseColor(fgText.value);
    var bg = parseColor(bgText.value);

    fgText.classList.toggle('cc-input--err', !fg);
    bgText.classList.toggle('cc-input--err', !bg);

    if (!fg || !bg) {
      ratioNum.textContent = '—';
      verdict.textContent = t_ctr('enterValid');
      verdict.className = 'cc-verdict';
      grades.innerHTML = '';
      fixBox.style.display = 'none';
      return;
    }

    // синхронизируем пикеры
    fgPicker.value = toHex(fg);
    bgPicker.value = toHex(bg);

    var ratio = contrast(fg, bg);
    var r = Math.round(ratio * 100) / 100;

    ratioNum.textContent = r.toFixed(2);

    // Вердикт по главному критерию — обычный текст AA
    var level, cls;
    if (ratio >= 7)        { level = t_ctr('great'); cls = 'cc-ratio-box--great'; }
    else if (ratio >= 4.5) { level = t_ctr('ok');     cls = 'cc-ratio-box--ok'; }
    else if (ratio >= 3)   { level = t_ctr('weak');   cls = 'cc-ratio-box--weak'; }
    else                   { level = t_ctr('bad');    cls = 'cc-ratio-box--bad'; }

    ratioBox.className = 'cc-ratio-box ' + cls;
    verdict.textContent = level;

    // Оценки
    grades.innerHTML = [
      grade('AA', t_ctr('normalText'), ratio, 4.5),
      grade('AA', t_ctr('largeText'), ratio, 3),
      grade('AAA', t_ctr('normalText'), ratio, 7),
      grade('AAA', t_ctr('largeText'), ratio, 4.5),
      grade('AA', t_ctr('uiIcons'), ratio, 3)
    ].join('');

    // Превью
    preview.style.background = toHex(bg);
    preview.style.color = toHex(fg);

    // Подбор, если не проходит AA обычного текста
    if (ratio < 4.5) {
      renderFix(fg, bg);
      fixBox.style.display = 'block';
    } else {
      fixBox.style.display = 'none';
    }
  }

  function grade(level, what, ratio, need) {
    var pass = ratio >= need;
    return '<div class="cc-grade' + (pass ? ' cc-grade--pass' : ' cc-grade--fail') + '">' +
      '<span class="cc-grade-badge">' + level + '</span>' +
      '<span class="cc-grade-what">' + what + '</span>' +
      '<span class="cc-grade-need">' + t_ctr('need')(need) + '</span>' +
      '<span class="cc-grade-res">' + (pass ? t_ctr('pass') : t_ctr('fail')) + '</span>' +
      '</div>';
  }

  // ============================================================
  // Подбор ближайшего проходящего оттенка текста
  // Двигаем яркость цвета текста к чёрному и к белому
  // ============================================================
  function renderFix(fg, bg) {
    var darker = findPassing(fg, bg, -1);
    var lighter = findPassing(fg, bg, 1);

    var items = [];
    if (darker) items.push(fixItem(t_ctr('darker'), darker, bg));
    if (lighter) items.push(fixItem(t_ctr('lighter'), lighter, bg));

    if (!items.length) {
      fixItems.innerHTML = '<div class="cc-fix-none">' + t_ctr('noFix') + '</div>';
      return;
    }
    fixItems.innerHTML = items.join('');

    fixItems.querySelectorAll('[data-apply]').forEach(function (b) {
      b.addEventListener('click', function () {
        fgText.value = b.dataset.apply;
        update();
        showToast(t_ctr('applied'));
      });
    });
  }

  // Ищем цвет того же тона, но светлее/темнее, проходящий 4.5
  function findPassing(fg, bg, dir) {
    var hsl = rgbToHsl(fg);
    for (var i = 1; i <= 100; i++) {
      var l = hsl.l + dir * i / 100;
      if (l < 0 || l > 1) break;
      var c = hslToRgb({ h: hsl.h, s: hsl.s, l: l });
      if (contrast(c, bg) >= 4.5) return c;
    }
    return null;
  }

  function fixItem(label, color, bg) {
    var hex = toHex(color);
    var r = contrast(color, bg);
    return '<div class="cc-fix-item">' +
      '<div class="cc-fix-swatch" style="background:' + toHex(bg) + ';color:' + hex + '">Aa</div>' +
      '<div class="cc-fix-info">' +
        '<span class="cc-fix-label">' + label + '</span>' +
        '<span class="cc-fix-hex">' + hex.toUpperCase() + '</span>' +
        '<span class="cc-fix-ratio">' + t_ctr('ratio')((Math.round(r * 100) / 100).toFixed(2)) + '</span>' +
      '</div>' +
      '<button class="cc-fix-apply" data-apply="' + hex + '">' + t_ctr('apply') + '</button>' +
      '</div>';
  }

  // ---- HSL конвертация (для подбора оттенка) ----
  function rgbToHsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h: h, s: s, l: l };
  }

  function hslToRgb(hsl) {
    var h = hsl.h, s = hsl.s, l = hsl.l;
    if (s === 0) {
      var v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    function hue2rgb(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    return {
      r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
      g: Math.round(hue2rgb(p, q, h) * 255),
      b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
    };
  }

  // ============================================================
  // События
  // ============================================================
  fgPicker.addEventListener('input', function () { fgText.value = fgPicker.value.toUpperCase(); update(); });
  bgPicker.addEventListener('input', function () { bgText.value = bgPicker.value.toUpperCase(); update(); });
  fgText.addEventListener('input', update);
  bgText.addEventListener('input', update);

  document.getElementById('btn-swap').addEventListener('click', function () {
    var t = fgText.value;
    fgText.value = bgText.value;
    bgText.value = t;
    update();
  });

  document.querySelectorAll('[data-fg]').forEach(function (b) {
    b.addEventListener('click', function () {
      fgText.value = b.dataset.fg;
      bgText.value = b.dataset.bg;
      update();
    });
  });

  update();

})();
