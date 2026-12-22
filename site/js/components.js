// ============================================================
// ============================================================

// Яндекс Метрика
(function(m,e,t,r,i,k,a){
  m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
  m[i].l=1*new Date();
  for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}
  k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=110248083','ym');
ym(110248083,'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:"dataLayer",referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});
(function(){var n=document.createElement('noscript');n.innerHTML='<div><img src="https://mc.yandex.ru/watch/110248083" style="position:absolute;left:-9999px;" alt=""/></div>';document.body.appendChild(n);})();

// i18n.js подключается на каждой странице раньше этого файла и даёт
// SOLVLY_LANG / SOLVLY_LANG_META / solvlyT() / solvlyLangLinks().
// Если по какой-то причине он не загрузился — держим запасной вариант,
// чтобы хедер и футер не сломались.
const _lang = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
const _t = (typeof solvlyT === 'function') ? solvlyT : function (k) { return k; };
const _langMeta = (typeof SOLVLY_LANG_META !== 'undefined') ? SOLVLY_LANG_META : {
  ru: { code: 'ru', flag: '', label: 'RU', prefix: '/' },
  en: { code: 'en', flag: '', label: 'EN', prefix: '/en/' },
  es: { code: 'es', flag: '', label: 'ES', prefix: '/es/' },
  uk: { code: 'uk', flag: '', label: 'UA', prefix: '/uk/' },
};
const _langLinks = (typeof solvlyLangLinks === 'function') ? solvlyLangLinks() : { ru: '/', en: '/en/', es: '/es/', uk: '/uk/' };
const _homeHref = 'https://solvly.xyz' + _langMeta[_lang].prefix;

function _flagIcon(svg) {
  return `<span class="flag-icon">${svg}</span>`;
}

function _langSwitchHtml() {
  const order = ['ru', 'en', 'es', 'uk'];
  const items = order.map(function (lang) {
    const meta = _langMeta[lang];
    const active = lang === _lang ? ' active' : '';
    return `<a href="${_langLinks[lang]}" class="lang-item${active}" lang="${lang}">${_flagIcon(meta.flag)}<span>${meta.label}</span></a>`;
  }).join('');
  const current = _langMeta[_lang];
  return `
    <div class="lang-switch">
      <button type="button" class="lang-current" aria-haspopup="true" aria-expanded="false">${_flagIcon(current.flag)}<span>${current.label}</span></button>
      <div class="lang-menu">${items}</div>
    </div>
  `;
}

const HEADER_HTML = `
<header>
  <a href="${_homeHref}" class="logo">
    <img src="https://solvly.xyz/img/logo.svg" alt="Solvly logo">
  </a>
  <div class="header-right">
    <span class="header-badge">${_t('headerBadge')}</span>
    ${_langSwitchHtml()}
  </div>
</header>
`;

const FOOTER_HTML = `
<footer>
  <div class="footer-main">
    © 2026 <a href="${_homeHref}">Solvly</a> — ${_t('footerTagline')}
  </div>
  <div class="footer-sub">
    ${_t('footerBroken')}
    <button class="footer-cache-btn" onclick="
      try { localStorage.clear(); } catch(e) {}
      try { sessionStorage.clear(); } catch(e) {}
      window.location.reload(true);
    ">${_t('footerReset')}</button>
    ${_t('footerAnd')}
  </div>
</footer>
`;

document.addEventListener('DOMContentLoaded', () => {
  // Хедер
  const headerEl = document.getElementById('site-header');
  if (headerEl) headerEl.outerHTML = HEADER_HTML;

  // Футер
  const footerEl = document.getElementById('site-footer');
  if (footerEl) footerEl.outerHTML = FOOTER_HTML;

  // Переключатель языка: открытие/закрытие меню
  document.querySelectorAll('.lang-switch').forEach((wrap) => {
    const btn = wrap.querySelector('.lang-current');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = wrap.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.lang-switch.open').forEach((w) => {
      w.classList.remove('open');
      w.querySelector('.lang-current').setAttribute('aria-expanded', 'false');
    });
  });

  // Эстафета файлов между инструментами — подключаем отсюда,
  // чтобы не править <script> на каждой из сотни страниц.
  if (!document.querySelector('script[data-solvly-handoff]')) {
    const ho = document.createElement('script');
    ho.src = '/js/handoff.js';
    ho.defer = true;
    ho.setAttribute('data-solvly-handoff', '1');
    document.head.appendChild(ho);
  }

  // Талисман в правом нижнем углу — тоже отсюда, на всех страницах сразу.
  // Появляется только если спрайты лежат в /img/mascots/ (см. js/mascot.js).
  if (!document.querySelector('script[data-solvly-mascot]')) {
    const mc = document.createElement('script');
    mc.src = '/js/mascot.js';
    mc.setAttribute('data-solvly-mascot', '1');
    mc.setAttribute('data-corner', '1');
    document.head.appendChild(mc);
  }

  _maybeShowLangSuggestion();
  solvlySyncLangHash();
});

// Если на странице выбран раздел каталога (#cat=pdf), переносим его в ссылки
// смены языка — на главной другого языка откроется тот же раздел, а не «Все».
function solvlySyncLangHash() {
  var m = /^#cat=[\w-]+$/.test(location.hash) ? location.hash : '';
  document.querySelectorAll('a.lang-item, a.lang-suggest-go').forEach(function (a) {
    a.setAttribute('href', a.getAttribute('href').split('#')[0] + m);
  });
}
window.solvlySyncLangHash = solvlySyncLangHash;
window.addEventListener('hashchange', solvlySyncLangHash);

/* ============================================================
   ПОДСКАЗКА ЯЗЫКА ПО БРАУЗЕРУ
   ============================================================
   Никакого geo-IP и бэкенда: сайт статический, поэтому определяем
   предпочитаемый язык посетителя по navigator.language — это бесплатно,
   работает на любом хостинге и не требует прокси/сервера.
   Не делаем жёсткий редирект (Google не рекомендует так поступать —
   это прячет контент от поисковых ботов и раздражает людей, которые
   специально зашли на русскую версию). Вместо этого — закрываемая
   плашка сверху с предложением переключиться. Показываем только если
   у текущей страницы правда есть перевод, и только один раз для
   языка — выбор запоминаем в localStorage.
   ============================================================ */
function _browserLangGuess() {
  var langs = (navigator.languages && navigator.languages.length)
    ? navigator.languages
    : [navigator.language || navigator.userLanguage || ''];
  for (var i = 0; i < langs.length; i++) {
    var l = (langs[i] || '').toLowerCase();
    if (l.indexOf('es') === 0) return 'es';
    if (l.indexOf('en') === 0) return 'en';
    if (l.indexOf('ru') === 0) return 'ru';
    if (l.indexOf('uk') === 0) return 'uk';
  }
  return null;
}

function _maybeShowLangSuggestion() {
  try {
    var guess = _browserLangGuess();
    if (!guess || guess === _lang) return;
    if (guess !== 'en' && guess !== 'es' && guess !== 'ru' && guess !== 'uk') return;

    var dismissKey = 'solvly_lang_dismiss_' + guess;
    if (localStorage.getItem(dismissKey)) return;

    var slug = (typeof solvlyCurrentSlug === 'function') ? solvlyCurrentSlug() : 'index';
    // Русская версия существует всегда (это исходный язык сайта), остальные —
    // только если страница переведена (у украинского свой список, см. i18n.js).
    var hasTranslation = (typeof solvlyIsTranslated === 'function')
      ? solvlyIsTranslated(guess, slug)
      : (guess === 'ru');
    if (!hasTranslation) return;

    var target = _langMeta[guess].prefix + (slug === 'index' ? '' : slug + '.html');

    var LABELS = {
      ru: { text: 'Эта страница также доступна на русском.', btn: 'Перейти на русский', close: 'Закрыть' },
      en: { text: 'This page is also available in English.', btn: 'Switch to English', close: 'Close' },
      es: { text: 'Esta página también está disponible en español.', btn: 'Cambiar a español', close: 'Cerrar' },
      uk: { text: 'Ця сторінка також доступна українською.', btn: 'Перейти на українську', close: 'Закрити' },
    };
    var lb = LABELS[guess];

    var style = document.createElement('style');
    style.textContent = '.lang-suggest-bar{position:sticky;top:0;z-index:9999;display:flex;align-items:center;' +
      'justify-content:center;gap:12px;flex-wrap:wrap;padding:10px 16px;background:#1b1b2a;color:#fff;' +
      'font-size:14px;font-family:inherit;text-align:center;}' +
      '.lang-suggest-bar a.lang-suggest-go{color:#fff;background:#4f5bd5;padding:5px 14px;border-radius:6px;' +
      'text-decoration:none;font-weight:600;white-space:nowrap;}' +
      '.lang-suggest-bar a.lang-suggest-go:hover{opacity:.9;}' +
      '.lang-suggest-bar .lang-suggest-close{background:none;border:0;color:#fff;opacity:.7;font-size:18px;' +
      'line-height:1;cursor:pointer;padding:0 4px;}' +
      '.lang-suggest-bar .lang-suggest-close:hover{opacity:1;}';
    document.head.appendChild(style);

    var bar = document.createElement('div');
    bar.className = 'lang-suggest-bar';
    bar.innerHTML = '<span>' + lb.text + '</span>' +
      '<a href="' + target + '" class="lang-suggest-go">' + lb.btn + '</a>' +
      '<button type="button" class="lang-suggest-close" aria-label="' + lb.close + '">×</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    bar.querySelector('.lang-suggest-close').addEventListener('click', function () {
      try { localStorage.setItem(dismissKey, '1'); } catch (e) {}
      bar.remove();
    });
  } catch (e) { /* localStorage/navigator недоступны — просто не показываем плашку */ }
}

/* ============================================================
   ОБЩИЙ ИНДИКАТОР ЧТЕНИЯ ФАЙЛА
   ============================================================
   Задача: убрать «тупняк» — промежуток между тем, как человек бросил
   файл, и тем, как инструмент показал результат. На больших файлах он
   длится секунды, и страница выглядит зависшей.

   Почему сделано здесь, а не в каждом инструменте: файлы принимают
   44 страницы, и у 14 своего индикатора нет. Один механизм на всех
   надёжнее, чем 14 одинаковых правок.

   Как понимаем, что работа закончилась. Большинство инструментов
   читают файл в основном потоке, и на это время браузер перестаёт
   рисовать вообще. Поэтому не гадаем, что делает инструмент, а следим
   за самим браузером: пока кадры идут с задержкой, работа продолжается;
   как только подряд несколько кадров укладываются в норму — поток
   свободен, значит всё готово.
   ============================================================ */
(function () {
  var el = null, timer = null, hardStop = null, watching = false;

  // Появляемся не сразу: на мелком файле всё успевает за миг, и мигание
  // индикатора раздражает сильнее, чем его отсутствие.
  var SHOW_DELAY = 220;
  // Кадр дольше этого считаем признаком занятого потока.
  var BUSY_FRAME = 34;
  // Столько спокойных кадров подряд — и признаём работу законченной.
  var CALM_FRAMES = 4;
  // Предел на всякий случай: индикатор не должен зависнуть навсегда.
  var MAX_MS = 120000;

  function build() {
    if (el) return el;
    el = document.createElement('div');
    el.className = 'solvly-loader';
    el.setAttribute('role', 'status');
    el.innerHTML = '<div class="solvly-loader-box">' +
      '<div class="tool-spinner"></div>' +
      '<div class="solvly-loader-text"></div></div>';
    document.body.appendChild(el);
    return el;
  }

  // Тексты индикатора по языку страницы (раньше были зашиты по-русски).
  var LANG_LD = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
  var T_LD = {
    ru: { one: 'Читаем файл…', oneMb: function (mb) { return 'Читаем файл, ' + mb + ' МБ…'; }, many: function (n) { return 'Читаем файлы: ' + n + '…'; } },
    en: { one: 'Reading the file…', oneMb: function (mb) { return 'Reading the file, ' + mb + ' MB…'; }, many: function (n) { return 'Reading files: ' + n + '…'; } },
    es: { one: 'Leyendo el archivo…', oneMb: function (mb) { return 'Leyendo el archivo, ' + mb + ' MB…'; }, many: function (n) { return 'Leyendo archivos: ' + n + '…'; } },
    uk: { one: 'Читаємо файл…', oneMb: function (mb) { return 'Читаємо файл, ' + mb + ' МБ…'; }, many: function (n) { return 'Читаємо файли: ' + n + '…'; } }
  };
  function t_ld() { return T_LD[LANG_LD] || T_LD.ru; }

  function show(text) {
    build();
    el.querySelector('.solvly-loader-text').textContent = text || t_ld().one;
    el.classList.add('visible');
  }

  function hide() {
    clearTimeout(timer); timer = null;
    clearTimeout(hardStop); hardStop = null;
    watching = false;
    if (el) el.classList.remove('visible');
  }

  function watch() {
    if (watching) return;
    watching = true;
    var calm = 0, last = performance.now();
    hardStop = setTimeout(hide, MAX_MS);

    (function tick() {
      if (!watching) return;
      var now = performance.now();
      var delta = now - last;
      last = now;
      if (delta > BUSY_FRAME) calm = 0; else calm++;
      if (calm >= CALM_FRAMES) { hide(); return; }
      requestAnimationFrame(tick);
    })();
  }

  function begin(text) {
    clearTimeout(timer);
    timer = setTimeout(function () { show(text); watch(); }, SHOW_DELAY);
  }

  // Ловим на уровне документа: инструменты ничего не знают об этом коде
  // и менять их не нужно.
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.type === 'file' && t.files && t.files.length) begin(fileText(t.files));
  }, true);

  document.addEventListener('drop', function (e) {
    var dt = e.dataTransfer;
    if (dt && dt.files && dt.files.length) begin(fileText(dt.files));
  }, true);

  function fileText(files) {
    var L = t_ld();
    if (files.length > 1) return L.many(files.length);
    var mb = files[0].size / 1048576;
    return mb >= 1 ? L.oneMb(mb.toFixed(1)) : L.one;
  }

  // Наружу — для инструментов, которым нужен свой текст или своё время.
  window.SolvlyLoader = { show: show, hide: hide, begin: begin };
})();
