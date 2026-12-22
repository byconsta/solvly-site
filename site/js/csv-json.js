// ============================================================
// CSV ↔ JSON — конвертация в обе стороны, полностью в браузере.
// Парсер CSV с поддержкой кавычек по RFC 4180, автоопределение
// разделителя, типизация значений, pretty-print.
// ============================================================

// ---------- i18n ----------
const T_CJ = {
  ru: {
    rows0: '0 строк',
    chars0: '0 символов',
    rowsCount: (n) => `${n} строк`,
    charsCount: (n) => `${n} символов`,
    objectsCount: (n) => n === 1 ? '1 объект' : `${n} объектов`,
    conversionError: 'Ошибка конвертации',
    jsonMustBeObjectOrArray: 'JSON должен быть объектом или массивом объектов',
    eachItemMustBeObject: 'Каждый элемент массива должен быть объектом',
    fileReadFailed: 'Не удалось прочитать файл',
    copied: 'Скопировано',
    sampleCsv: 'name,age,city,active\nАнна,28,Москва,true\nБорис,34,Санкт-Петербург,false\nВера,25,Казань,true',
    sampleJson: [
      { name: 'Анна', age: 28, city: 'Москва', active: true },
      { name: 'Борис', age: 34, city: 'Санкт-Петербург', active: false },
    ],
  },
  en: {
    rows0: '0 rows',
    chars0: '0 characters',
    rowsCount: (n) => `${n} rows`,
    charsCount: (n) => `${n} characters`,
    objectsCount: (n) => n === 1 ? '1 object' : `${n} objects`,
    conversionError: 'Conversion error',
    jsonMustBeObjectOrArray: 'JSON must be an object or an array of objects',
    eachItemMustBeObject: 'Each array item must be an object',
    fileReadFailed: 'Could not read the file',
    copied: 'Copied',
    sampleCsv: 'name,age,city,active\nAlice,28,New York,true\nBob,34,London,false\nCarol,25,Berlin,true',
    sampleJson: [
      { name: 'Alice', age: 28, city: 'New York', active: true },
      { name: 'Bob', age: 34, city: 'London', active: false },
    ],
  },
  es: {
    rows0: '0 filas',
    chars0: '0 caracteres',
    rowsCount: (n) => `${n} filas`,
    charsCount: (n) => `${n} caracteres`,
    objectsCount: (n) => n === 1 ? '1 objeto' : `${n} objetos`,
    conversionError: 'Error de conversión',
    jsonMustBeObjectOrArray: 'El JSON debe ser un objeto o un array de objetos',
    eachItemMustBeObject: 'Cada elemento del array debe ser un objeto',
    fileReadFailed: 'No se pudo leer el archivo',
    copied: 'Copiado',
    sampleCsv: 'name,age,city,active\nAna,28,Madrid,true\nBruno,34,Barcelona,false\nCarla,25,Valencia,true',
    sampleJson: [
      { name: 'Ana', age: 28, city: 'Madrid', active: true },
      { name: 'Bruno', age: 34, city: 'Barcelona', active: false },
    ],
  },
    uk: {
    rows0: '0 рядків',
    chars0: '0 символів',
    rowsCount: (n) => `${n} рядків`,
    charsCount: (n) => `${n} символів`,
    objectsCount: (n) => n === 1 ? '1 об’єкт' : `${n} об’єктів`,
    conversionError: 'Помилка конвертації',
    jsonMustBeObjectOrArray: 'JSON має бути об’єктом або масивом об’єктів',
    eachItemMustBeObject: 'Кожен елемент масиву має бути об’єктом',
    fileReadFailed: 'Не вдалося прочитати файл',
    copied: 'Скопійовано',
    sampleCsv: 'name,age,city,active\nАнна,28,Київ,true\nБорис,34,Львів,false\nВіра,25,Одеса,true',
    sampleJson: [
      { name: 'Анна', age: 28, city: 'Київ', active: true },
      { name: 'Борис', age: 34, city: 'Львів', active: false },
    ],
  },
};
const L_CJ = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_cj(key, ...args) {
  const entry = (T_CJ[L_CJ] && T_CJ[L_CJ][key] !== undefined) ? T_CJ[L_CJ][key] : T_CJ.ru[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}

let direction = 'csv2json';   // 'csv2json' | 'json2csv'

// DOM
const dirBtns   = document.querySelectorAll('.cj-dir-btn');
const elDelim   = document.getElementById('cj-delim');
const elHeader  = document.getElementById('cj-header');
const elTypes   = document.getElementById('cj-types');
const elPretty  = document.getElementById('cj-pretty');
const elInput   = document.getElementById('cj-input');
const elOutput  = document.getElementById('cj-output');
const elFile    = document.getElementById('cj-file');
const elError   = document.getElementById('cj-error');
const inTitle   = document.getElementById('in-title');
const outTitle  = document.getElementById('out-title');
const inStats   = document.getElementById('in-stats');
const outStats  = document.getElementById('out-stats');
const setDelim  = document.getElementById('set-delim');
const setHeader = document.getElementById('set-header');
const setTypes  = document.getElementById('set-types');

// ---------- Переключение направления ----------
dirBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    dirBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    direction = btn.dataset.dir;
    applyDirectionUI();
    convert();
  });
});

function applyDirectionUI() {
  if (direction === 'csv2json') {
    inTitle.textContent = 'CSV';
    outTitle.textContent = 'JSON';
    setDelim.style.display = '';
    // header/types относятся к чтению CSV
    setHeader.style.display = '';
    setTypes.style.display = '';
  } else {
    inTitle.textContent = 'JSON';
    outTitle.textContent = 'CSV';
    setDelim.style.display = '';   // разделитель на выходе
    setHeader.style.display = '';
    setTypes.style.display = 'none'; // типизация не применима к записи CSV
  }
}

// ---------- Основной конвертер ----------
function convert() {
  hideError();
  const src = elInput.value.trim();
  if (!src) { elOutput.value = ''; outStats.textContent = '—'; updateInStats(); return; }

  try {
    if (direction === 'csv2json') {
      const rows = parseCSV(src, resolveDelimiter(src));
      const json = csvRowsToJson(rows, elHeader.checked, elTypes.checked);
      elOutput.value = JSON.stringify(json, null, elPretty.checked ? 2 : 0);
      outStats.textContent = Array.isArray(json) ? t_cj('objectsCount', json.length) : t_cj('objectsCount', 1);
    } else {
      const data = JSON.parse(src);
      const csv = jsonToCsv(data, chosenDelimiterChar(), elHeader.checked);
      elOutput.value = csv;
      const lines = csv ? csv.split('\n').length : 0;
      outStats.textContent = t_cj('rowsCount', lines);
    }
  } catch (e) {
    elOutput.value = '';
    outStats.textContent = '—';
    showError(e.message || t_cj('conversionError'));
  }
  updateInStats();
}

// ---------- CSV → строки (RFC 4180) ----------
function parseCSV(text, delim) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === delim) { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else field += ch;
    }
  }
  // последний хвост
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  // убираем полностью пустые строки
  return rows.filter(r => !(r.length === 1 && r[0].trim() === ''));
}

function csvRowsToJson(rows, hasHeader, typed) {
  if (rows.length === 0) return [];
  let headers;
  let start = 0;
  if (hasHeader) { headers = rows[0].map(h => h.trim()); start = 1; }
  else headers = rows[0].map((_, i) => 'col' + (i + 1));

  const out = [];
  for (let r = start; r < rows.length; r++) {
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      const raw = rows[r][c] !== undefined ? rows[r][c] : '';
      obj[headers[c]] = typed ? coerce(raw) : raw;
    }
    out.push(obj);
  }
  return out;
}

// приведение строкового значения к типу
function coerce(v) {
  const s = v.trim();
  if (s === '') return '';
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null') return null;
  // число (целое или с точкой), без ведущих нулей вида 007 (это код, оставляем строкой)
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    if (/^-?0\d+/.test(s)) return v; // 007, 0123 — оставить строкой
    const n = Number(s);
    if (Number.isFinite(n)) return n;
  }
  return v;
}

// ---------- JSON → CSV ----------
function jsonToCsv(data, delim, withHeader) {
  let arr;
  if (Array.isArray(data)) arr = data;
  else if (data && typeof data === 'object') arr = [data];
  else throw new Error(t_cj('jsonMustBeObjectOrArray'));

  if (arr.length === 0) return '';

  // собираем все ключи в порядке появления
  const keys = [];
  arr.forEach(item => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      Object.keys(item).forEach(k => { if (!keys.includes(k)) keys.push(k); });
    } else {
      throw new Error(t_cj('eachItemMustBeObject'));
    }
  });

  const lines = [];
  if (withHeader) lines.push(keys.map(k => escapeCsv(k, delim)).join(delim));
  arr.forEach(item => {
    lines.push(keys.map(k => {
      let val = item[k];
      if (val === undefined || val === null) return '';
      if (typeof val === 'object') val = JSON.stringify(val);
      return escapeCsv(String(val), delim);
    }).join(delim));
  });
  return lines.join('\n');
}

function escapeCsv(s, delim) {
  if (s.includes('"') || s.includes(delim) || s.includes('\n')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

// ---------- Разделитель ----------
function resolveDelimiter(sample) {
  const sel = elDelim.value;
  if (sel === 'auto') return detectDelimiter(sample);
  return sel === '\\t' ? '\t' : sel;
}

function chosenDelimiterChar() {
  const sel = elDelim.value;
  if (sel === 'auto' || sel === '') return ',';   // на запись по умолчанию запятая
  return sel === '\\t' ? '\t' : sel;
}

function detectDelimiter(sample) {
  const firstLine = sample.split('\n')[0] || '';
  const candidates = [',', ';', '\t', '|'];
  let best = ',', bestCount = -1;
  candidates.forEach(d => {
    // считаем вхождения вне кавычек — грубо, по первой строке достаточно
    const count = firstLine.split(d).length - 1;
    if (count > bestCount) { bestCount = count; best = d; }
  });
  return best;
}

// ---------- Статистика ввода ----------
function updateInStats() {
  const t = elInput.value;
  if (!t.trim()) { inStats.textContent = direction === 'csv2json' ? t_cj('rows0') : t_cj('chars0'); return; }
  if (direction === 'csv2json') {
    const lines = t.replace(/\r\n/g, '\n').split('\n').filter(l => l.trim() !== '').length;
    inStats.textContent = t_cj('rowsCount', lines);
  } else {
    inStats.textContent = t_cj('charsCount', t.length);
  }
}

// ---------- Ошибки ----------
function showError(msg) {
  elError.textContent = '⚠ ' + msg;
  elError.style.display = 'block';
}
function hideError() {
  elError.style.display = 'none';
  elError.textContent = '';
}

// ---------- Файл ----------
elFile.addEventListener('change', () => {
  const file = elFile.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    elInput.value = reader.result;
    // авто-переключение направления по расширению
    if (/\.json$/i.test(file.name) && direction === 'csv2json') switchTo('json2csv');
    else if (/\.(csv|tsv|txt)$/i.test(file.name) && direction === 'json2csv') switchTo('csv2json');
    convert();
  };
  reader.onerror = () => showError(t_cj('fileReadFailed'));
  reader.readAsText(file);
  elFile.value = '';
});

function switchTo(dir) {
  direction = dir;
  dirBtns.forEach(b => b.classList.toggle('active', b.dataset.dir === dir));
  applyDirectionUI();
}

// ---------- Кнопки ----------
document.getElementById('btn-sample').addEventListener('click', () => {
  if (direction === 'csv2json') {
    elInput.value = t_cj('sampleCsv');
  } else {
    elInput.value = JSON.stringify(t_cj('sampleJson'), null, 2);
  }
  convert();
});

document.getElementById('btn-clear').addEventListener('click', () => {
  elInput.value = ''; elOutput.value = '';
  hideError(); updateInStats(); outStats.textContent = '—';
});

document.getElementById('btn-copy-out').addEventListener('click', () => {
  if (!elOutput.value) return;
  navigator.clipboard.writeText(elOutput.value).then(() => showToast(t_cj('copied')));
});

document.getElementById('btn-download').addEventListener('click', () => {
  if (!elOutput.value) return;
  const isJson = direction === 'csv2json';
  const blob = new Blob([elOutput.value], { type: isJson ? 'application/json' : 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = isJson ? 'data.json' : 'data.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// ---------- Реактивность ----------
elInput.addEventListener('input', convert);
[elDelim, elHeader, elTypes, elPretty].forEach(el => el.addEventListener('change', convert));

// ---------- Toast ----------
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

// ---------- Старт ----------
applyDirectionUI();
updateInStats();
