const input = document.getElementById('cc-input');
const results = document.getElementById('cc-results');
const toast = document.getElementById('toast');

// ---------- i18n ----------
const T_CC = {
  ru: {
    hintClasses: 'классы, типы',
    hintPython: 'Python, Ruby, SQL',
    hintConst: 'константы',
    hintCss: 'CSS, URL, файлы',
    hintConfig: 'конфиги, неймспейсы',
    hintSpace: 'через пробел',
    plainText: 'Обычный текст',
    copyBtn: 'Копировать',
    emptyHint: 'Введите текст выше — появятся все варианты',
    linesStats: (n) => `${n} ${plural(n, 'строка', 'строки', 'строк')}`,
    sample: 'userName\nuser_first_name\nAPI-response-data\ngetHTTPResponse\nMAX_RETRY_COUNT',
    pasteFailed: 'Не удалось вставить',
    copied: 'Скопировано!',
  },
  en: {
    hintClasses: 'classes, types',
    hintPython: 'Python, Ruby, SQL',
    hintConst: 'constants',
    hintCss: 'CSS, URLs, files',
    hintConfig: 'configs, namespaces',
    hintSpace: 'space-separated',
    plainText: 'Plain text',
    copyBtn: 'Copy',
    emptyHint: 'Enter text above — all variants will appear',
    linesStats: (n) => `${n} ${n === 1 ? 'line' : 'lines'}`,
    sample: 'userName\nuser_first_name\nAPI-response-data\ngetHTTPResponse\nMAX_RETRY_COUNT',
    pasteFailed: 'Could not paste',
    copied: 'Copied!',
  },
  es: {
    hintClasses: 'clases, tipos',
    hintPython: 'Python, Ruby, SQL',
    hintConst: 'constantes',
    hintCss: 'CSS, URLs, archivos',
    hintConfig: 'configuraciones, namespaces',
    hintSpace: 'separado por espacios',
    plainText: 'Texto normal',
    copyBtn: 'Copiar',
    emptyHint: 'Escribe texto arriba — aparecerán todas las variantes',
    linesStats: (n) => `${n} ${n === 1 ? 'línea' : 'líneas'}`,
    sample: 'userName\nuser_first_name\nAPI-response-data\ngetHTTPResponse\nMAX_RETRY_COUNT',
    pasteFailed: 'No se pudo pegar',
    copied: '¡Copiado!',
  },
    uk: {
    hintClasses: 'класи, типи',
    hintPython: 'Python, Ruby, SQL',
    hintConst: 'константи',
    hintCss: 'CSS, URL, файли',
    hintConfig: 'конфіги, неймспейси',
    hintSpace: 'через пробіл',
    plainText: 'Звичайний текст',
    copyBtn: 'Копіювати',
    emptyHint: 'Введіть текст вище — з’являться всі варіанти',
    linesStats: (n) => `${n} ${plural(n, 'рядок', 'рядки', 'рядків')}`,
    sample: 'userName\nuser_first_name\nAPI-response-data\ngetHTTPResponse\nMAX_RETRY_COUNT',
    pasteFailed: 'Не вдалося вставити',
    copied: 'Скопійовано!',
  },
};
const L_CC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_cc(key, ...args) {
  const entry = (T_CC[L_CC] && T_CC[L_CC][key] !== undefined) ? T_CC[L_CC][key] : T_CC.ru[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}

// Форматы вывода
function getFormats() {
  return [
    { id: 'camel',  name: 'camelCase',            hint: 'JavaScript, Java',   fn: toCamel },
    { id: 'pascal', name: 'PascalCase',           hint: t_cc('hintClasses'), fn: toPascal },
    { id: 'snake',  name: 'snake_case',           hint: t_cc('hintPython'),  fn: toSnake },
    { id: 'screm',  name: 'SCREAMING_SNAKE_CASE', hint: t_cc('hintConst'),   fn: toScreaming },
    { id: 'kebab',  name: 'kebab-case',           hint: t_cc('hintCss'),     fn: toKebab },
    { id: 'dot',    name: 'dot.case',             hint: t_cc('hintConfig'), fn: toDot },
    { id: 'space',  name: t_cc('plainText'),      hint: t_cc('hintSpace'),  fn: toSpace },
  ];
}

// ============================================================
// Разбиение строки на слова
// ============================================================
function splitWords(str) {
  if (!str.trim()) return [];

  return str
    // Граница: строчная/цифра → заглавная  (userName → user Name)
    .replace(/([a-zа-яё0-9])([A-ZА-ЯЁ])/g, '$1 $2')
    // Граница: аббревиатура → слово  (HTTPResponse → HTTP Response)
    .replace(/([A-ZА-ЯЁ]+)([A-ZА-ЯЁ][a-zа-яё])/g, '$1 $2')
    // Граница: буква → цифра  (item2 → item 2)
    .replace(/([a-zA-Zа-яёА-ЯЁ])(\d)/g, '$1 $2')
    // Разделители в пробел
    .replace(/[_\-.\s/\\]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

// ============================================================
// Форматы
// ============================================================
function toCamel(words) {
  return words.map((w, i) =>
    i === 0 ? w.toLowerCase() : cap(w.toLowerCase())
  ).join('');
}

function toPascal(words) {
  return words.map(w => cap(w.toLowerCase())).join('');
}

function toSnake(words)     { return words.map(w => w.toLowerCase()).join('_'); }
function toScreaming(words) { return words.map(w => w.toUpperCase()).join('_'); }
function toKebab(words)     { return words.map(w => w.toLowerCase()).join('-'); }
function toDot(words)       { return words.map(w => w.toLowerCase()).join('.'); }
function toSpace(words)     { return words.map(w => w.toLowerCase()).join(' '); }

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ============================================================
// Рендер
// ============================================================
function convert() {
  const raw = input.value;
  const lines = raw.split(/\r?\n/).filter(l => l.trim());

  document.getElementById('cc-stats').textContent = t_cc('linesStats', lines.length);

  if (!lines.length) {
    results.innerHTML = `<div class="cc-empty">${t_cc('emptyHint')}</div>`;
    return;
  }

  results.innerHTML = getFormats().map(f => {
    const converted = lines
      .map(l => {
        const words = splitWords(l);
        return words.length ? f.fn(words) : '';
      })
      .filter(Boolean)
      .join('\n');

    return `
      <div class="cc-result">
        <div class="cc-result-head">
          <div class="cc-result-meta">
            <span class="cc-result-name">${f.name}</span>
            <span class="cc-result-hint">${f.hint}</span>
          </div>
          <button class="format-copy cc-copy" data-value="${escAttr(converted)}">${t_cc('copyBtn')}</button>
        </div>
        <pre class="cc-result-value">${escHtml(converted)}</pre>
      </div>`;
  }).join('');

  // Копирование
  results.querySelectorAll('.cc-copy').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(btn.dataset.value)
        .then(() => showToast(t_cc('copied')));
    });
  });
}

// ============================================================
// Кнопки
// ============================================================
document.getElementById('btn-sample').addEventListener('click', () => {
  input.value = t_cc('sample');
  convert();
});

document.getElementById('btn-paste').addEventListener('click', async () => {
  try { input.value = await navigator.clipboard.readText(); convert(); }
  catch { showToast(t_cc('pasteFailed')); }
});

document.getElementById('btn-clear').addEventListener('click', () => {
  input.value = ''; convert();
});

input.addEventListener('input', convert);

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function escAttr(s) {
  return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/\n/g,'&#10;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

convert();
