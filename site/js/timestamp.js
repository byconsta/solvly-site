const TS_LANG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
const TS_L = ({
  ru: { loc:'ru-RU', now:'Текущее время вставлено', copied:'Скопировано!', justNow:'прямо сейчас',
        u:[['год','года','лет'],['месяц','месяца','месяцев'],['день','дня','дней'],['час','часа','часов'],['минуту','минуты','минут'],['секунду','секунды','секунд']],
        fut:(v,w)=>`через ${v} ${w}`, past:(v,w)=>`${v} ${w} назад`, pl:false },
  uk: { loc:'uk-UA', now:'Поточний час вставлено', copied:'Скопійовано!', justNow:'просто зараз',
        u:[['рік','роки','років'],['місяць','місяці','місяців'],['день','дні','днів'],['годину','години','годин'],['хвилину','хвилини','хвилин'],['секунду','секунди','секунд']],
        fut:(v,w)=>`через ${v} ${w}`, past:(v,w)=>`${v} ${w} тому`, pl:false },
  en: { loc:'en-US', now:'Current time inserted', copied:'Copied!', justNow:'just now',
        u:[['year','years','years'],['month','months','months'],['day','days','days'],['hour','hours','hours'],['minute','minutes','minutes'],['second','seconds','seconds']],
        fut:(v,w)=>`in ${v} ${w}`, past:(v,w)=>`${v} ${w} ago`, pl:true },
  es: { loc:'es-ES', now:'Hora actual insertada', copied:'¡Copiado!', justNow:'ahora mismo',
        u:[['año','años','años'],['mes','meses','meses'],['día','días','días'],['hora','horas','horas'],['minuto','minutos','minutos'],['segundo','segundos','segundos']],
        fut:(v,w)=>`dentro de ${v} ${w}`, past:(v,w)=>`hace ${v} ${w}`, pl:true },
})[TS_LANG] || null;
const tsInput   = document.getElementById('ts-input');
const dateInput = document.getElementById('date-input');
const timeInput = document.getElementById('time-input');
const toast     = document.getElementById('toast');

let currentUnit = 's'; // s | ms

// ============================================================
// Текущее время — обновляется каждую секунду
// ============================================================
function updateCurrent() {
  const now = Date.now();
  document.getElementById('ts-current-value').textContent = Math.floor(now / 1000);
  document.getElementById('ts-current-date').textContent =
    new Date(now).toLocaleString(TS_L.loc, { dateStyle: 'full', timeStyle: 'medium' });
}
updateCurrent();
setInterval(updateCurrent, 1000);

document.getElementById('btn-use-current').addEventListener('click', () => {
  tsInput.value = Math.floor(Date.now() / 1000);
  convertFromTimestamp();
  showToast(TS_L.now);
});

// ============================================================
// Единицы (секунды / миллисекунды)
// ============================================================
document.querySelectorAll('[data-unit]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-unit]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentUnit = btn.dataset.unit;
    convertFromTimestamp();
  });
});

// ============================================================
// Timestamp → Дата
// ============================================================
tsInput.addEventListener('input', convertFromTimestamp);

function convertFromTimestamp() {
  const raw = tsInput.value.trim();
  if (!raw || isNaN(raw)) {
    clearResults();
    return;
  }

  let ms = parseFloat(raw);
  if (currentUnit === 's') ms = ms * 1000;

  const date = new Date(ms);
  if (isNaN(date.getTime())) { clearResults(); return; }

  document.getElementById('res-utc').textContent =
    date.toUTCString();

  document.getElementById('res-local').textContent =
    date.toLocaleString(TS_L.loc, { dateStyle: 'full', timeStyle: 'medium' });

  document.getElementById('res-iso').textContent =
    date.toISOString();

  document.getElementById('res-relative').textContent =
    relativeTime(date);
}

function clearResults() {
  ['res-utc','res-local','res-iso','res-relative'].forEach(id => {
    document.getElementById(id).textContent = '—';
  });
}

function relativeTime(date) {
  const now = Date.now();
  const diffMs = date.getTime() - now;
  const diffSec = Math.round(diffMs / 1000);
  const absSec = Math.abs(diffSec);

  const _secs = [31536000, 2592000, 86400, 3600, 60, 1];
  const units = _secs.map((sec, i) => ({ sec, name: TS_L.u[i] }));

  if (absSec < 5) return TS_L.justNow;

  for (const u of units) {
    const val = Math.floor(absSec / u.sec);
    if (val >= 1) {
      const word = pluralize(val, u.name);
      return diffSec > 0 ? TS_L.fut(val, word) : TS_L.past(val, word);
    }
  }
  return '';
}

function pluralize(n, forms) {
  if (TS_L.pl) return forms[n === 1 ? 0 : 2];
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

// ============================================================
// Дата → Timestamp
// ============================================================
dateInput.addEventListener('input', convertFromDate);
timeInput.addEventListener('input', convertFromDate);

function convertFromDate() {
  const dateVal = dateInput.value;
  const timeVal = timeInput.value || '00:00:00';

  if (!dateVal) {
    document.getElementById('res-ts-sec').textContent = '—';
    document.getElementById('res-ts-ms').textContent = '—';
    return;
  }

  const dt = new Date(`${dateVal}T${timeVal}`);
  if (isNaN(dt.getTime())) return;

  const ms = dt.getTime();
  document.getElementById('res-ts-sec').textContent = Math.floor(ms / 1000);
  document.getElementById('res-ts-ms').textContent = ms;
}

// Копирование
document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', () => {
    const text = document.getElementById(btn.dataset.copy).textContent;
    if (!text || text === '—') return;
    navigator.clipboard.writeText(text).then(() => showToast(TS_L.copied));
  });
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// FAQ handled via onclick in HTML

// Инициализация — текущая дата/время в правой колонке
const now = new Date();
dateInput.value = now.toISOString().split('T')[0];
timeInput.value = now.toTimeString().split(' ')[0];
convertFromDate();

// Инициализация — пример timestamp
tsInput.value = Math.floor(Date.now() / 1000);
convertFromTimestamp();
