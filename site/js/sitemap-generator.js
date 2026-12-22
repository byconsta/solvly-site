(function () {
  'use strict';

  var L_SM = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_SM = {
    ru: {
      linesCount: n => 'Строк: ' + n,
      urlsWord: pluralRu,
      sizeB: b => b + ' Б',
      sizeKb: b => (b / 1024).toFixed(1) + ' КБ',
      sizeMb: b => (b / 1024 / 1024).toFixed(2) + ' МБ',
      warnMaxUrls: 'В одном файле не должно быть больше 50 000 адресов — разбейте карту на несколько файлов.',
      warnMaxSize: 'Файл превышает 50 МБ — разбейте карту на несколько файлов.',
      warnParseFail: 'Не удалось разобрать адреса. Укажите домен или вставляйте полные ссылки.',
      dupesRemoved: n => 'Удалено дублей: ' + n,
      noDupes: 'Дублей не найдено',
      copied: 'sitemap.xml скопирован',
      downloaded: 'Файл скачан',
    },
    en: {
      linesCount: n => 'Lines: ' + n,
      urlsWord: n => (n === 1 ? 'URL' : 'URLs'),
      sizeB: b => b + ' B',
      sizeKb: b => (b / 1024).toFixed(1) + ' KB',
      sizeMb: b => (b / 1024 / 1024).toFixed(2) + ' MB',
      warnMaxUrls: 'A single file shouldn\'t contain more than 50,000 URLs — split the map into several files.',
      warnMaxSize: 'The file exceeds 50 MB — split the map into several files.',
      warnParseFail: 'Could not parse the addresses. Enter a domain or paste full links.',
      dupesRemoved: n => 'Duplicates removed: ' + n,
      noDupes: 'No duplicates found',
      copied: 'sitemap.xml copied',
      downloaded: 'File downloaded',
    },
    es: {
      linesCount: n => 'Líneas: ' + n,
      urlsWord: n => (n === 1 ? 'URL' : 'URLs'),
      sizeB: b => b + ' B',
      sizeKb: b => (b / 1024).toFixed(1) + ' KB',
      sizeMb: b => (b / 1024 / 1024).toFixed(2) + ' MB',
      warnMaxUrls: 'Un solo archivo no debe tener más de 50.000 direcciones — divide el mapa en varios archivos.',
      warnMaxSize: 'El archivo supera los 50 MB — divide el mapa en varios archivos.',
      warnParseFail: 'No se pudieron interpretar las direcciones. Indica un dominio o pega enlaces completos.',
      dupesRemoved: n => 'Duplicados eliminados: ' + n,
      noDupes: 'No se encontraron duplicados',
      copied: 'sitemap.xml copiado',
      downloaded: 'Archivo descargado',
    },
    uk: {
      linesCount: n => 'Рядків: ' + n,
      urlsWord: pluralRu,
      sizeB: b => b + ' Б',
      sizeKb: b => (b / 1024).toFixed(1) + ' КБ',
      sizeMb: b => (b / 1024 / 1024).toFixed(2) + ' МБ',
      warnMaxUrls: 'В одному файлі не має бути більше 50 000 адрес — розбийте карту на кілька файлів.',
      warnMaxSize: 'Файл перевищує 50 МБ — розбийте карту на кілька файлів.',
      warnParseFail: 'Не вдалося розібрати адреси. Вкажіть домен або вставляйте повні посилання.',
      dupesRemoved: n => 'Видалено дублів: ' + n,
      noDupes: 'Дублів не знайдено',
      copied: 'sitemap.xml скопійовано',
      downloaded: 'Файл завантажено',
    },
  };
  function t_sm(key) {
    var dict = T_SM[L_SM] || T_SM.ru;
    var v = dict[key];
    return v !== undefined ? v : T_SM.ru[key];
  }
  function pluralRu(n) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return 'адрес';
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return 'адреса';
    return 'адресов';
  }

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  var hostInput   = document.getElementById('host-input');
  var urlsInput   = document.getElementById('urls-input');
  var changefreq  = document.getElementById('changefreq');
  var priority    = document.getElementById('priority');
  var lastmod     = document.getElementById('lastmod');
  var homePrio    = document.getElementById('home-priority');
  var noLastmod   = document.getElementById('no-lastmod');
  var output      = document.getElementById('output');
  var urlsCount   = document.getElementById('urls-count');
  var smStat      = document.getElementById('sm-stat');
  var sitemapUrl  = document.getElementById('sitemap-url');
  var limitWarn   = document.getElementById('limit-warn');

  var MAX_URLS = 50000;

  // По умолчанию — сегодня
  lastmod.value = new Date().toISOString().slice(0, 10);

  // ---- Нормализация домена ----
  function normalizeHost(raw) {
    var h = String(raw).trim();
    if (!h) return '';
    h = h.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').replace(/\s+/g, '');
    return h.toLowerCase();
  }

  // ---- Экранирование XML ----
  function escXml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  // ---- Сбор и нормализация списка ----
  function collectUrls() {
    var host = normalizeHost(hostInput.value);
    var raw = String(urlsInput.value).split('\n');
    var out = [];
    var seen = {};

    raw.forEach(function (line) {
      var u = line.trim();
      if (!u) return;

      // уже полный адрес
      if (/^https?:\/\//i.test(u)) {
        // ок
      } else if (host) {
        if (u.charAt(0) !== '/') u = '/' + u;
        u = 'https://' + host + u;
      } else {
        // домена нет и адрес не полный — пропускаем
        return;
      }

      if (!seen[u]) { seen[u] = true; out.push(u); }
    });

    return out;
  }

  // ---- Сборка XML ----
  function build() {
    var urls = collectUrls();
    var host = normalizeHost(hostInput.value);

    // счётчик строк
    var lineCount = String(urlsInput.value).split('\n').filter(function (s) { return s.trim(); }).length;
    urlsCount.textContent = t_sm('linesCount')(lineCount);

    sitemapUrl.textContent = (host || 'example.com') + '/sitemap.xml';

    if (!urls.length) {
      output.textContent = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>';
      smStat.textContent = '';
      limitWarn.style.display = 'none';
      return;
    }

    var lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');

    var freq = changefreq.value;
    var prio = priority.value;
    var date = noLastmod.checked ? '' : lastmod.value;

    urls.forEach(function (u) {
      lines.push('  <url>');
      lines.push('    <loc>' + escXml(u) + '</loc>');

      if (date) lines.push('    <lastmod>' + date + '</lastmod>');
      if (freq) lines.push('    <changefreq>' + freq + '</changefreq>');

      // Приоритет: главной — 1.0, если включена опция
      var p = prio;
      if (homePrio.checked && isHome(u)) p = '1.0';
      if (p) lines.push('    <priority>' + p + '</priority>');

      lines.push('  </url>');
    });

    lines.push('</urlset>');

    var xml = lines.join('\n');
    output.textContent = xml;

    // Статистика и предупреждения
    var bytes = new Blob([xml]).size;
    smStat.textContent = urls.length + ' ' + t_sm('urlsWord')(urls.length) + ' · ' + fmtSize(bytes);

    var warns = [];
    if (urls.length > MAX_URLS) {
      warns.push(t_sm('warnMaxUrls'));
    }
    if (bytes > 50 * 1024 * 1024) {
      warns.push(t_sm('warnMaxSize'));
    }
    if (lineCount && !urls.length) {
      warns.push(t_sm('warnParseFail'));
    }
    if (warns.length) {
      limitWarn.innerHTML = '⚠️ ' + warns.join('<br>⚠️ ');
      limitWarn.style.display = 'block';
    } else {
      limitWarn.style.display = 'none';
    }
  }

  function isHome(u) {
    try {
      var path = u.replace(/^https?:\/\/[^/]+/i, '');
      return path === '' || path === '/' || /^\/index\.html?$/i.test(path);
    } catch (e) { return false; }
  }

  function fmtSize(b) {
    if (b < 1024) return t_sm('sizeB')(b);
    if (b < 1024 * 1024) return t_sm('sizeKb')(b);
    return t_sm('sizeMb')(b);
  }

  // ---- Слушатели ----
  [hostInput, urlsInput, lastmod].forEach(function (el) {
    el.addEventListener('input', build);
  });
  [changefreq, priority].forEach(function (el) {
    el.addEventListener('change', build);
  });
  [homePrio, noLastmod].forEach(function (el) {
    el.addEventListener('change', function () {
      lastmod.disabled = noLastmod.checked;
      build();
    });
  });

  // ---- Кнопки списка ----
  document.getElementById('btn-dedupe').addEventListener('click', function () {
    var seen = {};
    var out = [];
    String(urlsInput.value).split('\n').forEach(function (line) {
      var t = line.trim();
      if (!t) return;
      if (!seen[t]) { seen[t] = true; out.push(t); }
    });
    var before = String(urlsInput.value).split('\n').filter(function (s) { return s.trim(); }).length;
    urlsInput.value = out.join('\n');
    build();
    showToast(before - out.length > 0 ? t_sm('dupesRemoved')(before - out.length) : t_sm('noDupes'));
  });

  document.getElementById('btn-clear-urls').addEventListener('click', function () {
    urlsInput.value = '';
    build();
  });

  // ---- Копирование / скачивание ----
  document.getElementById('btn-copy').addEventListener('click', function () {
    navigator.clipboard.writeText(output.textContent).then(function () {
      showToast(t_sm('copied'));
    });
  });

  document.getElementById('btn-download').addEventListener('click', function () {
    var blob = new Blob([output.textContent], { type: 'application/xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'sitemap.xml';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast(t_sm('downloaded'));
  });

  // Старт
  build();

})();
