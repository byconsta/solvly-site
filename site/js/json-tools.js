// ============================================================
// I18N
// ============================================================
const T_JT = {
  ru: {
    charsCount: n => n.toLocaleString('ru') + ' символов',
    pasteFail: 'Не удалось вставить из буфера',
    copied: 'Скопировано!',
    enterJson: 'Введите JSON',
    formattedLabel: '✨ Форматированный JSON',
    minifiedLabel: pct => `🗜 Минифицированный JSON (−${pct}%)`,
    validTitle: 'JSON валидный',
    stats: (type, keys, depth) => `Тип: ${type} · Ключей на верхнем уровне: ${keys} · Глубина вложенности: ${depth}`,
    typeArray: 'массив',
    typeObject: 'объект',
    invalidTitle: 'Ошибка в JSON',
    posLabel: (line, col) => `Строка ${line}, столбец ${col}`,
    dtoLabel: '⚙️ DTO класс',
    parseErrorTitle: 'Ошибка парсинга JSON',
  },
  en: {
    charsCount: n => n.toLocaleString('en') + ' characters',
    pasteFail: 'Couldn\'t paste from clipboard',
    copied: 'Copied!',
    enterJson: 'Enter some JSON',
    formattedLabel: '✨ Formatted JSON',
    minifiedLabel: pct => `🗜 Minified JSON (−${pct}%)`,
    validTitle: 'JSON is valid',
    stats: (type, keys, depth) => `Type: ${type} · Top-level keys: ${keys} · Nesting depth: ${depth}`,
    typeArray: 'array',
    typeObject: 'object',
    invalidTitle: 'Error in JSON',
    posLabel: (line, col) => `Line ${line}, column ${col}`,
    dtoLabel: '⚙️ DTO class',
    parseErrorTitle: 'JSON parse error',
  },
  es: {
    charsCount: n => n.toLocaleString('es') + ' caracteres',
    pasteFail: 'No se pudo pegar desde el portapapeles',
    copied: '¡Copiado!',
    enterJson: 'Introduce un JSON',
    formattedLabel: '✨ JSON formateado',
    minifiedLabel: pct => `🗜 JSON minificado (−${pct}%)`,
    validTitle: 'El JSON es válido',
    stats: (type, keys, depth) => `Tipo: ${type} · Claves de primer nivel: ${keys} · Profundidad de anidación: ${depth}`,
    typeArray: 'array',
    typeObject: 'objeto',
    invalidTitle: 'Error en el JSON',
    posLabel: (line, col) => `Línea ${line}, columna ${col}`,
    dtoLabel: '⚙️ Clase DTO',
    parseErrorTitle: 'Error al analizar el JSON',
  },
    uk: {
    charsCount: n => n.toLocaleString('ru') + ' символів',
    pasteFail: 'Не вдалося вставити з буфера обміну',
    copied: 'Скопійовано!',
    enterJson: 'Введіть JSON',
    formattedLabel: '✨ Відформатований JSON',
    minifiedLabel: pct => `🗜 Мініфікований JSON (−${pct}%)`,
    validTitle: 'JSON валідний',
    stats: (type, keys, depth) => `Тип: ${type} · Ключів на верхньому рівні: ${keys} · Глибина вкладеності: ${depth}`,
    typeArray: 'масив',
    typeObject: 'об’єкт',
    invalidTitle: 'Помилка в JSON',
    posLabel: (line, col) => `Рядок ${line}, стовпець ${col}`,
    dtoLabel: '⚙️ DTO клас',
    parseErrorTitle: 'Помилка парсингу JSON',
  },
};
const L_JT = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_jt(key, ...args) {
  const entry = (T_JT[L_JT] && T_JT[L_JT][key] !== undefined) ? T_JT[L_JT][key] : T_JT.ru[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}

// ============================================================
// Состояние
// ============================================================
let currentTab  = 'format';
let currentLang = 'ts';

const input       = document.getElementById('json-input');
const hint        = document.getElementById('json-hint');
const outputWrap  = document.getElementById('json-output-wrap');
const output      = document.getElementById('json-output');
const outputLabel = document.getElementById('output-label');
const validateRes = document.getElementById('validate-result');
const dtoOpts     = document.getElementById('dto-opts');
const toast       = document.getElementById('toast');

// ============================================================
// Табы
// ============================================================
document.querySelectorAll('.json-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.json-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentTab = tab.dataset.tab;
    dtoOpts.style.display = currentTab === 'dto' ? 'flex' : 'none';
    outputWrap.style.display = 'none';
    validateRes.style.display = 'none';
  });
});

// Языки DTO
document.querySelectorAll('[data-lang]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-lang]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentLang = btn.dataset.lang;
  });
});

// Счётчик
input.addEventListener('input', () => {
  hint.textContent = t_jt('charsCount', input.value.length);
});

// Очистить
document.getElementById('btn-clear').addEventListener('click', () => {
  input.value = '';
  hint.textContent = t_jt('charsCount', 0);
  outputWrap.style.display = 'none';
  validateRes.style.display = 'none';
  input.focus();
});

// Вставить
document.getElementById('btn-paste').addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    input.value = text;
    hint.textContent = t_jt('charsCount', text.length);
  } catch { showToast(t_jt('pasteFail')); }
});

// Копировать результат
document.getElementById('btn-copy-output').addEventListener('click', () => {
  navigator.clipboard.writeText(output.textContent).then(() => showToast(t_jt('copied')));
});

// ============================================================
// Выполнить
// ============================================================
document.getElementById('btn-run').addEventListener('click', run);
input.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run();
});

function run() {
  const raw = input.value.trim();
  if (!raw) { showToast(t_jt('enterJson')); return; }

  if (currentTab === 'format')   doFormat(raw);
  else if (currentTab === 'minify')   doMinify(raw);
  else if (currentTab === 'validate') doValidate(raw);
  else if (currentTab === 'dto')      doDto(raw);
}

// ============================================================
// Форматтер
// ============================================================
function doFormat(raw) {
  try {
    const parsed = JSON.parse(raw);
    const formatted = JSON.stringify(parsed, null, 2);
    showOutput(t_jt('formattedLabel'), syntaxHighlight(formatted));
  } catch(e) {
    showError(e.message);
  }
}

// ============================================================
// Минификатор
// ============================================================
function doMinify(raw) {
  try {
    const parsed = JSON.parse(raw);
    const minified = JSON.stringify(parsed);
    const saved = Math.round((1 - minified.length / raw.length) * 100);
    showOutput(
      t_jt('minifiedLabel', saved > 0 ? saved : 0),
      escapeHtml(minified)
    );
  } catch(e) {
    showError(e.message);
  }
}

// ============================================================
// Валидатор
// ============================================================
function doValidate(raw) {
  outputWrap.style.display = 'none';
  validateRes.style.display = 'block';

  try {
    const parsed = JSON.parse(raw);
    const stats = getStats(parsed);
    validateRes.innerHTML = `
      <div class="json-valid">
        <div class="json-valid-icon">✅</div>
        <div class="json-valid-text">
          <div class="json-valid-title">${t_jt('validTitle')}</div>
          <div class="json-valid-stats">${stats}</div>
        </div>
      </div>
    `;
  } catch(e) {
    // Пытаемся найти позицию ошибки
    const pos = getErrorPosition(raw, e.message);
    validateRes.innerHTML = `
      <div class="json-invalid">
        <div class="json-invalid-icon">❌</div>
        <div>
          <div class="json-invalid-title">${t_jt('invalidTitle')}</div>
          <div class="json-invalid-msg">${escapeHtml(e.message)}</div>
          ${pos ? `<div class="json-invalid-pos">${t_jt('posLabel', pos.line, pos.col)}</div>` : ''}
        </div>
      </div>
    `;
  }
}

function getStats(obj) {
  const type = Array.isArray(obj) ? t_jt('typeArray') : typeof obj === 'object' && obj ? t_jt('typeObject') : typeof obj;
  const keys = typeof obj === 'object' && obj ? Object.keys(obj).length : 0;
  const depth = getDepth(obj);
  return t_jt('stats', type, keys, depth);
}

function getDepth(obj, d = 0) {
  if (typeof obj !== 'object' || obj === null) return d;
  return Math.max(...Object.values(obj).map(v => getDepth(v, d + 1)), d);
}

function getErrorPosition(raw, msg) {
  const match = msg.match(/position (\d+)/);
  if (!match) return null;
  const pos = +match[1];
  const before = raw.slice(0, pos);
  const line = (before.match(/\n/g) || []).length + 1;
  const col  = pos - before.lastIndexOf('\n');
  return { line, col };
}

// ============================================================
// DTO конвертор
// ============================================================
function doDto(raw) {
  try {
    const parsed = JSON.parse(raw);
    const className = document.getElementById('dto-classname').value.trim() || 'MyClass';
    let result = '';

    switch(currentLang) {
      case 'ts':     result = toTypeScript(parsed, className); break;
      case 'php':    result = toPhp(parsed, className); break;
      case 'python': result = toPython(parsed, className); break;
      case 'csharp': result = toCSharp(parsed, className); break;
      case 'go':     result = toGo(parsed, className); break;
      case 'java':   result = toJava(parsed, className); break;
    }

    showOutput(t_jt('dtoLabel'), escapeHtml(result));
  } catch(e) {
    showError(e.message);
  }
}

// --- TypeScript ---
function toTypeScript(obj, name, extra = []) {
  if (Array.isArray(obj)) obj = obj[0] || {};
  const lines = [`interface ${name} {`];
  for (const [k, v] of Object.entries(obj)) {
    const type = getTsType(v, k, extra);
    lines.push(`  ${k}: ${type};`);
  }
  lines.push('}');
  if (extra.length) lines.push('', ...extra);
  return lines.join('\n');
}

function getTsType(v, key, extra) {
  if (v === null) return 'null';
  if (Array.isArray(v)) {
    const inner = v.length ? getTsType(v[0], key, extra) : 'unknown';
    return `${inner}[]`;
  }
  if (typeof v === 'object') {
    const sub = capitalize(key);
    extra.push(toTypeScript(v, sub, extra));
    return sub;
  }
  return typeof v === 'number' ? (Number.isInteger(v) ? 'number' : 'number') :
         typeof v === 'boolean' ? 'boolean' : 'string';
}

// --- PHP ---
function toPhp(obj, name) {
  if (Array.isArray(obj)) obj = obj[0] || {};
  const lines = [`<?php`, ``, `class ${name}`, `{`];
  for (const [k, v] of Object.entries(obj)) {
    const type = getPhpType(v);
    lines.push(`    public ${type} $${k};`);
  }
  lines.push(``, `    public function __construct(`);
  for (const [k, v] of Object.entries(obj)) {
    const type = getPhpType(v);
    lines.push(`        ${type} $${k},`);
  }
  lines.push(`    ) {`);
  for (const k of Object.keys(obj)) {
    lines.push(`        $this->${k} = $${k};`);
  }
  lines.push(`    }`, `}`);
  return lines.join('\n');
}

function getPhpType(v) {
  if (v === null) return 'mixed';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'object') return 'object';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
  return 'string';
}

// --- Python ---
function toPython(obj, name) {
  if (Array.isArray(obj)) obj = obj[0] || {};
  const lines = [`from dataclasses import dataclass`, ``, `@dataclass`, `class ${name}:`];
  for (const [k, v] of Object.entries(obj)) {
    const type = getPyType(v);
    lines.push(`    ${k}: ${type}`);
  }
  return lines.join('\n');
}

function getPyType(v) {
  if (v === null) return 'None';
  if (Array.isArray(v)) return `list[${v.length ? getPyType(v[0]) : 'Any'}]`;
  if (typeof v === 'object') return 'dict';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
  return 'str';
}

// --- C# ---
function toCSharp(obj, name) {
  if (Array.isArray(obj)) obj = obj[0] || {};
  const lines = [`public class ${name}`, `{`];
  for (const [k, v] of Object.entries(obj)) {
    const type = getCsType(v);
    lines.push(`    public ${type} ${capitalize(k)} { get; set; }`);
  }
  lines.push(`}`);
  return lines.join('\n');
}

function getCsType(v) {
  if (v === null) return 'object?';
  if (Array.isArray(v)) return `List<${v.length ? getCsType(v[0]) : 'object'}>`;
  if (typeof v === 'object') return 'object';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'double';
  return 'string';
}

// --- Go ---
function toGo(obj, name) {
  if (Array.isArray(obj)) obj = obj[0] || {};
  const lines = [`type ${name} struct {`];
  for (const [k, v] of Object.entries(obj)) {
    const type = getGoType(v);
    lines.push(`    ${capitalize(k)} ${type} \`json:"${k}"\``);
  }
  lines.push(`}`);
  return lines.join('\n');
}

function getGoType(v) {
  if (v === null) return 'interface{}';
  if (Array.isArray(v)) return `[]${v.length ? getGoType(v[0]) : 'interface{}'}`;
  if (typeof v === 'object') return 'interface{}';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int64' : 'float64';
  return 'string';
}

// --- Java ---
function toJava(obj, name) {
  if (Array.isArray(obj)) obj = obj[0] || {};
  const lines = [`public class ${name} {`];
  for (const [k, v] of Object.entries(obj)) {
    const type = getJavaType(v);
    lines.push(`    private ${type} ${k};`);
  }
  lines.push('');
  // Getters/Setters
  for (const [k, v] of Object.entries(obj)) {
    const type = getJavaType(v);
    const cap = capitalize(k);
    lines.push(`    public ${type} get${cap}() { return ${k}; }`);
    lines.push(`    public void set${cap}(${type} ${k}) { this.${k} = ${k}; }`);
  }
  lines.push(`}`);
  return lines.join('\n');
}

function getJavaType(v) {
  if (v === null) return 'Object';
  if (Array.isArray(v)) return `List<${v.length ? getJavaType(v[0]) : 'Object'}>`;
  if (typeof v === 'object') return 'Object';
  if (typeof v === 'boolean') return 'Boolean';
  if (typeof v === 'number') return Number.isInteger(v) ? 'Integer' : 'Double';
  return 'String';
}

// ============================================================
// Helpers
// ============================================================
function showOutput(label, html) {
  outputLabel.textContent = label;
  output.innerHTML = html;
  outputWrap.style.display = 'block';
  validateRes.style.display = 'none';
}

function showError(msg) {
  outputWrap.style.display = 'none';
  validateRes.style.display = 'block';
  validateRes.innerHTML = `
    <div class="json-invalid">
      <div class="json-invalid-icon">❌</div>
      <div>
        <div class="json-invalid-title">${t_jt('parseErrorTitle')}</div>
        <div class="json-invalid-msg">${escapeHtml(msg)}</div>
      </div>
    </div>
  `;
}

function syntaxHighlight(json) {
  return escapeHtml(json).replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    match => {
      let cls = 'json-num';
      if (/^"/.test(match)) cls = /:$/.test(match) ? 'json-key' : 'json-str';
      else if (/true|false/.test(match)) cls = 'json-bool';
      else if (/null/.test(match)) cls = 'json-null';
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

function escapeHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
