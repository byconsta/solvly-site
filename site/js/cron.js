const input   = document.getElementById('cr-input');
const result  = document.getElementById('cr-result');
const toast   = document.getElementById('toast');

// ============================================================
// i18n
// ============================================================
const T_CR = {
  ru: {
    months: ['января','февраля','марта','апреля','мая','июня',
             'июля','августа','сентября','октября','ноября','декабря'],
    weekdays: ['воскресенье','понедельник','вторник','среду','четверг','пятницу','субботу'],
    weekdaysShort: ['вс','пн','вт','ср','чт','пт','сб'],
    presets: [
      { expr: '* * * * *',      desc: 'Каждую минуту' },
      { expr: '*/5 * * * *',    desc: 'Каждые 5 минут' },
      { expr: '0 * * * *',      desc: 'Каждый час' },
      { expr: '0 0 * * *',      desc: 'Каждый день в полночь' },
      { expr: '0 9 * * 1-5',    desc: 'По будням в 9:00' },
      { expr: '0 0 * * 0',      desc: 'Каждое воскресенье' },
      { expr: '0 0 1 * *',      desc: 'Первого числа месяца' },
      { expr: '30 3 * * 6',     desc: 'По субботам в 3:30' },
      { expr: '0 */6 * * *',    desc: 'Каждые 6 часов' },
      { expr: '0 0 1 1 *',      desc: 'Раз в год, 1 января' },
    ],
    fieldNames: { minute: 'минута', hour: 'час', dom: 'день месяца', month: 'месяц', dow: 'день недели' },
    emptyValue: (name) => `Пустое значение в поле «${name}»`,
    badStep: (chunk) => `Некорректный шаг в «${chunk}»`,
    badRange: (range) => `Некорректный диапазон «${range}»`,
    badValue: (range) => `Некорректное значение «${range}»`,
    outOfRange: (min, max, name) => `Значение вне диапазона ${min}–${max} в поле «${name}»`,
    needFiveFields: (n) => `Нужно ровно 5 полей, получено ${n}`,
    everyMinute: 'каждую минуту',
    everyHourAt: (m) => `каждый час в :${pad(m)}`,
    everyHourAtMinutes: (list) => `каждый час в минуты ${list}`,
    everyMinuteDuring: (list) => `каждую минуту в ${list}`,
    atTime: (h, m) => `в ${pad(h)}:${pad(m)}`,
    atHoursAt: (list, m) => `в ${list} в :${pad(m)}`,
    atHoursMinutes: (list, mlist) => `в ${list}, минуты ${mlist}`,
    everyDay: 'каждый день',
    domOnly: (list) => `${list} числа`,
    domOrDow: (domList, dowList) => `${domList} числа <em>или</em> в ${dowList}`,
    monthsSuffix: (list) => `, только в ${list}`,
    differentHours: (n) => `${n} разных часов`,
    anyWeekday: 'любой день недели',
    weekdaysMF: 'будни (пн–пт)',
    weekendSS: 'выходные (сб, вс)',
    emptyExpr: 'Введите cron-выражение',
    noRunsFound: 'Запусков в ближайшие 4 года не найдено — проверьте выражение (например, 31 февраля не существует)',
    fieldMinute: 'минута', fieldHour: 'час', fieldDom: 'день месяца', fieldMonth: 'месяц', fieldDow: 'день недели',
    relMin: (n) => `через ${n} мин`,
    relHour: (n) => `через ${n} ч`,
    relDay: (n) => `через ${n} дн`,
    relMonth: (n) => `через ${n} мес`,
    relYear: (n) => `через ${n} г`,
    latestRuns: 'Ближайшие 5 запусков',
    readyPresets: 'Готовые расписания',
    syntaxCheat: 'Шпаргалка по синтаксису',
  },
  en: {
    months: ['January','February','March','April','May','June',
             'July','August','September','October','November','December'],
    weekdays: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
    weekdaysShort: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
    presets: [
      { expr: '* * * * *',      desc: 'Every minute' },
      { expr: '*/5 * * * *',    desc: 'Every 5 minutes' },
      { expr: '0 * * * *',      desc: 'Every hour' },
      { expr: '0 0 * * *',      desc: 'Every day at midnight' },
      { expr: '0 9 * * 1-5',    desc: 'Weekdays at 9:00' },
      { expr: '0 0 * * 0',      desc: 'Every Sunday' },
      { expr: '0 0 1 * *',      desc: 'On the 1st of the month' },
      { expr: '30 3 * * 6',     desc: 'Saturdays at 3:30' },
      { expr: '0 */6 * * *',    desc: 'Every 6 hours' },
      { expr: '0 0 1 1 *',      desc: 'Once a year, January 1' },
    ],
    fieldNames: { minute: 'minute', hour: 'hour', dom: 'day of month', month: 'month', dow: 'day of week' },
    emptyValue: (name) => `Empty value in the "${name}" field`,
    badStep: (chunk) => `Invalid step in "${chunk}"`,
    badRange: (range) => `Invalid range "${range}"`,
    badValue: (range) => `Invalid value "${range}"`,
    outOfRange: (min, max, name) => `Value out of range ${min}–${max} in the "${name}" field`,
    needFiveFields: (n) => `Exactly 5 fields are required, got ${n}`,
    everyMinute: 'every minute',
    everyHourAt: (m) => `every hour at :${pad(m)}`,
    everyHourAtMinutes: (list) => `every hour at minutes ${list}`,
    everyMinuteDuring: (list) => `every minute during ${list}`,
    atTime: (h, m) => `at ${pad(h)}:${pad(m)}`,
    atHoursAt: (list, m) => `at ${list} at :${pad(m)}`,
    atHoursMinutes: (list, mlist) => `at ${list}, minutes ${mlist}`,
    everyDay: 'every day',
    domOnly: (list) => `on day(s) ${list} of the month`,
    domOrDow: (domList, dowList) => `on day(s) ${domList} of the month <em>or</em> on ${dowList}`,
    monthsSuffix: (list) => `, only in ${list}`,
    differentHours: (n) => `${n} different hours`,
    anyWeekday: 'any day of the week',
    weekdaysMF: 'weekdays (Mon–Fri)',
    weekendSS: 'weekends (Sat, Sun)',
    emptyExpr: 'Enter a cron expression',
    noRunsFound: 'No runs found in the next 4 years — check the expression (for example, February 31 doesn\'t exist)',
    fieldMinute: 'minute', fieldHour: 'hour', fieldDom: 'day of month', fieldMonth: 'month', fieldDow: 'day of week',
    relMin: (n) => `in ${n} min`,
    relHour: (n) => `in ${n} h`,
    relDay: (n) => `in ${n} d`,
    relMonth: (n) => `in ${n} mo`,
    relYear: (n) => `in ${n} yr`,
    latestRuns: 'Next 5 runs',
    readyPresets: 'Ready-made schedules',
    syntaxCheat: 'Syntax cheat sheet',
  },
  es: {
    months: ['enero','febrero','marzo','abril','mayo','junio',
             'julio','agosto','septiembre','octubre','noviembre','diciembre'],
    weekdays: ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],
    weekdaysShort: ['dom','lun','mar','mié','jue','vie','sáb'],
    presets: [
      { expr: '* * * * *',      desc: 'Cada minuto' },
      { expr: '*/5 * * * *',    desc: 'Cada 5 minutos' },
      { expr: '0 * * * *',      desc: 'Cada hora' },
      { expr: '0 0 * * *',      desc: 'Cada día a medianoche' },
      { expr: '0 9 * * 1-5',    desc: 'Entre semana a las 9:00' },
      { expr: '0 0 * * 0',      desc: 'Cada domingo' },
      { expr: '0 0 1 * *',      desc: 'El primer día del mes' },
      { expr: '30 3 * * 6',     desc: 'Los sábados a las 3:30' },
      { expr: '0 */6 * * *',    desc: 'Cada 6 horas' },
      { expr: '0 0 1 1 *',      desc: 'Una vez al año, el 1 de enero' },
    ],
    fieldNames: { minute: 'minuto', hour: 'hora', dom: 'día del mes', month: 'mes', dow: 'día de la semana' },
    emptyValue: (name) => `Valor vacío en el campo «${name}»`,
    badStep: (chunk) => `Paso no válido en «${chunk}»`,
    badRange: (range) => `Rango no válido «${range}»`,
    badValue: (range) => `Valor no válido «${range}»`,
    outOfRange: (min, max, name) => `Valor fuera del rango ${min}–${max} en el campo «${name}»`,
    needFiveFields: (n) => `Se necesitan exactamente 5 campos, se recibieron ${n}`,
    everyMinute: 'cada minuto',
    everyHourAt: (m) => `cada hora a los :${pad(m)}`,
    everyHourAtMinutes: (list) => `cada hora en los minutos ${list}`,
    everyMinuteDuring: (list) => `cada minuto durante ${list}`,
    atTime: (h, m) => `a las ${pad(h)}:${pad(m)}`,
    atHoursAt: (list, m) => `a las ${list} a los :${pad(m)}`,
    atHoursMinutes: (list, mlist) => `a las ${list}, minutos ${mlist}`,
    everyDay: 'cada día',
    domOnly: (list) => `el día ${list} del mes`,
    domOrDow: (domList, dowList) => `el día ${domList} del mes <em>o</em> ${dowList}`,
    monthsSuffix: (list) => `, solo en ${list}`,
    differentHours: (n) => `${n} horas distintas`,
    anyWeekday: 'cualquier día de la semana',
    weekdaysMF: 'entre semana (lun–vie)',
    weekendSS: 'fines de semana (sáb, dom)',
    emptyExpr: 'Introduce una expresión cron',
    noRunsFound: 'No se encontraron ejecuciones en los próximos 4 años — revisa la expresión (por ejemplo, el 31 de febrero no existe)',
    fieldMinute: 'minuto', fieldHour: 'hora', fieldDom: 'día del mes', fieldMonth: 'mes', fieldDow: 'día de la semana',
    relMin: (n) => `en ${n} min`,
    relHour: (n) => `en ${n} h`,
    relDay: (n) => `en ${n} d`,
    relMonth: (n) => `en ${n} mes`,
    relYear: (n) => `en ${n} a`,
    latestRuns: 'Próximas 5 ejecuciones',
    readyPresets: 'Horarios predefinidos',
    syntaxCheat: 'Chuleta de sintaxis',
  },
    uk: {
    months: ['січня','лютого','березня','квітня','травня','червня',
             'липня','серпня','вересня','жовтня','листопада','грудня'],
    weekdays: ['неділя','понеділок','вівторок','середу','четвер','п’ятницю','суботу'],
    weekdaysShort: ['нд','пн','вт','ср','чт','пт','сб'],
    presets: [
      { expr: '* * * * *',      desc: 'Щохвилини' },
      { expr: '*/5 * * * *',    desc: 'Кожні 5 хвилин' },
      { expr: '0 * * * *',      desc: 'Щогодини' },
      { expr: '0 0 * * *',      desc: 'Щодня опівночі' },
      { expr: '0 9 * * 1-5',    desc: 'У будні о 9:00' },
      { expr: '0 0 * * 0',      desc: 'Щонеділі' },
      { expr: '0 0 1 * *',      desc: 'Першого числа місяця' },
      { expr: '30 3 * * 6',     desc: 'По суботах о 3:30' },
      { expr: '0 */6 * * *',    desc: 'Кожні 6 годин' },
      { expr: '0 0 1 1 *',      desc: 'Раз на рік, 1 січня' },
    ],
    fieldNames: { minute: 'хвилина', hour: 'година', dom: 'день місяця', month: 'місяць', dow: 'день тижня' },
    emptyValue: (name) => `Порожнє значення в полі «${name}»`,
    badStep: (chunk) => `Некоректний крок у «${chunk}»`,
    badRange: (range) => `Некоректний діапазон «${range}»`,
    badValue: (range) => `Некоректне значення «${range}»`,
    outOfRange: (min, max, name) => `Значення поза діапазоном ${min}–${max} у полі «${name}»`,
    needFiveFields: (n) => `Потрібно рівно 5 полів, отримано ${n}`,
    everyMinute: 'щохвилини',
    everyHourAt: (m) => `щогодини о :${pad(m)}`,
    everyHourAtMinutes: (list) => `щогодини на хвилинах ${list}`,
    everyMinuteDuring: (list) => `щохвилини о ${list}`,
    atTime: (h, m) => `о ${pad(h)}:${pad(m)}`,
    atHoursAt: (list, m) => `о ${list}, на :${pad(m)}`,
    atHoursMinutes: (list, mlist) => `о ${list}, хвилини ${mlist}`,
    everyDay: 'щодня',
    domOnly: (list) => `${list} числа`,
    domOrDow: (domList, dowList) => `${domList} числа <em>або</em> у ${dowList}`,
    monthsSuffix: (list) => `, лише у ${list}`,
    differentHours: (n) => `${n} різних годин`,
    anyWeekday: 'будь-який день тижня',
    weekdaysMF: 'будні (пн–пт)',
    weekendSS: 'вихідні (сб, нд)',
    emptyExpr: 'Введіть cron-вираз',
    noRunsFound: 'Запусків у найближчі 4 роки не знайдено — перевірте вираз (наприклад, 31 лютого не існує)',
    fieldMinute: 'хвилина', fieldHour: 'година', fieldDom: 'день місяця', fieldMonth: 'місяць', fieldDow: 'день тижня',
    relMin: (n) => `через ${n} хв`,
    relHour: (n) => `через ${n} год`,
    relDay: (n) => `через ${n} дн`,
    relMonth: (n) => `через ${n} міс`,
    relYear: (n) => `через ${n} р`,
    latestRuns: 'Найближчі 5 запусків',
    readyPresets: 'Готові розклади',
    syntaxCheat: 'Шпаргалка із синтаксису',
  },
};
const L_CR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_cr(key, ...args) {
  const entry = (T_CR[L_CR] && T_CR[L_CR][key] !== undefined) ? T_CR[L_CR][key] : T_CR.ru[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}
const MONTHS = t_cr('months');
const WEEKDAYS = t_cr('weekdays');
const WEEKDAYS_SHORT = t_cr('weekdaysShort');
const PRESETS = t_cr('presets');

const LIMITS = {
  minute: [0, 59], hour: [0, 23], dom: [1, 31], month: [1, 12], dow: [0, 6],
};

// ============================================================
// Парсинг одного поля в массив значений
// ============================================================
function parseField(field, name) {
  const [min, max] = LIMITS[name];
  const values = new Set();
  const fname = t_cr('fieldNames')[name];

  for (const part of field.split(',')) {
    const chunk = part.trim();
    if (chunk === '') throw new Error(t_cr('emptyValue', fname));

    // Шаг: */5  или  10-30/5
    let step = 1;
    let range = chunk;
    if (chunk.includes('/')) {
      const [r, s] = chunk.split('/');
      range = r;
      step = parseInt(s, 10);
      if (!step || step < 1) throw new Error(t_cr('badStep', chunk));
    }

    let from, to;
    if (range === '*') {
      from = min; to = max;
    } else if (range.includes('-')) {
      const [a, b] = range.split('-').map(v => parseInt(v, 10));
      if (isNaN(a) || isNaN(b)) throw new Error(t_cr('badRange', range));
      from = a; to = b;
    } else {
      const v = parseInt(range, 10);
      if (isNaN(v)) throw new Error(t_cr('badValue', range));
      from = v; to = v;
    }

    // День недели: 7 = воскресенье = 0
    if (name === 'dow') {
      if (from === 7) from = 0;
      if (to === 7) to = 0;
    }

    if (from < min || to > max || from > to) {
      throw new Error(t_cr('outOfRange', min, max, fname));
    }

    for (let v = from; v <= to; v += step) values.add(v);
  }

  return [...values].sort((a, b) => a - b);
}

// ============================================================
// Парсинг всего выражения
// ============================================================
function parseCron(expr) {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) {
    throw new Error(t_cr('needFiveFields', parts.length));
  }
  return {
    minute: parseField(parts[0], 'minute'),
    hour:   parseField(parts[1], 'hour'),
    dom:    parseField(parts[2], 'dom'),
    month:  parseField(parts[3], 'month'),
    dow:    parseField(parts[4], 'dow'),
    raw:    parts,
  };
}

// ============================================================
// Описание человеческим языком
// ============================================================
function describe(c) {
  const [rMin, rHour, rDom, rMonth, rDow] = c.raw;
  const isAll = (f) => f === '*';

  // Время
  let time;
  if (isAll(rMin) && isAll(rHour)) {
    time = t_cr('everyMinute');
  } else if (isAll(rHour) && c.minute.length === 1) {
    time = t_cr('everyHourAt', c.minute[0]);
  } else if (isAll(rHour)) {
    time = t_cr('everyHourAtMinutes', c.minute.map(pad).join(', '));
  } else if (isAll(rMin)) {
    time = t_cr('everyMinuteDuring', listHours(c.hour));
  } else if (c.minute.length === 1 && c.hour.length === 1) {
    time = t_cr('atTime', c.hour[0], c.minute[0]);
  } else if (c.minute.length === 1) {
    time = t_cr('atHoursAt', listHours(c.hour), c.minute[0]);
  } else {
    time = t_cr('atHoursMinutes', listHours(c.hour), c.minute.map(pad).join(', '));
  }

  // Дни
  const domAll = isAll(rDom);
  const dowAll = isAll(rDow);
  let days;

  if (domAll && dowAll) {
    days = t_cr('everyDay');
  } else if (!domAll && dowAll) {
    days = t_cr('domOnly', c.dom.join(', '));
  } else if (domAll && !dowAll) {
    days = listWeekdays(c.dow);
  } else {
    // Оба заданы — в классическом cron это ИЛИ
    days = t_cr('domOrDow', c.dom.join(', '), listWeekdays(c.dow));
  }

  // Месяцы
  const months = isAll(rMonth)
    ? ''
    : t_cr('monthsSuffix', c.month.map(m => MONTHS[m - 1]).join(', '));

  return capitalize(`${days}, ${time}${months}`);
}

function listHours(hours) {
  if (hours.length === 1) return `${pad(hours[0])}:00`;
  if (hours.length > 6) return t_cr('differentHours', hours.length);
  return hours.map(h => `${pad(h)}:00`).join(', ');
}

function listWeekdays(dow) {
  if (dow.length === 7) return t_cr('anyWeekday');
  // Будни / выходные
  const set = dow.join(',');
  if (set === '1,2,3,4,5') return t_cr('weekdaysMF');
  if (set === '0,6') return t_cr('weekendSS');
  if (dow.length === 1) return WEEKDAYS[dow[0]];
  return dow.map(d => WEEKDAYS_SHORT[d]).join(', ');
}

function pad(n) { return String(n).padStart(2, '0'); }
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ============================================================
// Ближайшие запуски
// ============================================================
function nextRuns(c, count) {
  const runs = [];
  const domAll = c.raw[2] === '*';
  const dowAll = c.raw[4] === '*';

  const d = new Date();
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + 1);

  // Ограничим поиск, чтобы не зациклиться (4 года вперёд)
  const limit = new Date(d.getTime() + 4 * 365 * 86400000);

  while (runs.length < count && d < limit) {
    const matchMonth = c.month.includes(d.getMonth() + 1);
    if (!matchMonth) { bumpMonth(d); continue; }

    // День: если оба поля заданы — ИЛИ, иначе то что задано
    let matchDay;
    if (domAll && dowAll)       matchDay = true;
    else if (!domAll && dowAll) matchDay = c.dom.includes(d.getDate());
    else if (domAll && !dowAll) matchDay = c.dow.includes(d.getDay());
    else matchDay = c.dom.includes(d.getDate()) || c.dow.includes(d.getDay());

    if (!matchDay) { bumpDay(d); continue; }

    if (!c.hour.includes(d.getHours()))   { bumpHour(d); continue; }
    if (!c.minute.includes(d.getMinutes())) { d.setMinutes(d.getMinutes() + 1); continue; }

    runs.push(new Date(d));
    d.setMinutes(d.getMinutes() + 1);
  }
  return runs;
}

function bumpMonth(d) { d.setMonth(d.getMonth() + 1, 1); d.setHours(0, 0, 0, 0); }
function bumpDay(d)   { d.setDate(d.getDate() + 1);      d.setHours(0, 0, 0, 0); }
function bumpHour(d)  { d.setHours(d.getHours() + 1, 0, 0, 0); }

// ============================================================
// Рендер
// ============================================================
function update() {
  const expr = input.value.trim();
  const nextBlock = document.getElementById('cr-next-block');

  if (!expr) {
    result.innerHTML = `<div class="cr-empty">${t_cr('emptyExpr')}</div>`;
    nextBlock.style.display = 'none';
    return;
  }

  let c;
  try {
    c = parseCron(expr);
  } catch (e) {
    result.innerHTML = `<div class="cr-error">❌ ${escHtml(e.message)}</div>`;
    nextBlock.style.display = 'none';
    input.classList.add('cr-invalid');
    return;
  }
  input.classList.remove('cr-invalid');

  result.innerHTML = `
    <div class="cr-desc">${describe(c)}</div>
    <div class="cr-parts">
      ${partChip(t_cr('fieldMinute'), c.raw[0], c.minute)}
      ${partChip(t_cr('fieldHour'),   c.raw[1], c.hour)}
      ${partChip(t_cr('fieldDom'),    c.raw[2], c.dom)}
      ${partChip(t_cr('fieldMonth'),  c.raw[3], c.month)}
      ${partChip(t_cr('fieldDow'),    c.raw[4], c.dow)}
    </div>`;

  // Ближайшие запуски
  const runs = nextRuns(c, 5);
  if (runs.length) {
    nextBlock.style.display = 'block';
    document.getElementById('cr-next').innerHTML = runs.map((r, i) => `
      <div class="cr-run">
        <span class="cr-run-num">${i + 1}</span>
        <span class="cr-run-date">${fmtRun(r)}</span>
        <span class="cr-run-rel">${relTime(r)}</span>
      </div>`).join('');
  } else {
    nextBlock.style.display = 'block';
    document.getElementById('cr-next').innerHTML =
      `<div class="cr-empty">${t_cr('noRunsFound')}</div>`;
  }
}

function partChip(name, raw, values) {
  const preview = values.length > 8
    ? `${values.slice(0,6).join(', ')}… (${values.length})`
    : values.join(', ');
  return `
    <div class="cr-part">
      <div class="cr-part-name">${name}</div>
      <div class="cr-part-raw">${escHtml(raw)}</div>
      <div class="cr-part-vals">${escHtml(preview)}</div>
    </div>`;
}

function fmtRun(d) {
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function relTime(d) {
  const diff = d - Date.now();
  const mins = Math.round(diff / 60000);
  if (mins < 60)   return t_cr('relMin', mins);
  const hours = Math.round(mins / 60);
  if (hours < 24)  return t_cr('relHour', hours);
  const days = Math.round(hours / 24);
  if (days < 31)   return t_cr('relDay', days);
  const months = Math.round(days / 30);
  if (months < 12) return t_cr('relMonth', months);
  return t_cr('relYear', Math.round(months / 12));
}

// Пресеты
document.getElementById('cr-presets').innerHTML = PRESETS.map(p => `
  <button class="cr-preset" data-expr="${p.expr}">
    <span class="cr-preset-expr">${p.expr}</span>
    <span class="cr-preset-desc">${p.desc}</span>
  </button>`).join('');

document.querySelectorAll('.cr-preset').forEach(btn => {
  btn.addEventListener('click', () => {
    input.value = btn.dataset.expr;
    update();
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

input.addEventListener('input', update);
update();
