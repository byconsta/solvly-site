// ============================================================
// I18N — определение языка и общие переводы для всего сайта
// ============================================================
// Как это работает: у каждого языка свой префикс в URL —
//   /            = русский (по умолчанию, без префикса)
//   /en/...      = английский
//   /es/...      = испанский
//
// Один и тот же файл (например tool.html) существует под тремя
// путями: /tool.html, /en/tool.html, /es/tool.html. CSS/JS/картинки
// не дублируются — все страницы подключают их по абсолютному пути
// (/css/..., /js/..., /img/...), поэтому один набор файлов
// обслуживает все три языка.
//
// TRANSLATED_PAGES ниже — список slug'ов (имя файла без .html),
// для которых реально существуют переводы. Если страницы ещё нет
// на нужном языке — переключатель ведёт на главную того языка,
// а не на несуществующий URL. По мере перевода новых страниц сюда
// просто дописывается slug.
// ============================================================

const SOLVLY_LANG = (function () {
  var p = location.pathname;
  if (/^\/en(\/|$)/.test(p)) return 'en';
  if (/^\/es(\/|$)/.test(p)) return 'es';
  if (/^\/uk(\/|$)/.test(p)) return 'uk';
  return 'ru';
})();

const SOLVLY_TRANSLATED_PAGES = ['index', 'img-crop', 'img-annotate', 'img-rotate', 'img-to-text', 'ytdlp', 'video-convert', 'audio-trim', 'video-trim', 'video-to-audio', 'transcribe', 'video-mute', 'video-to-gif', 'screen-record', 'img-upscale', 'img-to-svg', 'bg-remove', 'img-merge', 'img-convert', 'heic-to-jpg', 'exif', 'barcode', 'resume', 'photo-id', 'base64-image', 'favicon-generator', 'img-compress', 'compress-to-size', 'img-watermark', 'img-resize', 'text-diff', 'translate', 'sort-lines', 'perevod-raskladki', 'translit', 'stemming', 'text-case', 'text-cleaner', 'typograf', 'editor', 'spellcheck', 'counter', 'bmi', 'loan', 'date-diff', 'calendar', 'units', 'alcohol', 'shoe-size', 'clothing-size', 'bra-size', 'aspect-ratio', 'vat', 'number-to-words', 'calculator', 'og-preview', 'viewport', 'meta-generator', 'dns-lookup', 'blacklist-check', 'mail-check', 'ssl-check', 'security-check', 'http-headers', 'cms-detect', 'parser', 'uptime', 'port-check', 'whois', 'ip-info', 'subnet-calculator', 'slug', 'utm', 'robots-generator', 'sitemap-generator', 'punycode', 'yadisk', 'timestamp', 'base-convert', 'jwt-decoder', 'regex-tester', 'css-gradient', 'data-viz', 'code-tools', 'json-explorer', 'pdf-to-images', 'pdf-to-text', 'viewer', 'compress-pdf', 'pdf-merge', 'img-to-pdf', 'pdf-unlock', 'pdf-redact', 'sign-pdf', 'pdf-rotate', 'pdf-page-numbers', 'pdf-watermark', 'archiver', 'csv-json', 'url-encode', 'case-convert', 'cron', 'hash', 'encrypt', 'share', 'json-tools', 'scss-to-css', 'ttf-to-woff', 'pdf-split', 'color-converter', 'dice', 'lorem', 'device-test', 'uuid', 'qr', 'qr-scan', 'password', 'password-strength', 'equations', 'dna', 'balance', 'molar-mass', 'physics', 'periodic-table', '2048', 'snake', 'typing-test', 'screen-test', 'keyboard-test', 'color-palette', 'contrast-checker', 'sysinfo', 'name-generator', 'percent', 'timer', 'random', 'compound', 'markdown', 'roman', 'morse', 'tts', 'age', 'calories', 'gcd', 'tip'];

// Украинский переводится постепенно, поэтому у него СВОЙ список slug'ов —
// общий SOLVLY_TRANSLATED_PAGES выше относится только к en/es. Иначе
// переключатель вёл бы с уже переведённых en/es страниц на несуществующие
// /uk/<slug>.html. Новую украинскую страницу дописываем сюда (и только сюда).
const SOLVLY_TRANSLATED_PAGES_UK = ['index', '2048', 'age', 'alcohol', 'archiver', 'aspect-ratio', 'audio-trim', 'balance', 'barcode', 'base-convert', 'base64-image', 'bg-remove', 'blacklist-check', 'bmi', 'bra-size', 'calculator', 'calendar', 'calories', 'case-convert', 'clothing-size', 'cms-detect', 'code-tools', 'color-converter', 'color-palette', 'compound', 'compress-pdf', 'compress-to-size', 'contrast-checker', 'counter', 'cron', 'css-gradient', 'csv-json', 'data-viz', 'date-diff', 'device-test', 'dice', 'dna', 'dns-lookup', 'editor', 'encrypt', 'equations', 'exif', 'favicon-generator', 'gcd', 'hash', 'heic-to-jpg', 'http-headers', 'img-annotate', 'img-compress', 'img-convert', 'img-crop', 'img-merge', 'img-resize', 'img-rotate', 'img-to-pdf', 'img-to-svg', 'img-to-text', 'img-upscale', 'img-watermark', 'ip-info', 'json-explorer', 'json-tools', 'jwt-decoder', 'keyboard-test', 'loan', 'lorem', 'mail-check', 'markdown', 'meta-generator', 'molar-mass', 'morse', 'name-generator', 'number-to-words', 'og-preview', 'parser', 'password', 'password-strength', 'pdf-merge', 'pdf-page-numbers', 'pdf-redact', 'pdf-rotate', 'pdf-split', 'pdf-to-images', 'pdf-to-text', 'pdf-unlock', 'pdf-watermark', 'percent', 'perevod-raskladki', 'periodic-table', 'photo-id', 'physics', 'port-check', 'punycode', 'qr', 'qr-scan', 'random', 'regex-tester', 'resume', 'robots-generator', 'roman', 'screen-record', 'screen-test', 'scss-to-css', 'security-check', 'share', 'shoe-size', 'sign-pdf', 'sitemap-generator', 'slug', 'snake', 'sort-lines', 'spellcheck', 'ssl-check', 'stemming', 'subnet-calculator', 'sysinfo', 'text-case', 'text-cleaner', 'text-diff', 'timer', 'timestamp', 'tip', 'transcribe', 'translate', 'translit', 'ttf-to-woff', 'tts', 'typing-test', 'typograf', 'units', 'uptime', 'url-encode', 'utm', 'uuid', 'vat', 'video-convert', 'video-mute', 'video-to-audio', 'video-to-gif', 'video-trim', 'viewer', 'viewport', 'whois', 'ytdlp', 'yadisk'];

// Есть ли у страницы slug перевод на язык lang. Русский — оригинал, есть всегда.
function solvlyIsTranslated(lang, slug) {
  if (lang === 'ru') return true;
  if (lang === 'uk') return SOLVLY_TRANSLATED_PAGES_UK.indexOf(slug) !== -1;
  return SOLVLY_TRANSLATED_PAGES.indexOf(slug) !== -1;
}

// Флаги — SVG, а не эмодзи: эмодзи-флаги (🇷🇺🇬🇧🇪🇸) на Windows и части
// браузеров рендерятся как текстовые буквы вместо картинки флага.
// SVG выглядит одинаково везде.
const SOLVLY_FLAG_SVG = {
  ru: '<svg viewBox="0 0 640 480" xmlns="http://www.w3.org/2000/svg"><path fill="#fff" d="M0 0h640v480H0z"/><path fill="#0039a6" d="M0 160h640v320H0z"/><path fill="#d52b1e" d="M0 320h640v160H0z"/></svg>',
  en: '<svg viewBox="0 0 640 480" xmlns="http://www.w3.org/2000/svg"><path fill="#012169" d="M0 0h640v480H0z"/><path fill="#FFF" d="M75 0l244 181L562 0h78v62L400 241l240 178v61h-80L320 301 81 480H0v-60l239-178L0 64V0z"/><path fill="#C8102E" d="M424 281l216 159v40L369 281h55zm-184 20l6 35L54 480H0l240-179zM640 0v3L391 191l2-44L590 0h50zM0 0l239 176h-60L0 42V0z"/><path fill="#FFF" d="M241 0v480h160V0H241zM0 160v160h640V160H0z"/><path fill="#C8102E" d="M0 193v96h640v-96H0zM273 0v480h96V0h-96z"/></svg>',
  es: '<svg viewBox="0 0 640 480" xmlns="http://www.w3.org/2000/svg"><path fill="#c60b1e" d="M0 0h640v480H0z"/><path fill="#ffc400" d="M0 120h640v240H0z"/></svg>',
  uk: '<svg viewBox="0 0 640 480" xmlns="http://www.w3.org/2000/svg"><path fill="#ffd500" d="M0 0h640v480H0z"/><path fill="#0057b8" d="M0 0h640v240H0z"/></svg>',
};

const SOLVLY_LANG_META = {
  ru: { code: 'ru', flag: SOLVLY_FLAG_SVG.ru, label: 'RU', prefix: '/' },
  en: { code: 'en', flag: SOLVLY_FLAG_SVG.en, label: 'EN', prefix: '/en/' },
  es: { code: 'es', flag: SOLVLY_FLAG_SVG.es, label: 'ES', prefix: '/es/' },
  uk: { code: 'uk', flag: SOLVLY_FLAG_SVG.uk, label: 'UA', prefix: '/uk/' },
};

const SOLVLY_I18N = {
  ru: {
    headerBadge: 'Все инструменты бесплатны',
    footerTagline: 'простые инструменты для ежедневных задач',
    footerBroken: 'Что-то не работает?',
    footerReset: 'Сбросить кеш',
    footerAnd: 'и перезагрузить страницу',
    cardFree: 'Бесплатно',
    catAll: 'Все',
    langName: 'Русский',
  },
  en: {
    headerBadge: 'All tools are free',
    footerTagline: 'simple tools for everyday tasks',
    footerBroken: 'Something not working?',
    footerReset: 'Clear cache',
    footerAnd: 'and reload the page',
    cardFree: 'Free',
    catAll: 'All',
    langName: 'English',
  },
  es: {
    headerBadge: 'Todas las herramientas son gratis',
    footerTagline: 'herramientas simples para tareas cotidianas',
    footerBroken: '¿Algo no funciona?',
    footerReset: 'Borrar caché',
    footerAnd: 'y recargar la página',
    cardFree: 'Gratis',
    catAll: 'Todas',
    langName: 'Español',
  },
  uk: {
    headerBadge: 'Усі інструменти безкоштовні',
    footerTagline: 'прості інструменти для щоденних завдань',
    footerBroken: 'Щось не працює?',
    footerReset: 'Скинути кеш',
    footerAnd: 'і перезавантажити сторінку',
    cardFree: 'Безкоштовно',
    catAll: 'Усі',
    langName: 'Українська',
  },
};

function solvlyT(key) {
  var dict = SOLVLY_I18N[SOLVLY_LANG] || SOLVLY_I18N.ru;
  return dict[key] !== undefined ? dict[key] : (SOLVLY_I18N.ru[key] || key);
}

// slug текущей страницы: /en/loan.html → loan, /es/ или /en/ → index, / → index
function solvlyCurrentSlug() {
  var p = location.pathname.replace(/^\/(en|es|uk)(\/|$)/, '/');
  var m = p.match(/\/([^\/]+)\.html$/);
  if (m) return m[1];
  return 'index';
}

// Ссылки переключателя языка для текущей страницы.
// Если перевод страницы ещё не готов — ведём на главную нужного языка.
function solvlyLangLinks() {
  var slug = solvlyCurrentSlug();
  var links = {};
  Object.keys(SOLVLY_LANG_META).forEach(function (lang) {
    var meta = SOLVLY_LANG_META[lang];
    // у каждого языка своя проверка: украинский переводится отдельно от en/es
    links[lang] = solvlyIsTranslated(lang, slug) ? meta.prefix + (slug === 'index' ? '' : slug + '.html')
                                                 : meta.prefix;
  });
  return links;
}
