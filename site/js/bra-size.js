// ============================================================
// Размер бюстгальтера — 2 режима:
//  1) по замерам (обхват под грудью + обхват груди) → размер RU/EU + US/UK/FR
//  2) перевод готового размера (пояс + чашка EU) в другие системы
// Система RU/EU единая (принята в РФ, РБ, Европе). Данные выверены.
// ============================================================

// Чашка по разнице (обхват груди − обхват под грудью), см
const CUPS = [
  [0, 11, 'AA'], [12, 13, 'A'], [14, 15, 'B'], [16, 17, 'C'], [18, 19, 'D'],
  [20, 21, 'E'], [22, 23, 'F'], [24, 25, 'G'], [26, 27, 'H'], [28, 99, 'I'],
];

// Перевод чашки EU → US / UK / FR
const CUP_MAP = {
  'AA': { us: 'AA', uk: 'AA', fr: 'AA' },
  'A':  { us: 'A',  uk: 'A',  fr: 'A' },
  'B':  { us: 'B',  uk: 'B',  fr: 'B' },
  'C':  { us: 'C',  uk: 'C',  fr: 'C' },
  'D':  { us: 'D',  uk: 'D',  fr: 'D' },
  'E':  { us: 'DD', uk: 'DD', fr: 'E' },
  'F':  { us: 'DDD',uk: 'E',  fr: 'F' },
  'G':  { us: 'G',  uk: 'F',  fr: 'G' },
  'H':  { us: 'H',  uk: 'FF', fr: 'H' },
  'I':  { us: 'I',  uk: 'G',  fr: 'I' },
};

const BANDS = [65, 70, 75, 80, 85, 90, 95, 100];
const CUP_LETTERS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

const T_BRA = {
  ru: {
    bustError: 'Обхват груди должен быть больше обхвата под грудью',
    measureSub: (under, bust, diff) => `Под грудью ${under} см, по груди ${bust} см (разница ${diff} см)`,
    convertSub: 'Перевод указанного размера в другие системы',
  },
  en: {
    bustError: 'Bust measurement must be greater than the band measurement',
    measureSub: (under, bust, diff) => `Band ${under} cm, bust ${bust} cm (difference ${diff} cm)`,
    convertSub: 'Converting the given size to other systems',
  },
  es: {
    bustError: 'El contorno de busto debe ser mayor que el contorno bajo el busto',
    measureSub: (under, bust, diff) => `Bajo el busto ${under} cm, contorno de busto ${bust} cm (diferencia ${diff} cm)`,
    convertSub: 'Conversión de la talla indicada a otros sistemas',
  },
    uk: {
    bustError: 'Обхват грудей має бути більшим за обхват під грудьми',
    measureSub: (under, bust, diff) => `Під грудьми ${under} см, по грудях ${bust} см (різниця ${diff} см)`,
    convertSub: 'Переведення вказаного розміру в інші системи',
  },
};
const L_BRA = (typeof SOLVLY_LANG !== 'undefined' && T_BRA[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_bra(key) {
  const v = T_BRA[L_BRA][key];
  return v !== undefined ? v : T_BRA.ru[key];
}

let mode = 'measure';   // 'measure' | 'convert'

// DOM
const modeTabs   = document.querySelectorAll('.vat-mode-tab');
const measureBox = document.getElementById('measure-box');
const convertBox = document.getElementById('convert-box');
const elUnder    = document.getElementById('bra-under');
const elBust     = document.getElementById('bra-bust');
const elBand     = document.getElementById('bra-band');
const elCup      = document.getElementById('bra-cup');
const resultEl   = document.getElementById('bra-result');
const mainSize   = document.getElementById('main-size');
const mainSub    = document.getElementById('main-sub');
const cardsEl    = document.getElementById('bra-cards');

// ---------- Режим ----------
modeTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    modeTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    measureBox.style.display = mode === 'measure' ? '' : 'none';
    convertBox.style.display = mode === 'convert' ? '' : 'none';
    calc();
  });
});

// ---------- Заполнение select для режима перевода ----------
elBand.innerHTML = BANDS.map(b => `<option value="${b}">${b}</option>`).join('');
elCup.innerHTML = CUP_LETTERS.map(c => `<option value="${c}">${c}</option>`).join('');
elBand.value = '75';
elCup.value = 'B';

// ---------- Слушатели ----------
[elUnder, elBust].forEach(el => el.addEventListener('input', calc));
[elBand, elCup].forEach(el => el.addEventListener('change', calc));

// ---------- Расчёт ----------
function calc() {
  let band, cup;

  if (mode === 'measure') {
    const under = parseFloat(elUnder.value);
    const bust = parseFloat(elBust.value);
    if (!under || !bust || under <= 0 || bust <= 0) { resultEl.classList.remove('show'); return; }
    if (bust < under) { showResultError(t_bra('bustError')); return; }

    band = Math.round(under / 5) * 5;
    const diff = Math.round(bust - under);
    cup = cupFromDiff(diff);
    mainSub.textContent = t_bra('measureSub')(under, bust, diff);
  } else {
    band = parseInt(elBand.value);
    cup = elCup.value;
    mainSub.textContent = t_bra('convertSub');
  }

  render(band, cup);
}

function cupFromDiff(diff) {
  for (const [lo, hi, c] of CUPS) if (diff >= lo && diff <= hi) return c;
  return diff < 11 ? 'AA' : 'I';
}

function render(band, cup) {
  resultEl.classList.add('show');
  mainSize.textContent = `${band}${cup}`;

  const map = CUP_MAP[cup] || { us: cup, uk: cup, fr: cup };
  const usBand = (band - 65) / 5 * 2 + 30;   // EU65=30", шаг 2"
  const frBand = band + 15;

  const systems = [
    { label: (typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk') ? 'UA / EU' : 'RU / EU', value: `${band}${cup}`, accent: true },
    { label: 'US', value: `${usBand}${map.us}` },
    { label: 'UK', value: `${usBand}${map.uk}` },
    { label: 'FR', value: `${frBand}${map.fr}` },
  ];

  cardsEl.innerHTML = systems.map(s => `
    <div class="bra-card ${s.accent ? 'accent' : ''}">
      <div class="bra-card-label">${s.label}</div>
      <div class="bra-card-value">${s.value}</div>
    </div>`).join('');

  syncUrl(band, cup);
}

function showResultError(msg) {
  resultEl.classList.add('show');
  mainSize.textContent = '—';
  mainSub.textContent = msg;
  cardsEl.innerHTML = '';
}

// ---------- URL ----------
function syncUrl(band, cup) {
  if (mode !== 'measure') return;
  const p = new URLSearchParams();
  p.set('u', elUnder.value); p.set('b', elBust.value);
  history.replaceState(null, '', '?' + p.toString());
}
function loadFromUrl() {
  const p = new URLSearchParams(location.search);
  if (p.has('u')) elUnder.value = p.get('u');
  if (p.has('b')) elBust.value = p.get('b');
}

// ---------- Старт ----------
loadFromUrl();
calc();
