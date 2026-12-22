// ============================================================
// Размеры одежды и аксессуаров — каскад: тип → пол → система → размер.
// У каждого типа СВОЙ набор колонок (одежда: RU/EU/US/S-M-L/см;
// шапки/носки/перчатки — свои системы). Данные выверены по опорным точкам.
// Конверсия приблизительная — размеры плавают у брендов.
// ============================================================

const T_CL = {
  ru: {
    typeNames: { top: 'Верх', bottom: 'Низ', dress: 'Платья', skirt: 'Юбки', outer: 'Верхняя', socks: 'Носки', hat: 'Шапки', gloves: 'Перчатки', underwear: 'Трусы' },
    colLabels: {
      top: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват груди' },
      bottom: { ru: 'RU', eu: 'EU', us: 'US (W)', intl: 'S/M/L', cm: 'Обхват талии' },
      dress: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват груди' },
      skirt: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват бёдер' },
      outer: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват груди' },
      socks: { ru: 'Размер (см стопы)', shoe: 'Обувь EU', intl: 'S/M/L' },
      hat: { ru: 'RU (обхват см)', intl: 'S/M/L', inch: 'US/UK (дюймы)' },
      gloves: { ru: 'Размер', cm: 'Обхват ладони', intl: 'S/M/L' },
      underwear: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват бёдер' },
    },
    genderNames: { women: 'Женские', men: 'Мужские', kids: 'Детские' },
    yourSize: 'Ваш размер', fullTable: 'Полная таблица',
    tableLabel: (g, t) => `Таблица — ${g}, ${t}`,
    cmSuffix: ' см',
  },
  en: {
    typeNames: { top: 'Tops', bottom: 'Bottoms', dress: 'Dresses', skirt: 'Skirts', outer: 'Outerwear', socks: 'Socks', hat: 'Hats', gloves: 'Gloves', underwear: 'Underwear' },
    colLabels: {
      top: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Chest' },
      bottom: { ru: 'RU', eu: 'EU', us: 'US (W)', intl: 'S/M/L', cm: 'Waist' },
      dress: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Chest' },
      skirt: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Hips' },
      outer: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Chest' },
      socks: { ru: 'Size (foot, cm)', shoe: 'Shoe EU', intl: 'S/M/L' },
      hat: { ru: 'RU (circumference, cm)', intl: 'S/M/L', inch: 'US/UK (inches)' },
      gloves: { ru: 'Size', cm: 'Palm circumference', intl: 'S/M/L' },
      underwear: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Hips' },
    },
    genderNames: { women: "Women's", men: "Men's", kids: "Kids'" },
    yourSize: 'Your size', fullTable: 'Full table',
    tableLabel: (g, t) => `Table — ${g}, ${t}`,
    cmSuffix: ' cm',
  },
  es: {
    typeNames: { top: 'Parte superior', bottom: 'Parte inferior', dress: 'Vestidos', skirt: 'Faldas', outer: 'Abrigos', socks: 'Calcetines', hat: 'Gorros', gloves: 'Guantes', underwear: 'Ropa interior' },
    colLabels: {
      top: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Contorno de pecho' },
      bottom: { ru: 'RU', eu: 'EU', us: 'US (W)', intl: 'S/M/L', cm: 'Contorno de cintura' },
      dress: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Contorno de pecho' },
      skirt: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Contorno de cadera' },
      outer: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Contorno de pecho' },
      socks: { ru: 'Talla (pie, cm)', shoe: 'Calzado EU', intl: 'S/M/L' },
      hat: { ru: 'RU (contorno cm)', intl: 'S/M/L', inch: 'US/UK (pulgadas)' },
      gloves: { ru: 'Talla', cm: 'Contorno de la palma', intl: 'S/M/L' },
      underwear: { ru: 'RU', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Contorno de cadera' },
    },
    genderNames: { women: 'Mujer', men: 'Hombre', kids: 'Niños' },
    yourSize: 'Tu talla', fullTable: 'Tabla completa',
    tableLabel: (g, t) => `Tabla — ${g}, ${t}`,
    cmSuffix: ' cm',
  },
    uk: {
    typeNames: { top: 'Верх', bottom: 'Низ', dress: 'Сукні', skirt: 'Спідниці', outer: 'Верхній', socks: 'Шкарпетки', hat: 'Шапки', gloves: 'Рукавички', underwear: 'Труси' },
    colLabels: {
      top: { ru: 'UA', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват грудей' },
      bottom: { ru: 'UA', eu: 'EU', us: 'US (W)', intl: 'S/M/L', cm: 'Обхват талії' },
      dress: { ru: 'UA', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват грудей' },
      skirt: { ru: 'UA', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват стегон' },
      outer: { ru: 'UA', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват грудей' },
      socks: { ru: 'Розмір (см стопи)', shoe: 'Взуття EU', intl: 'S/M/L' },
      hat: { ru: 'UA (обхват, см)', intl: 'S/M/L', inch: 'US/UK (дюйми)' },
      gloves: { ru: 'Розмір', cm: 'Обхват долоні', intl: 'S/M/L' },
      underwear: { ru: 'UA', eu: 'EU', us: 'US', intl: 'S/M/L', cm: 'Обхват стегон' },
    },
    genderNames: { women: 'Жіночі', men: 'Чоловічі', kids: 'Дитячі' },
    yourSize: 'Ваш розмір', fullTable: 'Повна таблиця',
    tableLabel: (g, t) => `Таблиця — ${g}, ${t}`,
    cmSuffix: ' см',
  },
};
const L_CL = (typeof SOLVLY_LANG !== 'undefined' && T_CL[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_cl(key) {
  const v = T_CL[L_CL][key];
  return v !== undefined ? v : T_CL.ru[key];
}

const CLOTHES = {
  top: {
    icon: '👕',
    cols: ['ru', 'eu', 'us', 'intl', 'cm'],
    women: [
      [40,34,'0','XS',80],[42,36,'2','XS',84],[44,38,'4','S',88],[46,40,'6','S',92],
      [48,42,'8','M',96],[50,44,'10','M',100],[52,46,'12','L',104],[54,48,'14','L',108],
      [56,50,'16','XL',112],[58,52,'18','XL',116],[60,54,'20','XXL',120],
    ],
    men: [
      [44,44,34,'XS',88],[46,46,36,'S',92],[48,48,38,'S',96],[50,50,40,'M',100],
      [52,52,42,'L',104],[54,54,44,'L',108],[56,56,46,'XL',112],[58,58,48,'XXL',116],
      [60,60,50,'XXL',120],[62,62,52,'3XL',124],
    ],
    kids: [
      [98,98,'3','3T',98],[104,104,'4','4T',104],[110,110,'5','5',110],[116,116,'6','6',116],
      [122,122,'7','7',122],[128,128,'8','8',128],[134,134,'9','9',134],[140,140,'10','10',140],
      [146,146,'11','11',146],[152,152,'12','12',152],
    ],
  },
  bottom: {
    icon: '👖',
    cols: ['ru', 'eu', 'us', 'intl', 'cm'],
    women: [
      [40,34,25,'XS',62],[42,36,26,'XS',66],[44,38,27,'S',70],[46,40,28,'S',74],
      [48,42,29,'M',78],[50,44,30,'M',82],[52,46,31,'L',86],[54,48,32,'L',90],
      [56,50,33,'XL',94],[58,52,34,'XL',98],
    ],
    men: [
      [44,44,28,'XS',72],[46,46,30,'S',76],[48,48,31,'S',80],[50,50,32,'M',84],
      [52,52,34,'L',88],[54,54,36,'L',92],[56,56,38,'XL',96],[58,58,40,'XXL',100],
      [60,60,42,'XXL',104],
    ],
    kids: [
      [98,98,'3','3T',54],[104,104,'4','4T',55],[110,110,'5','5',56],[116,116,'6','6',57],
      [122,122,'7','7',58],[128,128,'8','8',60],[134,134,'9','9',62],[140,140,'10','10',64],
    ],
  },
  dress: {
    icon: '👗',
    cols: ['ru', 'eu', 'us', 'intl', 'cm'],
    women: [
      [40,34,'0','XS',80],[42,36,'2','XS',84],[44,38,'4','S',88],[46,40,'6','S',92],
      [48,42,'8','M',96],[50,44,'10','M',100],[52,46,'12','L',104],[54,48,'14','L',108],
      [56,50,'16','XL',112],[58,52,'18','XL',116],
    ],
  },
  skirt: {
    icon: '💃',
    cols: ['ru', 'eu', 'us', 'intl', 'cm'],
    women: [
      [40,34,'0','XS',88],[42,36,'2','XS',92],[44,38,'4','S',96],[46,40,'6','S',100],
      [48,42,'8','M',104],[50,44,'10','M',108],[52,46,'12','L',112],[54,48,'14','L',116],
      [56,50,'16','XL',120],
    ],
  },
  outer: {
    icon: '🧥',
    cols: ['ru', 'eu', 'us', 'intl', 'cm'],
    women: [
      [40,34,'0','XS',80],[42,36,'2','XS',84],[44,38,'4','S',88],[46,40,'6','S',92],
      [48,42,'8','M',96],[50,44,'10','M',100],[52,46,'12','L',104],[54,48,'14','L',108],
      [56,50,'16','XL',112],[58,52,'18','XL',116],
    ],
    men: [
      [44,44,34,'XS',88],[46,46,36,'S',92],[48,48,38,'S',96],[50,50,40,'M',100],
      [52,52,42,'L',104],[54,54,44,'L',108],[56,56,46,'XL',112],[58,58,48,'XXL',116],
      [60,60,50,'XXL',120],
    ],
    kids: [
      [98,98,'3','3T',98],[104,104,'4','4T',104],[110,110,'5','5',110],[116,116,'6','6',116],
      [122,122,'7','7',122],[128,128,'8','8',128],[134,134,'9','9',134],[140,140,'10','10',140],
    ],
  },
  socks: {
    icon: '🧦',
    cols: ['ru', 'shoe', 'intl'],
    women: [
      [21,'34-35','S'],[22,'35-36','S'],[23,'37-38','M'],[24,'38-39','M'],[25,'39-40','L'],[26,'40-41','L'],
    ],
    men: [
      [25,'39-40','M'],[26,'40-41','M'],[27,'41-43','L'],[28,'43-44','L'],[29,'44-46','XL'],[30,'46-47','XL'],
    ],
    kids: [
      [12,'19-21','—'],[14,'22-24','—'],[16,'25-27','—'],[18,'28-30','—'],[20,'31-33','—'],[22,'34-36','—'],
    ],
  },
  hat: {
    icon: '🧢',
    cols: ['ru', 'intl', 'inch'],
    women: [
      [54,'XS','6¾'],[55,'S','6⅞'],[56,'S','7'],[57,'M','7⅛'],
      [58,'M','7¼'],[59,'L','7⅜'],[60,'L','7½'],[61,'XL','7⅝'],
    ],
    men: [
      [55,'S','6⅞'],[56,'S','7'],[57,'M','7⅛'],[58,'M','7¼'],
      [59,'L','7⅜'],[60,'L','7½'],[61,'XL','7⅝'],[62,'XL','7¾'],[63,'XXL','7⅞'],
    ],
    kids: [
      [47,'—','—'],[49,'—','—'],[51,'—','—'],[53,'—','—'],[55,'—','—'],
    ],
  },
  gloves: {
    icon: '🧤',
    cols: ['ru', 'cm', 'intl'],
    women: [
      [6,16,'XS'],[6.5,17,'S'],[7,18,'S'],[7.5,20,'M'],[8,21,'L'],
    ],
    men: [
      [8,21,'S'],[8.5,23,'M'],[9,24,'L'],[9.5,26,'L'],[10,27,'XL'],[10.5,28,'XL'],
    ],
  },
  underwear: {
    icon: '🩲',
    cols: ['ru', 'eu', 'us', 'intl', 'cm'],
    women: [
      [40,34,'0','XS',88],[42,36,'2','XS',92],[44,38,'4','S',96],[46,40,'6','S',100],
      [48,42,'8','M',104],[50,44,'10','M',108],[52,46,'12','L',112],[54,48,'14','L',116],
    ],
    men: [
      [44,44,'S','S',88],[46,46,'S','S',92],[48,48,'M','M',96],[50,50,'L','L',100],
      [52,52,'L','L',104],[54,54,'XL','XL',108],[56,56,'XXL','XXL',112],
    ],
  },
};

const GENDER_ORDER = ['women', 'men', 'kids'];

let type = 'top';
let gender = 'women';
let system = 'ru';
let matchIdx = -1;

const typesEl   = document.getElementById('cl-types');
const gendersEl = document.getElementById('cl-genders');
const sysSelect = document.getElementById('cl-system');
const valSelect = document.getElementById('cl-value');
const measureLabel = document.getElementById('measure-label');
const resultEl  = document.getElementById('cl-result');
const cardsEl   = document.getElementById('result-cards');
const tableWrap = document.getElementById('table-wrap');
const tableLabel= document.getElementById('table-label');

// ---------- Типы ----------
typesEl.innerHTML = Object.entries(CLOTHES).map(([id, t]) =>
  `<button class="cl-type ${id === type ? 'active' : ''}" data-type="${id}">
     <span class="cl-type-icon">${t.icon}</span>${t_cl('typeNames')[id]}
   </button>`
).join('');
typesEl.querySelectorAll('.cl-type').forEach(btn => {
  btn.addEventListener('click', () => {
    type = btn.dataset.type;
    typesEl.querySelectorAll('.cl-type').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    rebuildGenders();
    rebuildSystems();
    rebuildValues();
    calc();
  });
});

// ---------- Пол ----------
function rebuildGenders() {
  const avail = GENDER_ORDER.filter(g => CLOTHES[type][g]);
  if (!avail.includes(gender)) gender = avail[0];
  gendersEl.innerHTML = avail.map(g =>
    `<button class="cl-gender ${g === gender ? 'active' : ''}" data-gender="${g}">${t_cl('genderNames')[g]}</button>`
  ).join('');
  gendersEl.querySelectorAll('.cl-gender').forEach(btn => {
    btn.addEventListener('click', () => {
      gender = btn.dataset.gender;
      gendersEl.querySelectorAll('.cl-gender').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      rebuildValues();
      calc();
    });
  });
}

// ---------- Системы (колонки типа) ----------
function rebuildSystems() {
  const cols = CLOTHES[type].cols;
  if (!cols.includes(system)) system = cols[0];
  sysSelect.innerHTML = cols.map(c =>
    `<option value="${c}">${t_cl('colLabels')[type][c]}</option>`
  ).join('');
  sysSelect.value = system;
}

// ---------- Значения ----------
function rebuildValues() {
  const table = CLOTHES[type][gender];
  const col = CLOTHES[type].cols.indexOf(system);
  const prev = valSelect.value;
  const seen = new Set();
  valSelect.innerHTML = table.map((row) => {
    const v = row[col];
    if (seen.has(String(v))) return '';
    seen.add(String(v));
    return `<option value="${v}">${v}</option>`;
  }).join('');
  if ([...valSelect.options].some(o => o.value === prev)) valSelect.value = prev;
  else valSelect.selectedIndex = Math.floor(valSelect.options.length / 2);
  measureLabel.textContent = t_cl('yourSize');
}

sysSelect.addEventListener('change', () => { system = sysSelect.value; rebuildValues(); calc(); });
valSelect.addEventListener('change', calc);

// ---------- Расчёт ----------
function calc() {
  const t = CLOTHES[type];
  const table = t[gender];
  const col = t.cols.indexOf(system);
  const val = valSelect.value;

  matchIdx = table.findIndex(row => String(row[col]) === String(val));
  if (matchIdx === -1) { resultEl.classList.remove('show'); renderTable(); return; }

  const row = table[matchIdx];
  resultEl.classList.add('show');
  cardsEl.innerHTML = t.cols.map((c, idx) => {
    const isActive = c === system;
    return `
      <div class="cl-card ${isActive ? 'accent' : ''}">
        <div class="cl-card-label">${t_cl('colLabels')[type][c]}</div>
        <div class="cl-card-value">${row[idx]}</div>
      </div>`;
  }).join('');

  renderTable();
  syncUrl();
}

// ---------- Таблица ----------
function renderTable() {
  const t = CLOTHES[type];
  const table = t[gender];
  tableLabel.textContent = t_cl('tableLabel')(t_cl('genderNames')[gender].toLowerCase(), t_cl('typeNames')[type].toLowerCase());

  tableWrap.innerHTML = `
    <table class="cl-table">
      <thead>
        <tr>${t.cols.map(c => `<th>${t_cl('colLabels')[type][c]}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${table.map((row, i) => `
          <tr class="${i === matchIdx ? 'is-match' : ''}">
            ${t.cols.map((c, ci) => `<td>${row[ci]}${c === 'cm' ? t_cl('cmSuffix') : ''}</td>`).join('')}
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// ---------- URL ----------
function syncUrl() {
  const p = new URLSearchParams();
  p.set('t', type); p.set('g', gender); p.set('s', system); p.set('v', valSelect.value);
  history.replaceState(null, '', '?' + p.toString());
}
function loadFromUrl() {
  const p = new URLSearchParams(location.search);
  if (p.has('t') && CLOTHES[p.get('t')]) type = p.get('t');
  typesEl.querySelectorAll('.cl-type').forEach(b => b.classList.toggle('active', b.dataset.type === type));
  rebuildGenders();
  if (p.has('g') && CLOTHES[type][p.get('g')]) {
    gender = p.get('g');
    gendersEl.querySelectorAll('.cl-gender').forEach(b => b.classList.toggle('active', b.dataset.gender === gender));
  }
  rebuildSystems();
  if (p.has('s') && CLOTHES[type].cols.includes(p.get('s'))) { system = p.get('s'); sysSelect.value = system; }
  rebuildValues();
  if (p.has('v') && [...valSelect.options].some(o => o.value === p.get('v'))) valSelect.value = p.get('v');
}

// ---------- Старт ----------
rebuildGenders();
rebuildSystems();
loadFromUrl();
if (valSelect.options.length === 0) rebuildValues();
calc();
