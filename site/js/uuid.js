const L_UU = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_UU = {
  ru: {
    v4Desc: 'Случайный UUID — самый распространённый, использует криптографически случайные числа',
    v1Desc: 'UUID на основе времени и случайного узла',
    nilDesc: 'Нулевой UUID — все нули, используется как пустое значение',
    copied: 'UUID скопирован!',
    allCopied: 'Все UUID скопированы!',
    rowCopied: 'Скопировано!',
    generateFirst: 'Сначала сгенерируйте UUID',
    copyTitle: 'Копировать',
  },
  en: {
    v4Desc: 'A random UUID — the most common version, uses cryptographically random numbers',
    v1Desc: 'A UUID based on the current time and a random node',
    nilDesc: 'The nil UUID — all zeros, used as an empty value',
    copied: 'UUID copied!',
    allCopied: 'All UUIDs copied!',
    rowCopied: 'Copied!',
    generateFirst: 'Generate a UUID first',
    copyTitle: 'Copy',
  },
  es: {
    v4Desc: 'UUID aleatorio — la versión más común, usa números criptográficamente aleatorios',
    v1Desc: 'UUID basado en la hora actual y un nodo aleatorio',
    nilDesc: 'UUID nulo — todo ceros, se usa como valor vacío',
    copied: '¡UUID copiado!',
    allCopied: '¡Todos los UUID copiados!',
    rowCopied: '¡Copiado!',
    generateFirst: 'Genera un UUID primero',
    copyTitle: 'Copiar',
  },
    uk: {
    v4Desc: 'Випадковий UUID — найпоширеніший, використовує криптографічно випадкові числа',
    v1Desc: 'UUID на основі часу та випадкового вузла',
    nilDesc: 'Нульовий UUID — самі нулі, використовується як порожнє значення',
    copied: 'UUID скопійовано!',
    allCopied: 'Усі UUID скопійовано!',
    rowCopied: 'Скопійовано!',
    generateFirst: 'Спочатку згенеруйте UUID',
    copyTitle: 'Копіювати',
  },
};
function t_uu(key) {
  const dict = T_UU[L_UU] || T_UU.ru;
  const v = dict[key];
  return v !== undefined ? v : T_UU.ru[key];
}

const display    = document.getElementById('uuid-display');
const textEl     = document.getElementById('uuid-text');
const toast      = document.getElementById('toast');
const versionDesc= document.getElementById('version-desc');

let currentVersion = 'v4';
let lastRawUuid = '';

const VERSION_DESC = {
  v4:  t_uu('v4Desc'),
  v1:  t_uu('v1Desc'),
  nil: t_uu('nilDesc'),
};

// ============================================================
// Генераторы
// ============================================================
function generateV4() {
  // Криптографически случайный UUID v4
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // версия 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // вариант

  const hex = [...bytes].map(b => b.toString(16).padStart(2, '0'));
  return `${hex.slice(0,4).join('')}-${hex.slice(4,6).join('')}-${hex.slice(6,8).join('')}-${hex.slice(8,10).join('')}-${hex.slice(10,16).join('')}`;
}

function generateV1() {
  // Упрощённый UUID v1 — время + случайные данные (без реального MAC браузер не даёт)
  const now = Date.now();
  const timeHex = now.toString(16).padStart(12, '0');

  const randBytes = new Uint8Array(8);
  crypto.getRandomValues(randBytes);
  const randHex = [...randBytes].map(b => b.toString(16).padStart(2, '0')).join('');

  const timeLow  = timeHex.slice(4, 12);
  const timeMid  = timeHex.slice(0, 4);
  const timeHi   = '1' + randHex.slice(0, 3); // версия 1

  const clockSeq = ((parseInt(randHex.slice(3, 5), 16) & 0x3f) | 0x80).toString(16).padStart(2, '0') + randHex.slice(5, 7);
  const node     = randHex.slice(7, 8) + randHex.slice(0, 11).padEnd(11, '0').slice(0, 11);

  return `${timeLow}-${timeMid}-${timeHi}-${clockSeq}-${node.padEnd(12,'0').slice(0,12)}`;
}

function generateNil() {
  return '00000000-0000-0000-0000-000000000000';
}

function generate() {
  if (currentVersion === 'v4') return generateV4();
  if (currentVersion === 'v1') return generateV1();
  return generateNil();
}

// ============================================================
// Форматирование вывода
// ============================================================
function formatUuid(raw) {
  let result = raw;

  if (document.getElementById('opt-no-dashes').checked) {
    result = result.replace(/-/g, '');
  }

  if (document.getElementById('opt-uppercase').checked) {
    result = result.toUpperCase();
  }

  if (document.getElementById('opt-braces').checked) {
    result = '{' + result + '}';
  }

  if (document.getElementById('opt-quotes').checked) {
    result = '"' + result + '"';
  }

  return result;
}

// ============================================================
// Отображение
// ============================================================
function generateAndShow() {
  lastRawUuid = generate();
  updateDisplay();
}

function updateDisplay() {
  textEl.textContent = formatUuid(lastRawUuid);
}

// Версия
document.querySelectorAll('[data-version]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-version]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentVersion = btn.dataset.version;
    versionDesc.textContent = VERSION_DESC[currentVersion];
    generateAndShow();
  });
});
versionDesc.textContent = VERSION_DESC.v4;

// Опции формата — обновляют отображение без новой генерации
['opt-uppercase', 'opt-braces', 'opt-no-dashes', 'opt-quotes'].forEach(id => {
  document.getElementById(id).addEventListener('change', updateDisplay);
});

// Кнопки
document.getElementById('btn-generate').addEventListener('click', generateAndShow);
document.getElementById('btn-refresh').addEventListener('click', generateAndShow);

document.getElementById('btn-copy').addEventListener('click', () => {
  navigator.clipboard.writeText(textEl.textContent).then(() => showToast(t_uu('copied')));
});

display.addEventListener('click', (e) => {
  if (e.target.closest('.pwd-icon-btn')) return;
  navigator.clipboard.writeText(textEl.textContent).then(() => showToast(t_uu('copied')));
});

// ============================================================
// Массовая генерация
// ============================================================
document.getElementById('btn-bulk-gen').addEventListener('click', () => {
  const count = +document.getElementById('bulk-count').value;
  const list = document.getElementById('uuid-bulk-list');
  list.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const raw = generate();
    const formatted = formatUuid(raw);
    const row = document.createElement('div');
    row.className = 'pwd-bulk-row';
    row.innerHTML = `
      <span class="pwd-bulk-text" style="font-size:13px;">${formatted}</span>
      <button class="pwd-icon-btn" title="${t_uu('copyTitle')}" data-uuid="${formatted.replace(/"/g, '&quot;')}">⎘</button>
    `;
    list.appendChild(row);
  }

  list.querySelectorAll('.pwd-icon-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(btn.dataset.uuid).then(() => showToast(t_uu('rowCopied')));
    });
  });
});

document.getElementById('btn-bulk-copy').addEventListener('click', () => {
  const rows = document.querySelectorAll('.pwd-bulk-text');
  if (!rows.length) { showToast(t_uu('generateFirst')); return; }
  const text = [...rows].map(r => r.textContent).join('\n');
  navigator.clipboard.writeText(text).then(() => showToast(t_uu('allCopied')));
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// FAQ handled via onclick in HTML

// Init
generateAndShow();
