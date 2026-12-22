const T_TD = {
  ru: {
    plurLines: (n) => n === 1 ? 'строка' : (n >= 2 && n <= 4 ? 'строки' : 'строк'),
    zeroLines: '0 строк',
    copied: 'Скопировано!',
    needBoth: 'Введите текст в оба поля',
    added: (n) => `+${n} добавлено`,
    removed: (n) => `−${n} удалено`,
    unchanged: (n) => `${n} без изменений`,
    identical: 'Тексты идентичны',
  },
  en: {
    plurLines: (n) => n === 1 ? 'line' : 'lines',
    zeroLines: '0 lines',
    copied: 'Copied!',
    needBoth: 'Enter text in both fields',
    added: (n) => `+${n} added`,
    removed: (n) => `−${n} removed`,
    unchanged: (n) => `${n} unchanged`,
    identical: 'The texts are identical',
  },
  es: {
    plurLines: (n) => n === 1 ? 'línea' : 'líneas',
    zeroLines: '0 líneas',
    copied: '¡Copiado!',
    needBoth: 'Introduce texto en ambos campos',
    added: (n) => `+${n} añadido`,
    removed: (n) => `−${n} eliminado`,
    unchanged: (n) => `${n} sin cambios`,
    identical: 'Los textos son idénticos',
  },
    uk: {
    plurLines: (n) => n === 1 ? 'рядок' : (n >= 2 && n <= 4 ? 'рядки' : 'рядків'),
    zeroLines: '0 рядків',
    copied: 'Скопійовано!',
    needBoth: 'Введіть текст в обидва поля',
    added: (n) => `+${n} додано`,
    removed: (n) => `−${n} видалено`,
    unchanged: (n) => `${n} без змін`,
    identical: 'Тексти ідентичні',
  },
};
const L_TD = (typeof SOLVLY_LANG !== 'undefined' && T_TD[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_td(key) {
  const v = T_TD[L_TD][key];
  return v !== undefined ? v : T_TD.ru[key];
}

let diffMode = 'lines';

const leftEl    = document.getElementById('diff-left');
const rightEl   = document.getElementById('diff-right');
const leftHint  = document.getElementById('left-hint');
const rightHint = document.getElementById('right-hint');
const resultEl  = document.getElementById('diff-result');
const outputEl  = document.getElementById('diff-output');
const statsEl   = document.getElementById('diff-stats');
const toast     = document.getElementById('toast');

// Режим
document.querySelectorAll('[data-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-mode]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    diffMode = btn.dataset.mode;
  });
});

// Счётчики строк
leftEl.addEventListener('input', () => {
  const lines = leftEl.value ? leftEl.value.split('\n').length : 0;
  leftHint.textContent = `${lines} ${t_td('plurLines')(lines)}`;
});

rightEl.addEventListener('input', () => {
  const lines = rightEl.value ? rightEl.value.split('\n').length : 0;
  rightHint.textContent = `${lines} ${t_td('plurLines')(lines)}`;
});

// Поменять местами
document.getElementById('btn-swap').addEventListener('click', () => {
  [leftEl.value, rightEl.value] = [rightEl.value, leftEl.value];
  leftEl.dispatchEvent(new Event('input'));
  rightEl.dispatchEvent(new Event('input'));
});

// Очистить
document.getElementById('btn-clear-all').addEventListener('click', () => {
  leftEl.value = rightEl.value = '';
  leftHint.textContent = rightHint.textContent = t_td('zeroLines');
  resultEl.style.display = 'none';
});

// Кнопка сравнить
document.getElementById('btn-diff').addEventListener('click', compare);
leftEl.addEventListener('keydown', e => { if ((e.ctrlKey||e.metaKey) && e.key === 'Enter') compare(); });
rightEl.addEventListener('keydown', e => { if ((e.ctrlKey||e.metaKey) && e.key === 'Enter') compare(); });

// Копировать результат
document.getElementById('btn-copy-diff').addEventListener('click', () => {
  const text = outputEl.innerText;
  navigator.clipboard.writeText(text).then(() => showToast(t_td('copied')));
});

// ============================================================
// Основной diff
// ============================================================
function compare() {
  let left  = leftEl.value;
  let right = rightEl.value;

  if (!left && !right) { showToast(t_td('needBoth')); return; }

  const ignoreCase   = document.getElementById('ignore-case').checked;
  const ignoreSpaces = document.getElementById('ignore-spaces').checked;

  if (ignoreCase) { left = left.toLowerCase(); right = right.toLowerCase(); }
  if (ignoreSpaces) { left = left.replace(/\s+/g, ' ').trim(); right = right.replace(/\s+/g, ' ').trim(); }

  let tokens_l, tokens_r;

  if (diffMode === 'lines') {
    tokens_l = left.split('\n');
    tokens_r = right.split('\n');
  } else if (diffMode === 'words') {
    tokens_l = left.match(/\S+|\s+/g) || [];
    tokens_r = right.match(/\S+|\s+/g) || [];
  } else {
    tokens_l = left.split('');
    tokens_r = right.split('');
  }

  const diff = computeDiff(tokens_l, tokens_r);
  renderDiff(diff);
}

// ============================================================
// LCS-based diff (Myers algorithm simplified)
// ============================================================
function computeDiff(a, b) {
  const m = a.length, n = b.length;
  // LCS таблица
  const dp = Array.from({length: m+1}, () => new Array(n+1).fill(0));
  for (let i = m-1; i >= 0; i--) {
    for (let j = n-1; j >= 0; j--) {
      if (a[i] === b[j]) dp[i][j] = dp[i+1][j+1] + 1;
      else dp[i][j] = Math.max(dp[i+1][j], dp[i][j+1]);
    }
  }

  // Восстанавливаем diff
  const result = [];
  let i = 0, j = 0;
  while (i < m || j < n) {
    if (i < m && j < n && a[i] === b[j]) {
      result.push({ type: 'equal', value: a[i] });
      i++; j++;
    } else if (j < n && (i >= m || dp[i][j+1] >= dp[i+1][j])) {
      result.push({ type: 'insert', value: b[j] });
      j++;
    } else {
      result.push({ type: 'delete', value: a[i] });
      i++;
    }
  }
  return result;
}

// ============================================================
// Рендер
// ============================================================
function renderDiff(diff) {
  let added = 0, removed = 0, unchanged = 0;
  let html = '';

  if (diffMode === 'lines') {
    // Группируем по строкам
    diff.forEach(d => {
      const cls = d.type === 'equal' ? 'unchanged' : d.type === 'insert' ? 'added' : 'removed';
      const prefix = d.type === 'equal' ? '  ' : d.type === 'insert' ? '+ ' : '− ';
      if (d.type === 'insert') added++;
      else if (d.type === 'delete') removed++;
      else unchanged++;
      html += `<div class="diff-line ${cls}"><span class="diff-prefix">${prefix}</span><span class="diff-text">${escHtml(d.value)}</span></div>`;
    });
  } else {
    // Inline для слов и символов — группируем подряд идущие
    let current = '';
    let currentType = '';

    const flush = () => {
      if (!current) return;
      const cls = currentType === 'equal' ? 'unchanged-inline' : currentType === 'insert' ? 'added-inline' : 'removed-inline';
      html += `<span class="diff-inline ${cls}">${escHtml(current)}</span>`;
      current = '';
    };

    diff.forEach(d => {
      if (d.type === currentType) { current += d.value; }
      else { flush(); currentType = d.type; current = d.value; }
      if (d.type === 'insert') added++;
      else if (d.type === 'delete') removed++;
      else unchanged++;
    });
    flush();
    html = `<div class="diff-inline-wrap">${html}</div>`;
  }

  // Статистика
  statsEl.innerHTML = `
    <span class="diff-stat added-stat">${t_td('added')(added)}</span>
    <span class="diff-stat removed-stat">${t_td('removed')(removed)}</span>
    <span class="diff-stat unchanged-stat">${t_td('unchanged')(unchanged)}</span>
  `;

  outputEl.innerHTML = html || `<div style="padding:20px;color:var(--muted);text-align:center;">${t_td('identical')}</div>`;
  resultEl.style.display = 'block';
  resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/ /g,'&nbsp;')
    .replace(/\t/g,'&nbsp;&nbsp;&nbsp;&nbsp;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
