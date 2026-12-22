(function () {
  'use strict';

  var L_RB = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_RB = {
    ru: {
      copied: 'robots.txt скопирован',
      downloaded: 'Файл скачан',
      hints: {
        basic: 'Базовые правила: закрыты служебные разделы, открыто всё остальное.',
        wordpress: 'Правила для WordPress: закрыта админка и служебные каталоги, открыт admin-ajax.php и статика.',
        opencart: 'Правила для OpenCart: закрыты корзина, оформление, личный кабинет и служебные маршруты.',
        bitrix: 'Правила для 1С-Битрикс: закрыты служебные каталоги, личный кабинет, корзина и поиск.',
        empty: 'Пустая заготовка — заполните правила сами.',
      },
      commentAi: '# Запрет краулеров ИИ',
      commentParsers: '# Запрет SEO-парсеров',
    },
    en: {
      copied: 'robots.txt copied',
      downloaded: 'File downloaded',
      hints: {
        basic: 'Basic rules: system sections are blocked, everything else is open.',
        wordpress: 'WordPress rules: admin area and system folders blocked, admin-ajax.php and static assets allowed.',
        opencart: 'OpenCart rules: cart, checkout, account area and system routes blocked.',
        bitrix: 'Bitrix (1C) rules: system folders, account area, cart and search blocked.',
        empty: 'Blank starting point — fill in the rules yourself.',
      },
      commentAi: '# Block AI crawlers',
      commentParsers: '# Block SEO crawlers',
    },
    es: {
      copied: 'robots.txt copiado',
      downloaded: 'Archivo descargado',
      hints: {
        basic: 'Reglas básicas: las secciones de sistema están bloqueadas, el resto está abierto.',
        wordpress: 'Reglas para WordPress: administración y carpetas de sistema bloqueadas, admin-ajax.php y archivos estáticos permitidos.',
        opencart: 'Reglas para OpenCart: carrito, checkout, área de cuenta y rutas de sistema bloqueadas.',
        bitrix: 'Reglas para 1C-Bitrix: carpetas de sistema, área de cuenta, carrito y búsqueda bloqueados.',
        empty: 'Plantilla en blanco — completa las reglas tú mismo.',
      },
      commentAi: '# Bloquear rastreadores de IA',
      commentParsers: '# Bloquear rastreadores SEO',
    },
    uk: {
      copied: 'robots.txt скопійовано',
      downloaded: 'Файл завантажено',
      hints: {
        basic: 'Базові правила: закриті службові розділи, відкрито все інше.',
        wordpress: 'Правила для WordPress: закрито адмінку та службові каталоги, відкрито admin-ajax.php і статику.',
        opencart: 'Правила для OpenCart: закрито кошик, оформлення, особистий кабінет і службові маршрути.',
        bitrix: 'Правила для 1С-Бітрікс: закрито службові каталоги, особистий кабінет, кошик і пошук.',
        empty: 'Порожня заготовка — заповніть правила самі.',
      },
      commentAi: '# Заборона краулерів ШІ',
      commentParsers: '# Заборона SEO-парсерів',
    },
  };
  function t_rb(key) {
    var dict = T_RB[L_RB] || T_RB.ru;
    var v = dict[key];
    return v !== undefined ? v : T_RB.ru[key];
  }

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  var hostInput    = document.getElementById('host-input');
  var sitemapInput = document.getElementById('sitemap-input');
  var disallowIn   = document.getElementById('disallow-input');
  var allowIn      = document.getElementById('allow-input');
  var delayInput   = document.getElementById('delay-input');
  var cleanInput   = document.getElementById('clean-input');
  var output       = document.getElementById('output');
  var presetHint   = document.getElementById('preset-hint');
  var accessWarn   = document.getElementById('access-warn');
  var robotsUrl    = document.getElementById('robots-url');

  var preset = 'basic';
  var access = 'open';

  // ---- Пресеты (пути директив — техническая часть, не переводится) ----
  var PRESETS = {
    basic: {
      disallow: ['/admin/', '/cgi-bin/', '/tmp/', '/*?s=', '/search/'],
      allow: []
    },
    wordpress: {
      disallow: ['/wp-admin/', '/wp-includes/', '/wp-json/', '/xmlrpc.php', '/?s=', '/search/', '/*?replytocom'],
      allow: ['/wp-admin/admin-ajax.php', '/wp-content/uploads/']
    },
    opencart: {
      disallow: ['/admin/', '/cache/', '/system/', '/index.php?route=account/', '/index.php?route=checkout/',
                 '/index.php?route=product/search', '/index.php?route=common/home', '/*?sort=', '/*?limit=', '/*?filter='],
      allow: []
    },
    bitrix: {
      disallow: ['/bitrix/', '/local/', '/personal/', '/auth/', '/cart/', '/search/', '/*?print=', '/*&print=',
                 '/*login=yes', '/*logout=yes', '/*register=yes', '/*forgot_password=yes'],
      allow: ['/bitrix/components/', '/bitrix/js/', '/bitrix/templates/']
    },
    empty: {
      disallow: [],
      allow: []
    }
  };

  function applyPreset(name) {
    var p = PRESETS[name];
    if (!p) return;
    presetHint.textContent = t_rb('hints')[name] || '';
    disallowIn.value = p.disallow.join('\n');
    allowIn.value = p.allow.join('\n');
    build();
  }

  document.querySelectorAll('#preset-tabs .vat-mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('#preset-tabs .vat-mode-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      preset = tab.dataset.preset;
      applyPreset(preset);
    });
  });

  // ---- Доступ ----
  document.querySelectorAll('#access-tabs .vat-mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('#access-tabs .vat-mode-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      access = tab.dataset.access;
      accessWarn.style.display = access === 'closed' ? 'block' : 'none';
      build();
    });
  });

  // ---- Нормализация домена ----
  function normalizeHost(raw) {
    var h = String(raw).trim();
    if (!h) return '';
    h = h.replace(/^https?:\/\//i, '');
    h = h.replace(/\/.*$/, '');
    h = h.replace(/\s+/g, '');
    return h.toLowerCase();
  }

  function linesFrom(textarea) {
    return String(textarea.value)
      .split('\n')
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 0; });
  }

  // ---- Сборка файла ----
  function build() {
    var host = normalizeHost(hostInput.value);
    var lines = [];

    // Полное закрытие
    if (access === 'closed') {
      lines.push('User-agent: *');
      lines.push('Disallow: /');
      output.textContent = lines.join('\n');
      updateUrl(host);
      return;
    }

    var disallow = linesFrom(disallowIn);
    var allow = linesFrom(allowIn);
    var delay = delayInput.value.trim();
    var clean = cleanInput.value.trim();

    var yandexBlock = isChecked('yandex');
    var googleBlock = isChecked('google');

    // Основной блок
    lines.push('User-agent: *');
    allow.forEach(function (a) { lines.push('Allow: ' + a); });
    disallow.forEach(function (d) { lines.push('Disallow: ' + d); });
    if (delay) lines.push('Crawl-delay: ' + delay);

    // Отдельный блок Google
    if (googleBlock) {
      lines.push('');
      lines.push('User-agent: Googlebot');
      allow.forEach(function (a) { lines.push('Allow: ' + a); });
      disallow.forEach(function (d) { lines.push('Disallow: ' + d); });
      // Crawl-delay Google игнорирует — не добавляем
    }

    // Отдельный блок Яндекса
    if (yandexBlock) {
      lines.push('');
      lines.push('User-agent: ' + ((typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk') ? 'Bingbot' : 'Yandex'));
      allow.forEach(function (a) { lines.push('Allow: ' + a); });
      disallow.forEach(function (d) { lines.push('Disallow: ' + d); });
      if (delay) lines.push('Crawl-delay: ' + delay);
      if (clean && !(typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk')) lines.push('Clean-param: ' + clean);
    }
    if (clean && !(yandexBlock && !(typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk'))) {
      // Clean-param понимает только Яндекс — кладём в общий блок
      lines.push('Clean-param: ' + clean);
    }

    // ИИ-краулеры
    if (isChecked('block-ai')) {
      lines.push('');
      lines.push(t_rb('commentAi'));
      ['GPTBot', 'ChatGPT-User', 'CCBot', 'anthropic-ai', 'ClaudeBot', 'Google-Extended', 'PerplexityBot', 'Bytespider']
        .forEach(function (bot) {
          lines.push('User-agent: ' + bot);
          lines.push('Disallow: /');
          lines.push('');
        });
      // убираем лишнюю пустую строку в конце блока
      if (lines[lines.length - 1] === '') lines.pop();
    }

    // Парсеры
    if (isChecked('block-bad')) {
      lines.push('');
      lines.push(t_rb('commentParsers'));
      ['AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'DataForSeoBot', 'BLEXBot']
        .forEach(function (bot) {
          lines.push('User-agent: ' + bot);
          lines.push('Disallow: /');
          lines.push('');
        });
      if (lines[lines.length - 1] === '') lines.pop();
    }

    // Sitemap — один раз, в конце
    var sitemapPath = sitemapInput.value.trim();
    if (host && sitemapPath) {
      if (!/^\//.test(sitemapPath) && !/^https?:\/\//i.test(sitemapPath)) {
        sitemapPath = '/' + sitemapPath;
      }
      lines.push('');
      lines.push('Sitemap: ' + (/^https?:\/\//i.test(sitemapPath) ? sitemapPath : 'https://' + host + sitemapPath));
    }

    output.textContent = lines.join('\n');
    updateUrl(host);
  }

  function isChecked(val) {
    var el = document.querySelector('.bot-check[value="' + val + '"]');
    return el && el.checked;
  }

  function updateUrl(host) {
    robotsUrl.textContent = (host || 'example.com') + '/robots.txt';
  }

  // ---- Слушатели ----
  [hostInput, sitemapInput, disallowIn, allowIn, delayInput, cleanInput].forEach(function (el) {
    el.addEventListener('input', build);
  });
  document.querySelectorAll('.bot-check').forEach(function (el) {
    el.addEventListener('change', build);
  });

  // ---- Копирование / скачивание ----
  document.getElementById('btn-copy').addEventListener('click', function () {
    if (!output.textContent) return;
    navigator.clipboard.writeText(output.textContent).then(function () {
      showToast(t_rb('copied'));
    });
  });

  document.getElementById('btn-download').addEventListener('click', function () {
    if (!output.textContent) return;
    var blob = new Blob([output.textContent], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'robots.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast(t_rb('downloaded'));
  });

  // Старт
  applyPreset('basic');

})();
