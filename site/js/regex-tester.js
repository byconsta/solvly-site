const patternInput = document.getElementById('regex-pattern');
const flagsInput   = document.getElementById('regex-flags');
const errorEl      = document.getElementById('regex-error');
const textArea     = document.getElementById('regex-test-text');
const highlightEl  = document.getElementById('regex-highlight');
const infoEl       = document.getElementById('regex-result-info');
const groupsWrap   = document.getElementById('regex-groups-wrap');
const matchesList  = document.getElementById('regex-matches-list');
const toast        = document.getElementById('toast');

const L_RX = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_RX = {
  ru: {
    noMatch: 'Совпадений не найдено',
    matchCount: n => `✓ Найдено совпадений: ${n}`,
    group: n => `Группа ${n}:`,
    undefined: '<em>undefined</em>',
    matchNum: n => `Совпадение ${n}`,
    position: (a, b) => `позиция ${a}–${b}`,
    sampleText: 'Свяжитесь с нами: info@example.com или sales@example.org для подробностей.',
  },
  en: {
    noMatch: 'No matches found',
    matchCount: n => `✓ Matches found: ${n}`,
    group: n => `Group ${n}:`,
    undefined: '<em>undefined</em>',
    matchNum: n => `Match ${n}`,
    position: (a, b) => `position ${a}–${b}`,
    sampleText: 'Contact us: info@example.com or sales@example.org for details.',
  },
  es: {
    noMatch: 'No se encontraron coincidencias',
    matchCount: n => `✓ Coincidencias encontradas: ${n}`,
    group: n => `Grupo ${n}:`,
    undefined: '<em>undefined</em>',
    matchNum: n => `Coincidencia ${n}`,
    position: (a, b) => `posición ${a}–${b}`,
    sampleText: 'Contáctanos: info@example.com o sales@example.org para más detalles.',
  },
    uk: {
    noMatch: 'Збігів не знайдено',
    matchCount: n => `✓ Знайдено збігів: ${n}`,
    group: n => `Група ${n}:`,
    undefined: '<em>undefined</em>',
    matchNum: n => `Збіг ${n}`,
    position: (a, b) => `позиція ${a}–${b}`,
    sampleText: 'Зв’яжіться з нами: info@example.com або sales@example.org для подробиць.',
  },
};
function t_rx(key) {
  const dict = T_RX[L_RX] || T_RX.ru;
  const v = dict[key];
  return v !== undefined ? v : T_RX.ru[key];
}

// Синхронизация флагов с чекбоксами
document.querySelectorAll('[data-flag]').forEach(cb => {
  cb.addEventListener('change', () => {
    syncFlagsFromChecks();
    run();
  });
});

function syncFlagsFromChecks() {
  const flags = [...document.querySelectorAll('[data-flag]:checked')].map(cb => cb.dataset.flag).join('');
  flagsInput.value = flags;
}

flagsInput.addEventListener('input', () => {
  const flags = flagsInput.value;
  document.querySelectorAll('[data-flag]').forEach(cb => {
    cb.checked = flags.includes(cb.dataset.flag);
  });
  run();
});

patternInput.addEventListener('input', run);
textArea.addEventListener('input', run);

// Синхронизация скролла textarea и highlight
textArea.addEventListener('scroll', () => {
  highlightEl.scrollTop = textArea.scrollTop;
  highlightEl.scrollLeft = textArea.scrollLeft;
});

// ============================================================
// Главная логика
// ============================================================
function run() {
  const pattern = patternInput.value;
  const flags   = flagsInput.value;
  const text    = textArea.value;

  errorEl.textContent = '';
  patternInput.classList.remove('error');

  if (!pattern) {
    highlightEl.innerHTML = escHtml(text);
    infoEl.textContent = '';
    groupsWrap.style.display = 'none';
    return;
  }

  let regex;
  try {
    regex = new RegExp(pattern, flags);
  } catch(e) {
    patternInput.classList.add('error');
    errorEl.textContent = '❌ ' + e.message;
    highlightEl.innerHTML = escHtml(text);
    infoEl.textContent = '';
    groupsWrap.style.display = 'none';
    return;
  }

  if (!text) {
    highlightEl.innerHTML = '';
    infoEl.textContent = '';
    groupsWrap.style.display = 'none';
    return;
  }

  // Находим все совпадения
  const matches = [];
  if (flags.includes('g')) {
    let m;
    let lastIndex = -1;
    while ((m = regex.exec(text)) !== null) {
      matches.push(m);
      if (m.index === lastIndex) { regex.lastIndex++; continue; } // защита от бесконечного цикла
      lastIndex = m.index;
      if (m[0] === '') regex.lastIndex++;
    }
  } else {
    const m = regex.exec(text);
    if (m) matches.push(m);
  }

  renderHighlight(text, matches);
  renderInfo(matches);
  renderGroups(matches);
}

// ============================================================
// Подсветка в тексте
// ============================================================
function renderHighlight(text, matches) {
  if (!matches.length) {
    highlightEl.innerHTML = escHtml(text);
    return;
  }

  let html = '';
  let lastEnd = 0;

  matches.forEach((m, i) => {
    const start = m.index;
    const end = start + m[0].length;
    html += escHtml(text.slice(lastEnd, start));
    html += `<mark class="regex-match" data-idx="${i}">${escHtml(m[0]) || '&nbsp;'}</mark>`;
    lastEnd = end;
  });
  html += escHtml(text.slice(lastEnd));

  highlightEl.innerHTML = html;
}

// ============================================================
// Информация о результате
// ============================================================
function renderInfo(matches) {
  if (!matches.length) {
    infoEl.innerHTML = `<span class="regex-no-match">${t_rx('noMatch')}</span>`;
    return;
  }
  infoEl.innerHTML = `<span class="regex-match-count">${t_rx('matchCount')(matches.length)}</span>`;
}

// ============================================================
// Список совпадений с группами
// ============================================================
function renderGroups(matches) {
  if (!matches.length) {
    groupsWrap.style.display = 'none';
    return;
  }

  groupsWrap.style.display = 'block';
  matchesList.innerHTML = matches.map((m, i) => {
    const groups = m.slice(1).filter((g, idx) => true);
    const namedGroups = m.groups ? Object.entries(m.groups) : [];

    let groupsHtml = '';
    if (m.length > 1) {
      groupsHtml = m.slice(1).map((g, idx) => `
        <div class="regex-group-item">
          <span class="regex-group-label">${t_rx('group')(idx + 1)}</span>
          <span class="regex-group-val">${g !== undefined ? escHtml(g) : t_rx('undefined')}</span>
        </div>
      `).join('');
    }

    if (namedGroups.length) {
      groupsHtml += namedGroups.map(([name, val]) => `
        <div class="regex-group-item">
          <span class="regex-group-label">${escHtml(name)}:</span>
          <span class="regex-group-val">${val !== undefined ? escHtml(val) : t_rx('undefined')}</span>
        </div>
      `).join('');
    }

    return `
      <div class="regex-match-card">
        <div class="regex-match-header">
          <span class="regex-match-num">${t_rx('matchNum')(i + 1)}</span>
          <span class="regex-match-pos">${t_rx('position')(m.index, m.index + m[0].length)}</span>
        </div>
        <div class="regex-match-full">${escHtml(m[0])}</div>
        ${groupsHtml ? `<div class="regex-groups-list">${groupsHtml}</div>` : ''}
      </div>
    `;
  }).join('');
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Init с примером
patternInput.value = '\\b\\w+@\\w+\\.\\w+\\b';
textArea.value = t_rx('sampleText');
run();
