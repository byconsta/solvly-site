import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

const PDFLib = window.PDFLib;

// ---------- локализация ----------
const T_PN = {
  ru: {
    needPdf: 'Нужен файл формата PDF',
    passwordProtected: 'PDF защищён паролем — сначала снимите защиту',
    readFailed: 'Не удалось прочитать PDF. Возможно, файл повреждён',
    previewPage: (n, total) => 'Страница ' + n + ' из ' + total,
    placing: 'Проставляю номера…',
    noneNumbered: 'Ни одна страница не пронумерована — проверьте «Начать со страницы»',
    fileSuffix: '_numbered.pdf',
    done: (n) => 'Готово — пронумеровано страниц: ' + n,
    saveFailedPrefix: 'Не удалось сохранить: ',
    unknownError: 'неизвестная ошибка',
    b: 'Б', kb: 'КБ', mb: 'МБ',
    hints: {
      n:          'Только цифра — самый универсальный вариант.',
      n_total:    'Номер с общим количеством страниц.',
      dash:       'Номер в тире — классика для документов.',
      dot:        'Номер с точкой.',
      page_en:    'Английское слово: стандартные шрифты PDF не содержат кириллицы.',
      page_of_en: 'Английский вариант с общим количеством страниц.',
    },
  },
  en: {
    needPdf: 'A PDF file is required',
    passwordProtected: 'The PDF is password-protected — remove the protection first',
    readFailed: "Couldn't read the PDF. It might be corrupted",
    previewPage: (n, total) => 'Page ' + n + ' of ' + total,
    placing: 'Adding page numbers…',
    noneNumbered: 'No page was numbered — check "Start from page"',
    fileSuffix: '_numbered.pdf',
    done: (n) => 'Done — pages numbered: ' + n,
    saveFailedPrefix: "Couldn't save: ",
    unknownError: 'unknown error',
    b: 'B', kb: 'KB', mb: 'MB',
    hints: {
      n:          'Just the digit — the most universal option.',
      n_total:    'The number together with the total page count.',
      dash:       'The number between dashes — a classic for documents.',
      dot:        'The number followed by a period.',
      page_en:    'An English word: standard PDF fonts don’t include Cyrillic.',
      page_of_en: 'The English version with the total page count.',
    },
  },
  es: {
    needPdf: 'Se necesita un archivo PDF',
    passwordProtected: 'El PDF está protegido con contraseña — quita la protección primero',
    readFailed: 'No se pudo leer el PDF. Puede que el archivo esté dañado',
    previewPage: (n, total) => 'Página ' + n + ' de ' + total,
    placing: 'Añadiendo los números…',
    noneNumbered: 'No se numeró ninguna página — revisa «Empezar desde la página»',
    fileSuffix: '_numerado.pdf',
    done: (n) => 'Listo — páginas numeradas: ' + n,
    saveFailedPrefix: 'No se pudo guardar: ',
    unknownError: 'error desconocido',
    b: 'B', kb: 'KB', mb: 'MB',
    hints: {
      n:          'Solo el número — la opción más universal.',
      n_total:    'El número junto con el total de páginas.',
      dash:       'El número entre guiones — un clásico para documentos.',
      dot:        'El número con un punto.',
      page_en:    'Una palabra en inglés: las fuentes estándar de PDF no incluyen el cirílico.',
      page_of_en: 'La versión en inglés con el total de páginas.',
    },
  },
    uk: {
    needPdf: 'Потрібен файл формату PDF',
    passwordProtected: 'PDF захищено паролем — спершу зніміть захист',
    readFailed: 'Не вдалося прочитати PDF. Можливо, файл пошкоджено',
    previewPage: (n, total) => 'Сторінка ' + n + ' з ' + total,
    placing: 'Проставляю номери…',
    noneNumbered: 'Жодну сторінку не пронумеровано — перевірте «Почати зі сторінки»',
    fileSuffix: '_numbered.pdf',
    done: (n) => 'Готово — пронумеровано сторінок: ' + n,
    saveFailedPrefix: 'Не вдалося зберегти: ',
    unknownError: 'невідома помилка',
    b: 'Б', kb: 'КБ', mb: 'МБ',
    hints: {
      n:          'Лише цифра — найуніверсальніший варіант.',
      n_total:    'Номер із загальною кількістю сторінок.',
      dash:       'Номер у тире — класика для документів.',
      dot:        'Номер із крапкою.',
      page_en:    'Англійське слово: стандартні шрифти PDF не містять кирилиці.',
      page_of_en: 'Англійський варіант із загальною кількістю сторінок.',
    },
  },
};
const L_PN = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_pn(key, ...args) {
  const dict = T_PN[L_PN] || T_PN.ru;
  const val = dict[key] !== undefined ? dict[key] : T_PN.ru[key];
  return typeof val === 'function' ? val(...args) : val;
}

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const notice     = document.getElementById('notice');
const loading    = document.getElementById('loading');
const panel      = document.getElementById('panel');
const fileMeta   = document.getElementById('file-meta');
const preview    = document.getElementById('preview');
const numMark    = document.getElementById('num-mark');
const previewPage = document.getElementById('preview-page');
const fFormat    = document.getElementById('f-format');
const formatHint = document.getElementById('format-hint');
const fSize      = document.getElementById('f-size');
const sizeVal    = document.getElementById('size-val');
const fMargin    = document.getElementById('f-margin');
const marginVal  = document.getElementById('margin-val');
const fStart     = document.getElementById('f-start');
const fFirst     = document.getElementById('f-first');
const fColor     = document.getElementById('f-color');
const toast      = document.getElementById('toast');

let srcBytes = null;
let fileName = '';
let pageCount = 0;
let pdfDoc = null;          // pdf.js документ для превью
let curPreview = 1;
let position = 'bc';
let pageSizes = [];         // размеры страниц в pt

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
  if (b < 1024) return b + ' ' + t_pn('b');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_pn('kb');
  return (b / 1024 / 1024).toFixed(2) + ' ' + t_pn('mb');
}

function pluralPages(n) {
  if (L_PN === 'ru') {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return n + ' страница';
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return n + ' страницы';
    return n + ' страниц';
  }
  if (L_PN === 'es') return n + (n === 1 ? ' página' : ' páginas');
  return n + (n === 1 ? ' page' : ' pages');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ============================================================
// Формат номера
// ============================================================
function numberText(pageIdx) {
  // pageIdx — 1-based номер страницы в документе
  const start = Math.max(1, parseInt(fStart.value, 10) || 1);
  const first = parseInt(fFirst.value, 10);
  const firstNum = isNaN(first) ? 1 : first;

  if (pageIdx < start) return null;   // страницу не нумеруем

  const n = firstNum + (pageIdx - start);
  const total = firstNum + (pageCount - start);

  switch (fFormat.value) {
    case 'n':          return String(n);
    case 'n_total':    return n + ' / ' + total;
    case 'dash':       return '— ' + n + ' —';
    case 'dot':        return n + '.';
    case 'page_en':    return 'Page ' + n;
    case 'page_of_en': return 'Page ' + n + ' of ' + total;
    default:           return String(n);
  }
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
    showNotice(t_pn('needPdf'));
    return;
  }

  fileName = file.name.replace(/\.pdf$/i, '');
  panel.style.display = 'none';
  loading.style.display = 'block';

  try {
    srcBytes = await file.arrayBuffer();

    // размеры страниц через pdf-lib
    const doc = await PDFLib.PDFDocument.load(srcBytes);
    pageCount = doc.getPageCount();
    pageSizes = doc.getPages().map(p => ({ w: p.getWidth(), h: p.getHeight() }));

    // документ для превью
    const copy = srcBytes.slice(0);
    pdfDoc = await pdfjsLib.getDocument({ data: copy }).promise;

    fStart.max = pageCount;
    curPreview = 1;

    fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${pluralPages(pageCount)} · ${fmtSize(file.size)}`;

    await renderPreview();

    loading.style.display = 'none';
    panel.style.display = 'block';

  } catch (e) {
    console.error(e);
    loading.style.display = 'none';
    if (/encrypt|password/i.test(e.message || '')) {
      showNotice(t_pn('passwordProtected'));
    } else {
      showNotice(t_pn('readFailed'));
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
  const scale = Math.min(maxW / vp1.width, maxH / vp1.height);
  const vp = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(vp.width);
  canvas.height = Math.round(vp.height);
  await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

  // чистим старый canvas, оставляя маркер номера
  preview.querySelectorAll('canvas').forEach(c => c.remove());
  preview.insertBefore(canvas, numMark);

  preview.style.width = canvas.width + 'px';
  preview.style.height = canvas.height + 'px';

  previewPage.textContent = t_pn('previewPage', curPreview, pageCount);
  updateMark(scale);
}

// Позиционируем маркер номера так же, как он ляжет в PDF
function updateMark(scale) {
  const text = numberText(curPreview);

  if (text === null) {
    numMark.style.display = 'none';
    return;
  }
  numMark.style.display = 'block';
  numMark.textContent = text;

  const size = +fSize.value;
  const margin = +fMargin.value;

  numMark.style.fontSize = (size * scale) + 'px';
  numMark.style.color = fColor.value;

  const m = margin * scale;
  const pos = position;

  // сбрасываем
  numMark.style.top = numMark.style.bottom = numMark.style.left = numMark.style.right = 'auto';
  numMark.style.transform = 'none';

  if (pos[0] === 't') numMark.style.top = m + 'px';
  else numMark.style.bottom = m + 'px';

  if (pos[1] === 'l') numMark.style.left = m + 'px';
  else if (pos[1] === 'r') numMark.style.right = m + 'px';
  else { numMark.style.left = '50%'; numMark.style.transform = 'translateX(-50%)'; }
}

async function refreshPreview() {
  if (!pdfDoc) return;
  const page = await pdfDoc.getPage(curPreview);
  const vp1 = page.getViewport({ scale: 1 });
  const scale = Math.min(300 / vp1.width, 400 / vp1.height);
  updateMark(scale);
}

// ============================================================
// Настройки
// ============================================================
document.querySelectorAll('.pn-pos').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pn-pos').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    position = btn.dataset.pos;
    refreshPreview();
  });
});

fFormat.addEventListener('change', () => {
  formatHint.textContent = t_pn('hints')[fFormat.value] || '';
  refreshPreview();
});

fSize.addEventListener('input', () => {
  sizeVal.textContent = fSize.value;
  refreshPreview();
});

fMargin.addEventListener('input', () => {
  marginVal.textContent = fMargin.value;
  refreshPreview();
});

[fStart, fFirst].forEach(el => el.addEventListener('input', refreshPreview));
fColor.addEventListener('input', refreshPreview);

document.querySelectorAll('[data-color]').forEach(btn => {
  btn.addEventListener('click', () => {
    fColor.value = btn.dataset.color;
    refreshPreview();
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
  showToast(t_pn('placing'));

  try {
    const doc = await PDFLib.PDFDocument.load(srcBytes);
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    const pages = doc.getPages();

    const size = +fSize.value;
    const margin = +fMargin.value;
    const rgb = hexToRgb(fColor.value);

    let added = 0;

    pages.forEach((page, i) => {
      const text = numberText(i + 1);
      if (text === null) return;

      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(text, size);
      const textHeight = font.heightAtSize(size);

      let x, y;

      if (position[1] === 'l') x = margin;
      else if (position[1] === 'r') x = width - margin - textWidth;
      else x = (width - textWidth) / 2;

      if (position[0] === 't') y = height - margin - textHeight * 0.8;
      else y = margin;

      page.drawText(text, {
        x, y,
        size,
        font,
        color: PDFLib.rgb(rgb.r, rgb.g, rgb.b)
      });
      added++;
    });

    if (added === 0) {
      showNotice(t_pn('noneNumbered'));
      return;
    }

    const bytes = await doc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName + t_pn('fileSuffix');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t_pn('done', added));

  } catch (e) {
    console.error(e);
    showNotice(t_pn('saveFailedPrefix') + (e.message || t_pn('unknownError')));
  }
});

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
  preview.querySelectorAll('canvas').forEach(c => c.remove());
  panel.style.display = 'none';
});
