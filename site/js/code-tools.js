let currentLang = 'css';
let currentMode = 'minify';

const input      = document.getElementById('code-input');
const hint       = document.getElementById('code-hint');
const outputWrap = document.getElementById('code-output-wrap');
const output     = document.getElementById('code-output');
const outputLbl  = document.getElementById('output-label');
const stats      = document.getElementById('code-stats');
const inputLbl   = document.getElementById('input-label');
const toast      = document.getElementById('toast');

const L_CT = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_CT = {
  ru: {
    minifyPlaceholder: lang => `Вставьте ${lang} код для минификации...`,
    beautifyPlaceholder: lang => `Вставьте минифицированный ${lang} код...`,
    codeLabel: lang => lang + ' код',
    charsWord: n => n.toLocaleString('ru') + ' символов',
    pasteFailed: 'Не удалось вставить',
    copied: 'Скопировано!',
    enterCode: 'Введите код',
    processError: msg => 'Ошибка обработки: ' + msg,
    minified: 'Минифицирован',
    beautified: 'Форматирован',
    b: 'Б', kb: 'КБ',
  },
  en: {
    minifyPlaceholder: lang => `Paste ${lang} code to minify...`,
    beautifyPlaceholder: lang => `Paste minified ${lang} code...`,
    codeLabel: lang => lang + ' code',
    charsWord: n => n.toLocaleString('en-US') + (n === 1 ? ' character' : ' characters'),
    pasteFailed: "Couldn't paste",
    copied: 'Copied!',
    enterCode: 'Enter some code',
    processError: msg => 'Processing error: ' + msg,
    minified: 'Minified',
    beautified: 'Formatted',
    b: 'B', kb: 'KB',
  },
  es: {
    minifyPlaceholder: lang => `Pega código ${lang} para minificar...`,
    beautifyPlaceholder: lang => `Pega código ${lang} minificado...`,
    codeLabel: lang => 'Código ' + lang,
    charsWord: n => n.toLocaleString('es-ES') + (n === 1 ? ' carácter' : ' caracteres'),
    pasteFailed: 'No se pudo pegar',
    copied: '¡Copiado!',
    enterCode: 'Introduce algo de código',
    processError: msg => 'Error de procesamiento: ' + msg,
    minified: 'Minificado',
    beautified: 'Formateado',
    b: 'B', kb: 'KB',
  },
    uk: {
    minifyPlaceholder: lang => `Вставте ${lang} код для мініфікації...`,
    beautifyPlaceholder: lang => `Вставте мініфікований ${lang} код...`,
    codeLabel: lang => lang + ' код',
    charsWord: n => n.toLocaleString('ru') + ' символів',
    pasteFailed: 'Не вдалося вставити',
    copied: 'Скопійовано!',
    enterCode: 'Введіть код',
    processError: msg => 'Помилка обробки: ' + msg,
    minified: 'Мініфіковано',
    beautified: 'Відформатовано',
    b: 'Б', kb: 'КБ',
  },
};
function t_ct(key) {
  const dict = T_CT[L_CT] || T_CT.ru;
  const v = dict[key];
  return v !== undefined ? v : T_CT.ru[key];
}

// Язык
document.querySelectorAll('[data-lang]').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-lang]').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentLang = tab.dataset.lang;
    updatePlaceholder();
    outputWrap.style.display = 'none';
  });
});

// Режим
document.querySelectorAll('.code-mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.code-mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentMode = tab.dataset.mode;
    updatePlaceholder();
    outputWrap.style.display = 'none';
  });
});

function updatePlaceholder() {
  const lang = currentLang.toUpperCase();
  input.placeholder = currentMode === 'minify'
    ? t_ct('minifyPlaceholder')(lang)
    : t_ct('beautifyPlaceholder')(lang);
  inputLbl.textContent = t_ct('codeLabel')(lang);
}

// Счётчик
input.addEventListener('input', () => {
  hint.textContent = t_ct('charsWord')(input.value.length);
});

// Очистить
document.getElementById('btn-clear').addEventListener('click', () => {
  input.value = '';
  hint.textContent = t_ct('charsWord')(0);
  outputWrap.style.display = 'none';
  input.focus();
});

// Вставить
document.getElementById('btn-paste').addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    input.value = text;
    hint.textContent = t_ct('charsWord')(text.length);
  } catch { showToast(t_ct('pasteFailed')); }
});

// Копировать
document.getElementById('btn-copy-out').addEventListener('click', () => {
  navigator.clipboard.writeText(output.textContent).then(() => showToast(t_ct('copied')));
});

// Выполнить
document.getElementById('btn-run').addEventListener('click', run);
input.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run();
});

function run() {
  const code = input.value.trim();
  if (!code) { showToast(t_ct('enterCode')); return; }

  let result = '';
  try {
    if (currentMode === 'minify') {
      result = currentLang === 'css' ? minifyCSS(code) : minifyJS(code);
    } else {
      result = currentLang === 'css' ? beautifyCSS(code) : beautifyJS(code);
    }
  } catch(e) {
    showToast(t_ct('processError')(e.message));
    return;
  }

  const origSize  = new Blob([code]).size;
  const resSize   = new Blob([result]).size;
  const delta     = Math.round((1 - resSize / origSize) * 100);
  const mode      = currentMode === 'minify' ? t_ct('minified') : t_ct('beautified');

  outputLbl.textContent = mode + ' ' + currentLang.toUpperCase();
  stats.textContent = ` · ${formatBytes(origSize)} → ${formatBytes(resSize)}` +
    (delta > 0 ? ` (−${delta}%)` : delta < 0 ? ` (+${Math.abs(delta)}%)` : '');

  output.textContent = result;
  outputWrap.style.display = 'block';
}

// ============================================================
// CSS Минификатор
// ============================================================
function minifyCSS(css) {
  return css
    // Удаляем комментарии /* ... */
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Удаляем пробелы вокруг спец символов
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')
    // Удаляем лишние пробелы
    .replace(/\s+/g, ' ')
    // Удаляем ; перед }
    .replace(/;}/g, '}')
    // Удаляем 0 у единиц измерения
    .replace(/\b0(px|em|rem|%|vh|vw|pt|cm|mm|ex|ch|vmin|vmax)/g, '0')
    // Удаляем ведущие нули в дробях
    .replace(/(:|\s)0+\.(\d+)/g, '$1.$2')
    // Удаляем пробелы в начале и конце
    .trim();
}

// ============================================================
// CSS Форматтер
// ============================================================
function beautifyCSS(css) {
  // Сначала минифицируем для нормализации
  let c = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .trim();

  let result = '';
  let indent = 0;
  let i = 0;

  while (i < c.length) {
    const ch = c[i];

    if (ch === '{') {
      result += ' {\n';
      indent++;
      result += '  '.repeat(indent);
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1);
      // Убираем лишний пробел перед }
      result = result.trimEnd();
      result += '\n' + '  '.repeat(indent) + '}\n';
      if (indent === 0) result += '\n';
      else result += '  '.repeat(indent);
    } else if (ch === ';') {
      result += ';\n' + '  '.repeat(indent);
    } else if (ch === ',' && indent === 0) {
      result += ',\n';
    } else {
      result += ch;
    }
    i++;
  }

  return result.replace(/\n{3,}/g, '\n\n').trim();
}

// ============================================================
// JS Минификатор
// ============================================================
function minifyJS(js) {
  return js
    // Удаляем однострочные комментарии (не внутри строк)
    .replace(/\/\/[^\n]*/g, '')
    // Удаляем многострочные комментарии
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Заменяем переносы строк и множественные пробелы
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    // Убираем пробелы вокруг операторов
    .replace(/\s*([=+\-*/%&|^!<>?:,;{}()[\]])\s*/g, '$1')
    // Возвращаем пробел после ключевых слов
    .replace(/(return|typeof|instanceof|in|of|new|delete|void|throw|case|var|let|const|function|class|if|else|for|while|do|switch|try|catch|finally|import|export|from|default|extends|yield|await|async)([\w$"'`({[])/g, '$1 $2')
    .trim();
}

// ============================================================
// JS Форматтер (базовый)
// ============================================================
function beautifyJS(js) {
  let result = '';
  let indent = 0;
  let inStr = false;
  let strChar = '';
  let i = 0;

  // Нормализуем пробелы сначала
  js = js.replace(/\s+/g, ' ').trim();

  while (i < js.length) {
    const ch = js[i];
    const next = js[i + 1] || '';

    // Обработка строк
    if (!inStr && (ch === '"' || ch === "'" || ch === '`')) {
      inStr = true; strChar = ch;
      result += ch; i++; continue;
    }
    if (inStr) {
      result += ch;
      if (ch === '\\') { result += next; i += 2; continue; }
      if (ch === strChar) inStr = false;
      i++; continue;
    }

    if (ch === '{' || ch === '[') {
      result += ch + '\n';
      indent++;
      result += '  '.repeat(indent);
    } else if (ch === '}' || ch === ']') {
      result = result.trimEnd();
      indent = Math.max(0, indent - 1);
      result += '\n' + '  '.repeat(indent) + ch;
      if (next === ';' || next === ',' || next === ')') {
        // следующий символ добавим сам
      } else {
        result += '\n' + '  '.repeat(indent);
      }
    } else if (ch === ';') {
      result += ';\n' + '  '.repeat(indent);
    } else if (ch === ',') {
      result += ',\n' + '  '.repeat(indent);
    } else {
      result += ch;
    }
    i++;
  }

  return result.replace(/\n{3,}/g, '\n\n').trim();
}

// ============================================================
// Helpers
// ============================================================
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' ' + t_ct('b');
  return (bytes / 1024).toFixed(1) + ' ' + t_ct('kb');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
