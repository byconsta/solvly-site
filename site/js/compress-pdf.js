// ============================================================
// Сжатие PDF — два режима, всё в браузере.
//  1) «Бережно» — пересборка через pdf-lib (текст остаётся текстом,
//     убираются дубли/мусор, лёгкий выигрыш).
//  2) «Сильно» — каждая страница рендерится через pdf.js в JPEG
//     заданного качества и собирается новый PDF (текст становится
//     картинкой, но размер падает существенно, особенно у сканов).
// ============================================================

import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

const T_CP = {
  ru: {
    modeGentle: 'Пересобирает PDF и убирает лишние данные. Текст остаётся выделяемым, качество не меняется. Выигрыш обычно небольшой — подходит для документов, где важно сохранить текст.',
    modeStrong: 'Каждая страница превращается в изображение заданного качества. Сильно уменьшает размер, особенно у сканов и PDF с фотографиями. Минус: текст перестаёт выделяться и искаться.',
    chooseFile: 'Выберите PDF-файл',
    tooBig: 'Файл слишком большой (макс. 100 МБ)',
    sizeLabel: (s) => 'Размер: ' + s,
    prep: 'Подготовка…',
    rebuilding: 'Пересборка PDF…',
    optimizing: 'Оптимизация…',
    done: 'Готово',
    pageProgress: (i, n) => `Страница ${i} из ${n}…`,
    assembling: 'Сборка PDF…',
    compressError: (msg) => 'Ошибка сжатия: ' + (msg || 'попробуйте другой файл'),
    savedBy: (pct, size) => `Файл уменьшился на ${pct}% (${size})`,
    compressed: 'PDF сжат',
    checkAndDownload: 'Проверьте результат и скачайте файл',
    noEffect: 'Сжатие почти не дало эффекта',
    noEffectGentle: 'Этот PDF уже оптимизирован. Попробуйте режим «Сильно», если внутри есть сканы или фото.',
    noEffectStrong: 'Файл уже хорошо сжат. Уменьшение качества даст лишь небольшой выигрыш.',
    b: 'Б', kb: 'КБ', mb: 'МБ',
  },
  en: {
    modeGentle: 'Rebuilds the PDF and strips out redundant data. The text stays selectable and quality doesn’t change. The gain is usually small — good for documents where keeping selectable text matters.',
    modeStrong: 'Turns every page into an image at the chosen quality. Cuts the size a lot, especially for scans and PDFs with photos. The catch: the text can no longer be selected or searched.',
    chooseFile: 'Choose a PDF file',
    tooBig: 'The file is too large (max. 100 MB)',
    sizeLabel: (s) => 'Size: ' + s,
    prep: 'Preparing…',
    rebuilding: 'Rebuilding the PDF…',
    optimizing: 'Optimizing…',
    done: 'Done',
    pageProgress: (i, n) => `Page ${i} of ${n}…`,
    assembling: 'Assembling the PDF…',
    compressError: (msg) => 'Compression error: ' + (msg || 'try a different file'),
    savedBy: (pct, size) => `The file shrank by ${pct}% (${size})`,
    compressed: 'PDF compressed',
    checkAndDownload: 'Check the result and download the file',
    noEffect: 'Compression made almost no difference',
    noEffectGentle: 'This PDF is already optimized. Try "Strong" mode if it contains scans or photos.',
    noEffectStrong: 'The file is already well compressed. Lowering the quality would only give a small gain.',
    b: 'B', kb: 'KB', mb: 'MB',
  },
  es: {
    modeGentle: 'Reconstruye el PDF y elimina datos redundantes. El texto sigue siendo seleccionable, la calidad no cambia. La ganancia suele ser pequeña — indicado para documentos donde importa conservar el texto.',
    modeStrong: 'Convierte cada página en una imagen con la calidad elegida. Reduce mucho el tamaño, sobre todo en escaneos y PDF con fotos. El inconveniente: el texto deja de poder seleccionarse o buscarse.',
    chooseFile: 'Elige un archivo PDF',
    tooBig: 'El archivo es demasiado grande (máx. 100 MB)',
    sizeLabel: (s) => 'Tamaño: ' + s,
    prep: 'Preparando…',
    rebuilding: 'Reconstruyendo el PDF…',
    optimizing: 'Optimizando…',
    done: 'Listo',
    pageProgress: (i, n) => `Página ${i} de ${n}…`,
    assembling: 'Generando el PDF…',
    compressError: (msg) => 'Error al comprimir: ' + (msg || 'prueba con otro archivo'),
    savedBy: (pct, size) => `El archivo se redujo un ${pct}% (${size})`,
    compressed: 'PDF comprimido',
    checkAndDownload: 'Revisa el resultado y descarga el archivo',
    noEffect: 'La compresión casi no tuvo efecto',
    noEffectGentle: 'Este PDF ya está optimizado. Prueba el modo «Fuerte» si contiene escaneos o fotos.',
    noEffectStrong: 'El archivo ya está bien comprimido. Bajar la calidad solo dará una pequeña ganancia.',
    b: 'B', kb: 'KB', mb: 'MB',
  },
    uk: {
    modeGentle: 'Перезбирає PDF і прибирає зайві дані. Текст залишається виділюваним, якість не змінюється. Виграш зазвичай невеликий — підходить для документів, де важливо зберегти текст.',
    modeStrong: 'Кожна сторінка перетворюється на зображення заданої якості. Сильно зменшує розмір, особливо в сканів і PDF із фотографіями. Мінус: текст перестає виділятися й шукатися.',
    chooseFile: 'Виберіть PDF-файл',
    tooBig: 'Файл завеликий (макс. 100 МБ)',
    sizeLabel: (s) => 'Розмір: ' + s,
    prep: 'Підготовка…',
    rebuilding: 'Перезбирання PDF…',
    optimizing: 'Оптимізація…',
    done: 'Готово',
    pageProgress: (i, n) => `Сторінка ${i} з ${n}…`,
    assembling: 'Збирання PDF…',
    compressError: (msg) => 'Помилка стиснення: ' + (msg || 'спробуйте інший файл'),
    savedBy: (pct, size) => `Файл зменшився на ${pct}% (${size})`,
    compressed: 'PDF стиснуто',
    checkAndDownload: 'Перевірте результат і завантажте файл',
    noEffect: 'Стиснення майже не дало ефекту',
    noEffectGentle: 'Цей PDF уже оптимізовано. Спробуйте режим «Сильно», якщо всередині є скани або фото.',
    noEffectStrong: 'Файл уже добре стиснуто. Зниження якості дасть лише невеликий виграш.',
    b: 'Б', kb: 'КБ', mb: 'МБ',
  },
};
const L_CP = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_cp(key, ...args) {
  const dict = T_CP[L_CP] || T_CP.ru;
  const v = dict[key] !== undefined ? dict[key] : T_CP.ru[key];
  return typeof v === 'function' ? v(...args) : v;
}

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const stage = document.getElementById('cpr-stage');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const modeTabs = document.querySelectorAll('.vat-mode-tab');
const modeDesc = document.getElementById('mode-desc');
const qualityBlock = document.getElementById('cpr-quality');
const qualitySlider = document.getElementById('quality-slider');
const qualityVal = document.getElementById('quality-val');
const btnCompress = document.getElementById('btn-compress');
const btnNew = document.getElementById('btn-new');
const progressEl = document.getElementById('cpr-progress');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const resultEl = document.getElementById('cpr-result');
const toast = document.getElementById('toast');

let pdfBytes = null;
let origFile = null;
let mode = 'strong';   // 'gentle' | 'strong'
let quality = 60;      // % для JPEG (режим strong)

function MODE_DESC(m) {
  return m === 'gentle' ? t_cp('modeGentle') : t_cp('modeStrong');
}

// ---------- Загрузка ----------
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault(); dropzone.classList.remove('drag-over');
  if (e.dataTransfer.files[0]) loadPdf(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => { if (fileInput.files[0]) loadPdf(fileInput.files[0]); });

async function loadPdf(file) {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    showToast(t_cp('chooseFile')); return;
  }
  if (file.size > 100 * 1024 * 1024) { showToast(t_cp('tooBig')); return; }
  origFile = file;
  pdfBytes = await file.arrayBuffer();
  fileName.textContent = file.name;
  fileMeta.textContent = t_cp('sizeLabel', fmtSize(file.size));
  dropzone.style.display = 'none';
  stage.classList.add('show');
  resultEl.classList.remove('show');
  applyModeUI();
}

// ---------- Режим ----------
modeTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    modeTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    applyModeUI();
  });
});

function applyModeUI() {
  modeDesc.textContent = MODE_DESC(mode);
  qualityBlock.classList.toggle('hide', mode !== 'strong');
}

// ---------- Качество ----------
qualitySlider.addEventListener('input', () => {
  quality = parseInt(qualitySlider.value);
  qualityVal.textContent = quality + '%';
});
document.querySelectorAll('.cpr-preset').forEach(btn => {
  btn.addEventListener('click', () => {
    quality = parseInt(btn.dataset.q);
    qualitySlider.value = quality;
    qualityVal.textContent = quality + '%';
  });
});

// ---------- Сжатие ----------
btnCompress.addEventListener('click', async () => {
  if (!pdfBytes) return;
  btnCompress.disabled = true;
  resultEl.classList.remove('show');
  progressEl.classList.add('show');
  setProgress(0, t_cp('prep'));

  try {
    let outBytes;
    if (mode === 'gentle') outBytes = await compressGentle();
    else outBytes = await compressStrong();

    progressEl.classList.remove('show');
    showResult(origFile.size, outBytes);
  } catch (e) {
    progressEl.classList.remove('show');
    showToast(t_cp('compressError', e.message));
  } finally {
    btnCompress.disabled = false;
  }
});

// РЕЖИМ 1: бережно (pdf-lib пересборка)
async function compressGentle() {
  setProgress(30, t_cp('rebuilding'));
  const src = await PDFLib.PDFDocument.load(pdfBytes.slice(0));
  setProgress(70, t_cp('optimizing'));
  const out = await src.save({ useObjectStreams: true });
  setProgress(100, t_cp('done'));
  return out;
}

// РЕЖИМ 2: сильно (страницы → JPEG → новый PDF)
async function compressStrong() {
  const copy = pdfBytes.slice(0);
  const pdf = await pdfjsLib.getDocument({ data: copy }).promise;
  const n = pdf.numPages;
  const newDoc = await PDFLib.PDFDocument.create();
  const q = quality / 100;

  // масштаб рендера зависит от качества: ниже качество → меньше DPI
  const scale = quality >= 80 ? 2.0 : quality >= 60 ? 1.5 : quality >= 40 ? 1.2 : 1.0;

  for (let i = 1; i <= n; i++) {
    setProgress(Math.round((i - 1) / n * 90), t_cp('pageProgress', i, n));
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const cctx = canvas.getContext('2d');
    // белый фон (у PDF прозрачность → чёрный при JPEG)
    cctx.fillStyle = '#fff';
    cctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: cctx, viewport }).promise;

    const jpegDataUrl = canvas.toDataURL('image/jpeg', q);
    const jpegBytes = dataUrlToBytes(jpegDataUrl);
    const img = await newDoc.embedJpg(jpegBytes);

    // страница нового PDF под размер оригинальной (в пунктах)
    const origViewport = page.getViewport({ scale: 1 });
    const p = newDoc.addPage([origViewport.width, origViewport.height]);
    p.drawImage(img, { x: 0, y: 0, width: origViewport.width, height: origViewport.height });
  }

  setProgress(95, t_cp('assembling'));
  const out = await newDoc.save();
  setProgress(100, t_cp('done'));
  return out;
}

// ---------- Результат ----------
let lastOut = null;
function showResult(origSize, outBytes) {
  lastOut = outBytes;
  const newSize = outBytes.byteLength;
  const saved = origSize - newSize;
  const pct = origSize > 0 ? Math.round(saved / origSize * 100) : 0;

  document.getElementById('cmp-orig').textContent = fmtSize(origSize);
  document.getElementById('cmp-new').textContent = fmtSize(newSize);

  const savedEl = document.getElementById('cpr-saved');
  const titleEl = document.getElementById('result-title');
  const subEl = document.getElementById('result-sub');

  if (saved > 0) {
    savedEl.textContent = t_cp('savedBy', pct, fmtSize(saved));
    titleEl.textContent = t_cp('compressed');
    subEl.textContent = t_cp('checkAndDownload');
    savedEl.style.display = '';
  } else {
    savedEl.style.display = 'none';
    titleEl.textContent = t_cp('noEffect');
    subEl.textContent = mode === 'gentle' ? t_cp('noEffectGentle') : t_cp('noEffectStrong');
  }

  resultEl.classList.add('show');
}

document.getElementById('btn-download').addEventListener('click', () => {
  if (!lastOut) return;
  const blob = new Blob([lastOut], { type: 'application/pdf' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (origFile.name.replace(/\.pdf$/i, '') || 'document') + '_compressed.pdf';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

btnNew.addEventListener('click', () => {
  pdfBytes = null; origFile = null; lastOut = null;
  stage.classList.remove('show');
  dropzone.style.display = '';
  fileInput.value = '';
  resultEl.classList.remove('show');
});

// ---------- Утилиты ----------
function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function setProgress(pct, text) {
  progressFill.style.width = pct + '%';
  progressText.textContent = text;
}

function fmtSize(bytes) {
  if (bytes < 1024) return bytes + ' ' + t_cp('b');
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ' + t_cp('kb');
  return (bytes / 1024 / 1024).toFixed(2) + ' ' + t_cp('mb');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// стартовое состояние описания
applyModeUI();
