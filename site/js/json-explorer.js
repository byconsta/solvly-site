const jsonInput  = document.getElementById('json-input');
const jsonHint   = document.getElementById('json-hint');
const jsonTree   = document.getElementById('json-tree');
const jsonStats  = document.getElementById('json-stats');
const searchWrap = document.getElementById('search-wrap');
const treeSearch = document.getElementById('tree-search');
const searchCount= document.getElementById('search-count');
const toast      = document.getElementById('toast');

let parsedData = null;

const L_JE = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_JE = {
  ru: {
    charsWord: n => n.toLocaleString('ru') + ' символов',
    emptyHint: 'Вставьте JSON и нажмите «Разобрать»',
    parseError: 'Ошибка парсинга JSON',
    countLabel: (n, isArr) => isArr ? (n === 1 ? 'элемент' : n < 5 ? 'элемента' : 'элементов') : (n === 1 ? 'ключ' : n < 5 ? 'ключа' : 'ключей'),
    statSize: 'Размер:',
    statDepth: 'Глубина:',
    statKeys: 'Ключей всего:',
    statType: 'Тип:',
    matchesFound: n => `${n} совпадений`,
    notFound: 'Не найдено',
    b: 'Б', kb: 'КБ',
    sample: {
      "пользователь": {
        "id": 1042,
        "имя": "Иван Петров",
        "email": "ivan@example.ru",
        "активен": true,
        "баланс": 15750.50,
        "роли": ["admin", "editor"],
        "адрес": { "город": "Москва", "улица": "Тверская", "дом": 12, "индекс": "125009" },
        "настройки": { "тема": "dark", "язык": "ru", "уведомления": { "email": true, "sms": false, "push": true } },
        "последний_вход": null
      },
      "метаданные": { "версия": "2.1.0", "сервер": "api.example.ru", "время": "2025-01-15T10:30:00Z" }
    },
  },
  en: {
    charsWord: n => n.toLocaleString('en-US') + (n === 1 ? ' character' : ' characters'),
    emptyHint: 'Paste JSON and click "Parse"',
    parseError: 'JSON parse error',
    countLabel: (n, isArr) => isArr ? (n === 1 ? 'item' : 'items') : (n === 1 ? 'key' : 'keys'),
    statSize: 'Size:',
    statDepth: 'Depth:',
    statKeys: 'Total keys:',
    statType: 'Type:',
    matchesFound: n => `${n} matches`,
    notFound: 'Not found',
    b: 'B', kb: 'KB',
    sample: {
      "user": {
        "id": 1042,
        "name": "John Smith",
        "email": "john@example.com",
        "active": true,
        "balance": 15750.50,
        "roles": ["admin", "editor"],
        "address": { "city": "New York", "street": "5th Avenue", "number": 12, "zip": "10001" },
        "settings": { "theme": "dark", "language": "en", "notifications": { "email": true, "sms": false, "push": true } },
        "last_login": null
      },
      "metadata": { "version": "2.1.0", "server": "api.example.com", "time": "2025-01-15T10:30:00Z" }
    },
  },
  es: {
    charsWord: n => n.toLocaleString('es-ES') + (n === 1 ? ' carácter' : ' caracteres'),
    emptyHint: 'Pega el JSON y pulsa «Analizar»',
    parseError: 'Error al analizar el JSON',
    countLabel: (n, isArr) => isArr ? (n === 1 ? 'elemento' : 'elementos') : (n === 1 ? 'clave' : 'claves'),
    statSize: 'Tamaño:',
    statDepth: 'Profundidad:',
    statKeys: 'Total de claves:',
    statType: 'Tipo:',
    matchesFound: n => `${n} coincidencias`,
    notFound: 'No encontrado',
    b: 'B', kb: 'KB',
    sample: {
      "usuario": {
        "id": 1042,
        "nombre": "Juan Pérez",
        "email": "juan@example.es",
        "activo": true,
        "saldo": 15750.50,
        "roles": ["admin", "editor"],
        "direccion": { "ciudad": "Madrid", "calle": "Gran Vía", "numero": 12, "codigo_postal": "28013" },
        "ajustes": { "tema": "dark", "idioma": "es", "notificaciones": { "email": true, "sms": false, "push": true } },
        "ultimo_acceso": null
      },
      "metadatos": { "version": "2.1.0", "servidor": "api.example.es", "hora": "2025-01-15T10:30:00Z" }
    },
  },
    uk: {
    charsWord: n => n.toLocaleString('ru') + ' символів',
    emptyHint: 'Вставте JSON і натисніть «Розібрати»',
    parseError: 'Помилка парсингу JSON',
    countLabel: (n, isArr) => isArr ? (n === 1 ? 'елемент' : n < 5 ? 'елементи' : 'елементів') : (n === 1 ? 'ключ' : n < 5 ? 'ключі' : 'ключів'),
    statSize: 'Розмір:',
    statDepth: 'Глибина:',
    statKeys: 'Усього ключів:',
    statType: 'Тип:',
    matchesFound: n => `${n} збігів`,
    notFound: 'Не знайдено',
    b: 'Б', kb: 'КБ',
    sample: {
      "користувач": {
        "id": 1042,
        "ім’я": "Іван Петренко",
        "email": "ivan@example.ru",
        "активний": true,
        "баланс": 15750.50,
        "ролі": ["admin", "editor"],
        "адреса": { "місто": "Київ", "вулиця": "Хрещатик", "будинок": 12, "індекс": "125009" },
        "налаштування": { "тема": "dark", "мова": "ru", "сповіщення": { "email": true, "sms": false, "push": true } },
        "останній_вхід": null
      },
      "метадані": { "версія": "2.1.0", "сервер": "api.example.ru", "час": "2025-01-15T10:30:00Z" }
    },
  },
};
function t_je(key) {
  const dict = T_JE[L_JE] || T_JE.ru;
  const v = dict[key];
  return v !== undefined ? v : T_JE.ru[key];
}

// Счётчик символов
jsonInput.addEventListener('input', () => {
  jsonHint.textContent = t_je('charsWord')(jsonInput.value.length);
});

// Ctrl+Enter для разбора
jsonInput.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') parse();
});

// Автоматический разбор при вводе с задержкой
let autoTimer = null;
jsonInput.addEventListener('input', () => {
  clearTimeout(autoTimer);
  autoTimer = setTimeout(() => {
    if (jsonInput.value.trim()) parse(true);
  }, 600);
});

document.getElementById('btn-parse').addEventListener('click', () => parse());

document.getElementById('btn-clear').addEventListener('click', () => {
  jsonInput.value = '';
  jsonHint.textContent = t_je('charsWord')(0);
  jsonTree.innerHTML = `<div class="json-tree-empty">${t_je('emptyHint')}</div>`;
  jsonStats.style.display = 'none';
  searchWrap.style.display = 'none';
  parsedData = null;
});

document.getElementById('btn-sample').addEventListener('click', () => {
  jsonInput.value = JSON.stringify(t_je('sample'), null, 2);
  jsonHint.textContent = t_je('charsWord')(jsonInput.value.length);
  parse();
});

// Развернуть / свернуть всё
document.getElementById('btn-expand-all').addEventListener('click', () => {
  jsonTree.querySelectorAll('.jn').forEach(n => n.classList.remove('collapsed'));
});

document.getElementById('btn-collapse-all').addEventListener('click', () => {
  jsonTree.querySelectorAll('.jn').forEach(n => {
    if (n.querySelector('.jn-children')) n.classList.add('collapsed');
  });
});

// Поиск
treeSearch.addEventListener('input', () => {
  const q = treeSearch.value.trim().toLowerCase();
  highlightSearch(q);
});

// ============================================================
// Парсинг
// ============================================================
function parse(silent = false) {
  const raw = jsonInput.value.trim();
  if (!raw) return;

  try {
    parsedData = JSON.parse(raw);
    renderTree(parsedData);
    renderStats(raw, parsedData);
    searchWrap.style.display = 'flex';
    treeSearch.value = '';
    searchCount.textContent = '';
  } catch(e) {
    jsonTree.innerHTML = `<div class="json-error">❌ ${escHtml(e.message)}</div>`;
    jsonStats.style.display = 'none';
    searchWrap.style.display = 'none';
    if (!silent) showToast(t_je('parseError'));
  }
}

// ============================================================
// Рендер дерева
// ============================================================
function renderTree(data) {
  const el = document.createElement('div');
  el.appendChild(buildNode(data, null, true));
  jsonTree.innerHTML = '';
  jsonTree.appendChild(el);
}

function buildNode(value, key, isRoot = false) {
  const wrap = document.createElement('div');
  wrap.className = 'jn';

  if (value === null || typeof value !== 'object') {
    // Примитив
    wrap.innerHTML = keyHtml(key) + valueHtml(value);
    return wrap;
  }

  const isArr  = Array.isArray(value);
  const keys   = Object.keys(value);
  const count  = keys.length;
  const open   = isArr ? '[' : '{';
  const close  = isArr ? ']' : '}';
  const type   = isArr ? 'array' : 'object';

  // Preview первых значений для свёрнутого состояния
  const previewItems = keys.slice(0, 3).map(k => {
    const v = value[k];
    if (v === null) return 'null';
    if (typeof v === 'object') return Array.isArray(v) ? '[…]' : '{…}';
    if (typeof v === 'string') return '"' + v.slice(0, 15) + (v.length > 15 ? '…' : '') + '"';
    return String(v);
  }).join(', ');

  const toggle = document.createElement('span');
  toggle.className = 'jn-toggle';
  toggle.innerHTML =
    `<i class="jn-arrow">▼</i>` +
    keyHtml(key) +
    `<span class="jn-bracket">${open}</span>` +
    `<span class="jn-inline jn-preview">${escHtml(previewItems)}${count > 3 ? ', …' : ''}</span>` +
    `<span class="jn-inline jn-bracket">${close}</span>` +
    `<span class="jn-count">${count} ${t_je('countLabel')(count, isArr)}</span>`;

  toggle.addEventListener('click', e => {
    e.stopPropagation();
    wrap.classList.toggle('collapsed');
  });

  const children = document.createElement('div');
  children.className = 'jn-children';

  keys.forEach((k, i) => {
    const child = buildNode(value[k], isArr ? null : k);
    children.appendChild(child);
  });

  const closingLine = document.createElement('span');
  closingLine.className = 'jn-bracket';
  closingLine.textContent = close;

  wrap.appendChild(toggle);
  wrap.appendChild(children);
  wrap.appendChild(closingLine);

  return wrap;
}

function keyHtml(key) {
  if (key === null || key === undefined) return '';
  return `<span class="jn-key" data-search="${escAttr(String(key))}">"${escHtml(String(key))}"</span><span class="jn-colon">:</span>`;
}

function valueHtml(val) {
  if (val === null) return `<span class="jn-null">null</span>`;
  if (typeof val === 'boolean') return `<span class="jn-bool">${val}</span>`;
  if (typeof val === 'number') return `<span class="jn-num">${val}</span>`;
  if (typeof val === 'string') return `<span class="jn-str" data-search="${escAttr(val)}">"${escHtml(val)}"</span>`;
  return escHtml(String(val));
}

// ============================================================
// Статистика
// ============================================================
function renderStats(raw, data) {
  const size  = new Blob([raw]).size;
  const depth = getDepth(data);
  const keys  = countKeys(data);

  jsonStats.style.display = 'flex';
  jsonStats.innerHTML = `
    <span class="json-stat">${t_je('statSize')} <strong>${formatBytes(size)}</strong></span>
    <span class="json-stat">${t_je('statDepth')} <strong>${depth}</strong></span>
    <span class="json-stat">${t_je('statKeys')} <strong>${keys}</strong></span>
    <span class="json-stat">${t_je('statType')} <strong>${Array.isArray(data) ? 'Array' : typeof data === 'object' ? 'Object' : typeof data}</strong></span>
  `;
}

function getDepth(obj, d = 0) {
  if (typeof obj !== 'object' || obj === null) return d;
  const vals = Object.values(obj);
  if (!vals.length) return d;
  return Math.max(...vals.map(v => getDepth(v, d + 1)));
}

function countKeys(obj) {
  if (typeof obj !== 'object' || obj === null) return 0;
  return Object.keys(obj).length + Object.values(obj).reduce((s, v) => s + countKeys(v), 0);
}

function formatBytes(b) {
  if (b < 1024) return b + ' ' + t_je('b');
  return (b / 1024).toFixed(1) + ' ' + t_je('kb');
}

// ============================================================
// Поиск по дереву
// ============================================================
function highlightSearch(q) {
  // Убираем старые подсветки
  jsonTree.querySelectorAll('.jn-highlight').forEach(el => el.classList.remove('jn-highlight'));
  jsonTree.querySelectorAll('.jn').forEach(n => n.style.display = '');

  if (!q) { searchCount.textContent = ''; return; }

  let found = 0;

  // Ищем по ключам
  jsonTree.querySelectorAll('[data-search]').forEach(el => {
    const val = el.dataset.search.toLowerCase();
    if (val.includes(q)) {
      el.classList.add('jn-highlight');
      // Раскрываем родителей
      let parent = el.closest('.jn');
      while (parent) {
        parent.classList.remove('collapsed');
        parent = parent.parentElement ? parent.parentElement.closest('.jn') : null;
      }
      found++;
    }
  });

  searchCount.textContent = found ? t_je('matchesFound')(found) : t_je('notFound');
  searchCount.style.color = found ? 'var(--accent)' : '#DC2626';
}

// ============================================================
// Helpers
// ============================================================
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function escAttr(s) {
  return String(s).replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
