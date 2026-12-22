import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

const PDFLib = window.PDFLib;

// Путь к шрифту с кириллицей (положить в /fonts/)
const FONT_URL = '/fonts/Roboto-Regular.ttf';

// ---------- локализация ----------
const T_WM = {
  ru: {
    needPdf: 'Нужен файл формата PDF',
    reading: 'Читаем документ…',
    passwordProtected: 'PDF защищён паролем — сначала снимите защиту',
    readFailed: 'Не удалось прочитать PDF. Возможно, файл повреждён',
    previewPage: (n, total) => 'Страница ' + n + ' из ' + total,
    modeHintCenter: 'Одна крупная надпись по центру страницы.',
    modeHintTile: 'Надпись повторяется сеткой по всей странице.',
    enterText: 'Введите текст надписи',
    stamping: 'Наношу знак…',
    fontMissing: 'Не найден файл шрифта /fonts/Roboto-Regular.ttf — без него нельзя нанести надпись на кириллице. Используйте латиницу или загрузите шрифт на сервер.',
    fileSuffix: '_watermark.pdf',
    done: 'Готово — файл скачан',
    saveFailedPrefix: 'Не удалось нанести знак: ',
    unknownError: 'неизвестная ошибка',
    b: 'Б', kb: 'КБ', mb: 'МБ',
    defaultText: 'КОПИЯ',
  },
  en: {
    needPdf: 'A PDF file is required',
    reading: 'Reading the document…',
    passwordProtected: 'The PDF is password-protected — remove the protection first',
    readFailed: "Couldn't read the PDF. It might be corrupted",
    previewPage: (n, total) => 'Page ' + n + ' of ' + total,
    modeHintCenter: 'One large mark across the center of the page.',
    modeHintTile: 'The text repeats in a grid across the whole page.',
    enterText: 'Enter the watermark text',
    stamping: 'Applying the watermark…',
    fontMissing: "The font file /fonts/Roboto-Regular.ttf wasn't found — it's needed for Cyrillic text. Use Latin characters or upload the font to the server.",
    fileSuffix: '_watermark.pdf',
    done: 'Done — the file was downloaded',
    saveFailedPrefix: "Couldn't apply the watermark: ",
    unknownError: 'unknown error',
    b: 'B', kb: 'KB', mb: 'MB',
    defaultText: 'COPY',
  },
  es: {
    needPdf: 'Se necesita un archivo PDF',
    reading: 'Leyendo el documento…',
    passwordProtected: 'El PDF está protegido con contraseña — quita la protección primero',
    readFailed: 'No se pudo leer el PDF. Puede que el archivo esté dañado',
    previewPage: (n, total) => 'Página ' + n + ' de ' + total,
    modeHintCenter: 'Una marca grande atravesando el centro de la página.',
    modeHintTile: 'El texto se repite en una cuadrícula por toda la página.',
    enterText: 'Escribe el texto de la marca de agua',
    stamping: 'Aplicando la marca…',
    fontMissing: 'No se encontró el archivo de fuente /fonts/Roboto-Regular.ttf — hace falta para el texto en cirílico. Usa caracteres latinos o sube la fuente al servidor.',
    fileSuffix: '_marca_de_agua.pdf',
    done: 'Listo — el archivo se ha descargado',
    saveFailedPrefix: 'No se pudo aplicar la marca: ',
    unknownError: 'error desconocido',
    b: 'B', kb: 'KB', mb: 'MB',
    defaultText: 'COPIA',
  },
    uk: {
    needPdf: 'Потрібен файл формату PDF',
    reading: 'Читаємо документ…',
    passwordProtected: 'PDF захищено паролем — спершу зніміть захист',
    readFailed: 'Не вдалося прочитати PDF. Можливо, файл пошкоджено',
    previewPage: (n, total) => 'Сторінка ' + n + ' з ' + total,
    modeHintCenter: 'Один великий напис по центру сторінки.',
    modeHintTile: 'Напис повторюється сіткою по всій сторінці.',
    enterText: 'Введіть текст напису',
    stamping: 'Наношу знак…',
    fontMissing: 'Не знайдено файл шрифту /fonts/Roboto-Regular.ttf — без нього не можна нанести напис кирилицею. Використовуйте латиницю або завантажте шрифт на сервер.',
    fileSuffix: '_watermark.pdf',
    done: 'Готово — файл завантажено',
    saveFailedPrefix: 'Не вдалося нанести знак: ',
    unknownError: 'невідома помилка',
    b: 'Б', kb: 'КБ', mb: 'МБ',
    defaultText: 'КОПІЯ',
  },
};
const L_WM = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_wm(key, ...args) {
  const dict = T_WM[L_WM] || T_WM.ru;
  const val = dict[key] !== undefined ? dict[key] : T_WM.ru[key];
  return typeof val === 'function' ? val(...args) : val;
}

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const notice     = document.getElementById('notice');
const loading    = document.getElementById('loading');
const loadingTxt = document.getElementById('loading-text');
const panel      = document.getElementById('panel');
const fileMeta   = document.getElementById('file-meta');
const preview    = document.getElementById('preview');
const mark       = document.getElementById('mark');
const previewPage = document.getElementById('preview-page');
const fText      = document.getElementById('f-text');
const fAngle     = document.getElementById('f-angle');
const angleVal   = document.getElementById('angle-val');
const fSize      = document.getElementById('f-size');
const sizeVal    = document.getElementById('size-val');
const fOpacity   = document.getElementById('f-opacity');
const opacityVal = document.getElementById('opacity-val');
const fColor     = document.getElementById('f-color');
const modeHint   = document.getElementById('mode-hint');
const toast      = document.getElementById('toast');

let srcBytes = null;
let fileName = '';
let pageCount = 0;
let pdfDoc = null;
let curPreview = 1;
let mode = 'center';
let fontBytes = null;
let previewScale = 1;

let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function showNotice(msg, type) {
  notice.textContent = (type === 'ok' ? '✅ ' : '⚠️ ') + msg;
  notice.className = 'wm-notice' + (type === 'ok' ? ' wm-notice--ok' : '');
  notice.style.display = 'block';
  if (type === 'ok') setTimeout(() => { notice.style.display = 'none'; }, 5000);
}

function fmtSize(b) {
  if (b < 1024) return b + ' ' + t_wm('b');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_wm('kb');
  return (b / 1024 / 1024).toFixed(2) + ' ' + t_wm('mb');
}

function pluralPages(n) {
  if (L_WM === 'ru') {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return n + ' страница';
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return n + ' страницы';
    return n + ' страниц';
  }
  if (L_WM === 'es') return n + (n === 1 ? ' página' : ' páginas');
  return n + (n === 1 ? ' page' : ' pages');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ============================================================
// Шрифт: грузим один раз, только если нужен (есть кириллица)
// ============================================================
function hasCyrillic(s) {
  return /[Ѐ-ӿ]/.test(s);
}

async function loadFont() {
  if (fontBytes) return fontBytes;
  const res = await fetch(FONT_URL);
  if (!res.ok) throw new Error('FONT_MISSING');
  fontBytes = await res.arrayBuffer();
  return fontBytes;
}

// ============================================================
// Загрузка PDF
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
    showNotice(t_wm('needPdf'));
    return;
  }

  fileName = file.name.replace(/\.pdf$/i, '');
  panel.style.display = 'none';
  loading.style.display = 'block';
  loadingTxt.textContent = t_wm('reading');

  try {
    srcBytes = await file.arrayBuffer();

    const doc = await PDFLib.PDFDocument.load(srcBytes);
    pageCount = doc.getPageCount();

    const copy = srcBytes.slice(0);
    pdfDoc = await pdfjsLib.getDocument({ data: copy }).promise;

    curPreview = 1;
    fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${pluralPages(pageCount)} · ${fmtSize(file.size)}`;

    await renderPreview();

    loading.style.display = 'none';
    panel.style.display = 'block';

  } catch (e) {
    console.error(e);
    loading.style.display = 'none';
    if (/encrypt|password/i.test(e.message || '')) {
      showNotice(t_wm('passwordProtected'));
    } else {
      showNotice(t_wm('readFailed'));
    }
  }
}

// ============================================================
// Превью
// ============================================================
async function renderPreview() {
  if (!pdfDoc) return;

  const page = await pdfDoc.getPage(curPreview);
  const vp1 = page.getViewport({ scale: 1 });
  const maxW = 300, maxH = 400;
  previewScale = Math.min(maxW / vp1.width, maxH / vp1.height);
  const vp = page.getViewport({ scale: previewScale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(vp.width);
  canvas.height = Math.round(vp.height);
  await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

  preview.querySelectorAll('canvas').forEach(c => c.remove());
  preview.insertBefore(canvas, preview.firstChild);

  preview.style.width = canvas.width + 'px';
  preview.style.height = canvas.height + 'px';

  previewPage.textContent = t_wm('previewPage', curPreview, pageCount);
  updateMark();
}

function updateMark() {
  const text = fText.value.trim() || t_wm('defaultText');
  const angle = +fAngle.value;
  const size = +fSize.value;
  const opacity = +fOpacity.value / 100;

  // Чистим старые плитки
  preview.querySelectorAll('.wm-tile').forEach(t => t.remove());

  if (mode === 'center') {
    mark.style.display = 'block';
    mark.textContent = text;
    mark.style.fontSize = (size * previewScale) + 'px';
    mark.style.color = fColor.value;
    mark.style.opacity = opacity;
    mark.style.transform = `translate(-50%, -50%) rotate(-${angle}deg)`;
  } else {
    mark.style.display = 'none';
    renderTiles(text, angle, size, opacity);
  }
}

function renderTiles(text, angle, size, opacity) {
  const w = preview.clientWidth;
  const h = preview.clientHeight;
  const fs = size * previewScale * 0.5;   // плитки мельче
  const stepX = fs * (text.length * 0.65 + 3);
  const stepY = fs * 4;

  for (let y = stepY / 2; y < h + stepY; y += stepY) {
    for (let x = stepX / 2; x < w + stepX; x += stepX) {
      const el = document.createElement('div');
      el.className = 'wm-tile';
      el.textContent = text;
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.fontSize = fs + 'px';
      el.style.color = fColor.value;
      el.style.opacity = opacity;
      el.style.transform = `translate(-50%, -50%) rotate(-${angle}deg)`;
      preview.appendChild(el);
    }
  }
}

// ============================================================
// Настройки
// ============================================================
fText.addEventListener('input', updateMark);
fColor.addEventListener('input', updateMark);

fAngle.addEventListener('input', () => { angleVal.textContent = fAngle.value; updateMark(); });
fSize.addEventListener('input', () => { sizeVal.textContent = fSize.value; updateMark(); });
fOpacity.addEventListener('input', () => { opacityVal.textContent = fOpacity.value; updateMark(); });

document.querySelectorAll('[data-text]').forEach(btn => {
  btn.addEventListener('click', () => { fText.value = btn.dataset.text; updateMark(); });
});

document.querySelectorAll('[data-color]').forEach(btn => {
  btn.addEventListener('click', () => { fColor.value = btn.dataset.color; updateMark(); });
});

document.querySelectorAll('#mode-tabs .vat-mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#mode-tabs .vat-mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    modeHint.textContent = mode === 'center'
      ? t_wm('modeHintCenter')
      : t_wm('modeHintTile');
    updateMark();
  });
});

document.getElementById('btn-prev').addEventListener('click', async () => {
  if (curPreview > 1) { curPreview--; await renderPreview(); }
});
document.getElementById('btn-next').addEventListener('click', async () => {
  if (curPreview < pageCount) { curPreview++; await renderPreview(); }
});

// ============================================================
// Сохранение
// ============================================================
document.getElementById('btn-save').addEventListener('click', async () => {
  if (!srcBytes) return;

  const text = fText.value.trim();
  if (!text) { showToast(t_wm('enterText')); return; }

  showToast(t_wm('stamping'));

  try {
    const doc = await PDFLib.PDFDocument.load(srcBytes);
    let font;

    // Кириллица требует внедрения шрифта
    if (hasCyrillic(text)) {
      try {
        const fb = await loadFont();
        doc.registerFontkit(window.fontkit);
        font = await doc.embedFont(fb, { subset: true });
      } catch (err) {
        if (err.message === 'FONT_MISSING') {
          showNotice(t_wm('fontMissing'));
          return;
        }
        throw err;
      }
    } else {
      font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    }

    const angle = +fAngle.value;
    const size = +fSize.value;
    const opacity = +fOpacity.value / 100;
    const rgb = hexToRgb(fColor.value);
    const color = PDFLib.rgb(rgb.r, rgb.g, rgb.b);

    doc.getPages().forEach(page => {
      const { width, height } = page.getSize();

      if (mode === 'center') {
        drawRotated(page, text, font, size, width / 2, height / 2, angle, color, opacity);
      } else {
        const fs = size * 0.5;
        const tw = font.widthOfTextAtSize(text, fs);
        const stepX = tw + fs * 3;
        const stepY = fs * 4;
        for (let y = stepY / 2; y < height + stepY; y += stepY) {
          for (let x = stepX / 2; x < width + stepX; x += stepX) {
            drawRotated(page, text, font, fs, x, y, angle, color, opacity);
          }
        }
      }
    });

    const bytes = await doc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName + t_wm('fileSuffix');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t_wm('done'));

  } catch (e) {
    console.error(e);
    showNotice(t_wm('saveFailedPrefix') + (e.message || t_wm('unknownError')));
  }
});

// Рисуем текст с поворотом вокруг ЦЕНТРА (pdf-lib крутит вокруг точки x,y)
function drawRotated(page, text, font, size, cx, cy, angleDeg, color, opacity) {
  const tw = font.widthOfTextAtSize(text, size);
  const th = font.heightAtSize(size);
  const rad = angleDeg * Math.PI / 180;

  // смещаем начало так, чтобы центр текста оказался в (cx, cy)
  const dx = -(tw / 2) * Math.cos(rad) - (th / 2) * Math.sin(rad);
  const dy = (tw / 2) * Math.sin(rad) - (th / 2) * Math.cos(rad);

  page.drawText(text, {
    x: cx + dx,
    y: cy + dy,
    size,
    font,
    color,
    opacity,
    rotate: PDFLib.degrees(angleDeg)
  });
}

function hexToRgb(hex) {
  const h = String(hex).replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255
  };
}

document.getElementById('btn-clear').addEventListener('click', () => {
  srcBytes = null;
  pdfDoc = null;
  pageCount = 0;
  fileInput.value = '';
  preview.querySelectorAll('canvas, .wm-tile').forEach(c => c.remove());
  panel.style.display = 'none';
});
