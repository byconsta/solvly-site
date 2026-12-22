const fields = {
  url:      document.getElementById('utm-url'),
  source:   document.getElementById('utm-source'),
  medium:   document.getElementById('utm-medium'),
  campaign: document.getElementById('utm-campaign'),
  content:  document.getElementById('utm-content'),
  term:     document.getElementById('utm-term'),
};

const resultUrl   = document.getElementById('utm-result-url');
const breakdown   = document.getElementById('utm-breakdown');
const toast       = document.getElementById('toast');
const historyWrap = document.getElementById('utm-history-wrap');
const historyList = document.getElementById('utm-history-list');

const L_UTM = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_UTM = {
  ru: {
    enterUrl: 'Введите URL страницы...',
    invalidUrl: '⚠ Введите корректный URL',
    fillFields: 'Заполните поля выше...',
    copied: 'Скопировано!',
    linkCopied: 'Ссылка скопирована!',
    labels: {
      utm_source: 'Источник', utm_medium: 'Тип трафика',
      utm_campaign: 'Кампания', utm_content: 'Содержание', utm_term: 'Ключевое слово'
    },
  },
  en: {
    enterUrl: 'Enter the page URL...',
    invalidUrl: '⚠ Enter a valid URL',
    fillFields: 'Fill in the fields above...',
    copied: 'Copied!',
    linkCopied: 'Link copied!',
    labels: {
      utm_source: 'Source', utm_medium: 'Medium',
      utm_campaign: 'Campaign', utm_content: 'Content', utm_term: 'Term'
    },
  },
  es: {
    enterUrl: 'Introduce la URL de la página...',
    invalidUrl: '⚠ Introduce una URL válida',
    fillFields: 'Rellena los campos de arriba...',
    copied: '¡Copiado!',
    linkCopied: '¡Enlace copiado!',
    labels: {
      utm_source: 'Origen', utm_medium: 'Medio',
      utm_campaign: 'Campaña', utm_content: 'Contenido', utm_term: 'Palabra clave'
    },
  },
    uk: {
    enterUrl: 'Введіть URL сторінки...',
    invalidUrl: '⚠ Введіть коректний URL',
    fillFields: 'Заповніть поля вище...',
    copied: 'Скопійовано!',
    linkCopied: 'Посилання скопійовано!',
    labels: {
      utm_source: 'Джерело', utm_medium: 'Тип трафіку',
      utm_campaign: 'Кампанія', utm_content: 'Зміст', utm_term: 'Ключове слово'
    },
  },
};
function t_utm(key) {
  const dict = T_UTM[L_UTM] || T_UTM.ru;
  const v = dict[key];
  return v !== undefined ? v : T_UTM.ru[key];
}

let history = JSON.parse(localStorage.getItem('utm_history') || '[]');

// Пресеты
document.querySelectorAll('.utm-presets button').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.closest('.utm-input-wrap').querySelector('.utm-input');
    input.value = btn.dataset.val;
    generate();
  });
});

// Авто-генерация
Object.values(fields).forEach(f => f.addEventListener('input', generate));
['opt-encode', 'opt-lowercase', 'opt-spaces'].forEach(id => {
  document.getElementById(id).addEventListener('change', generate);
});

function processValue(val) {
  let v = val.trim();
  if (document.getElementById('opt-lowercase').checked) v = v.toLowerCase();
  if (document.getElementById('opt-spaces').checked) v = v.replace(/\s+/g, '_');
  if (document.getElementById('opt-encode').checked) v = encodeURIComponent(v);
  return v;
}

function generate() {
  const url = fields.url.value.trim();
  const source   = fields.source.value.trim();
  const medium   = fields.medium.value.trim();
  const campaign = fields.campaign.value.trim();
  const content  = fields.content.value.trim();
  const term     = fields.term.value.trim();

  if (!url) {
    resultUrl.textContent = t_utm('enterUrl');
    resultUrl.className = 'utm-result-url empty';
    breakdown.innerHTML = '';
    return;
  }

  // Валидация URL
  let baseUrl = url;
  try { new URL(url.startsWith('http') ? url : 'https://' + url); }
  catch { resultUrl.textContent = t_utm('invalidUrl'); resultUrl.className = 'utm-result-url error'; breakdown.innerHTML = ''; return; }

  if (!baseUrl.startsWith('http')) baseUrl = 'https://' + baseUrl;

  const params = [];
  if (source)   params.push(['utm_source',   processValue(source)]);
  if (medium)   params.push(['utm_medium',   processValue(medium)]);
  if (campaign) params.push(['utm_campaign', processValue(campaign)]);
  if (content)  params.push(['utm_content',  processValue(content)]);
  if (term)     params.push(['utm_term',     processValue(term)]);

  if (!params.length) {
    resultUrl.textContent = baseUrl;
    resultUrl.className = 'utm-result-url';
    breakdown.innerHTML = '';
    return;
  }

  const separator = baseUrl.includes('?') ? '&' : '?';
  const queryString = params.map(([k, v]) => `${k}=${v}`).join('&');
  const full = baseUrl + separator + queryString;

  // Подсветка URL
  resultUrl.innerHTML =
    `<span class="utm-url-base">${escHtml(baseUrl + separator)}</span>` +
    params.map(([k, v], i) =>
      `<span class="utm-param">${escHtml(k)}=<span class="utm-param-val">${escHtml(v)}</span></span>${i < params.length - 1 ? '<span class="utm-amp">&amp;</span>' : ''}`
    ).join('');
  resultUrl.className = 'utm-result-url';

  // Разбивка
  const labels = t_utm('labels');
  breakdown.innerHTML = params.map(([k, v]) => {
    return `<div class="utm-param-row">
      <span class="utm-param-key">${k}</span>
      <span class="utm-param-eq">=</span>
      <span class="utm-param-v">${escHtml(decodeURIComponent(v))}</span>
      <span class="utm-param-name">${labels[k] || ''}</span>
    </div>`;
  }).join('');

  // Сохраняем в историю при наличии всех обязательных
  if (source && medium && campaign) {
    saveHistory(full);
  }
}

function saveHistory(url) {
  history = [url, ...history.filter(u => u !== url)].slice(0, 10);
  try { localStorage.setItem('utm_history', JSON.stringify(history)); } catch {}
  renderHistory();
}

function renderHistory() {
  if (!history.length) { historyWrap.style.display = 'none'; return; }
  historyWrap.style.display = 'block';
  historyList.innerHTML = history.map((url, i) => `
    <div class="utm-history-item">
      <span class="utm-history-url" title="${escHtml(url)}">${escHtml(url.length > 80 ? url.slice(0, 80) + '...' : url)}</span>
      <button class="pwd-icon-btn" onclick="copyUrl('${escHtml(url).replace(/'/g, "\\'")}')">⎘</button>
    </div>
  `).join('');
}

window.copyUrl = (url) => {
  navigator.clipboard.writeText(url).then(() => showToast(t_utm('copied')));
};

// Копировать
document.getElementById('btn-copy').addEventListener('click', () => {
  const url = resultUrl.textContent;
  if (!url || url.includes('Введите') || url.includes('Enter') || url.includes('Introduce') || url.includes('⚠')) return;
  // Берём чистый текст без HTML
  const tmp = document.createElement('div');
  tmp.innerHTML = resultUrl.innerHTML;
  navigator.clipboard.writeText(tmp.textContent).then(() => showToast(t_utm('linkCopied')));
});

// Сбросить
document.getElementById('btn-clear').addEventListener('click', () => {
  Object.values(fields).forEach(f => f.value = '');
  resultUrl.textContent = t_utm('fillFields');
  resultUrl.className = 'utm-result-url empty';
  breakdown.innerHTML = '';
});

document.getElementById('btn-clear-history').addEventListener('click', () => {
  history = [];
  try { localStorage.removeItem('utm_history'); } catch {}
  renderHistory();
});

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Инициализация истории
renderHistory();
