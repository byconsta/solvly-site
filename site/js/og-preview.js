const toast = document.getElementById('toast');

// ============================================================
// Переводы
// ============================================================
const T_OG = {
  ru: {
    enterUrl: 'Введите URL',
    loadFail: 'Не удалось загрузить страницу',
    noTitle: 'Без заголовка',
    noImage: '🖼 Нет изображения',
    excellent: 'Отлично',
    canImprove: 'Есть что улучшить',
    needsWork: 'Требует доработки',
    noTags: 'Open Graph теги не найдены на странице',
    fillFields: 'Заполните поля',
    codeCopied: 'Код скопирован!',
    linkCopied: 'Ссылка на результат скопирована!',
  },
  en: {
    enterUrl: 'Enter a URL',
    loadFail: 'Failed to load the page',
    noTitle: 'No title',
    noImage: '🖼 No image',
    excellent: 'Excellent',
    canImprove: 'Room for improvement',
    needsWork: 'Needs work',
    noTags: 'No Open Graph tags found on the page',
    fillFields: 'Fill in the fields',
    codeCopied: 'Code copied!',
    linkCopied: 'Result link copied!',
  },
  es: {
    enterUrl: 'Introduce una URL',
    loadFail: 'No se pudo cargar la página',
    noTitle: 'Sin título',
    noImage: '🖼 Sin imagen',
    excellent: 'Excelente',
    canImprove: 'Se puede mejorar',
    needsWork: 'Necesita trabajo',
    noTags: 'No se encontraron etiquetas Open Graph en la página',
    fillFields: 'Rellena los campos',
    codeCopied: '¡Código copiado!',
    linkCopied: '¡Enlace del resultado copiado!',
  },
    uk: {
    enterUrl: 'Введіть URL',
    loadFail: 'Не вдалося завантажити сторінку',
    noTitle: 'Без заголовка',
    noImage: '🖼 Немає зображення',
    excellent: 'Чудово',
    canImprove: 'Є що поліпшити',
    needsWork: 'Потребує доопрацювання',
    noTags: 'Теги Open Graph на сторінці не знайдено',
    fillFields: 'Заповніть поля',
    codeCopied: 'Код скопійовано!',
    linkCopied: 'Посилання на результат скопійовано!',
  },
};
const L_OG = (typeof SOLVLY_LANG !== 'undefined' && T_OG[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_og(key) {
  const v = T_OG[L_OG][key];
  return v !== undefined ? v : T_OG.ru[key];
}

// ============================================================
// Переключение режимов
// ============================================================
document.querySelectorAll('.og-mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.og-mode-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.og-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.mode).classList.add('active');
  });
});

// ============================================================
// РЕЖИМ ПРОВЕРКИ
// ============================================================
const urlInput = document.getElementById('og-url');
const loading  = document.getElementById('og-loading');
const errorEl  = document.getElementById('og-error');
const results  = document.getElementById('og-results');

document.getElementById('btn-check').addEventListener('click', check);
urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });

async function check(skipHistory) {
  let url = urlInput.value.trim();
  if (!url) { showToast(t_og('enterUrl')); return; }
  if (!/^https?:\/\//.test(url)) { url = 'https://' + url; urlInput.value = url; }

  // Обновляем адресную строку — чтобы ссылку можно было скопировать и поделиться
  if (!skipHistory) {
    const shareUrl = window.location.pathname + '?url=' + encodeURIComponent(url);
    history.pushState({ url }, '', shareUrl);
  }

  loading.style.display = 'flex';
  errorEl.style.display = 'none';
  results.style.display = 'none';

  try {
    const resp = await fetch('/json-proxy.php?url=' + encodeURIComponent(url));
    const html = await resp.text();

    if (html.startsWith('{') && html.includes('"error"')) {
      const err = JSON.parse(html);
      throw new Error(err.error);
    }

    const tags = parseMetaTags(html, url);
    renderResults(tags, url);

  } catch(e) {
    loading.style.display = 'none';
    errorEl.style.display = 'block';
    errorEl.textContent = '❌ ' + (e.message || t_og('loadFail'));
  }
}

// Парсим мета-теги из HTML
function parseMetaTags(html, url) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const tags = {};

  // Все meta property и name
  doc.querySelectorAll('meta').forEach(m => {
    const prop = m.getAttribute('property') || m.getAttribute('name');
    const content = m.getAttribute('content');
    if (prop && content) tags[prop.toLowerCase()] = content;
  });

  // <title> как фолбэк
  const titleEl = doc.querySelector('title');
  if (titleEl) tags['_title'] = titleEl.textContent;

  // meta description фолбэк уже в tags['description']

  // Домен
  try { tags['_domain'] = new URL(url).hostname.replace('www.', ''); }
  catch { tags['_domain'] = url; }

  tags['_url'] = url;
  return tags;
}

// Рендер результатов
function renderResults(tags, url) {
  loading.style.display = 'none';
  results.style.display = 'block';

  const title = tags['og:title'] || tags['twitter:title'] || tags['_title'] || t_og('noTitle');
  const desc  = tags['og:description'] || tags['twitter:description'] || tags['description'] || '';
  const image = tags['og:image'] || tags['twitter:image'] || '';
  const domain = tags['_domain'];
  const siteName = tags['og:site_name'] || domain;

  // Оценка
  renderScore(tags);

  // Facebook превью
  document.getElementById('prev-fb-domain').textContent = domain.toUpperCase();
  document.getElementById('prev-fb-title').textContent = title;
  document.getElementById('prev-fb-desc').textContent = desc;
  setImg('prev-fb-img', image);

  // Twitter превью
  document.getElementById('prev-tw-title').textContent = title;
  document.getElementById('prev-tw-desc').textContent = desc;
  document.getElementById('prev-tw-domain').textContent = domain;
  setImg('prev-tw-img', image);

  // Telegram превью
  document.getElementById('prev-tg-site').textContent = siteName;
  document.getElementById('prev-tg-title').textContent = title;
  document.getElementById('prev-tg-desc').textContent = desc;
  setImg('prev-tg-img', image);

  // Таблица тегов
  renderTagsTable(tags);
}

function setImg(id, src) {
  const el = document.getElementById(id);
  if (src) {
    el.style.backgroundImage = `url("${src.replace(/"/g, '%22')}")`;
    el.classList.remove('empty');
    el.textContent = '';
  } else {
    el.style.backgroundImage = '';
    el.classList.add('empty');
    el.textContent = t_og('noImage');
  }
}

// Оценка качества
function renderScore(tags) {
  const checks = [
    { key: 'og:title', label: 'og:title' },
    { key: 'og:description', label: 'og:description' },
    { key: 'og:image', label: 'og:image' },
    { key: 'og:url', label: 'og:url' },
    { key: 'og:type', label: 'og:type' },
    { key: 'twitter:card', label: 'twitter:card' },
  ];

  let passed = 0;
  const items = checks.map(c => {
    const ok = !!tags[c.key];
    if (ok) passed++;
    return `<span class="og-check-item ${ok ? 'ok' : 'miss'}">${ok ? '✓' : '✕'} ${c.label}</span>`;
  }).join('');

  const score = Math.round((passed / checks.length) * 100);
  const color = score >= 80 ? '#16A34A' : score >= 50 ? '#D97706' : '#DC2626';
  const verdict = score >= 80 ? t_og('excellent') : score >= 50 ? t_og('canImprove') : t_og('needsWork');

  document.getElementById('og-score-card').innerHTML = `
    <div class="og-score-num" style="color:${color}">${score}<span>/100</span></div>
    <div class="og-score-info">
      <div class="og-score-verdict" style="color:${color}">${verdict}</div>
      <div class="og-score-checks">${items}</div>
    </div>
  `;
}

// Таблица тегов
function renderTagsTable(tags) {
  const relevant = Object.entries(tags)
    .filter(([k]) => !k.startsWith('_'))
    .filter(([k]) => k.startsWith('og:') || k.startsWith('twitter:') || k === 'description');

  if (!relevant.length) {
    document.getElementById('og-tags-table').innerHTML =
      '<div class="og-no-tags">' + t_og('noTags') + '</div>';
    return;
  }

  document.getElementById('og-tags-table').innerHTML = relevant.map(([k, v]) => `
    <div class="og-tag-row">
      <span class="og-tag-key">${escHtml(k)}</span>
      <span class="og-tag-val">${escHtml(v)}</span>
    </div>
  `).join('');
}

// ============================================================
// РЕЖИМ ГЕНЕРАЦИИ
// ============================================================
const genFields = ['gen-title', 'gen-desc', 'gen-url', 'gen-image', 'gen-site', 'gen-type'];
genFields.forEach(id => {
  document.getElementById(id).addEventListener('input', generateCode);
});

function generateCode() {
  const title = document.getElementById('gen-title').value.trim();
  const desc  = document.getElementById('gen-desc').value.trim();
  const url   = document.getElementById('gen-url').value.trim();
  const image = document.getElementById('gen-image').value.trim();
  const site  = document.getElementById('gen-site').value.trim();
  const type  = document.getElementById('gen-type').value;

  const lines = [];
  lines.push('<!-- Open Graph -->');
  if (title) lines.push(`<meta property="og:title" content="${escAttr(title)}">`);
  if (desc)  lines.push(`<meta property="og:description" content="${escAttr(desc)}">`);
  if (type)  lines.push(`<meta property="og:type" content="${type}">`);
  if (url)   lines.push(`<meta property="og:url" content="${escAttr(url)}">`);
  if (image) lines.push(`<meta property="og:image" content="${escAttr(image)}">`);
  if (site)  lines.push(`<meta property="og:site_name" content="${escAttr(site)}">`);

  lines.push('');
  lines.push('<!-- Twitter Card -->');
  lines.push(`<meta name="twitter:card" content="summary_large_image">`);
  if (title) lines.push(`<meta name="twitter:title" content="${escAttr(title)}">`);
  if (desc)  lines.push(`<meta name="twitter:description" content="${escAttr(desc)}">`);
  if (image) lines.push(`<meta name="twitter:image" content="${escAttr(image)}">`);

  document.getElementById('gen-output').textContent = lines.join('\n');
}

document.getElementById('btn-copy-gen').addEventListener('click', () => {
  const code = document.getElementById('gen-output').textContent;
  if (!code) { showToast(t_og('fillFields')); return; }
  navigator.clipboard.writeText(code).then(() => showToast(t_og('codeCopied')));
});

// Поделиться результатом
document.getElementById('btn-share').addEventListener('click', () => {
  const fullUrl = window.location.origin + window.location.pathname + window.location.search;
  navigator.clipboard.writeText(fullUrl).then(() => showToast(t_og('linkCopied')));
});

// ============================================================
// Helpers
// ============================================================
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function escAttr(s) {
  return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Init генератора
generateCode();

// ============================================================
// Автозапуск проверки если в URL есть ?url=
// ============================================================
function loadFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const url = params.get('url');
  if (url) {
    urlInput.value = url;
    check(true); // skipHistory — не дублируем запись в историю
  }
}

// Кнопка "назад/вперёд" браузера
window.addEventListener('popstate', () => {
  const params = new URLSearchParams(window.location.search);
  const url = params.get('url');
  if (url) {
    urlInput.value = url;
    check(true);
  } else {
    urlInput.value = '';
    results.style.display = 'none';
  }
});

loadFromUrl();
