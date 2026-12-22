import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

const PDFLib = window.PDFLib;

// ---------- локализация ----------
const T_PR = {
  ru: {
    preparing: 'Готовим страницы…',
    needPdf: 'Нужен файл формата PDF',
    reading: 'Читаем документ…',
    preparingPage: (i, total) => `Готовим страницу ${i} из ${total}…`,
    passwordProtected: 'PDF защищён паролем — сначала снимите защиту',
    readFailed: 'Не удалось прочитать PDF. Возможно, файл повреждён',
    nothingChanged: 'Ничего не изменено — поверните хотя бы одну страницу',
    saving: 'Сохраняю…',
    fileSuffix: '_rotated.pdf',
    done: 'Готово — файл скачан',
    saveFailedPrefix: 'Не удалось сохранить: ',
    unknownError: 'неизвестная ошибка',
    b: 'Б', kb: 'КБ', mb: 'МБ',
    left: 'Влево', right: 'Вправо',
  },
  en: {
    preparing: 'Preparing pages…',
    needPdf: 'A PDF file is required',
    reading: 'Reading the document…',
    preparingPage: (i, total) => `Preparing page ${i} of ${total}…`,
    passwordProtected: 'The PDF is password-protected — remove the protection first',
    readFailed: "Couldn't read the PDF. It might be corrupted",
    nothingChanged: "Nothing changed — rotate at least one page",
    saving: 'Saving…',
    fileSuffix: '_rotated.pdf',
    done: 'Done — the file was downloaded',
    saveFailedPrefix: "Couldn't save: ",
    unknownError: 'unknown error',
    b: 'B', kb: 'KB', mb: 'MB',
    left: 'Left', right: 'Right',
  },
  es: {
    preparing: 'Preparando páginas…',
    needPdf: 'Se necesita un archivo PDF',
    reading: 'Leyendo el documento…',
    preparingPage: (i, total) => `Preparando página ${i} de ${total}…`,
    passwordProtected: 'El PDF está protegido con contraseña — quita la protección primero',
    readFailed: 'No se pudo leer el PDF. Puede que el archivo esté dañado',
    nothingChanged: 'No hay cambios — gira al menos una página',
    saving: 'Guardando…',
    fileSuffix: '_girado.pdf',
    done: 'Listo — el archivo se ha descargado',
    saveFailedPrefix: 'No se pudo guardar: ',
    unknownError: 'error desconocido',
    b: 'B', kb: 'KB', mb: 'MB',
    left: 'Izquierda', right: 'Derecha',
  },
    uk: {
    preparing: 'Готуємо сторінки…',
    needPdf: 'Потрібен файл формату PDF',
    reading: 'Читаємо документ…',
    preparingPage: (i, total) => `Готуємо сторінку ${i} з ${total}…`,
    passwordProtected: 'PDF захищено паролем — спершу зніміть захист',
    readFailed: 'Не вдалося прочитати PDF. Можливо, файл пошкоджено',
    nothingChanged: 'Нічого не змінено — поверніть хоча б одну сторінку',
    saving: 'Зберігаю…',
    fileSuffix: '_rotated.pdf',
    done: 'Готово — файл завантажено',
    saveFailedPrefix: 'Не вдалося зберегти: ',
    unknownError: 'невідома помилка',
    b: 'Б', kb: 'КБ', mb: 'МБ',
    left: 'Ліворуч', right: 'Праворуч',
  },
};
const L_PR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_pr(key, ...args) {
  const dict = T_PR[L_PR] || T_PR.ru;
  const val = dict[key] !== undefined ? dict[key] : T_PR.ru[key];
  return typeof val === 'function' ? val(...args) : val;
}

const dropzone  = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const notice    = document.getElementById('notice');
const loading   = document.getElementById('loading');
const loadFill  = document.getElementById('loading-fill');
const loadText  = document.getElementById('loading-text');
const panel     = document.getElementById('panel');
const fileMeta  = document.getElementById('file-meta');
const pagesWrap = document.getElementById('pages');
const toast     = document.getElementById('toast');

let srcBytes = null;
let fileName = '';
let pageCount = 0;
let rotations = [];   // угол поворота для каждой страницы: 0/90/180/270
let baseRots  = [];   // исходный поворот из документа

let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function showNotice(msg) {
  notice.textContent = '⚠️ ' + msg;
  notice.style.display = 'block';
  setTimeout(() => { notice.style.display = 'none'; }, 6000);
}

function fmtSize(b) {
  if (b < 1024) return b + ' ' + t_pr('b');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_pr('kb');
  return (b / 1024 / 1024).toFixed(2) + ' ' + t_pr('mb');
}

function pluralPages(n) {
  if (L_PR === 'ru') {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return n + ' страница';
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return n + ' страницы';
    return n + ' страниц';
  }
  if (L_PR === 'es') return n + (n === 1 ? ' página' : ' páginas');
  return n + (n === 1 ? ' page' : ' pages');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ============================================================
// Загрузка
// ============================================================
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault(); dropzone.classList.remove('drag-over');
  if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});

async function handleFile(file) {
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
    showNotice(t_pr('needPdf'));
    return;
  }

  fileName = file.name.replace(/\.pdf$/i, '');
  panel.style.display = 'none';
  loading.style.display = 'block';
  loadFill.style.width = '0%';
  loadText.textContent = t_pr('reading');

  try {
    srcBytes = await file.arrayBuffer();

    // Читаем исходные повороты через pdf-lib
    const doc = await PDFLib.PDFDocument.load(srcBytes);
    pageCount = doc.getPageCount();
    baseRots = doc.getPages().map(p => {
      const a = p.getRotation().angle || 0;
      return ((a % 360) + 360) % 360;
    });
    rotations = baseRots.slice();

    fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${pluralPages(pageCount)} · ${fmtSize(file.size)}`;

    // Рендерим миниатюры через pdf.js
    await renderThumbs();

    loading.style.display = 'none';
    panel.style.display = 'block';

  } catch (e) {
    console.error(e);
    loading.style.display = 'none';
    if (/encrypt|password/i.test(e.message || '')) {
      showNotice(t_pr('passwordProtected'));
    } else {
      showNotice(t_pr('readFailed'));
    }
  }
}

// ============================================================
// Миниатюры
// ============================================================
async function renderThumbs() {
  // копия буфера: pdf.js забирает ArrayBuffer себе
  const copy = srcBytes.slice(0);
  const pdf = await pdfjsLib.getDocument({ data: copy }).promise;

  pagesWrap.innerHTML = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    loadText.textContent = t_pr('preparingPage', i, pdf.numPages);
    loadFill.style.width = Math.round(i / pdf.numPages * 100) + '%';

    const page = await pdf.getPage(i);
    // rotation:0 — рендерим как есть, поворот покажем через CSS.
    // Масштабируем по МЕНЬШЕЙ стороне бокса: при повороте на 90°
    // высота страницы становится шириной, поэтому берём запас.
    const viewport = page.getViewport({ scale: 1, rotation: 0 });
    const BOX = 128; // немного меньше бокса (140×180) — чтобы влезало в любом повороте
    const scale = Math.min(BOX / viewport.width, BOX / viewport.height);
    const vp = page.getViewport({ scale, rotation: 0 });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

    const cell = document.createElement('div');
    cell.className = 'pr-page';
    cell.dataset.index = i - 1;
    cell.innerHTML = `
      <div class="pr-thumb-box">
        <div class="pr-thumb" data-thumb="${i - 1}"></div>
      </div>
      <div class="pr-page-num">${i}</div>
      <div class="pr-page-btns">
        <button class="pr-rot-btn" data-rot="${i - 1}" data-dir="-90" title="${t_pr('left')}">↺</button>
        <button class="pr-rot-btn" data-rot="${i - 1}" data-dir="90" title="${t_pr('right')}">↻</button>
      </div>
    `;
    cell.querySelector('.pr-thumb').appendChild(canvas);
    pagesWrap.appendChild(cell);
  }

  bindPageButtons();
  applyRotations();
}

function bindPageButtons() {
  pagesWrap.querySelectorAll('[data-rot]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = +btn.dataset.rot;
      const dir = +btn.dataset.dir;
      rotations[idx] = (((rotations[idx] + dir) % 360) + 360) % 360;
      applyRotations();
    });
  });
}

// Показываем поворот через CSS-трансформ миниатюры
function applyRotations() {
  pagesWrap.querySelectorAll('.pr-page').forEach(cell => {
    const idx = +cell.dataset.index;
    const thumb = cell.querySelector('.pr-thumb');
    const angle = rotations[idx];
    thumb.style.transform = `rotate(${angle}deg)`;

    // помечаем изменённые
    cell.classList.toggle('pr-page--changed', rotations[idx] !== baseRots[idx]);
  });
}

// ============================================================
// Массовый поворот
// ============================================================
document.querySelectorAll('[data-all]').forEach(btn => {
  btn.addEventListener('click', () => {
    const v = +btn.dataset.all;
    if (v === 0) {
      rotations = baseRots.slice();   // сброс к исходному
    } else {
      rotations = rotations.map(r => (((r + v) % 360) + 360) % 360);
    }
    applyRotations();
  });
});

// ============================================================
// Сохранение
// ============================================================
document.getElementById('btn-save').addEventListener('click', async () => {
  if (!srcBytes) return;

  const changed = rotations.some((r, i) => r !== baseRots[i]);
  if (!changed) {
    showToast(t_pr('nothingChanged'));
    return;
  }

  showToast(t_pr('saving'));

  try {
    const doc = await PDFLib.PDFDocument.load(srcBytes);
    const pages = doc.getPages();
    pages.forEach((p, i) => {
      p.setRotation(PDFLib.degrees(rotations[i]));
    });

    const bytes = await doc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName + t_pr('fileSuffix');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t_pr('done'));

  } catch (e) {
    console.error(e);
    showNotice(t_pr('saveFailedPrefix') + (e.message || t_pr('unknownError')));
  }
});

document.getElementById('btn-clear').addEventListener('click', () => {
  srcBytes = null;
  pageCount = 0;
  rotations = [];
  baseRots = [];
  fileInput.value = '';
  pagesWrap.innerHTML = '';
  panel.style.display = 'none';
});
