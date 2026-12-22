import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';

// worker с того же CDN — как в остальных инструментах для PDF
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

const CDN_JSZIP = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';

const T_PI = {
  ru: {
    needPdf: 'Нужен файл PDF',
    passwordProtected: 'Файл защищён паролем — сначала снимите защиту',
    openFailed: 'Не удалось открыть PDF: файл повреждён или это не PDF',
    pageWord: (n) => plural(n, 'страница', 'страницы', 'страниц'),
    pagesPlaceholder: (max) => '1-' + max + ' (пусто — все)',
    tooManyPages: (max, s) => 'В документе ' + max + ' стр., а указано ' + s,
    tooManyPage: (max, n) => 'В документе ' + max + ' стр., а указана ' + n,
    badEntry: (s) => 'Не понял запись «' + s + '». Пишите так: 1-3, 5, 8-',
    willSave: (n) => 'Будет сохранено страниц: ' + n,
    approxSize: (w, h) => 'Примерный размер картинки: ' + w + ' × ' + h + ' точек',
    tooBigWarn: '. Многовато для одного захода — возьмите разрешение пониже или разбейте на части, иначе вкладка может закрыться от нехватки памяти.',
    noPagesChosen: 'Не выбрано ни одной страницы',
    progressPage: (n, total) => 'Страница ' + n + ' из ' + total + '…',
    pageError: (n, msg) => 'Ошибка на странице ' + n + ': ' + (msg || 'не удалось обработать'),
    cancelled: 'Отменено',
    done: 'Готово',
    resultInfo: (count, size) => 'Готово страниц: ' + count + ' · общий размер ' + size,
    pageAlt: (n) => 'Страница ' + n,
    pageMeta: (n, w, h, size) => 'Стр. ' + n + ' · ' + w + '×' + h + ' · ' + size,
    download: 'Скачать',
    fileSuffix: '_стр',
    zipSuffix: '_страницы',
    buildingZip: 'Собираем архив…',
    zipFailed: (msg) => 'Не удалось собрать архив: ' + (msg || 'ошибка'),
    libFailed: 'библиотека не загрузилась',
    b: 'Б', kb: 'КБ', mb: 'МБ',
  },
  en: {
    needPdf: 'A PDF file is required',
    passwordProtected: 'The file is password-protected — remove the protection first',
    openFailed: 'Could not open the PDF: the file is corrupted or not a PDF',
    pageWord: (n) => n === 1 ? 'page' : 'pages',
    pagesPlaceholder: (max) => '1-' + max + ' (empty — all)',
    tooManyPages: (max, s) => 'The document has ' + max + ' pages, but you entered ' + s,
    tooManyPage: (max, n) => 'The document has ' + max + ' pages, but you entered ' + n,
    badEntry: (s) => 'Could not understand "' + s + '". Use this format: 1-3, 5, 8-',
    willSave: (n) => 'Pages to be saved: ' + n,
    approxSize: (w, h) => 'Approximate image size: ' + w + ' × ' + h + ' px',
    tooBigWarn: '. That’s a lot for one run — pick a lower resolution or split into parts, otherwise the tab may crash from low memory.',
    noPagesChosen: 'No pages selected',
    progressPage: (n, total) => 'Page ' + n + ' of ' + total + '…',
    pageError: (n, msg) => 'Error on page ' + n + ': ' + (msg || 'could not process'),
    cancelled: 'Cancelled',
    done: 'Done',
    resultInfo: (count, size) => 'Pages done: ' + count + ' · total size ' + size,
    pageAlt: (n) => 'Page ' + n,
    pageMeta: (n, w, h, size) => 'Page ' + n + ' · ' + w + '×' + h + ' · ' + size,
    download: 'Download',
    fileSuffix: '_page',
    zipSuffix: '_pages',
    buildingZip: 'Building archive…',
    zipFailed: (msg) => 'Could not build the archive: ' + (msg || 'error'),
    libFailed: 'the library failed to load',
    b: 'B', kb: 'KB', mb: 'MB',
  },
  es: {
    needPdf: 'Se necesita un archivo PDF',
    passwordProtected: 'El archivo está protegido con contraseña — quita la protección primero',
    openFailed: 'No se pudo abrir el PDF: el archivo está dañado o no es un PDF',
    pageWord: (n) => n === 1 ? 'página' : 'páginas',
    pagesPlaceholder: (max) => '1-' + max + ' (vacío — todas)',
    tooManyPages: (max, s) => 'El documento tiene ' + max + ' págs., pero indicaste ' + s,
    tooManyPage: (max, n) => 'El documento tiene ' + max + ' págs., pero indicaste ' + n,
    badEntry: (s) => 'No entendí «' + s + '». Escribe así: 1-3, 5, 8-',
    willSave: (n) => 'Páginas que se guardarán: ' + n,
    approxSize: (w, h) => 'Tamaño aproximado de la imagen: ' + w + ' × ' + h + ' px',
    tooBigWarn: '. Es demasiado para una sola vez — elige una resolución menor o divide en partes, o la pestaña podría cerrarse por falta de memoria.',
    noPagesChosen: 'No se seleccionó ninguna página',
    progressPage: (n, total) => 'Página ' + n + ' de ' + total + '…',
    pageError: (n, msg) => 'Error en la página ' + n + ': ' + (msg || 'no se pudo procesar'),
    cancelled: 'Cancelado',
    done: 'Listo',
    resultInfo: (count, size) => 'Páginas listas: ' + count + ' · tamaño total ' + size,
    pageAlt: (n) => 'Página ' + n,
    pageMeta: (n, w, h, size) => 'Pág. ' + n + ' · ' + w + '×' + h + ' · ' + size,
    download: 'Descargar',
    fileSuffix: '_pag',
    zipSuffix: '_paginas',
    buildingZip: 'Generando archivo…',
    zipFailed: (msg) => 'No se pudo generar el archivo: ' + (msg || 'error'),
    libFailed: 'no se pudo cargar la librería',
    b: 'B', kb: 'KB', mb: 'MB',
  },
    uk: {
    needPdf: 'Потрібен файл PDF',
    passwordProtected: 'Файл захищено паролем — спершу зніміть захист',
    openFailed: 'Не вдалося відкрити PDF: файл пошкоджено або це не PDF',
    pageWord: (n) => plural(n, 'сторінка', 'сторінки', 'сторінок'),
    pagesPlaceholder: (max) => '1-' + max + ' (порожньо — усі)',
    tooManyPages: (max, s) => 'У документі ' + max + ' стор., а вказано ' + s,
    tooManyPage: (max, n) => 'У документі ' + max + ' стор., а вказана ' + n,
    badEntry: (s) => 'Не зрозумів запис «' + s + '». Пишіть так: 1-3, 5, 8-',
    willSave: (n) => 'Буде збережено сторінок: ' + n,
    approxSize: (w, h) => 'Приблизний розмір картинки: ' + w + ' × ' + h + ' точок',
    tooBigWarn: '. Забагато для одного заходу — візьміть нижчу роздільність або розбийте на частини, інакше вкладка може закритися через брак пам’яті.',
    noPagesChosen: 'Не вибрано жодної сторінки',
    progressPage: (n, total) => 'Сторінка ' + n + ' з ' + total + '…',
    pageError: (n, msg) => 'Помилка на сторінці ' + n + ': ' + (msg || 'не вдалося обробити'),
    cancelled: 'Скасовано',
    done: 'Готово',
    resultInfo: (count, size) => 'Готово сторінок: ' + count + ' · загальний розмір ' + size,
    pageAlt: (n) => 'Сторінка ' + n,
    pageMeta: (n, w, h, size) => 'Стор. ' + n + ' · ' + w + '×' + h + ' · ' + size,
    download: 'Завантажити',
    fileSuffix: '_стор',
    zipSuffix: '_сторінки',
    buildingZip: 'Збираємо архів…',
    zipFailed: (msg) => 'Не вдалося зібрати архів: ' + (msg || 'помилка'),
    libFailed: 'бібліотека не завантажилась',
    b: 'Б', kb: 'КБ', mb: 'МБ',
  },
};
const L_PI = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_pi(key, ...args) {
  const dict = T_PI[L_PI] || T_PI.ru;
  const v = dict[key] !== undefined ? dict[key] : T_PI.ru[key];
  return typeof v === 'function' ? v(...args) : v;
}

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const settings   = document.getElementById('settings');
const progressEl = document.getElementById('progress');
const resultEl   = document.getElementById('result');
const fileMeta   = document.getElementById('file-meta');
const pagesInput = document.getElementById('pages');
const pagesHint  = document.getElementById('pages-hint');
const formatSel  = document.getElementById('out-format');
const dpiSel     = document.getElementById('out-dpi');
const qualityRow = document.getElementById('quality-row');
const qualitySel = document.getElementById('out-quality');
const sizeNote   = document.getElementById('size-note');
const progFill   = document.getElementById('progress-fill');
const progText   = document.getElementById('progress-text');
const grid       = document.getElementById('result-grid');
const resultInfo = document.getElementById('result-info');
const toast      = document.getElementById('toast');

let pdfDoc = null;
let fileName = '';
let pageCount = 0;
let results = [];      // { page, blob, url, w, h }
let cancelled = false;

// Предохранитель: 300 точек на дюйм для листа A4 — это около 8.7 миллиона
// точек, и каждый холст держит их в памяти несжатыми. На десятке страниц
// вкладка на слабой машине просто закрывается. Считаем заранее и предупреждаем.
const MAX_TOTAL_MPX = 260;

// ============================================================
// Панели
// ============================================================
const PANELS = [dropzone, settings, progressEl, resultEl];
const HEADER_H = 60;

function showPanel(target) {
  PANELS.forEach(p => { if (p && p !== target) p.style.display = 'none'; });
  if (!target) return;
  target.style.display = 'block';
  target.classList.remove('panel-appear');
  void target.offsetWidth;
  target.classList.add('panel-appear');
  const top = target.getBoundingClientRect().top;
  if (top >= HEADER_H + 8 && top < window.innerHeight * 0.6) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: window.pageYOffset + top - HEADER_H - 16, behavior: reduce ? 'auto' : 'smooth' });
}

// ============================================================
// Загрузка файла
// ============================================================
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  loadFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => loadFile(fileInput.files[0]));

async function loadFile(file) {
  if (!file) return;
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
    showToast(t_pi('needPdf'));
    return;
  }
  fileName = file.name.replace(/\.pdf$/i, '');
  try {
    const buf = new Uint8Array(await file.arrayBuffer());
    pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
    pageCount = pdfDoc.numPages;
  } catch (e) {
    // Чаще всего это защищённый паролем файл — про него скажем отдельно,
    // иначе человек будет думать, что сломан инструмент.
    showToast(/password/i.test(e && e.message || '')
      ? t_pi('passwordProtected')
      : t_pi('openFailed'));
    return;
  }

  fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${formatBytes(file.size)} · ${pageCount} ${t_pi('pageWord', pageCount)}`;
  pagesInput.value = '';
  pagesInput.placeholder = t_pi('pagesPlaceholder', pageCount);
  updateHint();
  showPanel(settings);
}

// ============================================================
// Выбор страниц
// ============================================================
// "1-3, 5, 8-" -> [1,2,3,5,8,...]. Пустая строка — все страницы.
function parsePages(str, max) {
  str = String(str || '').trim();
  if (!str) return { pages: range(1, max), error: null };
  const out = new Set();
  for (const chunk of str.split(',')) {
    const s = chunk.trim();
    if (!s) continue;
    let m = s.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      let a = +m[1], b = +m[2];
      if (a > b) { const t = a; a = b; b = t; }   // «5-2» понимаем как «2-5»
      if (a < 1 || b > max) return { pages: [], error: t_pi('tooManyPages', max, s) };
      for (let i = a; i <= b; i++) out.add(i);
      continue;
    }
    m = s.match(/^(\d+)\s*-$/);                     // «8-» — с восьмой до конца
    if (m) {
      const a = +m[1];
      if (a < 1 || a > max) return { pages: [], error: t_pi('tooManyPages', max, s) };
      for (let i = a; i <= max; i++) out.add(i);
      continue;
    }
    if (/^\d+$/.test(s)) {
      const n = +s;
      if (n < 1 || n > max) return { pages: [], error: t_pi('tooManyPage', max, n) };
      out.add(n);
      continue;
    }
    return { pages: [], error: t_pi('badEntry', s) };
  }
  return { pages: [...out].sort((a, b) => a - b), error: null };
}

function range(a, b) {
  const r = [];
  for (let i = a; i <= b; i++) r.push(i);
  return r;
}

async function updateHint() {
  if (!pdfDoc) return;
  const r = parsePages(pagesInput.value, pageCount);
  if (r.error) {
    pagesHint.textContent = r.error;
    pagesHint.classList.add('err');
    sizeNote.textContent = '';
    return;
  }
  pagesHint.classList.remove('err');
  pagesHint.textContent = t_pi('willSave', r.pages.length);

  // Прикидываем нагрузку на первой странице: остальные обычно того же размера.
  try {
    const page = await pdfDoc.getPage(r.pages[0] || 1);
    const vp = page.getViewport({ scale: +dpiSel.value / 72 });
    const mpx = (vp.width * vp.height) / 1e6;
    const total = mpx * r.pages.length;
    sizeNote.textContent = t_pi('approxSize', Math.round(vp.width), Math.round(vp.height));
    if (total > MAX_TOTAL_MPX) {
      sizeNote.textContent += t_pi('tooBigWarn');
      sizeNote.classList.add('warn');
    } else {
      sizeNote.classList.remove('warn');
    }
  } catch (e) { sizeNote.textContent = ''; }
}

pagesInput.addEventListener('input', updateHint);
dpiSel.addEventListener('change', updateHint);
formatSel.addEventListener('change', () => {
  // У PNG нет качества сжатия — прятать поле честнее, чем показывать
  // настройку, которая ни на что не влияет.
  qualityRow.style.display = formatSel.value === 'image/png' ? 'none' : 'flex';
});

// ============================================================
// Преобразование
// ============================================================
document.getElementById('btn-convert').addEventListener('click', convert);

async function convert() {
  const r = parsePages(pagesInput.value, pageCount);
  if (r.error) { showToast(r.error); return; }
  if (!r.pages.length) { showToast(t_pi('noPagesChosen')); return; }

  cancelled = false;
  clearResults();
  showPanel(progressEl);

  const scale = +dpiSel.value / 72;
  const fmt = formatSel.value;
  const q = +qualitySel.value;

  for (let i = 0; i < r.pages.length; i++) {
    if (cancelled) return;
    const n = r.pages[i];
    setProgress(Math.round(i / r.pages.length * 100), t_pi('progressPage', n, r.pages[r.pages.length - 1]));

    try {
      const page = await pdfDoc.getPage(n);
      const vp = page.getViewport({ scale: scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      const ctx = canvas.getContext('2d');

      // JPEG не умеет прозрачность: без заливки прозрачные места станут
      // чёрными. PDF обычно белый, поэтому подкладываем белый лист.
      if (fmt === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const blob = await new Promise((res, rej) => {
        canvas.toBlob(b => {
          if (!b) { rej(new Error('no blob')); return; }
          // Тот же молчаливый откат на PNG, что и в конверторе изображений.
          if (fmt !== 'image/png' && b.type && b.type !== fmt) {
            rej(new Error(fmt.split('/')[1].toUpperCase()));
            return;
          }
          res(b);
        }, fmt, fmt === 'image/png' ? undefined : q);
      });

      results.push({ page: n, blob: blob, url: URL.createObjectURL(blob), w: canvas.width, h: canvas.height });

      // Освобождаем холст сразу: иначе память копится до конца прогона.
      canvas.width = canvas.height = 0;
    } catch (e) {
      showPanel(settings);
      showToast(t_pi('pageError', n, e.message));
      clearResults();
      return;
    }
  }

  setProgress(100, t_pi('done'));
  showResults();
}

document.getElementById('btn-cancel').addEventListener('click', () => {
  cancelled = true;
  clearResults();
  showPanel(settings);
  showToast(t_pi('cancelled'));
});

// ============================================================
// Результат
// ============================================================
function showResults() {
  const ext = extFor(formatSel.value);
  const total = results.reduce((s, r) => s + r.blob.size, 0);
  resultInfo.textContent = t_pi('resultInfo', results.length, formatBytes(total));

  grid.innerHTML = '';
  results.forEach(r => {
    const card = document.createElement('div');
    card.className = 'pi-card';

    const img = document.createElement('img');
    img.className = 'pi-thumb';
    img.src = r.url;
    img.loading = 'lazy';
    img.alt = t_pi('pageAlt', r.page);

    const meta = document.createElement('div');
    meta.className = 'pi-meta';
    meta.textContent = t_pi('pageMeta', r.page, r.w, r.h, formatBytes(r.blob.size));

    const btn = document.createElement('button');
    btn.className = 'format-copy';
    btn.type = 'button';
    btn.textContent = t_pi('download');
    btn.addEventListener('click', () => saveOne(r, ext));

    card.appendChild(img);
    card.appendChild(meta);
    card.appendChild(btn);
    grid.appendChild(card);
  });

  showPanel(resultEl);
}

function saveOne(r, ext) {
  const a = document.createElement('a');
  a.href = r.url;
  a.download = fileName + t_pi('fileSuffix') + pad(r.page) + '.' + ext;
  document.body.appendChild(a); a.click(); a.remove();
}

document.getElementById('btn-zip').addEventListener('click', async () => {
  if (!results.length) return;
  const btn = document.getElementById('btn-zip');
  btn.disabled = true;
  const old = btn.textContent;
  btn.textContent = t_pi('buildingZip');
  try {
    await loadJSZip();
    const zip = new window.JSZip();
    const ext = extFor(formatSel.value);
    results.forEach(r => zip.file(fileName + t_pi('fileSuffix') + pad(r.page) + '.' + ext, r.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName + t_pi('zipSuffix') + '.zip';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (e) {
    showToast(t_pi('zipFailed', e.message));
  } finally {
    btn.disabled = false;
    btn.textContent = old;
  }
});

// Библиотека архива нужна не всем — тянем её только при нажатии,
// чтобы не грузить лишнее тем, кто скачивает по одной странице.
function loadJSZip() {
  if (window.JSZip) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = CDN_JSZIP;
    s.onload = res;
    s.onerror = () => rej(new Error(t_pi('libFailed')));
    document.head.appendChild(s);
  });
}

document.getElementById('btn-again').addEventListener('click', () => showPanel(settings));
document.getElementById('btn-reset').addEventListener('click', () => {
  clearResults();
  pdfDoc = null;
  fileInput.value = '';
  showPanel(dropzone);
});

function clearResults() {
  results.forEach(r => URL.revokeObjectURL(r.url));
  results = [];
  grid.innerHTML = '';
}

// ============================================================
// Утилиты
// ============================================================
function extFor(mime) {
  return { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[mime] || 'png';
}

function pad(n) { return (n < 10 ? '00' : n < 100 ? '0' : '') + n; }

function setProgress(pct, text) {
  progFill.style.width = pct + '%';
  progText.textContent = text;
}

function formatBytes(b) {
  if (b < 1024) return b + ' ' + t_pi('b');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_pi('kb');
  return (b / 1024 / 1024).toFixed(1) + ' ' + t_pi('mb');
}

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}
