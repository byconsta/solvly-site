const T_SL = {
  ru: {
    zeroLines: '0 строк',
    dash: '—',
    lineWord: (n) => plural(n,'строка','строки','строк'),
    emptyWord: (n) => plural(n,'пустая','пустых','пустых'),
    dupeWord: (n) => plural(n,'дубль','дубля','дублей'),
    nothingRemoved: 'Ничего не удалено',
    keptResult: (n) => `${n} ${plural(n,'строка','строки','строк')} в результате`,
    pasteFail: 'Не удалось вставить',
    nothingToCopy: 'Нечего копировать',
    copied: 'Скопировано!',
    nothingToDownload: 'Нечего скачивать',
    sample: ['Москва','Санкт-Петербург','Минск','москва','Казань','','Новосибирск','Минск','Екатеринбург','  Сочи  ','Казань'],
  },
  en: {
    zeroLines: '0 lines',
    dash: '—',
    lineWord: (n) => n === 1 ? 'line' : 'lines',
    emptyWord: (n) => n === 1 ? 'empty' : 'empty',
    dupeWord: (n) => n === 1 ? 'duplicate' : 'duplicates',
    nothingRemoved: 'Nothing removed',
    keptResult: (n) => `${n} ${n === 1 ? 'line' : 'lines'} in the result`,
    pasteFail: 'Could not paste',
    nothingToCopy: 'Nothing to copy',
    copied: 'Copied!',
    nothingToDownload: 'Nothing to download',
    sample: ['New York','Los Angeles','Chicago','new york','Houston','','Phoenix','Chicago','Philadelphia','  Miami  ','Houston'],
  },
  es: {
    zeroLines: '0 líneas',
    dash: '—',
    lineWord: (n) => n === 1 ? 'línea' : 'líneas',
    emptyWord: (n) => n === 1 ? 'vacía' : 'vacías',
    dupeWord: (n) => n === 1 ? 'duplicado' : 'duplicados',
    nothingRemoved: 'No se eliminó nada',
    keptResult: (n) => `${n} ${n === 1 ? 'línea' : 'líneas'} en el resultado`,
    pasteFail: 'No se pudo pegar',
    nothingToCopy: 'Nada que copiar',
    copied: '¡Copiado!',
    nothingToDownload: 'Nada que descargar',
    sample: ['Madrid','Barcelona','Sevilla','madrid','Valencia','','Bilbao','Sevilla','Zaragoza','  Málaga  ','Valencia'],
  },
    uk: {
    zeroLines: '0 рядків',
    dash: '—',
    lineWord: (n) => plural(n,'рядок','рядки','рядків'),
    emptyWord: (n) => plural(n,'порожній','порожніх','порожніх'),
    dupeWord: (n) => plural(n,'дубль','дублі','дублів'),
    nothingRemoved: 'Нічого не видалено',
    keptResult: (n) => `${n} ${plural(n,'рядок','рядки','рядків')} у результаті`,
    pasteFail: 'Не вдалося вставити',
    nothingToCopy: 'Нічого копіювати',
    copied: 'Скопійовано!',
    nothingToDownload: 'Нічого завантажувати',
    sample: ['Київ','Львів','Харків','київ','Одеса','','Дніпро','Харків','Запоріжжя','  Умань  ','Одеса'],
  },
};
const L_SL = (typeof SOLVLY_LANG !== 'undefined' && T_SL[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_sl(key) {
  const v = T_SL[L_SL][key];
  return v !== undefined ? v : T_SL.ru[key];
}

const input   = document.getElementById('sl-input');
const output  = document.getElementById('sl-output');
const summary = document.getElementById('sl-summary');
const toast   = document.getElementById('toast');

let sortMode = 'none';

// Табы сортировки
document.querySelectorAll('.vat-mode-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vat-mode-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    sortMode = btn.dataset.sort;
    process();
  });
});

// Чекбоксы
['sl-dedup','sl-empty','sl-trim','sl-case','sl-numbering'].forEach(id =>
  document.getElementById(id).addEventListener('change', process)
);

input.addEventListener('input', process);

// ============================================================
// Основная обработка
// ============================================================
function process() {
  const raw = input.value;
  const opt = {
    dedup:     document.getElementById('sl-dedup').checked,
    empty:     document.getElementById('sl-empty').checked,
    trim:      document.getElementById('sl-trim').checked,
    ignoreCase:document.getElementById('sl-case').checked,
    numbering: document.getElementById('sl-numbering').checked,
  };

  if (!raw.trim()) {
    output.value = '';
    document.getElementById('in-stats').textContent  = t_sl('zeroLines');
    document.getElementById('out-stats').textContent = t_sl('dash');
    summary.style.display = 'none';
    return;
  }

  let lines = raw.split(/\r?\n/);
  const originalCount = lines.length;

  if (opt.trim)  lines = lines.map(l => l.trim());
  if (opt.empty) lines = lines.filter(l => l !== '');

  const afterEmpty = lines.length;

  // Удаление дублей
  let removedDupes = 0;
  if (opt.dedup) {
    const seen = new Set();
    const result = [];
    for (const l of lines) {
      const key = opt.ignoreCase ? l.toLowerCase() : l;
      if (!seen.has(key)) { seen.add(key); result.push(l); }
      else removedDupes++;
    }
    lines = result;
  }

  // Сортировка
  lines = applySort(lines, sortMode, opt.ignoreCase);

  // Нумерация
  if (opt.numbering) {
    const width = String(lines.length).length;
    lines = lines.map((l, i) => `${String(i+1).padStart(width, ' ')}. ${l}`);
  }

  output.value = lines.join('\n');

  // Статистика
  document.getElementById('in-stats').textContent =
    `${originalCount} ${t_sl('lineWord')(originalCount)}`;
  document.getElementById('out-stats').textContent =
    `${lines.length} ${t_sl('lineWord')(lines.length)}`;

  renderSummary(originalCount, afterEmpty, removedDupes, lines.length, opt);
}

// ============================================================
// Сортировка
// ============================================================
function applySort(lines, mode, ignoreCase) {
  const arr = [...lines];
  const cmp = (a, b) => {
    const x = ignoreCase ? a.toLowerCase() : a;
    const y = ignoreCase ? b.toLowerCase() : b;
    return x.localeCompare(y, L_SL);
  };

  switch (mode) {
    case 'alpha':
      return arr.sort(cmp);
    case 'alpha-desc':
      return arr.sort((a,b) => cmp(b,a));
    case 'length':
      return arr.sort((a,b) => a.length - b.length || cmp(a,b));
    case 'numeric':
      return arr.sort((a,b) => {
        const na = extractNum(a), nb = extractNum(b);
        if (na === null && nb === null) return cmp(a,b);
        if (na === null) return 1;
        if (nb === null) return -1;
        return na - nb || cmp(a,b);
      });
    case 'reverse':
      return arr.reverse();
    case 'shuffle':
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    default:
      return arr;
  }
}

// Достаём первое число из строки
function extractNum(s) {
  const m = s.match(/-?\d+(?:[.,]\d+)?/);
  return m ? parseFloat(m[0].replace(',', '.')) : null;
}

// ============================================================
// Сводка
// ============================================================
function renderSummary(original, afterEmpty, dupes, final, opt) {
  const parts = [];
  const removedEmpty = original - afterEmpty;

  if (opt.empty && removedEmpty > 0)
    parts.push(`<span class="sl-badge removed">− ${removedEmpty} ${t_sl('emptyWord')(removedEmpty)}</span>`);
  if (opt.dedup && dupes > 0)
    parts.push(`<span class="sl-badge removed">− ${dupes} ${t_sl('dupeWord')(dupes)}</span>`);
  if (parts.length === 0)
    parts.push(`<span class="sl-badge neutral">${t_sl('nothingRemoved')}</span>`);

  parts.push(`<span class="sl-badge kept">${t_sl('keptResult')(final)}</span>`);

  summary.style.display = 'flex';
  summary.innerHTML = parts.join('');
}

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

// ============================================================
// Кнопки
// ============================================================
document.getElementById('btn-sample').addEventListener('click', () => {
  input.value = t_sl('sample').join('\n');
  process();
});

document.getElementById('btn-paste').addEventListener('click', async () => {
  try { input.value = await navigator.clipboard.readText(); process(); }
  catch { showToast(t_sl('pasteFail')); }
});

document.getElementById('btn-clear').addEventListener('click', () => {
  input.value = ''; process();
});

document.getElementById('btn-copy-out').addEventListener('click', () => {
  if (!output.value) { showToast(t_sl('nothingToCopy')); return; }
  navigator.clipboard.writeText(output.value).then(() => showToast(t_sl('copied')));
});

document.getElementById('btn-download').addEventListener('click', () => {
  if (!output.value) { showToast(t_sl('nothingToDownload')); return; }
  const blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'lines.txt';
  a.click();
  URL.revokeObjectURL(a.href);
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

process();
