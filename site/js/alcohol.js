// ============================================================
// Алко-конвертер — перевод напитков через чистый алкоголь.
// Логика простая и «этикеточная»: объём × (% / 100) = мл чистого спирта.
// Дальше этот спирт раскладываем по крепости каждого напитка:
//   объём_напитка = чистый_спирт / (крепость / 100)
// Никакой химии/плотности — всё в мл/л, как на этикетке.
// ============================================================

const T_ALC = {
  ru: {
    locale: 'ru-RU',
    drinkNames: { beer: 'Пиво', beer_str: 'Крепкое пиво', cider: 'Сидр', wine: 'Вино', champagne: 'Шампанское', fort_wine: 'Креплёное вино', liqueur: 'Ликёр', vodka: 'Водка', whiskey: 'Виски', rum: 'Ром', cognac: 'Коньяк', tequila: 'Текила', gin: 'Джин', absinthe: 'Абсент', spirit: 'Спирт' },
    presets: ['🍺 Банка пива 0.5', '🍺 Бутылка 0.33', '🍷 Бокал вина 150', '🍷 Бутылка вина 0.75', '🥂 Шампанское 0.75', '🍾 Бутылка водки 0.5', '🥃 Рюмка водки 50', '🥃 Виски 50'],
    pureAlcohol: (ml) => `Чистого спирта: <strong>${ml} мл</strong>`,
    summary: (doses, vol, abv) => `≈ ${doses} станд. дозы алкоголя · из ${vol} мл напитка крепостью ${abv}%`,
    editAbv: 'Изменить крепость',
    ml: 'мл', l: 'л',
  },
  en: {
    locale: 'en-US',
    drinkNames: { beer: 'Beer', beer_str: 'Strong beer', cider: 'Cider', wine: 'Wine', champagne: 'Champagne', fort_wine: 'Fortified wine', liqueur: 'Liqueur', vodka: 'Vodka', whiskey: 'Whiskey', rum: 'Rum', cognac: 'Cognac', tequila: 'Tequila', gin: 'Gin', absinthe: 'Absinthe', spirit: 'Pure alcohol' },
    presets: ['🍺 Can of beer 500 mL', '🍺 Bottle 330 mL', '🍷 Glass of wine 150 mL', '🍷 Bottle of wine 750 mL', '🥂 Champagne 750 mL', '🍾 Bottle of vodka 500 mL', '🥃 Shot of vodka 50 mL', '🥃 Whiskey 50 mL'],
    pureAlcohol: (ml) => `Pure alcohol: <strong>${ml} mL</strong>`,
    summary: (doses, vol, abv) => `≈ ${doses} standard drinks · from ${vol} mL of a ${abv}% drink`,
    editAbv: 'Edit ABV',
    ml: 'mL', l: 'L',
  },
  es: {
    locale: 'es-ES',
    drinkNames: { beer: 'Cerveza', beer_str: 'Cerveza fuerte', cider: 'Sidra', wine: 'Vino', champagne: 'Champán', fort_wine: 'Vino generoso', liqueur: 'Licor', vodka: 'Vodka', whiskey: 'Whisky', rum: 'Ron', cognac: 'Coñac', tequila: 'Tequila', gin: 'Ginebra', absinthe: 'Absenta', spirit: 'Alcohol puro' },
    presets: ['🍺 Lata de cerveza 0.5', '🍺 Botella 0.33', '🍷 Copa de vino 150', '🍷 Botella de vino 0.75', '🥂 Champán 0.75', '🍾 Botella de vodka 0.5', '🥃 Chupito de vodka 50', '🥃 Whisky 50'],
    pureAlcohol: (ml) => `Alcohol puro: <strong>${ml} mL</strong>`,
    summary: (doses, vol, abv) => `≈ ${doses} dosis estándar de alcohol · de ${vol} mL de bebida al ${abv}%`,
    editAbv: 'Editar graduación',
    ml: 'mL', l: 'L',
  },
    uk: {
    locale: 'uk-UA',
    drinkNames: { beer: 'Пиво', beer_str: 'Міцне пиво', cider: 'Сидр', wine: 'Вино', champagne: 'Шампанське', fort_wine: 'Кріплене вино', liqueur: 'Лікер', vodka: 'Горілка', whiskey: 'Віскі', rum: 'Ром', cognac: 'Коньяк', tequila: 'Текіла', gin: 'Джин', absinthe: 'Абсент', spirit: 'Спирт' },
    presets: ['🍺 Банка пива 0.5', '🍺 Пляшка 0.33', '🍷 Келих вина 150', '🍷 Пляшка вина 0.75', '🥂 Шампанське 0.75', '🍾 Пляшка горілки 0.5', '🥃 Чарка горілки 50', '🥃 Віскі 50'],
    pureAlcohol: (ml) => `Чистого спирту: <strong>${ml} мл</strong>`,
    summary: (doses, vol, abv) => `≈ ${doses} станд. дози алкоголю · з ${vol} мл напою міцністю ${abv}%`,
    editAbv: 'Змінити міцність',
    ml: 'мл', l: 'л',
  },
};
const L_ALC = (typeof SOLVLY_LANG !== 'undefined' && T_ALC[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_alc(key) {
  const v = T_ALC[L_ALC][key];
  return v !== undefined ? v : T_ALC.ru[key];
}

// Справочник напитков: типичная крепость (можно менять в интерфейсе)
const DRINKS = [
  { id: 'beer',       icon: '🍺', abv: 5 },
  { id: 'beer_str',   icon: '🍺', abv: 8 },
  { id: 'cider',      icon: '🍏', abv: 5 },
  { id: 'wine',       icon: '🍷', abv: 12 },
  { id: 'champagne',  icon: '🥂', abv: 12 },
  { id: 'fort_wine',  icon: '🍷', abv: 18 },
  { id: 'liqueur',    icon: '🍷', abv: 25 },
  { id: 'vodka',      icon: '🥛', abv: 40 },
  { id: 'whiskey',    icon: '🥃', abv: 40 },
  { id: 'rum',        icon: '🥃', abv: 40 },
  { id: 'cognac',     icon: '🥃', abv: 40 },
  { id: 'tequila',    icon: '🥛', abv: 38 },
  { id: 'gin',        icon: '🥛', abv: 43 },
  { id: 'absinthe',   icon: '🧪', abv: 70 },
  { id: 'spirit',     icon: '⚗️', abv: 95 },
];

// Пресеты для быстрого ввода (объём в мл + напиток-источник)
const PRESETS = [
  { vol: 500, drinkId: 'beer' },
  { vol: 330, drinkId: 'beer' },
  { vol: 150, drinkId: 'wine' },
  { vol: 750, drinkId: 'wine' },
  { vol: 750, drinkId: 'champagne' },
  { vol: 500, drinkId: 'vodka' },
  { vol: 50, drinkId: 'vodka' },
  { vol: 50, drinkId: 'whiskey' },
];

// текущие крепости (копия, чтобы правки не портили справочник)
const abvMap = {};
DRINKS.forEach(d => abvMap[d.id] = d.abv);

let sourceId = 'beer';   // какой напиток «во вводе» (для подсветки)

// DOM
const elVol   = document.getElementById('alc-vol');
const elAbv   = document.getElementById('alc-abv');
const presetsEl = document.getElementById('presets');
const summaryEl = document.getElementById('summary');
const sumMain   = document.getElementById('sum-main');
const sumSub    = document.getElementById('sum-sub');
const gridEl    = document.getElementById('drinks-grid');
const toast     = document.getElementById('toast');

// ---------- Пресеты ----------
presetsEl.innerHTML = PRESETS.map((p, i) =>
  `<button class="alc-preset" data-i="${i}">${t_alc('presets')[i]}</button>`
).join('');
presetsEl.querySelectorAll('.alc-preset').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = PRESETS[+btn.dataset.i];
    elVol.value = p.vol;
    elAbv.value = abvMap[p.drinkId];
    sourceId = p.drinkId;
    presetsEl.querySelectorAll('.alc-preset').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    calc();
  });
});

// ---------- Ввод ----------
[elVol, elAbv].forEach(el => el.addEventListener('input', () => {
  // ручной ввод сбрасывает выделение пресета и источник
  presetsEl.querySelectorAll('.alc-preset').forEach(b => b.classList.remove('active'));
  sourceId = detectSource();
  calc();
}));

// пытаемся угадать напиток-источник по введённой крепости (для подсветки)
function detectSource() {
  const abv = parseFloat(elAbv.value);
  if (!abv) return null;
  let best = null, diff = 1e9;
  DRINKS.forEach(d => {
    const dd = Math.abs(abvMap[d.id] - abv);
    if (dd < diff) { diff = dd; best = d.id; }
  });
  return diff <= 1.5 ? best : null;   // только если крепость почти совпала
}

// ---------- Расчёт ----------
function calc() {
  const vol = parseFloat(elVol.value);
  const abv = parseFloat(elAbv.value);

  if (!vol || !abv || vol <= 0 || abv <= 0) {
    summaryEl.classList.remove('show');
    gridEl.innerHTML = '';
    return;
  }

  // чистый спирт (мл)
  const pureMl = vol * (abv / 100);

  // сводка
  summaryEl.classList.add('show');
  sumMain.innerHTML = t_alc('pureAlcohol')(fmt(pureMl));
  // «стандартных доз» — по РФ ~ 10 г этанола ≈ 12.7 мл. Дадим справочно.
  const drinks = pureMl / 12.7;
  sumSub.textContent = t_alc('summary')(fmt(drinks, 1), fmt(vol), fmt(abv));

  renderGrid(pureMl);
  syncUrl(vol, abv);
}

function renderGrid(pureMl) {
  gridEl.innerHTML = DRINKS.map(d => {
    const abvNow = abvMap[d.id];
    const eqVol = pureMl / (abvNow / 100);   // объём этого напитка с тем же спиртом
    const isSrc = d.id === sourceId;
    return `
      <div class="alc-drink ${isSrc ? 'is-source' : ''}">
        <div class="alc-drink-icon">${d.icon}</div>
        <div class="alc-drink-body">
          <div class="alc-drink-name">
            ${t_alc('drinkNames')[d.id]}
            <span class="alc-drink-abv" data-id="${d.id}" title="${t_alc('editAbv')}">${fmt(abvNow)}%</span>
          </div>
          <div class="alc-drink-value">${fmtVol(eqVol)}</div>
        </div>
      </div>`;
  }).join('');

  // редактирование крепости по клику на бейдж
  gridEl.querySelectorAll('.alc-drink-abv').forEach(span => {
    span.addEventListener('click', () => editAbv(span));
  });
}

// ---------- Редактор крепости ----------
function editAbv(span) {
  const id = span.dataset.id;
  const cur = abvMap[id];
  const input = document.createElement('input');
  input.type = 'number';
  input.className = 'alc-abv-edit';
  input.value = cur;
  input.min = '0.1'; input.max = '96'; input.step = '0.5';
  span.replaceWith(input);
  input.focus();
  input.select();

  const commit = () => {
    let v = parseFloat(input.value);
    if (!v || v <= 0) v = cur;
    if (v > 96) v = 96;
    abvMap[id] = v;
    calc();   // перерисует грид целиком (span вернётся)
  };
  input.addEventListener('blur', commit);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') { input.value = cur; input.blur(); }
  });
}

// ---------- Форматирование ----------
function fmt(n, dec) {
  if (dec === undefined) dec = n < 10 ? 1 : 0;
  return n.toLocaleString(t_alc('locale'), { maximumFractionDigits: dec, minimumFractionDigits: 0 });
}

// объём: мл до 1000, дальше литры
function fmtVol(ml) {
  if (ml < 1000) return `${fmt(ml)}<small>${t_alc('ml')}</small>`;
  return `${fmt(ml / 1000, 2)}<small>${t_alc('l')}</small>`;
}

// ---------- URL share ----------
function syncUrl(vol, abv) {
  const params = new URLSearchParams();
  params.set('v', vol);
  params.set('a', abv);
  history.replaceState(null, '', '?' + params.toString());
}

function loadFromUrl() {
  const p = new URLSearchParams(location.search);
  if (p.has('v')) elVol.value = p.get('v');
  if (p.has('a')) elAbv.value = p.get('a');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ---------- Старт ----------
loadFromUrl();
if (!elVol.value) { elVol.value = 500; elAbv.value = 5; sourceId = 'beer'; }
else sourceId = detectSource();
calc();
