// ============================================================
// Как сайт выглядит на разных экранах.
//
// Честно о том, что это НЕ проверка в разных браузерах: страница рисуется
// движком вашего браузера, просто в рамке нужного размера. Показать, как
// сайт выглядит в Safari на айфоне, из другого браузера физически нельзя —
// для этого нужны настоящие устройства.
//
// Ключевая деталь, из-за которой такие инструменты обычно бесполезны:
// многие сайты запрещают встраивать себя в рамку заголовками X-Frame-Options
// или CSP frame-ancestors. Браузер при этом молча показывает пустой белый
// прямоугольник. Поэтому мы СНАЧАЛА проверяем заголовки через headers.php
// и говорим человеку, чего ждать, а не оставляем его гадать.
// ============================================================

(function () {
  'use strict';

  var T_VP = {
    ru: {
      deviceNames: ['iPhone SE', 'iPhone 14/15', 'iPhone Pro Max', 'Android (типовой)', 'iPad', 'iPad Pro', 'Ноутбук 13″', 'Ноутбук 15″', 'Монитор Full HD', 'Широкий 2K'],
      customName: 'Свой размер',
      maxScreens: 'Больше четырёх экранов сразу — уже неудобно смотреть',
      keepOne: 'Оставьте хотя бы один экран',
      enterUrl: 'Введите адрес сайта',
      checking: 'Проверяем, разрешает ли сайт показ в рамке…',
      blockedTitle: 'Этот сайт запрещает показывать себя в рамке.',
      blockedBody: (h) => 'Заголовок <code>' + h + '</code> защищает от кликджекинга — приёма, ' +
        'при котором чужую страницу прячут под своей и подсовывают пользователю клики. ' +
        'Так делают банки, госуслуги, соцсети и поисковики. Ниже будет пусто, и обойти это нельзя: ' +
        'запрет проверяет сам браузер. Свой сайт для проверки можно временно открыть, ' +
        'смягчив этот заголовок.',
      okStatus: 'Сайт не запрещает показ в рамке — должно открыться. ' +
        'Если область осталась пустой, значит, запрет стоит на уровне отдельных страниц.',
      checkFailed: 'Не удалось заранее проверить заголовки сайта. Просто посмотрите результат ниже.',
      rotateLandscape: '⟳ Альбомная',
      rotatePortrait: '⟳ Книжная',
      sizeRange: 'Укажите размеры от 200 до 4000 пикселей',
      sizeAdded: 'Размер добавлен — теперь введите адрес сайта',
    },
    en: {
      deviceNames: ['iPhone SE', 'iPhone 14/15', 'iPhone Pro Max', 'Android (typical)', 'iPad', 'iPad Pro', '13″ Laptop', '15″ Laptop', 'Full HD Monitor', 'Wide 2K'],
      customName: 'Custom size',
      maxScreens: "More than four screens at once gets hard to view",
      keepOne: 'Keep at least one screen',
      enterUrl: 'Enter a site address',
      checking: 'Checking whether the site allows being shown in a frame…',
      blockedTitle: 'This site blocks itself from being shown in a frame.',
      blockedBody: (h) => 'The <code>' + h + '</code> header protects against clickjacking — a technique ' +
        "where someone else's page is hidden under an attacker's and used to trick the user into clicking. " +
        "Banks, government portals, social networks, and search engines all do this. The area below will be empty, and there's no way around it: " +
        "the browser itself enforces the restriction. To check your own site, you can temporarily relax " +
        'this header.',
      okStatus: "The site doesn't block being shown in a frame — it should load. " +
        "If the area stays empty, the restriction is set on individual pages.",
      checkFailed: "Couldn't check the site's headers in advance. Just look at the result below.",
      rotateLandscape: '⟳ Landscape',
      rotatePortrait: '⟳ Portrait',
      sizeRange: 'Enter dimensions between 200 and 4000 pixels',
      sizeAdded: 'Size added — now enter a site address',
    },
    es: {
      deviceNames: ['iPhone SE', 'iPhone 14/15', 'iPhone Pro Max', 'Android (típico)', 'iPad', 'iPad Pro', 'Portátil 13″', 'Portátil 15″', 'Monitor Full HD', 'Panorámico 2K'],
      customName: 'Tamaño personalizado',
      maxScreens: 'Más de cuatro pantallas a la vez ya resulta incómodo de ver',
      keepOne: 'Deja al menos una pantalla',
      enterUrl: 'Introduce la dirección del sitio',
      checking: 'Comprobando si el sitio permite mostrarse en un marco…',
      blockedTitle: 'Este sitio impide mostrarse dentro de un marco.',
      blockedBody: (h) => 'La cabecera <code>' + h + '</code> protege contra el clickjacking — una técnica ' +
        'en la que se oculta la página de otro bajo la propia para engatusar al usuario y que haga clic sin saberlo. ' +
        'Así lo hacen bancos, portales gubernamentales, redes sociales y buscadores. El área de abajo quedará vacía y no hay forma de evitarlo: ' +
        'la restricción la aplica el propio navegador. Para comprobar tu propio sitio, puedes relajar ' +
        'temporalmente esta cabecera.',
      okStatus: 'El sitio no impide mostrarse en un marco — debería cargar. ' +
        'Si el área queda vacía, la restricción está en páginas concretas.',
      checkFailed: 'No se pudieron comprobar de antemano las cabeceras del sitio. Simplemente mira el resultado más abajo.',
      rotateLandscape: '⟳ Horizontal',
      rotatePortrait: '⟳ Vertical',
      sizeRange: 'Indica tamaños entre 200 y 4000 píxeles',
      sizeAdded: 'Tamaño añadido — ahora introduce la dirección del sitio',
    },
    uk: {
      deviceNames: ['iPhone SE', 'iPhone 14/15', 'iPhone Pro Max', 'Android (типовий)', 'iPad', 'iPad Pro', 'Ноутбук 13″', 'Ноутбук 15″', 'Монітор Full HD', 'Широкий 2K'],
      customName: 'Власний розмір',
      maxScreens: 'Понад чотири екрани одразу — вже незручно дивитися',
      keepOne: 'Залиште хоча б один екран',
      enterUrl: 'Введіть адресу сайту',
      checking: 'Перевіряємо, чи дозволяє сайт показ у рамці…',
      blockedTitle: 'Цей сайт забороняє показувати себе в рамці.',
      blockedBody: (h) => 'Заголовок <code>' + h + '</code> захищає від клікджекінгу — прийому, ' +
        'за якого чужу сторінку ховають під своєю й підсовують користувачеві кліки. ' +
        'Так роблять банки, державні сервіси, соцмережі та пошуковики. Нижче буде порожньо, і обійти це не можна: ' +
        'заборону перевіряє сам браузер. Свій сайт для перевірки можна тимчасово відкрити, ' +
        'пом’якшивши цей заголовок.',
      okStatus: 'Сайт не забороняє показ у рамці — має відкритися. ' +
        'Якщо область лишилася порожньою, значить, заборона стоїть на рівні окремих сторінок.',
      checkFailed: 'Не вдалося заздалегідь перевірити заголовки сайту. Просто подивіться результат нижче.',
      rotateLandscape: '⟳ Альбомна',
      rotatePortrait: '⟳ Книжкова',
      sizeRange: 'Вкажіть розміри від 200 до 4000 пікселів',
      sizeAdded: 'Розмір додано — тепер введіть адресу сайту',
    },
  };
  var L_VP = (typeof SOLVLY_LANG !== 'undefined' && T_VP[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_vp(key) {
    var v = T_VP[L_VP][key];
    return v !== undefined ? v : T_VP.ru[key];
  }

  var DEVICES = [
    { id: 'iphone-se',  name: t_vp('deviceNames')[0], w: 375,  h: 667,  kind: 'phone' },
    { id: 'iphone-14',  name: t_vp('deviceNames')[1], w: 390,  h: 844,  kind: 'phone' },
    { id: 'iphone-max', name: t_vp('deviceNames')[2], w: 430,  h: 932,  kind: 'phone' },
    { id: 'android',    name: t_vp('deviceNames')[3], w: 412, h: 915,  kind: 'phone' },
    { id: 'ipad',       name: t_vp('deviceNames')[4], w: 768,  h: 1024, kind: 'tablet' },
    { id: 'ipad-pro',   name: t_vp('deviceNames')[5], w: 1024, h: 1366, kind: 'tablet' },
    { id: 'laptop',     name: t_vp('deviceNames')[6], w: 1280, h: 800,  kind: 'desktop' },
    { id: 'laptop-15',  name: t_vp('deviceNames')[7], w: 1440, h: 900,  kind: 'desktop' },
    { id: 'desktop',    name: t_vp('deviceNames')[8], w: 1920, h: 1080, kind: 'desktop' },
    { id: 'wide',       name: t_vp('deviceNames')[9], w: 2560, h: 1440, kind: 'desktop' }
  ];

  var input     = document.getElementById('vp-input');
  var btnGo     = document.getElementById('vp-go');
  var stage     = document.getElementById('vp-stage');
  var framesEl  = document.getElementById('vp-frames');
  var chipsEl   = document.getElementById('vp-chips');
  var statusEl  = document.getElementById('vp-status');
  var btnRotate = document.getElementById('vp-rotate');
  var btnOpen   = document.getElementById('vp-open');
  var customW   = document.getElementById('vp-w');
  var customH   = document.getElementById('vp-h');
  var btnCustom = document.getElementById('vp-add');
  var zoomSel   = document.getElementById('vp-zoom');
  var toast     = document.getElementById('toast');

  var current = '';
  var landscape = false;
  var selected = ['iphone-14', 'ipad', 'laptop'];

  // ---------- список устройств ----------
  function buildChips() {
    chipsEl.innerHTML = DEVICES.map(function (d) {
      return '<button class="vp-chip' + (selected.indexOf(d.id) !== -1 ? ' is-on' : '') +
        '" data-id="' + d.id + '" type="button">' + d.name +
        '<span>' + d.w + '×' + d.h + '</span></button>';
    }).join('');

    chipsEl.querySelectorAll('.vp-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.id;
        var i = selected.indexOf(id);
        if (i === -1) {
          if (selected.length >= 4) { showToast(t_vp('maxScreens')); return; }
          selected.push(id);
        } else {
          if (selected.length === 1) { showToast(t_vp('keepOne')); return; }
          selected.splice(i, 1);
        }
        b.classList.toggle('is-on');
        if (current) render();
      });
    });
  }

  // ---------- запуск ----------
  btnGo.addEventListener('click', run);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });

  function run() {
    var url = input.value.trim();
    if (!url) { showToast(t_vp('enterUrl')); return; }
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    current = url;
    btnOpen.href = url;
    stage.classList.add('show');
    checkFrameable(url);
    render();
  }

  // Проверяем заранее, пустит ли сайт в рамку. Без этого человек видит
  // белый прямоугольник и думает, что сломался инструмент.
  function checkFrameable(url) {
    statusEl.className = 'vp-status is-wait show';
    statusEl.innerHTML = t_vp('checking');

    fetch('headers.php?url=' + encodeURIComponent(url) + '&method=GET')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var chain = d.chain || [];
        var last = chain.length ? chain[chain.length - 1] : null;
        var h = (last && last.headers) || {};
        var xfo = '', csp = '';
        Object.keys(h).forEach(function (k) {
          var lk = k.toLowerCase();
          if (lk === 'x-frame-options') xfo = String(h[k]).toLowerCase();
          if (lk === 'content-security-policy') csp = String(h[k]).toLowerCase();
        });

        var blockedBy = null;
        if (/deny/.test(xfo)) blockedBy = 'X-Frame-Options: DENY';
        else if (/sameorigin/.test(xfo)) blockedBy = 'X-Frame-Options: SAMEORIGIN';
        else if (/frame-ancestors\s+'none'/.test(csp)) blockedBy = "CSP frame-ancestors 'none'";
        else if (/frame-ancestors\s+'self'/.test(csp)) blockedBy = "CSP frame-ancestors 'self'";

        if (blockedBy) {
          statusEl.className = 'vp-status is-bad show';
          statusEl.innerHTML = '<b>' + t_vp('blockedTitle') + '</b> ' + t_vp('blockedBody')(esc(blockedBy));
        } else {
          statusEl.className = 'vp-status is-ok show';
          statusEl.innerHTML = t_vp('okStatus');
        }
      })
      .catch(function () {
        statusEl.className = 'vp-status show';
        statusEl.innerHTML = t_vp('checkFailed');
      });
  }

  // ---------- отрисовка рамок ----------
  function render() {
    var zoom = parseFloat(zoomSel.value) || 0;
    framesEl.innerHTML = '';

    selected.forEach(function (id) {
      var d = DEVICES.filter(function (x) { return x.id === id; })[0];
      if (!d) return;
      var w = landscape ? d.h : d.w;
      var h = landscape ? d.w : d.h;

      // масштаб: либо заданный, либо подгон под ширину колонки
      var box = document.createElement('div');
      box.className = 'vp-frame vp-' + d.kind;

      var avail = Math.min(framesEl.clientWidth || 900, 900) / Math.min(selected.length, 3) - 24;
      var k = zoom || Math.min(1, avail / w);

      box.innerHTML =
        '<div class="vp-frame-head">' +
          '<b>' + esc(d.name) + '</b>' +
          '<span>' + w + ' × ' + h + ' · ' + Math.round(k * 100) + '%</span>' +
        '</div>' +
        '<div class="vp-screen" style="width:' + (w * k) + 'px;height:' + (h * k) + 'px">' +
          '<iframe src="' + esc(current) + '" loading="lazy" ' +
            'referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms" ' +
            'style="width:' + w + 'px;height:' + h + 'px;transform:scale(' + k + ')"></iframe>' +
        '</div>';

      framesEl.appendChild(box);
    });
  }

  btnRotate.addEventListener('click', function () {
    landscape = !landscape;
    btnRotate.textContent = landscape ? t_vp('rotatePortrait') : t_vp('rotateLandscape');
    if (current) render();
  });

  zoomSel.addEventListener('change', function () { if (current) render(); });

  btnCustom.addEventListener('click', function () {
    var w = parseInt(customW.value, 10);
    var h = parseInt(customH.value, 10);
    if (!w || !h || w < 200 || h < 200 || w > 4000 || h > 4000) {
      showToast(t_vp('sizeRange'));
      return;
    }
    var id = 'custom-' + w + 'x' + h;
    if (!DEVICES.some(function (d) { return d.id === id; })) {
      DEVICES.push({ id: id, name: t_vp('customName'), w: w, h: h, kind: w < 500 ? 'phone' : w < 1100 ? 'tablet' : 'desktop' });
    }
    if (selected.length >= 4) selected.shift();
    if (selected.indexOf(id) === -1) selected.push(id);
    buildChips();
    if (current) render();
    else showToast(t_vp('sizeAdded'));
  });

  window.addEventListener('resize', function () { if (current && !parseFloat(zoomSel.value)) render(); });

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3500);
  }

  buildChips();
})();
