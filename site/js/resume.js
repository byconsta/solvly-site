// ============================================================
// Конструктор резюме. Всё в браузере: ни одна строка не уходит на сервер.
// На выходе PDF с настоящим текстом — его читают и человек, и программы
// отбора, которые сканируют резюме.
// ============================================================

const T_RS = {
  ru: {
    listsJobsTitle: 'Опыт работы',
    jobRole: 'Должность', jobRolePh: 'Ведущий бухгалтер',
    jobCompany: 'Компания', jobCompanyPh: 'ООО «Ромашка»',
    jobPeriod: 'Период', jobPeriodPh: 'март 2021 — н. в.',
    jobCity: 'Город', jobCityPh: 'Минск',
    jobText: 'Обязанности и достижения', jobTextPh: 'Что делали и что из этого вышло. Лучше с числами: «сократил закрытие месяца с 10 дней до 4».',
    listsEduTitle: 'Образование',
    eduPlace: 'Учебное заведение', eduPlacePh: 'БГЭУ',
    eduSpec: 'Специальность', eduSpecPh: 'Бухгалтерский учёт и аудит',
    eduPeriod: 'Годы', eduPeriodPh: '2014 — 2019',
    eduNote: 'Примечание', eduNotePh: 'Диплом с отличием',
    listsLangsTitle: 'Языки',
    langName: 'Язык', langNamePh: 'Английский',
    langLevel: 'Уровень', langLevelPh: 'B2 — читаю документацию, говорю на встречах',
    saved: 'Черновик сохранён в этом браузере',
    saveFailed: 'Сохранить черновик не вышло — браузер запретил хранение',
    up: 'Выше', down: 'Ниже', remove: 'Удалить',
    previewNamePlaceholder: 'Фамилия Имя',
    sectionAbout: 'О себе',
    sectionJobs: 'Опыт работы',
    sectionEdu: 'Образование',
    sectionSkills: 'Навыки',
    sectionLangs: 'Языки',
    fillNameFirst: 'Заполните хотя бы имя',
    buildingPdf: 'Собираем PDF…',
    noFontFile: (f) => 'нет файла шрифта ' + f,
    downloadName: 'Резюме',
    pdfDone: 'PDF готов',
    pdfFailed: (m) => 'Не удалось собрать PDF: ' + m,
    genericError: 'ошибка',
    confirmClear: 'Очистить все поля? Черновик в этом браузере тоже будет удалён.',
    restored: 'Восстановлен черновик из этого браузера',
    demoFilledToast: 'Пример заполнен — замените на своё',
    demo: {
      name: 'Иванова Мария', role: 'Ведущий бухгалтер',
      phone: '+375 29 000-00-00', email: 'ivanova@example.com', city: 'Минск',
      born: '', citizen: 'Гражданство: РБ', relocate: 'К переезду не готова',
      links: '',
      about: 'Двенадцать лет в бухгалтерии производственных компаний. Веду участок от первички до отчётности, закрываю месяц без переработок.',
      skills: '1С:Бухгалтерия 8.3, ЭДО, налоговая отчётность РБ, МСФО (базово), Excel на уровне сводных таблиц и ВПР',
      jobs: [{ role: 'Ведущий бухгалтер', company: 'ООО «Ромашка»', period: 'март 2021 — н. в.', city: 'Минск',
               text: 'Участок расчётов с поставщиками, 300+ документов в месяц.\nСократила срок закрытия месяца с 10 дней до 4 за счёт перехода на ЭДО.\nПрошли две налоговые проверки без доначислений.' }],
      edu: [{ place: 'БГЭУ', spec: 'Бухгалтерский учёт, анализ и аудит', period: '2010 — 2015', note: '' }],
      langs: [{ name: 'Русский', level: 'родной' }, { name: 'Английский', level: 'B1 — читаю документацию' }]
    },
  },
  en: {
    listsJobsTitle: 'Work Experience',
    jobRole: 'Job Title', jobRolePh: 'Senior Accountant',
    jobCompany: 'Company', jobCompanyPh: 'Acme LLC',
    jobPeriod: 'Period', jobPeriodPh: 'March 2021 — present',
    jobCity: 'City', jobCityPh: 'New York',
    jobText: 'Responsibilities and Achievements', jobTextPh: 'What you did and what came of it. Numbers work better: "cut month-end close from 10 days to 4."',
    listsEduTitle: 'Education',
    eduPlace: 'Institution', eduPlacePh: 'State University',
    eduSpec: 'Field of Study', eduSpecPh: 'Accounting and Auditing',
    eduPeriod: 'Years', eduPeriodPh: '2014 — 2019',
    eduNote: 'Note', eduNotePh: 'Graduated with honors',
    listsLangsTitle: 'Languages',
    langName: 'Language', langNamePh: 'English',
    langLevel: 'Level', langLevelPh: 'B2 — can read documentation, speak at meetings',
    saved: 'Draft saved in this browser',
    saveFailed: "Couldn't save the draft — the browser blocked storage",
    up: 'Move up', down: 'Move down', remove: 'Remove',
    previewNamePlaceholder: 'Full Name',
    sectionAbout: 'About Me',
    sectionJobs: 'Work Experience',
    sectionEdu: 'Education',
    sectionSkills: 'Skills',
    sectionLangs: 'Languages',
    fillNameFirst: 'Fill in at least your name',
    buildingPdf: 'Building PDF…',
    noFontFile: (f) => 'missing font file ' + f,
    downloadName: 'Resume',
    pdfDone: 'PDF ready',
    pdfFailed: (m) => 'Could not build the PDF: ' + m,
    genericError: 'error',
    confirmClear: 'Clear all fields? The draft in this browser will also be deleted.',
    restored: 'Draft restored from this browser',
    demoFilledToast: 'Example filled in — replace it with your own',
    demo: {
      name: 'Jane Smith', role: 'Senior Accountant',
      phone: '+1 555-000-0000', email: 'jane.smith@example.com', city: 'New York',
      born: '', citizen: '', relocate: 'Open to relocation',
      links: '',
      about: 'Twelve years in accounting for manufacturing companies. I own the full cycle from source documents to reporting and close the books on time, every time.',
      skills: 'QuickBooks, NetSuite, tax reporting, IFRS (basic), Excel at the pivot-table and VLOOKUP level',
      jobs: [{ role: 'Senior Accountant', company: 'Acme LLC', period: 'March 2021 — present', city: 'New York',
               text: 'Owned vendor payables, 300+ documents per month.\nCut month-end close from 10 days to 4 by switching to e-invoicing.\nPassed two tax audits with no adjustments.' }],
      edu: [{ place: 'State University', spec: 'Accounting, Analysis and Audit', period: '2010 — 2015', note: '' }],
      langs: [{ name: 'English', level: 'native' }, { name: 'Spanish', level: 'B1 — can read documentation' }]
    },
  },
  es: {
    listsJobsTitle: 'Experiencia Laboral',
    jobRole: 'Puesto', jobRolePh: 'Contador Senior',
    jobCompany: 'Empresa', jobCompanyPh: 'Acme S.L.',
    jobPeriod: 'Período', jobPeriodPh: 'marzo 2021 — actualidad',
    jobCity: 'Ciudad', jobCityPh: 'Madrid',
    jobText: 'Responsabilidades y logros', jobTextPh: 'Qué hiciste y qué resultó de ello. Mejor con números: "reduje el cierre mensual de 10 a 4 días".',
    listsEduTitle: 'Educación',
    eduPlace: 'Centro de estudios', eduPlacePh: 'Universidad Estatal',
    eduSpec: 'Especialidad', eduSpecPh: 'Contabilidad y Auditoría',
    eduPeriod: 'Años', eduPeriodPh: '2014 — 2019',
    eduNote: 'Nota', eduNotePh: 'Graduado con honores',
    listsLangsTitle: 'Idiomas',
    langName: 'Idioma', langNamePh: 'Inglés',
    langLevel: 'Nivel', langLevelPh: 'B2 — leo documentación, hablo en reuniones',
    saved: 'Borrador guardado en este navegador',
    saveFailed: 'No se pudo guardar el borrador — el navegador bloqueó el almacenamiento',
    up: 'Subir', down: 'Bajar', remove: 'Eliminar',
    previewNamePlaceholder: 'Nombre y Apellido',
    sectionAbout: 'Sobre Mí',
    sectionJobs: 'Experiencia Laboral',
    sectionEdu: 'Educación',
    sectionSkills: 'Habilidades',
    sectionLangs: 'Idiomas',
    fillNameFirst: 'Completa al menos tu nombre',
    buildingPdf: 'Generando PDF…',
    noFontFile: (f) => 'falta el archivo de fuente ' + f,
    downloadName: 'Curriculum',
    pdfDone: 'PDF listo',
    pdfFailed: (m) => 'No se pudo generar el PDF: ' + m,
    genericError: 'error',
    confirmClear: '¿Borrar todos los campos? El borrador en este navegador también se eliminará.',
    restored: 'Borrador restaurado desde este navegador',
    demoFilledToast: 'Ejemplo completado — reemplázalo con el tuyo',
    demo: {
      name: 'María López', role: 'Contadora Senior',
      phone: '+34 600 00 00 00', email: 'maria.lopez@example.com', city: 'Madrid',
      born: '', citizen: '', relocate: 'Disponible para reubicación',
      links: '',
      about: 'Doce años en contabilidad de empresas industriales. Gestiono el ciclo completo, desde los documentos primarios hasta la presentación de informes, cerrando cada mes sin retrasos.',
      skills: 'SAP, Contaplus, informes fiscales, NIIF (básico), Excel a nivel de tablas dinámicas y BUSCARV',
      jobs: [{ role: 'Contadora Senior', company: 'Acme S.L.', period: 'marzo 2021 — actualidad', city: 'Madrid',
               text: 'Gestión de cuentas por pagar, más de 300 documentos al mes.\nRedujo el cierre mensual de 10 a 4 días mediante la facturación electrónica.\nSuperó dos inspecciones fiscales sin ajustes.' }],
      edu: [{ place: 'Universidad Estatal', spec: 'Contabilidad, Análisis y Auditoría', period: '2010 — 2015', note: '' }],
      langs: [{ name: 'Español', level: 'nativo' }, { name: 'Inglés', level: 'B1 — leo documentación' }]
    },
  },
    uk: {
    listsJobsTitle: 'Досвід роботи',
    jobRole: 'Посада', jobRolePh: 'Провідний бухгалтер',
    jobCompany: 'Компанія', jobCompanyPh: 'ТОВ «Ромашка»',
    jobPeriod: 'Період', jobPeriodPh: 'березень 2021 — н. ч.',
    jobCity: 'Місто', jobCityPh: 'Київ',
    jobText: 'Обов’язки та досягнення', jobTextPh: 'Що робили й що з цього вийшло. Краще з числами: «скоротив закриття місяця з 10 днів до 4».',
    listsEduTitle: 'Освіта',
    eduPlace: 'Навчальний заклад', eduPlacePh: 'КНЕУ',
    eduSpec: 'Спеціальність', eduSpecPh: 'Бухгалтерський облік і аудит',
    eduPeriod: 'Роки', eduPeriodPh: '2014 — 2019',
    eduNote: 'Примітка', eduNotePh: 'Диплом з відзнакою',
    listsLangsTitle: 'Мови',
    langName: 'Мова', langNamePh: 'Англійська',
    langLevel: 'Рівень', langLevelPh: 'B2 — читаю документацію, говорю на зустрічах',
    saved: 'Чернетку збережено в цьому браузері',
    saveFailed: 'Зберегти чернетку не вийшло — браузер заборонив зберігання',
    up: 'Вище', down: 'Нижче', remove: 'Видалити',
    previewNamePlaceholder: 'Прізвище Ім’я',
    sectionAbout: 'Про себе',
    sectionJobs: 'Досвід роботи',
    sectionEdu: 'Освіта',
    sectionSkills: 'Навички',
    sectionLangs: 'Мови',
    fillNameFirst: 'Заповніть хоча б ім’я',
    buildingPdf: 'Збираємо PDF…',
    noFontFile: (f) => 'немає файла шрифту ' + f,
    downloadName: 'Резюме',
    pdfDone: 'PDF готовий',
    pdfFailed: (m) => 'Не вдалося зібрати PDF: ' + m,
    genericError: 'помилка',
    confirmClear: 'Очистити всі поля? Чернетку в цьому браузері теж буде видалено.',
    restored: 'Відновлено чернетку з цього браузера',
    demoFilledToast: 'Приклад заповнено — замініть на своє',
    demo: {
      name: 'Іваненко Марія', role: 'Провідний бухгалтер',
      phone: '+380 50 000-00-00', email: 'ivanenko@example.com', city: 'Київ',
      born: '', citizen: 'Громадянство: Україна', relocate: 'До переїзду не готова',
      links: '',
      about: 'Дванадцять років у бухгалтерії виробничих компаній. Веду ділянку від первинки до звітності, закриваю місяць без переробок.',
      skills: '1С:Бухгалтерія 8.3, ЕДО, податкова звітність України, МСФЗ (базово), Excel на рівні зведених таблиць і ВПР',
      jobs: [{ role: 'Провідний бухгалтер', company: 'ТОВ «Ромашка»', period: 'березень 2021 — н. ч.', city: 'Київ',
               text: 'Ділянка розрахунків із постачальниками, 300+ документів на місяць.\nСкоротила термін закриття місяця з 10 днів до 4 завдяки переходу на ЕДО.\nПройшли дві податкові перевірки без донарахувань.' }],
      edu: [{ place: 'КНЕУ', spec: 'Бухгалтерський облік, аналіз і аудит', period: '2010 — 2015', note: '' }],
      langs: [{ name: 'Українська', level: 'рідна' }, { name: 'Англійська', level: 'B1 — читаю документацію' }]
    },
  },
};
const L_RS = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_rs(key) {
  const dict = T_RS[L_RS] || T_RS.ru;
  return dict[key] !== undefined ? dict[key] : T_RS.ru[key];
}

const FONT_REGULAR = 'fonts/Roboto-Regular.ttf';
const FONT_BOLD    = 'fonts/Roboto-Bold.ttf';   // может отсутствовать — см. ниже
const STORAGE_KEY  = 'solvly-resume';

const form      = document.getElementById('resume-form');
const preview   = document.getElementById('preview');
const btnPdf    = document.getElementById('btn-pdf');
const btnClear  = document.getElementById('btn-clear');
const btnDemo   = document.getElementById('btn-demo');
const saveNote  = document.getElementById('save-note');
const toast     = document.getElementById('toast');

// Разделы со списками: у каждого свой набор полей.
const LISTS = {
  jobs: {
    get title() { return t_rs('listsJobsTitle'); },
    get fields() { return [
      { k: 'role',    label: t_rs('jobRole'),    ph: t_rs('jobRolePh') },
      { k: 'company', label: t_rs('jobCompany'), ph: t_rs('jobCompanyPh') },
      { k: 'period',  label: t_rs('jobPeriod'),  ph: t_rs('jobPeriodPh') },
      { k: 'city',    label: t_rs('jobCity'),    ph: t_rs('jobCityPh') },
      { k: 'text',    label: t_rs('jobText'),    ph: t_rs('jobTextPh'), big: true }
    ]; }
  },
  edu: {
    get title() { return t_rs('listsEduTitle'); },
    get fields() { return [
      { k: 'place',  label: t_rs('eduPlace'),  ph: t_rs('eduPlacePh') },
      { k: 'spec',   label: t_rs('eduSpec'),   ph: t_rs('eduSpecPh') },
      { k: 'period', label: t_rs('eduPeriod'), ph: t_rs('eduPeriodPh') },
      { k: 'note',   label: t_rs('eduNote'),   ph: t_rs('eduNotePh') }
    ]; }
  },
  langs: {
    get title() { return t_rs('listsLangsTitle'); },
    get fields() { return [
      { k: 'name',  label: t_rs('langName'),  ph: t_rs('langNamePh') },
      { k: 'level', label: t_rs('langLevel'), ph: t_rs('langLevelPh') }
    ]; }
  }
};

let state = blank();
let saveTimer = null;

function blank() {
  return {
    name: '', role: '', phone: '', email: '', city: '',
    born: '', citizen: '', relocate: '', links: '',
    about: '', skills: '',
    jobs: [], edu: [], langs: []
  };
}

// ============================================================
// Сохранение черновика
// ============================================================
// Держим только на этом устройстве. Резюме — это персональные данные,
// и отправлять их куда-либо ради «удобства» неправильно.
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      saveNote.textContent = t_rs('saved');
    } catch (e) {
      saveNote.textContent = t_rs('saveFailed');
    }
  }, 400);
}

function restore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return false;
    state = Object.assign(blank(), data);
    ['jobs', 'edu', 'langs'].forEach(k => { if (!Array.isArray(state[k])) state[k] = []; });
    return true;
  } catch (e) { return false; }
}

// ============================================================
// Форма
// ============================================================
function bindSimple() {
  form.querySelectorAll('[data-field]').forEach(el => {
    el.value = state[el.dataset.field] || '';
    el.addEventListener('input', () => {
      state[el.dataset.field] = el.value;
      render();
      save();
    });
  });
}

function renderLists() {
  Object.keys(LISTS).forEach(key => {
    const box = document.getElementById('list-' + key);
    if (!box) return;
    box.innerHTML = '';

    state[key].forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'rs-item';

      const head = document.createElement('div');
      head.className = 'rs-item-head';
      const num = document.createElement('span');
      num.className = 'rs-item-num';
      num.textContent = '#' + (idx + 1);
      head.appendChild(num);

      head.appendChild(mkBtn('↑', t_rs('up'), () => moveItem(key, idx, -1)));
      head.appendChild(mkBtn('↓', t_rs('down'), () => moveItem(key, idx, 1)));
      head.appendChild(mkBtn('✕', t_rs('remove'), () => {
        state[key].splice(idx, 1);
        renderLists(); render(); save();
      }));
      card.appendChild(head);

      LISTS[key].fields.forEach(f => {
        const wrap = document.createElement('div');
        wrap.className = 'rs-field';
        const lab = document.createElement('label');
        lab.className = 'rs-label';
        lab.textContent = f.label;
        const inp = document.createElement(f.big ? 'textarea' : 'input');
        inp.className = f.big ? 'rs-input rs-textarea' : 'rs-input';
        inp.placeholder = f.ph || '';
        inp.value = item[f.k] || '';
        if (f.big) inp.rows = 4;
        inp.addEventListener('input', () => { item[f.k] = inp.value; render(); save(); });
        wrap.appendChild(lab); wrap.appendChild(inp);
        card.appendChild(wrap);
      });

      box.appendChild(card);
    });
  });
}

function mkBtn(text, title, fn) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'rs-mini-btn';
  b.textContent = text;
  b.title = title;
  b.addEventListener('click', fn);
  return b;
}

function moveItem(key, i, d) {
  const j = i + d;
  if (j < 0 || j >= state[key].length) return;
  const t = state[key][i]; state[key][i] = state[key][j]; state[key][j] = t;
  renderLists(); render(); save();
}

document.querySelectorAll('[data-add]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.add;
    const item = {};
    LISTS[key].fields.forEach(f => item[f.k] = '');
    state[key].push(item);
    renderLists(); render(); save();
  });
});

// ============================================================
// Предпросмотр
// ============================================================
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function contactLine() {
  return [state.phone, state.email, state.city, state.born, state.citizen, state.relocate]
    .filter(v => v && v.trim()).map(esc).join(' · ');
}

function render() {
  let html = '';
  html += '<div class="rs-p-name">' + (esc(state.name) || '<span class="rs-p-dim">' + t_rs('previewNamePlaceholder') + '</span>') + '</div>';
  if (state.role) html += '<div class="rs-p-role">' + esc(state.role) + '</div>';
  const c = contactLine();
  if (c) html += '<div class="rs-p-contacts">' + c + '</div>';
  if (state.links) html += '<div class="rs-p-contacts">' + esc(state.links) + '</div>';

  if (state.about.trim()) {
    html += section(t_rs('sectionAbout')) + '<div class="rs-p-text">' + esc(state.about).replace(/\n/g, '<br>') + '</div>';
  }

  if (state.jobs.some(notEmpty)) {
    html += section(t_rs('sectionJobs'));
    state.jobs.filter(notEmpty).forEach(j => {
      html += '<div class="rs-p-block">';
      html += '<div class="rs-p-line"><strong>' + esc(j.role || '—') + '</strong>' +
              (j.period ? '<span class="rs-p-period">' + esc(j.period) + '</span>' : '') + '</div>';
      const sub = [j.company, j.city].filter(Boolean).map(esc).join(' · ');
      if (sub) html += '<div class="rs-p-sub">' + sub + '</div>';
      if (j.text) html += '<div class="rs-p-text">' + esc(j.text).replace(/\n/g, '<br>') + '</div>';
      html += '</div>';
    });
  }

  if (state.edu.some(notEmpty)) {
    html += section(t_rs('sectionEdu'));
    state.edu.filter(notEmpty).forEach(e => {
      html += '<div class="rs-p-block">';
      html += '<div class="rs-p-line"><strong>' + esc(e.place || '—') + '</strong>' +
              (e.period ? '<span class="rs-p-period">' + esc(e.period) + '</span>' : '') + '</div>';
      const sub = [e.spec, e.note].filter(Boolean).map(esc).join(' · ');
      if (sub) html += '<div class="rs-p-sub">' + sub + '</div>';
      html += '</div>';
    });
  }

  if (state.skills.trim()) {
    html += section(t_rs('sectionSkills')) + '<div class="rs-p-text">' + esc(state.skills).replace(/\n/g, '<br>') + '</div>';
  }

  if (state.langs.some(notEmpty)) {
    html += section(t_rs('sectionLangs'));
    state.langs.filter(notEmpty).forEach(l => {
      html += '<div class="rs-p-line-simple">' + esc(l.name || '—') +
              (l.level ? ' — ' + esc(l.level) : '') + '</div>';
    });
  }

  preview.innerHTML = html;
}

function section(t) { return '<div class="rs-p-section">' + esc(t) + '</div>'; }
function notEmpty(o) { return Object.keys(o).some(k => (o[k] || '').trim()); }

// ============================================================
// Сборка PDF
// ============================================================
btnPdf.addEventListener('click', makePdf);

async function makePdf() {
  if (!state.name.trim()) { showToast(t_rs('fillNameFirst')); return; }
  btnPdf.disabled = true;
  const old = btnPdf.textContent;
  btnPdf.textContent = t_rs('buildingPdf');

  try {
    const doc = await PDFLib.PDFDocument.create();
    doc.registerFontkit(window.fontkit);

    const regularBytes = await fetchFont(FONT_REGULAR);
    if (!regularBytes) throw new Error(t_rs('noFontFile')(FONT_REGULAR));
    const regular = await doc.embedFont(regularBytes, { subset: true });

    // Жирное начертание отдельным файлом, если он есть на сервере.
    // Если нет — обходимся: текст рисуется дважды с крошечным сдвигом,
    // и штрих становится плотнее. Это заметно хуже настоящего жирного,
    // но лучше, чем заголовки, неотличимые от обычного текста.
    const boldBytes = await fetchFont(FONT_BOLD);
    const bold = boldBytes ? await doc.embedFont(boldBytes, { subset: true }) : null;

    const L = layout(doc, regular, bold);

    L.text(state.name, { size: 20, bold: true, gap: 2 });
    if (state.role) L.text(state.role, { size: 12.5, color: 0.35, gap: 4 });
    const c = contactLine();
    if (c) L.text(c, { size: 9.5, color: 0.4, gap: 2 });
    if (state.links) L.text(state.links, { size: 9.5, color: 0.4 });
    L.gap(8);

    if (state.about.trim()) { L.heading(t_rs('sectionAbout')); L.para(state.about); }

    if (state.jobs.some(notEmpty)) {
      L.heading(t_rs('sectionJobs'));
      state.jobs.filter(notEmpty).forEach(j => {
        L.row(j.role || '—', j.period || '', { size: 11, bold: true });
        const sub = [j.company, j.city].filter(Boolean).join(' · ');
        if (sub) L.text(sub, { size: 9.5, color: 0.4, gap: 1 });
        if (j.text) L.para(j.text, { size: 10, gap: 8 });
        else L.gap(8);
      });
    }

    if (state.edu.some(notEmpty)) {
      L.heading(t_rs('sectionEdu'));
      state.edu.filter(notEmpty).forEach(e => {
        L.row(e.place || '—', e.period || '', { size: 11, bold: true });
        const sub = [e.spec, e.note].filter(Boolean).join(' · ');
        if (sub) L.text(sub, { size: 9.5, color: 0.4, gap: 8 });
        else L.gap(8);
      });
    }

    if (state.skills.trim()) { L.heading(t_rs('sectionSkills')); L.para(state.skills); }

    if (state.langs.some(notEmpty)) {
      L.heading(t_rs('sectionLangs'));
      state.langs.filter(notEmpty).forEach(l => {
        L.text((l.name || '—') + (l.level ? ' — ' + l.level : ''), { size: 10, gap: 3 });
      });
    }

    const bytes = await doc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (state.name.trim().replace(/[\\/:*?"<>|]/g, '') || t_rs('downloadName')) + '.pdf';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast(t_rs('pdfDone'));
  } catch (e) {
    console.error(e);
    showToast(t_rs('pdfFailed')(e.message || t_rs('genericError')));
  } finally {
    btnPdf.disabled = false;
    btnPdf.textContent = old;
  }
}

async function fetchFont(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    return await r.arrayBuffer();
  } catch (e) { return null; }
}

// Простая раскладка страницы: пишем сверху вниз, переносим по словам,
// заводим новую страницу, когда место кончилось.
function layout(doc, regular, bold) {
  const A4 = [595.28, 841.89];
  const M = 48;                       // поля
  const W = A4[0] - M * 2;
  let page = doc.addPage(A4);
  let y = A4[1] - M;

  function need(h) {
    if (y - h >= M) return;
    page = doc.addPage(A4);
    y = A4[1] - M;
  }

  function font(isBold) { return isBold && bold ? bold : regular; }

  function draw(str, x, size, isBold, color) {
    const f = font(isBold);
    const g = color == null ? 0 : color;
    page.drawText(str, { x: x, y: y, size: size, font: f, color: PDFLib.rgb(g, g, g) });
    // Подмена жирного, когда настоящего файла нет.
    if (isBold && !bold) {
      page.drawText(str, { x: x + 0.3, y: y, size: size, font: f, color: PDFLib.rgb(g, g, g) });
    }
  }

  // Перенос по словам. Слово длиннее строки режем — иначе оно уедет за поле.
  function wrap(str, size, isBold, width) {
    const f = font(isBold);
    const out = [];
    String(str).split('\n').forEach(paragraph => {
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(''); return; }
      let line = '';
      words.forEach(w => {
        const probe = line ? line + ' ' + w : w;
        if (f.widthOfTextAtSize(probe, size) <= width) { line = probe; return; }
        if (line) out.push(line);
        if (f.widthOfTextAtSize(w, size) <= width) { line = w; return; }
        let chunk = '';
        for (const ch of w) {
          if (f.widthOfTextAtSize(chunk + ch, size) > width) { out.push(chunk); chunk = ch; }
          else chunk += ch;
        }
        line = chunk;
      });
      if (line) out.push(line);
    });
    return out;
  }

  return {
    gap(h) { y -= h; },

    text(str, o) {
      o = o || {};
      const size = o.size || 10;
      const lh = size * 1.35;
      wrap(str, size, o.bold, W).forEach(line => {
        need(lh);
        y -= lh;
        if (line) draw(line, M, size, o.bold, o.color);
      });
      y -= (o.gap == null ? 0 : o.gap);
    },

    // Заголовок раздела с чертой под ним.
    heading(str) {
      need(34);
      y -= 16;
      draw(str.toUpperCase(), M, 10.5, true, 0.35);
      y -= 6;
      page.drawLine({
        start: { x: M, y: y }, end: { x: M + W, y: y },
        thickness: 0.7, color: PDFLib.rgb(0.82, 0.85, 0.88)
      });
      y -= 8;
    },

    // Строка с прижатой вправо датой: если не помещается, дата уходит вниз.
    row(left, right, o) {
      o = o || {};
      const size = o.size || 11;
      const lh = size * 1.35;
      const f = font(o.bold);
      const rw = right ? f.widthOfTextAtSize(right, 9.5) : 0;
      const lines = wrap(left, size, o.bold, W - (rw ? rw + 14 : 0));
      lines.forEach((line, i) => {
        need(lh);
        y -= lh;
        draw(line, M, size, o.bold);
        if (i === 0 && right) {
          page.drawText(right, {
            x: M + W - rw, y: y, size: 9.5, font: regular, color: PDFLib.rgb(0.4, 0.4, 0.4)
          });
        }
      });
      y -= 1;
    },

    para(str, o) {
      o = o || {};
      this.text(str, { size: o.size || 10, gap: o.gap == null ? 6 : o.gap });
    }
  };
}

// ============================================================
// Прочее
// ============================================================
btnClear.addEventListener('click', () => {
  if (!confirm(t_rs('confirmClear'))) return;
  state = blank();
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  bindSimple(); renderLists(); render();
  saveNote.textContent = '';
});

btnDemo.addEventListener('click', () => {
  state = Object.assign(blank(), JSON.parse(JSON.stringify(t_rs('demo'))));
  bindSimple(); renderLists(); render(); save();
  showToast(t_rs('demoFilledToast'));
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

if (restore()) saveNote.textContent = t_rs('restored');
bindSimple();
renderLists();
render();
