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

  var fTitle    = document.getElementById('f-title');
  var fDesc     = document.getElementById('f-desc');
  var fUrl      = document.getElementById('f-url');
  var fImage    = document.getElementById('f-image');
  var fLang     = document.getElementById('f-lang');
  var fType     = document.getElementById('f-type');
  var fSitename = document.getElementById('f-sitename');
  var fKeywords = document.getElementById('f-keywords');
  var output    = document.getElementById('output');
  var checksEl  = document.getElementById('checks');

  var LIMITS = { title: 60, desc: 160 };

  var T_MG = {
    ru: {
      defaultTitle: 'Заголовок страницы',
      defaultDesc: 'Описание страницы появится здесь. Именно его увидит человек в результатах поиска.',
      imgFailed: 'изображение не загрузилось',
      imgPlaceholder: 'изображение 1200×630',
      errNoTitle: 'Не заполнен title — самый важный тег страницы',
      warnTitleLong: (n) => 'Title длиннее ' + n + ' символов — в поиске может обрезаться',
      warnTitleShort: 'Title короткий — есть место, чтобы точнее описать страницу',
      warnNoDesc: 'Не заполнен description — поисковик подставит случайный фрагмент текста',
      warnDescLong: (n) => 'Description длиннее ' + n + ' символов — конец обрежется',
      warnDescShort: 'Description короткое — можно раскрыть подробнее',
      warnNoUrl: 'Не указан canonical — поисковик может посчитать дублями разные адреса одной страницы',
      errUrlFormat: 'Canonical должен быть полной ссылкой, с http:// или https://',
      errImageFormat: 'Ссылка на изображение должна быть полной, с доменом — относительный путь соцсети не поймут',
      warnNoImage: 'Нет изображения — ссылка в соцсетях развернётся без картинки',
      allOk: 'Всё заполнено корректно',
      nothingToCopy: 'Нечего копировать',
      copied: 'Мета-теги скопированы',
      nothingToDownload: 'Нечего скачивать',
    },
    en: {
      defaultTitle: 'Page title',
      defaultDesc: 'The page description will appear here. This is what people see in search results.',
      imgFailed: 'image failed to load',
      imgPlaceholder: 'image 1200×630',
      errNoTitle: "Title isn't filled in — the page's most important tag",
      warnTitleLong: (n) => 'Title is longer than ' + n + ' characters — it may get truncated in search',
      warnTitleShort: 'Title is short — there\'s room to describe the page more precisely',
      warnNoDesc: "Description isn't filled in — the search engine will pick a random text snippet",
      warnDescLong: (n) => 'Description is longer than ' + n + ' characters — the end will be cut off',
      warnDescShort: 'Description is short — it could be expanded',
      warnNoUrl: "No canonical set — the search engine may treat different addresses of the same page as duplicates",
      errUrlFormat: 'Canonical must be a full link, with http:// or https://',
      errImageFormat: "The image link must be a full URL with a domain — social networks won't understand a relative path",
      warnNoImage: "No image — the link will unfurl on social media without a picture",
      allOk: 'Everything is filled in correctly',
      nothingToCopy: 'Nothing to copy',
      copied: 'Meta tags copied',
      nothingToDownload: 'Nothing to download',
    },
    es: {
      defaultTitle: 'Título de la página',
      defaultDesc: 'Aquí aparecerá la descripción de la página. Es lo que verá la gente en los resultados de búsqueda.',
      imgFailed: 'la imagen no se pudo cargar',
      imgPlaceholder: 'imagen 1200×630',
      errNoTitle: 'No se ha rellenado el title — la etiqueta más importante de la página',
      warnTitleLong: (n) => 'El title supera los ' + n + ' caracteres — puede recortarse en la búsqueda',
      warnTitleShort: 'El title es corto — hay margen para describir la página con más precisión',
      warnNoDesc: 'No se ha rellenado el description — el buscador tomará un fragmento de texto al azar',
      warnDescLong: (n) => 'El description supera los ' + n + ' caracteres — el final se recortará',
      warnDescShort: 'El description es corto — se puede ampliar',
      warnNoUrl: 'No se ha indicado el canonical — el buscador puede considerar duplicadas distintas direcciones de la misma página',
      errUrlFormat: 'El canonical debe ser un enlace completo, con http:// o https://',
      errImageFormat: 'El enlace de la imagen debe ser completo, con dominio — las redes sociales no entenderán una ruta relativa',
      warnNoImage: 'Falta la imagen — el enlace se desplegará sin imagen en redes sociales',
      allOk: 'Todo está correctamente rellenado',
      nothingToCopy: 'Nada que copiar',
      copied: 'Etiquetas meta copiadas',
      nothingToDownload: 'Nada que descargar',
    },
    uk: {
      defaultTitle: 'Заголовок сторінки',
      defaultDesc: 'Опис сторінки зʼявиться тут. Саме його побачить людина в результатах пошуку.',
      imgFailed: 'зображення не завантажилося',
      imgPlaceholder: 'зображення 1200×630',
      errNoTitle: 'Не заповнено title — найважливіший тег сторінки',
      warnTitleLong: (n) => 'Title довший за ' + n + ' символів — у пошуку може обрізатися',
      warnTitleShort: 'Title короткий — є місце, щоб точніше описати сторінку',
      warnNoDesc: 'Не заповнено description — пошуковик підставить випадковий фрагмент тексту',
      warnDescLong: (n) => 'Description довший за ' + n + ' символів — кінець обріжеться',
      warnDescShort: 'Description короткий — можна розкрити докладніше',
      warnNoUrl: 'Не вказано canonical — пошуковик може вважати дублями різні адреси однієї сторінки',
      errUrlFormat: 'Canonical має бути повним посиланням, з http:// або https://',
      errImageFormat: 'Посилання на зображення має бути повним, із доменом — відносний шлях соцмережі не зрозуміють',
      warnNoImage: 'Немає зображення — посилання в соцмережах розгорнеться без картинки',
      allOk: 'Усе заповнено коректно',
      nothingToCopy: 'Нічого копіювати',
      copied: 'Мета-теги скопійовано',
      nothingToDownload: 'Нічого завантажувати',
    },
  };
  var L_MG = (typeof SOLVLY_LANG !== 'undefined' && T_MG[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_mg(key) {
    var v = T_MG[L_MG][key];
    return v !== undefined ? v : T_MG.ru[key];
  }

  // ---- Экранирование для атрибутов HTML ----
  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---- Хост из URL ----
  function hostOf(url) {
    var u = String(url).trim();
    if (!u) return '';
    u = u.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    return u.toLowerCase();
  }

  function pathOf(url) {
    var u = String(url).trim();
    if (!u) return '';
    var m = u.replace(/^https?:\/\//i, '').match(/^[^/]+\/(.*)$/);
    if (!m || !m[1]) return '';
    return m[1]
      .replace(/\?.*$/, '')          // убираем параметры
      .replace(/\.html?$/i, '')      // убираем расширение
      .replace(/\/$/, '')            // убираем хвостовой слэш
      .split('/')
      .filter(function (p) { return p; })
      .join(' › ');
  }

  // ============================================================
  // Счётчики длины
  // ============================================================
  function updateCounter(el, counterId, barId, limit) {
    var len = el.value.length;
    var counter = document.getElementById(counterId);
    var bar = document.getElementById(barId);

    counter.textContent = len + ' / ' + limit;

    var pct = Math.min(100, len / limit * 100);
    bar.style.width = pct + '%';

    counter.className = 'mg-counter';
    bar.className = 'mg-bar-fill';

    if (len === 0) {
      // нейтрально
    } else if (len > limit) {
      counter.classList.add('mg-counter--over');
      bar.classList.add('mg-bar-fill--over');
    } else if (len > limit * 0.9) {
      counter.classList.add('mg-counter--near');
      bar.classList.add('mg-bar-fill--near');
    } else {
      counter.classList.add('mg-counter--ok');
      bar.classList.add('mg-bar-fill--ok');
    }
  }

  // ============================================================
  // Превью
  // ============================================================
  function updatePreview() {
    var title = fTitle.value.trim() || t_mg('defaultTitle');
    var desc  = fDesc.value.trim() || t_mg('defaultDesc');
    var url   = fUrl.value.trim();
    var host  = hostOf(url) || 'example.com';
    var path  = pathOf(url);
    var img   = fImage.value.trim();

    // Google
    document.getElementById('pg-url').textContent = host + (path ? ' › ' + path : '');
    document.getElementById('pg-title').textContent = truncate(title, 60);
    document.getElementById('pg-desc').textContent = truncate(desc, 160);

    // Соцсети
    document.getElementById('ps-host').textContent = host.toUpperCase();
    document.getElementById('ps-title').textContent = truncate(title, 70);
    document.getElementById('ps-desc').textContent = truncate(desc, 100);

    var imgEl = document.getElementById('ps-img');
    if (img) {
      imgEl.innerHTML = '<img src="' + esc(img) + '" alt="" onerror="this.parentNode.innerHTML=\'<span>' + t_mg('imgFailed') + '</span>\'">';
      imgEl.classList.add('mg-s-img--has');
    } else {
      imgEl.innerHTML = '<span>' + t_mg('imgPlaceholder') + '</span>';
      imgEl.classList.remove('mg-s-img--has');
    }
  }

  function truncate(s, n) {
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }

  // ============================================================
  // Сборка тегов
  // ============================================================
  function build() {
    var title    = fTitle.value.trim();
    var desc     = fDesc.value.trim();
    var url      = fUrl.value.trim();
    var image    = fImage.value.trim();
    var lang     = fLang.value;
    var type     = fType.value;
    var sitename = fSitename.value.trim();
    var keywords = fKeywords.value.trim();

    var og       = document.getElementById('opt-og').checked;
    var tw       = document.getElementById('opt-tw').checked;
    var viewport = document.getElementById('opt-viewport').checked;
    var noindex  = document.getElementById('opt-noindex').checked;

    var L = [];

    L.push('<meta charset="UTF-8">');
    if (viewport) L.push('<meta name="viewport" content="width=device-width, initial-scale=1.0">');
    L.push('');

    if (title) L.push('<title>' + esc(title) + '</title>');
    if (desc)  L.push('<meta name="description" content="' + esc(desc) + '">');
    if (keywords) L.push('<meta name="keywords" content="' + esc(keywords) + '">');
    if (url)   L.push('<link rel="canonical" href="' + esc(url) + '">');
    if (noindex) L.push('<meta name="robots" content="noindex, nofollow">');

    if (og) {
      L.push('');
      L.push('<!-- Open Graph -->');
      if (title) L.push('<meta property="og:title" content="' + esc(title) + '">');
      if (desc)  L.push('<meta property="og:description" content="' + esc(desc) + '">');
      L.push('<meta property="og:type" content="' + esc(type) + '">');
      if (url)   L.push('<meta property="og:url" content="' + esc(url) + '">');
      if (image) L.push('<meta property="og:image" content="' + esc(image) + '">');
      if (sitename) L.push('<meta property="og:site_name" content="' + esc(sitename) + '">');
      if (lang) L.push('<meta property="og:locale" content="' + esc(localeOf(lang)) + '">');
    }

    if (tw) {
      L.push('');
      L.push('<!-- Twitter Card -->');
      L.push('<meta name="twitter:card" content="' + (image ? 'summary_large_image' : 'summary') + '">');
      if (title) L.push('<meta name="twitter:title" content="' + esc(title) + '">');
      if (desc)  L.push('<meta name="twitter:description" content="' + esc(desc) + '">');
      if (image) L.push('<meta name="twitter:image" content="' + esc(image) + '">');
    }

    // убираем пустую строку в конце
    while (L.length && L[L.length - 1] === '') L.pop();

    output.textContent = L.join('\n');

    runChecks(title, desc, url, image, lang);
  }

  function localeOf(lang) {
    var map = { ru: 'ru_RU', en: 'en_US', uk: 'uk_UA', de: 'de_DE' };
    return map[lang] || 'ru_RU';
  }

  // ============================================================
  // Проверки
  // ============================================================
  function runChecks(title, desc, url, image, lang) {
    var items = [];

    if (!title) items.push({ t: 'err', m: t_mg('errNoTitle') });
    else if (title.length > LIMITS.title) items.push({ t: 'warn', m: t_mg('warnTitleLong')(LIMITS.title) });
    else if (title.length < 20) items.push({ t: 'warn', m: t_mg('warnTitleShort') });

    if (!desc) items.push({ t: 'warn', m: t_mg('warnNoDesc') });
    else if (desc.length > LIMITS.desc) items.push({ t: 'warn', m: t_mg('warnDescLong')(LIMITS.desc) });
    else if (desc.length < 50) items.push({ t: 'warn', m: t_mg('warnDescShort') });

    if (!url) items.push({ t: 'warn', m: t_mg('warnNoUrl') });
    else if (!/^https?:\/\//i.test(url)) items.push({ t: 'err', m: t_mg('errUrlFormat') });

    if (image && !/^https?:\/\//i.test(image)) {
      items.push({ t: 'err', m: t_mg('errImageFormat') });
    }
    if (!image && document.getElementById('opt-og').checked) {
      items.push({ t: 'warn', m: t_mg('warnNoImage') });
    }

    if (!items.length) {
      items.push({ t: 'ok', m: t_mg('allOk') });
    }

    checksEl.innerHTML = items.map(function (i) {
      var icon = i.t === 'ok' ? '✓' : i.t === 'err' ? '✕' : '!';
      return '<div class="mg-check mg-check--' + i.t + '">' +
        '<span class="mg-check-icon">' + icon + '</span>' +
        '<span class="mg-check-text">' + escHtml(i.m) + '</span></div>';
    }).join('');
    checksEl.style.display = 'block';
  }

  // ============================================================
  // Обновление
  // ============================================================
  function update() {
    updateCounter(fTitle, 'c-title', 'b-title', LIMITS.title);
    updateCounter(fDesc, 'c-desc', 'b-desc', LIMITS.desc);
    updatePreview();
    build();
  }

  [fTitle, fDesc, fUrl, fImage, fSitename, fKeywords].forEach(function (el) {
    el.addEventListener('input', update);
  });
  [fLang, fType].forEach(function (el) {
    el.addEventListener('change', update);
  });
  ['opt-og', 'opt-tw', 'opt-viewport', 'opt-noindex'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', update);
  });

  document.getElementById('btn-copy').addEventListener('click', function () {
    if (!output.textContent.trim()) { showToast(t_mg('nothingToCopy')); return; }
    navigator.clipboard.writeText(output.textContent).then(function () {
      showToast(t_mg('copied'));
    });
  });

  document.getElementById('btn-download').addEventListener('click', function () {
    if (!output.textContent.trim()) { showToast(t_mg('nothingToDownload')); return; }
    var blob = new Blob([output.textContent], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'meta-tags.html';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  update();

})();
