// ============================================================
// Размеры обуви — конвертер EU / US / UK / CM для мужчин, женщин, детей.
// Таблицы выверены по опорным точкам (ISO 9407 мондопойнт + усреднение
// брендовых чартов). Конверсия приблизительная — размер зависит от бренда.
// Любая система — точка входа; подсвечиваем строку в полной таблице.
// ============================================================

// [EU, US, UK, CM]
const TABLES = {
  men: [
    [38,   6,   5.5, 24],
    [38.5, 6.5, 6,   24.5],
    [39,   7,   6.5, 25],
    [40,   7.5, 7,   25.5],
    [40.5, 8,   7.5, 26],
    [41,   8.5, 8,   26.5],
    [42,   9,   8.5, 27],
    [42.5, 9.5, 9,   27.5],
    [43,   10,  9.5, 28],
    [44,   10.5,10,  28.5],
    [44.5, 11,  10.5,29],
    [45,   11.5,11,  29.5],
    [46,   12,  11.5,30],
    [47,   13,  12.5,31],
    [48,   14,  13.5,32],
    [49,   15,  14.5,33],
  ],
  women: [
    [35,   5,   3,   22],
    [35.5, 5.5, 3.5, 22.5],
    [36,   6,   4,   23],
    [37,   6.5, 4.5, 23.5],
    [37.5, 7,   5,   24],
    [38,   7.5, 5.5, 24.5],
    [38.5, 8,   6,   25],
    [39,   8.5, 6.5, 25.5],
    [40,   9,   7,   26],
    [40.5, 9.5, 7.5, 26.5],
    [41,   10,  8,   27],
    [42,   10.5,8.5, 27.5],
    [42.5, 11,  9,   28],
    [43,   11.5,9.5, 28.5],
    [44,   12,  10,  29],
  ],
  kids: [
    [20, '4C',   '3',    12.5],
    [21, '5C',   '4',    13],
    [22, '6C',   '5',    13.5],
    [23, '7C',   '6',    14.5],
    [24, '8C',   '7',    15],
    [25, '8.5C', '7.5',  15.5],
    [26, '9C',   '8',    16],
    [27, '10C',  '9',    16.5],
    [28, '11C',  '10',   17],
    [29, '11.5C','10.5', 17.5],
    [30, '12C',  '11',   18],
    [31, '13C',  '12',   19],
    [32, '1Y',   '13',   19.5],
    [33, '2Y',   '1',    20],
    [34, '3Y',   '2',    21],
    [35, '3.5Y', '2.5',  21.5],
    [36, '4Y',   '3',    22],
    [37, '5Y',   '4',    23],
    [38, '6Y',   '5',    23.5],
    [39, '7Y',   '6',    24.5],
  ],
};

const T_SHOE = {
  ru: { cm: 'СМ', cmUnit: 'см', genders: { men: 'мужские', women: 'женские', kids: 'детские' }, fullTable: (g) => `Полная таблица — ${g} размеры` },
  en: { cm: 'CM', cmUnit: 'cm', genders: { men: "men's", women: "women's", kids: "kids'" }, fullTable: (g) => `Full table — ${g} sizes` },
  es: { cm: 'CM', cmUnit: 'cm', genders: { men: 'de hombre', women: 'de mujer', kids: 'infantiles' }, fullTable: (g) => `Tabla completa — tallas ${g}` },
    uk: { cm: 'СМ', cmUnit: 'см', genders: { men: 'чоловічі', women: 'жіночі', kids: 'дитячі' }, fullTable: (g) => `Повна таблиця — ${g} розміри` },
};
const L_SHOE = (typeof SOLVLY_LANG !== 'undefined' && T_SHOE[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_shoe(key) {
  const v = T_SHOE[L_SHOE][key];
  return v !== undefined ? v : T_SHOE.ru[key];
}

const COL = { eu: 0, us: 1, uk: 2, cm: 3 };
const SYS_LABEL = { eu: 'EU', us: 'US', uk: 'UK', get cm() { return t_shoe('cm'); } };

let gender = 'men';
let system = 'eu';
let matchIdx = -1;

// DOM
const genderTabs = document.querySelectorAll('.vat-mode-tab');
const sysSelect  = document.getElementById('shoe-system');
const valSelect  = document.getElementById('shoe-value');
const resultEl   = document.getElementById('shoe-result');
const cardsEl    = document.getElementById('result-cards');
const tableWrap  = document.getElementById('table-wrap');
const tableLabel = document.getElementById('table-label');

// ---------- Пол ----------
genderTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    genderTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    gender = tab.dataset.gender;
    // при смене пола US в детях — текстовые значения, а система cm/eu/uk/us остаётся
    rebuildValues();
    calc();
  });
});

// ---------- Система ----------
sysSelect.addEventListener('change', () => {
  system = sysSelect.value;
  rebuildValues();
  calc();
});

// ---------- Значения (зависят от пола+системы) ----------
function rebuildValues() {
  const table = TABLES[gender];
  const col = COL[system];
  const prev = valSelect.value;
  valSelect.innerHTML = table.map(row => {
    const v = row[col];
    const disp = (system === 'cm') ? v + ' ' + t_shoe('cmUnit') : v;
    return `<option value="${v}">${disp}</option>`;
  }).join('');
  // попытаться сохранить выбранное значение
  if ([...valSelect.options].some(o => o.value === prev)) valSelect.value = prev;
  else valSelect.selectedIndex = Math.floor(table.length / 2); // середина по умолчанию
}

valSelect.addEventListener('change', calc);

// ---------- Расчёт ----------
function calc() {
  const table = TABLES[gender];
  const col = COL[system];
  const val = valSelect.value;

  // ищем строку по выбранной системе (строгое совпадение значения)
  matchIdx = table.findIndex(row => String(row[col]) === String(val));
  if (matchIdx === -1) { resultEl.classList.remove('show'); renderTable(); return; }

  const row = table[matchIdx];
  resultEl.classList.add('show');
  cardsEl.innerHTML = ['eu', 'us', 'uk', 'cm'].map(sys => {
    const isActive = sys === system;
    const v = row[COL[sys]];
    const unit = sys === 'cm' ? `<span class="shoe-card-unit">${t_shoe('cmUnit')}</span>` : '';
    return `
      <div class="shoe-card ${isActive ? 'accent' : ''}">
        <div class="shoe-card-label">${SYS_LABEL[sys]}</div>
        <div class="shoe-card-value">${v}${unit}</div>
      </div>`;
  }).join('');

  renderTable();
  syncUrl();
}

// ---------- Таблица ----------
function renderTable() {
  const table = TABLES[gender];
  const genderName = t_shoe('genders')[gender];
  tableLabel.textContent = t_shoe('fullTable')(genderName);

  tableWrap.innerHTML = `
    <table class="shoe-table">
      <thead>
        <tr><th>EU</th><th>US</th><th>UK</th><th>${t_shoe('cm')}</th></tr>
      </thead>
      <tbody>
        ${table.map((row, i) => `
          <tr class="${i === matchIdx ? 'is-match' : ''}">
            <td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td><td>${row[3]}</td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// ---------- URL share ----------
function syncUrl() {
  const p = new URLSearchParams();
  p.set('g', gender);
  p.set('s', system);
  p.set('v', valSelect.value);
  history.replaceState(null, '', '?' + p.toString());
}

function loadFromUrl() {
  const p = new URLSearchParams(location.search);
  if (p.has('g') && TABLES[p.get('g')]) {
    gender = p.get('g');
    genderTabs.forEach(t => t.classList.toggle('active', t.dataset.gender === gender));
  }
  if (p.has('s') && COL[p.get('s')] !== undefined) {
    system = p.get('s');
    sysSelect.value = system;
  }
  rebuildValues();
  if (p.has('v') && [...valSelect.options].some(o => o.value === p.get('v'))) {
    valSelect.value = p.get('v');
  }
}

// ---------- Старт ----------
loadFromUrl();
if (valSelect.options.length === 0) rebuildValues();
calc();
