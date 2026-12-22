const T_CAL = {
  ru: {
    locale: 'ru-RU', wikiLang: 'ru', wikiHost: 'ru.wikipedia.org', wikiName: 'Википедия',
    months: ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],
    monthsGen: ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
    days: ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'],
    today: 'Сегодня', selectDay: '📅 Выберите день',
    placeholder: 'Нажмите на любой день в календаре, чтобы узнать что произошло в этот день в истории.',
    loading: 'Загружаем события...',
    eventsFor: (day, monthGen) => `📅 ${day} ${monthGen} — события в истории`,
    events: '🗓 События', births: '🎂 Родились', deaths: '🕯 Скончались',
    noData: 'Нет данных для этого дня.', source: 'Источник:',
    loadError: '❌ Не удалось загрузить события. Попробуйте позже.',
  },
  en: {
    locale: 'en-US', wikiLang: 'en', wikiHost: 'en.wikipedia.org', wikiName: 'Wikipedia',
    months: ['January','February','March','April','May','June','July','August','September','October','November','December'],
    monthsGen: ['January','February','March','April','May','June','July','August','September','October','November','December'],
    days: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
    today: 'Today', selectDay: '📅 Select a day',
    placeholder: 'Click any day on the calendar to see what happened on this day in history.',
    loading: 'Loading events...',
    eventsFor: (day, monthGen) => `📅 ${monthGen} ${day} — events in history`,
    events: '🗓 Events', births: '🎂 Births', deaths: '🕯 Deaths',
    noData: 'No data for this day.', source: 'Source:',
    loadError: '❌ Could not load events. Please try again later.',
  },
  es: {
    locale: 'es-ES', wikiLang: 'es', wikiHost: 'es.wikipedia.org', wikiName: 'Wikipedia',
    months: ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],
    monthsGen: ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],
    days: ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],
    today: 'Hoy', selectDay: '📅 Elige un día',
    placeholder: 'Haz clic en cualquier día del calendario para saber qué pasó ese día en la historia.',
    loading: 'Cargando eventos...',
    eventsFor: (day, monthGen) => `📅 ${day} de ${monthGen} — eventos en la historia`,
    events: '🗓 Eventos', births: '🎂 Nacimientos', deaths: '🕯 Fallecimientos',
    noData: 'No hay datos para este día.', source: 'Fuente:',
    loadError: '❌ No se pudieron cargar los eventos. Inténtalo más tarde.',
  },
    uk: {
    locale: 'uk-UA', wikiLang: 'uk', wikiHost: 'uk.wikipedia.org', wikiName: 'Вікіпедія',
    months: ['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'],
    monthsGen: ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'],
    days: ['неділя','понеділок','вівторок','середа','четвер','п’ятниця','субота'],
    today: 'Сьогодні', selectDay: '📅 Виберіть день',
    placeholder: 'Натисніть на будь-який день у календарі, щоб дізнатися, що сталося цього дня в історії.',
    loading: 'Завантажуємо події...',
    eventsFor: (day, monthGen) => `📅 ${day} ${monthGen} — події в історії`,
    events: '🗓 Події', births: '🎂 Народилися', deaths: '🕯 Померли',
    noData: 'Немає даних для цього дня.', source: 'Джерело:',
    loadError: '❌ Не вдалося завантажити події. Спробуйте пізніше.',
  },
};
const L_CAL = (typeof SOLVLY_LANG !== 'undefined' && T_CAL[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_cal(key) {
  const v = T_CAL[L_CAL][key];
  return v !== undefined ? v : T_CAL.ru[key];
}

// ============================================================
// Ваше местное время
// ============================================================
function updateLocalTime() {
  const now = new Date();
  document.getElementById('local-time').textContent =
    now.toLocaleTimeString(t_cal('locale'), { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  document.getElementById('local-date').textContent =
    now.toLocaleDateString(t_cal('locale'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  // Определяем часовой пояс
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const offset = -now.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const h = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
  const m = String(Math.abs(offset) % 60).padStart(2, '0');
  document.getElementById('local-tz').textContent = `UTC${sign}${h}:${m}\n${tz}`;
}
updateLocalTime();
setInterval(updateLocalTime, 1000);

// ============================================================
// Мировое время
// ============================================================
function updateClocks() {
  document.querySelectorAll('.cal-clock').forEach(el => {
    const tz   = el.dataset.tz;
    const city = el.dataset.city;
    const emoji= el.dataset.emoji;
    const now  = new Date();
    const time = now.toLocaleTimeString(t_cal('locale'), { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const date = now.toLocaleDateString(t_cal('locale'), { timeZone: tz, day: 'numeric', month: 'short' });
    const dayName = new Intl.DateTimeFormat(t_cal('locale'), { timeZone: tz, weekday: 'short' }).format(now);
    el.innerHTML = `
      <div class="cal-clock-city">${emoji} ${city}</div>
      <div class="cal-clock-time">${time}</div>
      <div class="cal-clock-date">${dayName}, ${date}</div>
    `;
  });
}
updateClocks();
setInterval(updateClocks, 1000);

// ============================================================
// Календарь
// ============================================================
const today = new Date();
let viewYear  = today.getFullYear();
let viewMonth = today.getMonth();
let selectedDay = null;
let selectedMonth = null;
let selectedYear = null;

function renderCalendar() {
  const grid     = document.getElementById('cal-grid');
  const title    = document.getElementById('cal-nav-title');
  const infoEl   = document.getElementById('cal-selected-info');

  title.textContent = t_cal('months')[viewMonth] + ' ' + viewYear;

  // Первый день месяца (0=вс, адаптируем к пн=0)
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const startOffset = (firstDay === 0) ? 6 : firstDay - 1;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrev  = new Date(viewYear, viewMonth, 0).getDate();

  let html = '';

  // Дни предыдущего месяца
  for (let i = startOffset - 1; i >= 0; i--) {
    html += `<div class="cal-day other-month">${daysInPrev - i}</div>`;
  }

  // Дни текущего месяца
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(viewYear, viewMonth, d);
    const dow  = date.getDay(); // 0=вс
    const isToday = d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
    const isSelected = d === selectedDay && viewMonth === selectedMonth && viewYear === selectedYear;
    const isWeekend = dow === 0 || dow === 6;

    let cls = 'cal-day';
    if (isToday) cls += ' today';
    if (isSelected) cls += ' selected';
    if (isWeekend) cls += ' weekend';

    html += `<div class="${cls}" data-day="${d}" data-month="${viewMonth}" data-year="${viewYear}">${d}</div>`;
  }

  // Дни следующего месяца
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const nextDays = totalCells - startOffset - daysInMonth;
  for (let d = 1; d <= nextDays; d++) {
    html += `<div class="cal-day other-month">${d}</div>`;
  }

  grid.innerHTML = html;

  // Инфо о выбранном дне
  if (selectedDay && selectedMonth === viewMonth && selectedYear === viewYear) {
    const date = new Date(selectedYear, selectedMonth, selectedDay);
    const dayOfWeek = t_cal('days')[date.getDay()];
    infoEl.textContent = `${selectedDay} ${t_cal('monthsGen')[selectedMonth]} ${selectedYear} — ${dayOfWeek}`;
    infoEl.style.display = 'block';
  } else {
    infoEl.style.display = 'none';
  }

  // Клики по дням
  grid.querySelectorAll('.cal-day:not(.other-month)').forEach(el => {
    el.addEventListener('click', () => {
      selectedDay   = +el.dataset.day;
      selectedMonth = +el.dataset.month;
      selectedYear  = +el.dataset.year;
      renderCalendar();
      loadEvents(selectedDay, selectedMonth + 1);
    });
  });
}

// Навигация
document.getElementById('cal-prev').addEventListener('click', () => {
  viewMonth--;
  if (viewMonth < 0) { viewMonth = 11; viewYear--; }
  renderCalendar();
});

document.getElementById('cal-next').addEventListener('click', () => {
  viewMonth++;
  if (viewMonth > 11) { viewMonth = 0; viewYear++; }
  renderCalendar();
});

document.getElementById('cal-prev-year').addEventListener('click', () => {
  viewYear--;
  renderCalendar();
});

document.getElementById('cal-next-year').addEventListener('click', () => {
  viewYear++;
  renderCalendar();
});

document.getElementById('cal-today').addEventListener('click', () => {
  viewYear  = today.getFullYear();
  viewMonth = today.getMonth();
  selectedDay   = today.getDate();
  selectedMonth = today.getMonth();
  selectedYear  = today.getFullYear();
  renderCalendar();
  loadEvents(selectedDay, selectedMonth + 1);
});

// ============================================================
// События из Wikimedia On This Day API
// ============================================================
async function loadEvents(day, month) {
  const header = document.getElementById('cal-events-header');
  const body   = document.getElementById('cal-events-body');

  const monthPad = String(month).padStart(2, '0');
  const dayPad   = String(day).padStart(2, '0');

  header.innerHTML = `<span class="cal-events-title">${t_cal('eventsFor')(day, t_cal('monthsGen')[month-1])}</span>`;
  body.innerHTML   = `<div class="cal-events-loading"><div class="spell-spinner"></div><span>${t_cal('loading')}</span></div>`;

  try {
    // Wikimedia On This Day API — язык статей зависит от языка страницы
    const url = `https://api.wikimedia.org/feed/v1/wikipedia/${t_cal('wikiLang')}/onthisday/all/${monthPad}/${dayPad}`;
    const resp = await fetch(url, {
      headers: { 'Api-User-Agent': 'Solvly.xyz Calendar Tool' }
    });

    if (!resp.ok) throw new Error('API error');
    const data = await resp.json();

    let html = '';

    // События
    if (data.events && data.events.length) {
      html += `<div class="cal-events-section-title">${t_cal('events')}</div>`;
      data.events.slice(0, 8).forEach(e => {
        const pages = e.pages && e.pages[0];
        const link  = pages ? pages.content_urls?.desktop?.page : null;
        html += `
          <div class="cal-event-item">
            <span class="cal-event-year">${e.year}</span>
            <div class="cal-event-text">
              ${link
                ? `<a href="${link}" target="_blank" rel="noopener">${escHtml(e.text)}</a>`
                : escHtml(e.text)
              }
            </div>
          </div>`;
      });
    }

    // Рождения
    if (data.births && data.births.length) {
      html += `<div class="cal-events-section-title">${t_cal('births')}</div>`;
      data.births.slice(0, 5).forEach(e => {
        const pages = e.pages && e.pages[0];
        const link  = pages ? pages.content_urls?.desktop?.page : null;
        html += `
          <div class="cal-event-item">
            <span class="cal-event-year">${e.year}</span>
            <div class="cal-event-text">
              ${link
                ? `<a href="${link}" target="_blank" rel="noopener">${escHtml(e.text)}</a>`
                : escHtml(e.text)
              }
            </div>
          </div>`;
      });
    }

    // Смерти
    if (data.deaths && data.deaths.length) {
      html += `<div class="cal-events-section-title">${t_cal('deaths')}</div>`;
      data.deaths.slice(0, 5).forEach(e => {
        const pages = e.pages && e.pages[0];
        const link  = pages ? pages.content_urls?.desktop?.page : null;
        html += `
          <div class="cal-event-item">
            <span class="cal-event-year">${e.year}</span>
            <div class="cal-event-text">
              ${link
                ? `<a href="${link}" target="_blank" rel="noopener">${escHtml(e.text)}</a>`
                : escHtml(e.text)
              }
            </div>
          </div>`;
      });
    }

    if (!html) {
      html = `<div class="cal-events-placeholder">${t_cal('noData')}</div>`;
    }

    body.innerHTML = `<div class="cal-events-source">${t_cal('source')} <a href="https://${t_cal('wikiHost')}" target="_blank">${t_cal('wikiName')}</a></div>` + html;

  } catch(e) {
    body.innerHTML = `<div class="cal-events-placeholder">${t_cal('loadError')}</div>`;
  }
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// Инициализация — показываем сегодня
renderCalendar();
selectedDay   = today.getDate();
selectedMonth = today.getMonth();
selectedYear  = today.getFullYear();
renderCalendar();
loadEvents(today.getDate(), today.getMonth() + 1);
