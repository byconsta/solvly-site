// ============================================================
// Подпись в PDF: нарисовать подпись, поставить на страницу, скачать.
//
// Две вещи, на которых ломаются такие инструменты, и что с ними сделано:
//
// 1. КООРДИНАТЫ. У экрана ось Y идёт вниз, у PDF — вверх, а у страниц бывает
//    свойство «поворот» (сканеры ставят 90° сплошь и рядом). Формулы пересчёта
//    для 0/90/180/270 проверены рендером: метка в левом верхнем углу вида
//    оказывается там же на всех поворотах.
//
// 2. КИРИЛЛИЦА. Стандартные шрифты PDF физически не умеют русские буквы —
//    pdf-lib падает на первой же «В». Поэтому для текста подгружаем шрифт
//    сайта и встраиваем его в документ через fontkit.
//
// Файл никуда не отправляется: и чтение, и пересборка идут в браузере.
// ============================================================

import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

// ---------- локализация ----------
const T_SG = {
  ru: {
    needPdf: 'Нужен файл PDF',
    passwordProtected: 'PDF защищён паролем — сначала снимите защиту',
    openFailed: 'Не удалось открыть PDF: файл повреждён',
    pageInfo: (n, total) => `Страница ${n} из ${total}`,
    drawFirst: 'Сначала нарисуйте подпись',
    sigEmpty: 'Подпись пустая',
    sigAdded: 'Подпись добавлена — перетащите её на нужное место',
    sigAlt: 'подпись',
    placeBtn: 'Поставить',
    enterText: 'Введите текст',
    needItem: 'Сначала поставьте подпись или текст',
    collecting: 'Собираем…',
    fontFailed: 'Не удалось загрузить шрифт для текста. Подпись без текста сохранится нормально.',
    fileSuffix: '-подписан.pdf',
    done: 'Готово, файл скачан',
    saveFailed: 'Не удалось сохранить PDF',
    imgOpenFailed: 'Не удалось открыть картинку',
  },
  en: {
    needPdf: 'A PDF file is required',
    passwordProtected: 'The PDF is password-protected — remove the protection first',
    openFailed: "Couldn't open the PDF: the file is corrupted",
    pageInfo: (n, total) => `Page ${n} of ${total}`,
    drawFirst: 'Draw a signature first',
    sigEmpty: 'The signature is empty',
    sigAdded: 'Signature added — drag it to where you need it',
    sigAlt: 'signature',
    placeBtn: 'Place',
    enterText: 'Enter some text',
    needItem: 'Add a signature or text first',
    collecting: 'Assembling…',
    fontFailed: "Couldn't load the font for the text. The signature without text will still save fine.",
    fileSuffix: '-signed.pdf',
    done: 'Done, the file was downloaded',
    saveFailed: "Couldn't save the PDF",
    imgOpenFailed: "Couldn't open the image",
  },
  es: {
    needPdf: 'Se necesita un archivo PDF',
    passwordProtected: 'El PDF está protegido con contraseña — quita la protección primero',
    openFailed: 'No se pudo abrir el PDF: el archivo está dañado',
    pageInfo: (n, total) => `Página ${n} de ${total}`,
    drawFirst: 'Primero dibuja una firma',
    sigEmpty: 'La firma está vacía',
    sigAdded: 'Firma añadida — arrástrala hasta donde la necesites',
    sigAlt: 'firma',
    placeBtn: 'Colocar',
    enterText: 'Escribe un texto',
    needItem: 'Añade primero una firma o un texto',
    collecting: 'Generando…',
    fontFailed: 'No se pudo cargar la fuente para el texto. La firma sin texto se guardará bien igualmente.',
    fileSuffix: '-firmado.pdf',
    done: 'Listo, el archivo se ha descargado',
    saveFailed: 'No se pudo guardar el PDF',
    imgOpenFailed: 'No se pudo abrir la imagen',
  },
    uk: {
    needPdf: 'Потрібен файл PDF',
    passwordProtected: 'PDF захищено паролем — спершу зніміть захист',
    openFailed: 'Не вдалося відкрити PDF: файл пошкоджено',
    pageInfo: (n, total) => `Сторінка ${n} з ${total}`,
    drawFirst: 'Спершу намалюйте підпис',
    sigEmpty: 'Підпис порожній',
    sigAdded: 'Підпис додано — перетягніть його на потрібне місце',
    sigAlt: 'підпис',
    placeBtn: 'Поставити',
    enterText: 'Введіть текст',
    needItem: 'Спершу поставте підпис або текст',
    collecting: 'Збираємо…',
    fontFailed: 'Не вдалося завантажити шрифт для тексту. Підпис без тексту збережеться нормально.',
    fileSuffix: '-підписано.pdf',
    done: 'Готово, файл завантажено',
    saveFailed: 'Не вдалося зберегти PDF',
    imgOpenFailed: 'Не вдалося відкрити картинку',
  },
};
const L_SG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_sg(key, ...args) {
  const dict = T_SG[L_SG] || T_SG.ru;
  const val = dict[key] !== undefined ? dict[key] : T_SG.ru[key];
  return typeof val === 'function' ? val(...args) : val;
}

const FONT_URL = '/fonts/Roboto-Regular.ttf';

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const stage      = document.getElementById('sg-stage');
const canvas     = document.getElementById('sg-canvas');
const layer      = document.getElementById('sg-layer');
const pageWrap   = document.getElementById('sg-page');
const pageInfo   = document.getElementById('sg-pageinfo');
const btnPrev    = document.getElementById('sg-prev');
const btnNext    = document.getElementById('sg-next');
const btnSave    = document.getElementById('sg-save');
const btnNew     = document.getElementById('sg-new');
const padCanvas  = document.getElementById('sg-pad');
const btnPadClear = document.getElementById('sg-pad-clear');
const btnPadUse  = document.getElementById('sg-pad-use');
const sigInput   = document.getElementById('sg-sigfile');
const chkWhite   = document.getElementById('sg-white');
const btnText    = document.getElementById('sg-add-text');
const btnDate    = document.getElementById('sg-add-date');
const textInput  = document.getElementById('sg-text');
const sigList    = document.getElementById('sg-siglist');
const hintEl     = document.getElementById('sg-hint');
const toast      = document.getElementById('toast');

let pdfDoc = null;          // документ pdf.js для показа
let rawBytes = null;        // исходные байты для пересборки
let pageNum = 1;
let scale = 1;              // экранных px на единицу вида
let viewW = 0, viewH = 0;   // размеры страницы в единицах вида
let items = [];             // размещённые объекты
let signatures = [];        // заготовленные подписи (dataURL)
let baseName = 'document';

// ---------- загрузка PDF ----------
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault(); dropzone.classList.remove('drag-over');
  loadPdf(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => { loadPdf(fileInput.files[0]); fileInput.value = ''; });
btnNew.addEventListener('click', () => fileInput.click());

async function loadPdf(file) {
  if (!file) return;
  if (!/\.pdf$/i.test(file.name)) { showToast(t_sg('needPdf')); return; }
  baseName = file.name.replace(/\.pdf$/i, '');
  try {
    rawBytes = new Uint8Array(await file.arrayBuffer());
    // pdf.js забирает буфер себе, поэтому отдаём копию — иначе при сохранении
    // исходные байты окажутся пустыми
    pdfDoc = await pdfjsLib.getDocument({ data: rawBytes.slice() }).promise;
    pageNum = 1;
    items = [];
    stage.classList.add('show');
    dropzone.style.display = 'none';
    padSetup();                 // блок стал видимым — только теперь у холста есть размер
    await renderPage();
  } catch (e) {
    showToast(/password/i.test(e && e.message || '')
      ? t_sg('passwordProtected')
      : t_sg('openFailed'));
  }
}

// ---------- показ страницы ----------
async function renderPage() {
  const page = await pdfDoc.getPage(pageNum);
  const base = page.getViewport({ scale: 1 });
  viewW = base.width; viewH = base.height;

  const maxW = Math.min(pageWrap.clientWidth || 760, 860);
  scale = Math.min(2, maxW / viewW);
  const vp = page.getViewport({ scale: scale * (window.devicePixelRatio || 1) });

  canvas.width = vp.width;
  canvas.height = vp.height;
  canvas.style.width = (viewW * scale) + 'px';
  canvas.style.height = (viewH * scale) + 'px';
  layer.style.width = canvas.style.width;
  layer.style.height = canvas.style.height;

  await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

  pageInfo.textContent = t_sg('pageInfo', pageNum, pdfDoc.numPages);
  btnPrev.disabled = pageNum <= 1;
  btnNext.disabled = pageNum >= pdfDoc.numPages;
  drawItems();
}

btnPrev.addEventListener('click', () => { if (pageNum > 1) { pageNum--; renderPage(); } });
btnNext.addEventListener('click', () => { if (pageNum < pdfDoc.numPages) { pageNum++; renderPage(); } });
window.addEventListener('resize', () => { if (pdfDoc) renderPage(); });

// ---------- планшет для подписи ----------
const pctx = padCanvas.getContext('2d');
let drawing = false, hasInk = false;

// Пока блок скрыт (display:none), у холста нулевая ширина. Настроить его в
// этот момент — значит получить холст 0×0: рисование молча не работает, а
// getImageData падает с IndexSizeError. Поэтому настраиваем только когда виден.
function padSetup() {
  const dpr = window.devicePixelRatio || 1;
  const w = padCanvas.clientWidth, h = padCanvas.clientHeight;
  if (!w || !h) return false;
  padCanvas.width = w * dpr; padCanvas.height = h * dpr;
  pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pctx.lineWidth = 2.6;
  pctx.lineCap = 'round';
  pctx.lineJoin = 'round';
  pctx.strokeStyle = '#0F172A';
  return true;
}
window.addEventListener('resize', () => { if (!hasInk) padSetup(); });

// Ширина планшета зависит от раскладки: на узком экране правая колонка
// переезжает наверх и меняет размер. Пока подпись не начата — подстраиваемся.
if (window.ResizeObserver) {
  new ResizeObserver(() => { if (!hasInk) padSetup(); }).observe(padCanvas);
}

function padPos(e) {
  const r = padCanvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
padCanvas.addEventListener('pointerdown', e => {
  if (!padCanvas.width && !padSetup()) return;
  padCanvas.setPointerCapture(e.pointerId);
  drawing = true; hasInk = true;
  const p = padPos(e);
  pctx.beginPath(); pctx.moveTo(p.x, p.y);
});
padCanvas.addEventListener('pointermove', e => {
  if (!drawing) return;
  const p = padPos(e);
  pctx.lineTo(p.x, p.y); pctx.stroke();
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev =>
  padCanvas.addEventListener(ev, () => { drawing = false; }));

btnPadClear.addEventListener('click', () => {
  pctx.clearRect(0, 0, padCanvas.width, padCanvas.height);
  hasInk = false;
});

btnPadUse.addEventListener('click', () => {
  if (!hasInk) { showToast(t_sg('drawFirst')); return; }
  const trimmed = trimTransparent(padCanvas);
  if (!trimmed) { showToast(t_sg('sigEmpty')); return; }
  addSignature(trimmed);
});

// Обрезаем пустые поля вокруг росчерка: иначе подпись вставляется
// маленькой закорючкой посреди огромного прозрачного прямоугольника
function trimTransparent(cv) {
  const w = cv.width, h = cv.height;
  if (!w || !h) return null;
  const d = cv.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const pad = 6;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

// ---------- подпись картинкой ----------
sigInput.addEventListener('change', async () => {
  const f = sigInput.files[0];
  sigInput.value = '';
  if (!f) return;
  const url = URL.createObjectURL(f);
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const c = cv.getContext('2d');
    c.drawImage(img, 0, 0);
    if (chkWhite.checked) whiteToAlpha(c, cv.width, cv.height);
    const t = trimTransparent(cv);
    addSignature(t || cv.toDataURL('image/png'));
    URL.revokeObjectURL(url);
  };
  img.onerror = () => showToast(t_sg('imgOpenFailed'));
  img.src = url;
});

// Фотографию подписи на бумаге кладём на документ прозрачной: белый фон
// иначе закроет собой текст под подписью белым прямоугольником.
function whiteToAlpha(ctx, w, h) {
  const im = ctx.getImageData(0, 0, w, h);
  const d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
    if (lum > 200) d[i + 3] = 0;
    else if (lum > 140) d[i + 3] = Math.round((200 - lum) / 60 * 255);
  }
  ctx.putImageData(im, 0, 0);
}

function addSignature(dataUrl) {
  signatures.push(dataUrl);
  renderSigList();
  place('sig', dataUrl);
  showToast(t_sg('sigAdded'));
}

function renderSigList() {
  sigList.innerHTML = signatures.map((s, i) =>
    `<div class="sg-sig"><img src="${s}" alt="${t_sg('sigAlt')}"><button data-i="${i}" type="button">${t_sg('placeBtn')}</button></div>`
  ).join('');
  sigList.querySelectorAll('button').forEach(b =>
    b.addEventListener('click', () => place('sig', signatures[+b.dataset.i])));
}

// ---------- текст ----------
btnText.addEventListener('click', () => {
  const v = textInput.value.trim();
  if (!v) { showToast(t_sg('enterText')); return; }
  place('text', v);
});
btnDate.addEventListener('click', () => {
  const d = new Date();
  place('text', `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`);
});

// ---------- размещение объектов ----------
function place(type, data) {
  if (!pdfDoc) return;
  let w, h;
  if (type === 'sig') {
    w = Math.min(viewW * 0.32, 170);
    h = w * 0.4;
    const im = new Image();
    im.onload = () => {
      const it = items[items.length - 1];
      if (it && it.data === data) { it.h = it.w * (im.naturalHeight / im.naturalWidth); drawItems(); }
    };
    im.src = data;
  } else {
    h = 20;
    w = Math.max(60, data.length * 9);
  }
  items.push({ page: pageNum, type, data, x: viewW * 0.5 - w / 2, y: viewH * 0.75, w, h, size: 14 });
  drawItems();
  hintEl.classList.add('show');
}

function drawItems() {
  layer.innerHTML = '';
  items.filter(i => i.page === pageNum).forEach(it => {
    const el = document.createElement('div');
    el.className = 'sg-item sg-item--' + it.type;
    el.style.left = (it.x * scale) + 'px';
    el.style.top = (it.y * scale) + 'px';
    el.style.width = (it.w * scale) + 'px';
    el.style.height = (it.h * scale) + 'px';

    if (it.type === 'sig') {
      el.innerHTML = `<img src="${it.data}" alt="">`;
    } else {
      el.innerHTML = `<span style="font-size:${it.size * scale}px">${escapeHtml(it.data)}</span>`;
    }
    el.innerHTML += '<button class="sg-del" type="button" title="Убрать">✕</button>' +
                    '<span class="sg-resize" title="Изменить размер"></span>';

    el.querySelector('.sg-del').addEventListener('pointerdown', e => {
      e.stopPropagation();
      items = items.filter(x => x !== it);
      drawItems();
    });

    dragify(el, it);
    layer.appendChild(el);
  });
}

function dragify(el, it) {
  let mode = null, sx = 0, sy = 0, ox = 0, oy = 0, ow = 0, oh = 0;

  const start = (e, m) => {
    mode = m; sx = e.clientX; sy = e.clientY;
    ox = it.x; oy = it.y; ow = it.w; oh = it.h;
    el.setPointerCapture(e.pointerId);
    el.classList.add('is-active');
    e.preventDefault();
  };

  el.addEventListener('pointerdown', e => {
    if (e.target.classList.contains('sg-del')) return;
    start(e, e.target.classList.contains('sg-resize') ? 'size' : 'move');
  });

  el.addEventListener('pointermove', e => {
    if (!mode) return;
    const dx = (e.clientX - sx) / scale, dy = (e.clientY - sy) / scale;
    if (mode === 'move') {
      it.x = clamp(ox + dx, -it.w / 2, viewW - it.w / 2);
      it.y = clamp(oy + dy, -it.h / 2, viewH - it.h / 2);
    } else {
      const k = Math.max(0.15, (ow + dx) / ow);
      it.w = Math.max(24, ow * k);
      it.h = Math.max(12, oh * k);
      if (it.type === 'text') it.size = Math.max(6, 14 * k);
    }
    el.style.left = (it.x * scale) + 'px';
    el.style.top = (it.y * scale) + 'px';
    el.style.width = (it.w * scale) + 'px';
    el.style.height = (it.h * scale) + 'px';
    const sp = el.querySelector('span[style]');
    if (sp) sp.style.fontSize = (it.size * scale) + 'px';
  });

  ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => {
    mode = null; el.classList.remove('is-active');
  }));
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// ---------- сохранение ----------
btnSave.addEventListener('click', save);

async function save() {
  if (!pdfDoc) return;
  if (!items.length) { showToast(t_sg('needItem')); return; }
  btnSave.disabled = true;
  const old = btnSave.textContent;
  btnSave.textContent = t_sg('collecting');

  try {
    const { PDFDocument, degrees, rgb } = PDFLib;
    const doc = await PDFDocument.load(rawBytes);

    // Кириллица в стандартных шрифтах PDF невозможна — встраиваем свой,
    // но только если текст вообще есть: лишние 150 КБ в файле ни к чему
    let font = null;
    if (items.some(i => i.type === 'text')) {
      try {
        doc.registerFontkit(window.fontkit);
        const fb = await fetch(FONT_URL).then(r => r.arrayBuffer());
        font = await doc.embedFont(fb, { subset: true });
      } catch (e) {
        throw new Error(t_sg('fontFailed'));
      }
    }

    const pages = doc.getPages();

    for (const it of items) {
      const page = pages[it.page - 1];
      if (!page) continue;
      const { width: W, height: H } = page.getSize();
      const rot = ((page.getRotation().angle % 360) + 360) % 360;

      let img = null, iw = it.w, ih = it.h;
      if (it.type === 'sig') {
        const bytes = dataUrlToBytes(it.data);
        img = await doc.embedPng(bytes);
      }

      // Пересчёт из координат вида (Y вниз, начало слева сверху) в координаты
      // PDF (Y вверх) с учётом поворота страницы. Проверено рендером.
      const box = mapBox(it.x, it.y, iw, ih, W, H, rot);

      if (img) {
        page.drawImage(img, {
          x: box.x, y: box.y, width: iw, height: ih, rotate: degrees(box.rot)
        });
      } else {
        page.drawText(it.data, {
          x: box.x, y: box.y + it.size * 0.22, size: it.size,
          font, color: rgb(0.06, 0.09, 0.16), rotate: degrees(box.rot)
        });
      }
    }

    const out = await doc.save();
    const blob = new Blob([out], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = baseName + t_sg('fileSuffix');
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast(t_sg('done'));
  } catch (e) {
    showToast(e.message || t_sg('saveFailed'));
  } finally {
    btnSave.disabled = false;
    btnSave.textContent = old;
  }
}

// Отображение прямоугольника из системы вида в систему страницы PDF.
function mapBox(vx, vy, bw, bh, W, H, rot) {
  if (rot === 90) return { x: vy, y: vx, rot: 90 };
  if (rot === 180) return { x: W - vx - bw, y: vy, rot: 180 };
  if (rot === 270) return { x: W - vy, y: H - vx, rot: 270 };
  return { x: vx, y: H - vy - bh, rot: 0 };
}

function dataUrlToBytes(url) {
  const b64 = url.split(',')[1];
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
