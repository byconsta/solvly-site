const T_DD = {
  ru: {
    locale: 'ru-RU',
    errBothDates: 'Укажите обе даты (год от 1900 до 2200)',
    errBirthAfter: 'Дата рождения позже даты расчёта',
    errAddAmount: 'Укажите сколько прибавить или отнять',
    errBaseDate: 'Укажите исходную дату (год от 1900 до 2200)',
    errWorkdaysLimit: 'Для режима рабочих дней укажите не больше 20 000 дней',
    day: (n) => plural(n, 'день', 'дня', 'дней'),
    year: (n) => plural(n, 'год', 'года', 'лет'),
    month: (n) => plural(n, 'месяц', 'месяца', 'месяцев'),
    fullWeeks: 'полных недель',
    workdaysLabel: 'рабочих дней',
    hours: 'часов',
    minutes: 'минут',
    calendarLabel: (s) => `Календарно: ${s}`,
    exact: (y, m, d) => `Точно: ${y}, ${m}, ${d}`,
    daysLived: 'дней прожито',
    monthsLabel: 'месяцев',
    weeksLabel: 'недель',
    daysToBday: 'дней до ДР',
    bornOn: (wd, date) => `Родился(ась) в ${wd} · ${date}`,
    through: 'через',
    agoBy: 'назад на',
    onlyWorkdays: ' (только рабочие)',
    from: (date) => `от ${date}`,
  },
  en: {
    locale: 'en-US',
    errBothDates: 'Please enter both dates (year between 1900 and 2200)',
    errBirthAfter: 'Birth date is after the calculation date',
    errAddAmount: 'Please enter how much to add or subtract',
    errBaseDate: 'Please enter the starting date (year between 1900 and 2200)',
    errWorkdaysLimit: 'For workdays-only mode, enter no more than 20,000 days',
    day: (n) => n === 1 ? 'day' : 'days',
    year: (n) => n === 1 ? 'year' : 'years',
    month: (n) => n === 1 ? 'month' : 'months',
    fullWeeks: 'full weeks',
    workdaysLabel: 'workdays',
    hours: 'hours',
    minutes: 'minutes',
    calendarLabel: (s) => `Calendar time: ${s}`,
    exact: (y, m, d) => `Exactly: ${y}, ${m}, ${d}`,
    daysLived: 'days lived',
    monthsLabel: 'months',
    weeksLabel: 'weeks',
    daysToBday: 'days to birthday',
    bornOn: (wd, date) => `Born on a ${wd} · ${date}`,
    through: 'in',
    agoBy: 'back by',
    onlyWorkdays: ' (workdays only)',
    from: (date) => `from ${date}`,
  },
  es: {
    locale: 'es-ES',
    errBothDates: 'Indica ambas fechas (año entre 1900 y 2200)',
    errBirthAfter: 'La fecha de nacimiento es posterior a la fecha de cálculo',
    errAddAmount: 'Indica cuánto sumar o restar',
    errBaseDate: 'Indica la fecha de partida (año entre 1900 y 2200)',
    errWorkdaysLimit: 'Para el modo de días laborables, indica un máximo de 20.000 días',
    day: (n) => n === 1 ? 'día' : 'días',
    year: (n) => n === 1 ? 'año' : 'años',
    month: (n) => n === 1 ? 'mes' : 'meses',
    fullWeeks: 'semanas completas',
    workdaysLabel: 'días laborables',
    hours: 'horas',
    minutes: 'minutos',
    calendarLabel: (s) => `En calendario: ${s}`,
    exact: (y, m, d) => `Exacto: ${y}, ${m}, ${d}`,
    daysLived: 'días vividos',
    monthsLabel: 'meses',
    weeksLabel: 'semanas',
    daysToBday: 'días para el cumpleaños',
    bornOn: (wd, date) => `Naciste en ${wd} · ${date}`,
    through: 'dentro de',
    agoBy: 'hace',
    onlyWorkdays: ' (solo laborables)',
    from: (date) => `desde ${date}`,
  },
    uk: {
    locale: 'uk-UA',
    errBothDates: 'Вкажіть обидві дати (рік від 1900 до 2200)',
    errBirthAfter: 'Дата народження пізніша за дату розрахунку',
    errAddAmount: 'Вкажіть, скільки додати чи відняти',
    errBaseDate: 'Вкажіть вихідну дату (рік від 1900 до 2200)',
    errWorkdaysLimit: 'Для режиму робочих днів вкажіть не більше 20 000 днів',
    day: (n) => plural(n, 'день', 'дні', 'днів'),
    year: (n) => plural(n, 'рік', 'роки', 'років'),
    month: (n) => plural(n, 'місяць', 'місяці', 'місяців'),
    fullWeeks: 'повних тижнів',
    workdaysLabel: 'робочих днів',
    hours: 'годин',
    minutes: 'хвилин',
    calendarLabel: (s) => `Календарно: ${s}`,
    exact: (y, m, d) => `Точно: ${y}, ${m}, ${d}`,
    daysLived: 'днів прожито',
    monthsLabel: 'місяців',
    weeksLabel: 'тижнів',
    daysToBday: 'днів до дня народження',
    bornOn: (wd, date) => `Народився(лась) у ${wd} · ${date}`,
    through: 'через',
    agoBy: 'раніше на',
    onlyWorkdays: ' (лише робочі)',
    from: (date) => `від ${date}`,
  },
};
const L_DD = (typeof SOLVLY_LANG !== 'undefined' && T_DD[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_dd(key) {
  const v = T_DD[L_DD][key];
  return v !== undefined ? v : T_DD.ru[key];
}

const toast = document.getElementById('toast');
let mode = 'diff';

// Переключение режимов
document.querySelectorAll('.vat-mode-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vat-mode-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.dd-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    mode = btn.dataset.mode;
    document.getElementById('panel-' + mode).classList.add('active');
  });
});

// ============================================================
// Helpers
// ============================================================
const MS_DAY = 86400000;

function parseDate(str) {
  if (!str) return null;
  const [y, m, d] = str.split('-').map(Number);
  // Отсекаем нереальные годы (браузер позволяет ввести 199880)
  if (!y || y < 1900 || y > 2200) return null;
  const dt = new Date(y, m - 1, d);
  return isNaN(dt) ? null : dt;
}

function fmtDate(d) {
  return d.toLocaleDateString(t_dd('locale'), { day:'2-digit', month:'long', year:'numeric' });
}

function weekdayName(d) {
  return d.toLocaleDateString(t_dd('locale'), { weekday: 'long' });
}

function plural(n, one, few, many) {
  const a = Math.abs(n), m10 = a % 10, m100 = a % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

// Календарная разница: годы, месяцы, дни
function calendarDiff(from, to) {
  let y = to.getFullYear() - from.getFullYear();
  let m = to.getMonth() - from.getMonth();
  let d = to.getDate() - from.getDate();

  if (d < 0) {
    m--;
    // Занимаем дни у месяца, в котором находится `from`
    d += new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate();
  }
  if (m < 0) { y--; m += 12; }
  return { years: y, months: m, days: d };
}

// Рабочие дни между датами (пн–пт) — без перебора, за O(1)
function countWorkdays(from, to) {
  const totalDays = Math.round((to - from) / MS_DAY);
  if (totalDays <= 0) return 0;

  const fullWeeks = Math.floor(totalDays / 7);
  let count = fullWeeks * 5;

  // Остаток дней, идём от `from`
  let rest = totalDays % 7;
  let wd = from.getDay();
  while (rest > 0) {
    if (wd !== 0 && wd !== 6) count++;
    wd = (wd + 1) % 7;
    rest--;
  }
  return count;
}

function card(value, label, accent) {
  return `<div class="dd-card${accent ? ' accent' : ''}">
    <div class="dd-card-num">${value}</div>
    <div class="dd-card-label">${label}</div>
  </div>`;
}

function errorBox(msg) {
  return `<div class="dd-error">${msg}</div>`;
}

// ============================================================
// РЕЖИМ: РАЗНИЦА ДАТ
// ============================================================
function calcDiff() {
  const from = parseDate(document.getElementById('diff-from').value);
  const to   = parseDate(document.getElementById('diff-to').value);
  const box  = document.getElementById('diff-result');
  const inclusive = document.getElementById('diff-inclusive').checked;

  if (!from || !to) { box.innerHTML = errorBox(t_dd('errBothDates')); return; }

  const [a, b] = from <= to ? [from, to] : [to, from];
  let totalDays = Math.round((b - a) / MS_DAY);
  if (inclusive) totalDays += 1;

  const cal = calendarDiff(a, b);
  const workdays = countWorkdays(a, b) + (inclusive && ![0,6].includes(b.getDay()) ? 1 : 0);

  const partsCal = [];
  if (cal.years)  partsCal.push(`${cal.years} ${t_dd('year')(cal.years)}`);
  if (cal.months) partsCal.push(`${cal.months} ${t_dd('month')(cal.months)}`);
  if (cal.days)   partsCal.push(`${cal.days} ${t_dd('day')(cal.days)}`);

  box.innerHTML = `
    <div class="dd-hero">
      <div class="dd-hero-num">${totalDays.toLocaleString(t_dd('locale'))}</div>
      <div class="dd-hero-label">${t_dd('day')(totalDays)}</div>
    </div>
    ${partsCal.length ? `<div class="dd-note">${t_dd('calendarLabel')(partsCal.join(', '))}</div>` : ''}
    <div class="dd-cards">
      ${card(Math.floor(totalDays / 7).toLocaleString(t_dd('locale')), t_dd('fullWeeks'))}
      ${card(workdays.toLocaleString(t_dd('locale')), t_dd('workdaysLabel'), true)}
      ${card((totalDays * 24).toLocaleString(t_dd('locale')), t_dd('hours'))}
      ${card((totalDays * 1440).toLocaleString(t_dd('locale')), t_dd('minutes'))}
    </div>
    <div class="dd-range">
      ${fmtDate(a)} → ${fmtDate(b)}
    </div>`;
}

// ============================================================
// РЕЖИМ: ВОЗРАСТ
// ============================================================
function calcAge() {
  const birth = parseDate(document.getElementById('age-birth').value);
  const on    = parseDate(document.getElementById('age-on').value);
  const box   = document.getElementById('age-result');

  if (!birth || !on) { box.innerHTML = errorBox(t_dd('errBothDates')); return; }
  if (birth > on) { box.innerHTML = errorBox(t_dd('errBirthAfter')); return; }

  const cal = calendarDiff(birth, on);
  const totalDays = Math.round((on - birth) / MS_DAY);

  // Следующий день рождения
  let next = new Date(on.getFullYear(), birth.getMonth(), birth.getDate());
  if (next <= on) next = new Date(on.getFullYear() + 1, birth.getMonth(), birth.getDate());
  const untilBd = Math.round((next - on) / MS_DAY);

  box.innerHTML = `
    <div class="dd-hero">
      <div class="dd-hero-num">${cal.years}</div>
      <div class="dd-hero-label">${t_dd('year')(cal.years)}</div>
    </div>
    <div class="dd-note">
      ${t_dd('exact')(`${cal.years} ${t_dd('year')(cal.years)}`, `${cal.months} ${t_dd('month')(cal.months)}`, `${cal.days} ${t_dd('day')(cal.days)}`)}
    </div>
    <div class="dd-cards">
      ${card(totalDays.toLocaleString(t_dd('locale')), t_dd('daysLived'))}
      ${card((cal.years * 12 + cal.months).toLocaleString(t_dd('locale')), t_dd('monthsLabel'))}
      ${card(Math.floor(totalDays / 7).toLocaleString(t_dd('locale')), t_dd('weeksLabel'))}
      ${card(untilBd.toLocaleString(t_dd('locale')), t_dd('daysToBday'), true)}
    </div>
    <div class="dd-range">
      ${t_dd('bornOn')(weekdayName(birth), fmtDate(birth))}
    </div>`;
}

// ============================================================
// РЕЖИМ: ПРИБАВИТЬ / ОТНЯТЬ
// ============================================================
function calcAdd() {
  const base = parseDate(document.getElementById('add-date').value);
  const box  = document.getElementById('add-result');
  const sign = +document.getElementById('add-op').value;
  const clamp = (v, max) => Math.min(Math.max(+v || 0, 0), max);
  const y = clamp(document.getElementById('add-years').value,  200);
  const m = clamp(document.getElementById('add-months').value, 2400);
  const d = clamp(document.getElementById('add-days').value,   73000);
  const workdaysOnly = document.getElementById('add-workdays').checked;

  if (!base) { box.innerHTML = errorBox(t_dd('errBaseDate')); return; }
  if (!y && !m && !d) { box.innerHTML = errorBox(t_dd('errAddAmount')); return; }

  let result = new Date(base);

  if (workdaysOnly && !y && !m) {
    // Только рабочие дни
    if (d > 20000) { box.innerHTML = errorBox(t_dd('errWorkdaysLimit')); return; }
    let left = d;
    while (left > 0) {
      result.setDate(result.getDate() + sign);
      const wd = result.getDay();
      if (wd !== 0 && wd !== 6) left--;
    }
  } else {
    // годы и месяцы прибавляем вместе; если в итоговом месяце нет такого числа
    // (31 января + 1 месяц), берём последний день этого месяца, а не переходим в следующий
    const total = base.getFullYear() * 12 + base.getMonth() + sign * (y * 12 + m);
    const ty = Math.floor(total / 12), tm = ((total % 12) + 12) % 12;
    const lastDay = new Date(ty, tm + 1, 0).getDate();
    result = new Date(ty, tm, Math.min(base.getDate(), lastDay));
    result.setDate(result.getDate() + sign * d);
  }

  const totalDays = Math.abs(Math.round((result - base) / MS_DAY));
  const opWord = sign > 0 ? t_dd('through') : t_dd('agoBy');

  box.innerHTML = `
    <div class="dd-hero">
      <div class="dd-hero-num dd-hero-date">${fmtDate(result)}</div>
      <div class="dd-hero-label">${weekdayName(result)}</div>
    </div>
    <div class="dd-note">
      ${opWord} ${totalDays.toLocaleString(t_dd('locale'))} ${t_dd('day')(totalDays)}
      ${workdaysOnly && !y && !m ? t_dd('onlyWorkdays') : ''}
    </div>
    <div class="dd-range">
      ${t_dd('from')(fmtDate(base))}
    </div>`;
}

// ============================================================
// События
// ============================================================
['diff-from','diff-to','diff-inclusive'].forEach(id =>
  document.getElementById(id).addEventListener('change', calcDiff));

['age-birth','age-on'].forEach(id =>
  document.getElementById(id).addEventListener('change', calcAge));

['add-date','add-op','add-years','add-months','add-days','add-workdays'].forEach(id =>
  document.getElementById(id).addEventListener('input', calcAdd));

// Инициализация: сегодняшняя дата
const today = new Date();
const iso = d => d.toISOString().slice(0, 10);

document.getElementById('diff-from').value = iso(today);
document.getElementById('diff-to').value   = iso(new Date(today.getFullYear(), today.getMonth() + 1, today.getDate()));
document.getElementById('age-on').value    = iso(today);
document.getElementById('add-date').value  = iso(today);

calcDiff();
calcAge();
calcAdd();
