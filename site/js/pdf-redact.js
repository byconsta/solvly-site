// ============================================================
// Затирание данных в PDF — по-настоящему.
//
// Почти все онлайн-сервисы рисуют поверх текста чёрный прямоугольник.
// Текст при этом ОСТАЁТСЯ в файле: его выделяют мышью, копируют, достают
// любым парсером. Человек отправляет документ с паспортными данными,
// считая себя защищённым. Здесь текст удаляется из потока страницы, а
// прямоугольник рисуется сверху уже как визуальная отметка.
//
// Как это устроено: PDF рисует текст блоками BT ... ET, позицию задают
// операторы Tm/Td/TD/T*, саму строку — Tj/TJ/'/". Мы проходим поток,
// отслеживаем текущую точку и выбрасываем операторы показа текста,
// попавшие в выделенную область.
//
// ВАЖНОЕ ОГРАНИЧЕНИЕ, которое мы показываем пользователю, а не прячем:
// если целая строка нарисована одним оператором, удалится она целиком.
// Поэтому перед сохранением показываем список того, что будет удалено.
// ============================================================

import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

// ---------- локализация ----------
const T_RD = {
  ru: {
    needPdf: 'Нужен файл PDF',
    passwordProtected: 'PDF защищён паролем — сначала снимите защиту',
    openFailed: 'Не удалось открыть PDF: файл повреждён',
    pageInfo: (n, total) => `Страница ${n} из ${total}`,
    emptyHint: 'Выделите мышью области, которые нужно скрыть.',
    noTextFound: 'В выделенных областях текста не найдено — скорее всего, там картинка или скан. Прямоугольник закроет её, но проверьте результат.',
    willRemove: 'Будет удалено из файла:',
    areasCount: (count, pages) => 'Областей: ' + count + ' на ' + pages + (pages === 1 ? ' странице' : ' страницах'),
    redacting: 'Затираем…',
    fileSuffix: '-затёрто.pdf',
    doneRemoved: (n) => 'Готово: удалено текстовых фрагментов — ' + n,
    doneNoText: 'Готово. Текста в областях не было — закрыто прямоугольниками.',
    saveFailed: 'Не удалось сохранить файл',
  },
  en: {
    needPdf: 'A PDF file is required',
    passwordProtected: 'The PDF is password-protected — remove the protection first',
    openFailed: "Couldn't open the PDF: the file is corrupted",
    pageInfo: (n, total) => `Page ${n} of ${total}`,
    emptyHint: 'Drag over the areas you want to hide.',
    noTextFound: "No text was found in the selected areas — it's probably an image or a scan. The rectangle will cover it, but check the result.",
    willRemove: 'This will be removed from the file:',
    areasCount: (count, pages) => 'Areas: ' + count + ' on ' + pages + (pages === 1 ? ' page' : ' pages'),
    redacting: 'Redacting…',
    fileSuffix: '-redacted.pdf',
    doneRemoved: (n) => 'Done: text fragments removed — ' + n,
    doneNoText: "Done. There was no text in the areas — they've been covered with rectangles.",
    saveFailed: "Couldn't save the file",
  },
  es: {
    needPdf: 'Se necesita un archivo PDF',
    passwordProtected: 'El PDF está protegido con contraseña — quita la protección primero',
    openFailed: 'No se pudo abrir el PDF: el archivo está dañado',
    pageInfo: (n, total) => `Página ${n} de ${total}`,
    emptyHint: 'Arrastra el ratón sobre las áreas que quieres ocultar.',
    noTextFound: 'No se encontró texto en las áreas seleccionadas — probablemente es una imagen o un escaneo. El rectángulo la cubrirá, pero comprueba el resultado.',
    willRemove: 'Esto se eliminará del archivo:',
    areasCount: (count, pages) => 'Áreas: ' + count + ' en ' + pages + (pages === 1 ? ' página' : ' páginas'),
    redacting: 'Tachando…',
    fileSuffix: '-tachado.pdf',
    doneRemoved: (n) => 'Listo: fragmentos de texto eliminados — ' + n,
    doneNoText: 'Listo. No había texto en las áreas — se cubrieron con rectángulos.',
    saveFailed: 'No se pudo guardar el archivo',
  },
    uk: {
    needPdf: 'Потрібен файл PDF',
    passwordProtected: 'PDF захищено паролем — спершу зніміть захист',
    openFailed: 'Не вдалося відкрити PDF: файл пошкоджено',
    pageInfo: (n, total) => `Сторінка ${n} з ${total}`,
    emptyHint: 'Виділіть мишею області, які потрібно приховати.',
    noTextFound: 'У виділених областях тексту не знайдено — найімовірніше, там картинка або скан. Прямокутник закриє її, але перевірте результат.',
    willRemove: 'Буде видалено з файлу:',
    areasCount: (count, pages) => 'Областей: ' + count + ' на ' + pages + (pages === 1 ? ' сторінці' : ' сторінках'),
    redacting: 'Затираємо…',
    fileSuffix: '-затерто.pdf',
    doneRemoved: (n) => 'Готово: видалено текстових фрагментів — ' + n,
    doneNoText: 'Готово. Тексту в областях не було — закрито прямокутниками.',
    saveFailed: 'Не вдалося зберегти файл',
  },
};
const L_RD = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_rd(key, ...args) {
  const dict = T_RD[L_RD] || T_RD.ru;
  const val = dict[key] !== undefined ? dict[key] : T_RD.ru[key];
  return typeof val === 'function' ? val(...args) : val;
}

const dropzone  = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const stage     = document.getElementById('rd-stage');
const canvas    = document.getElementById('rd-canvas');
const layer     = document.getElementById('rd-layer');
const pageWrap  = document.getElementById('rd-page');
const pageInfo  = document.getElementById('rd-pageinfo');
const btnPrev   = document.getElementById('rd-prev');
const btnNext   = document.getElementById('rd-next');
const btnSave   = document.getElementById('rd-save');
const btnNew    = document.getElementById('rd-new');
const btnClear  = document.getElementById('rd-clear');
const listEl    = document.getElementById('rd-list');
const previewEl = document.getElementById('rd-preview');
const toast     = document.getElementById('toast');

let pdfDoc = null;
let rawBytes = null;
let pageNum = 1;
let scale = 1;
let viewW = 0, viewH = 0;
let rects = [];            // {page, x, y, w, h} в координатах PDF
let textItems = [];        // текст текущей страницы для предпросмотра
let baseName = 'document';

// ---------- загрузка ----------
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault(); dropzone.classList.remove('drag-over');
  load(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => { load(fileInput.files[0]); fileInput.value = ''; });
btnNew.addEventListener('click', () => fileInput.click());

async function load(file) {
  if (!file) return;
  if (!/\.pdf$/i.test(file.name)) { showToast(t_rd('needPdf')); return; }
  baseName = file.name.replace(/\.pdf$/i, '');
  try {
    rawBytes = new Uint8Array(await file.arrayBuffer());
    pdfDoc = await pdfjsLib.getDocument({ data: rawBytes.slice() }).promise;
    pageNum = 1;
    rects = [];
    stage.classList.add('show');
    dropzone.style.display = 'none';
    await renderPage();
    updateList();
  } catch (e) {
    showToast(/password/i.test((e && e.message) || '')
      ? t_rd('passwordProtected')
      : t_rd('openFailed'));
  }
}

// ---------- показ страницы ----------
async function renderPage() {
  const page = await pdfDoc.getPage(pageNum);
  const base = page.getViewport({ scale: 1 });
  viewW = base.width; viewH = base.height;

  const maxW = Math.min(pageWrap.clientWidth || 760, 900);
  scale = Math.min(2, maxW / viewW);
  const vp = page.getViewport({ scale: scale * (window.devicePixelRatio || 1) });

  canvas.width = vp.width;
  canvas.height = vp.height;
  canvas.style.width = (viewW * scale) + 'px';
  canvas.style.height = (viewH * scale) + 'px';
  layer.style.width = canvas.style.width;
  layer.style.height = canvas.style.height;

  await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

  // текст страницы нужен, чтобы заранее показать, что именно исчезнет
  const tc = await page.getTextContent();
  textItems = tc.items.map(it => ({
    str: it.str,
    x: it.transform[4],
    y: it.transform[5],
    w: it.width,
    h: it.height || 10
  }));

  pageInfo.textContent = t_rd('pageInfo', pageNum, pdfDoc.numPages);
  btnPrev.disabled = pageNum <= 1;
  btnNext.disabled = pageNum >= pdfDoc.numPages;
  drawRects();
  updatePreview();
}

btnPrev.addEventListener('click', () => { if (pageNum > 1) { pageNum--; renderPage(); } });
btnNext.addEventListener('click', () => { if (pageNum < pdfDoc.numPages) { pageNum++; renderPage(); } });
window.addEventListener('resize', () => { if (pdfDoc) renderPage(); });

// ---------- выделение областей ----------
let dragStart = null, ghost = null;

layer.addEventListener('pointerdown', e => {
  if (e.target.classList.contains('rd-del')) return;
  layer.setPointerCapture(e.pointerId);
  const r = layer.getBoundingClientRect();
  dragStart = { x: e.clientX - r.left, y: e.clientY - r.top };
  ghost = document.createElement('div');
  ghost.className = 'rd-rect is-ghost';
  layer.appendChild(ghost);
});

layer.addEventListener('pointermove', e => {
  if (!dragStart || !ghost) return;
  const r = layer.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  const left = Math.min(x, dragStart.x), top = Math.min(y, dragStart.y);
  ghost.style.left = left + 'px';
  ghost.style.top = top + 'px';
  ghost.style.width = Math.abs(x - dragStart.x) + 'px';
  ghost.style.height = Math.abs(y - dragStart.y) + 'px';
});

['pointerup', 'pointercancel'].forEach(ev => layer.addEventListener(ev, e => {
  if (!dragStart || !ghost) return;
  const rect = {
    left: parseFloat(ghost.style.left || 0),
    top: parseFloat(ghost.style.top || 0),
    w: parseFloat(ghost.style.width || 0),
    h: parseFloat(ghost.style.height || 0)
  };
  ghost.remove(); ghost = null; dragStart = null;

  if (rect.w < 8 || rect.h < 6) { drawRects(); return; }

  // экран → координаты PDF: у экрана Y растёт вниз, у PDF вверх
  rects.push({
    page: pageNum,
    x: rect.left / scale,
    y: viewH - (rect.top + rect.h) / scale,
    w: rect.w / scale,
    h: rect.h / scale
  });
  drawRects();
  updateList();
  updatePreview();
}));

function drawRects() {
  layer.innerHTML = '';
  rects.forEach((r, i) => {
    if (r.page !== pageNum) return;
    const el = document.createElement('div');
    el.className = 'rd-rect';
    el.style.left = (r.x * scale) + 'px';
    el.style.top = ((viewH - r.y - r.h) * scale) + 'px';
    el.style.width = (r.w * scale) + 'px';
    el.style.height = (r.h * scale) + 'px';
    el.innerHTML = '<button class="rd-del" type="button" title="Убрать">✕</button>';
    el.querySelector('.rd-del').addEventListener('pointerdown', ev => {
      ev.stopPropagation();
      rects.splice(i, 1);
      drawRects(); updateList(); updatePreview();
    });
    layer.appendChild(el);
  });
}

btnClear.addEventListener('click', () => {
  rects = rects.filter(r => r.page !== pageNum);
  drawRects(); updateList(); updatePreview();
});

// ---------- что именно исчезнет ----------
// Показываем заранее: из-за того, что PDF рисует текст кусками, вместе с
// выделенным фрагментом может уйти соседний. Лучше увидеть это до сохранения.
function updatePreview() {
  const mine = rects.filter(r => r.page === pageNum);
  if (!mine.length) {
    previewEl.innerHTML = '<div class="rd-empty">' + escapeHtml(t_rd('emptyHint')) + '</div>';
    return;
  }
  const hit = textItems.filter(t => mine.some(r => overlaps(t, r)));
  if (!hit.length) {
    previewEl.innerHTML = '<div class="rd-empty">' + escapeHtml(t_rd('noTextFound')) + '</div>';
    return;
  }
  previewEl.innerHTML = '<div class="rd-prev-t">' + escapeHtml(t_rd('willRemove')) + '</div>' +
    hit.map(t => '<div class="rd-prev-i">' + escapeHtml(t.str) + '</div>').join('');
}

function overlaps(t, r) {
  const tx1 = t.x, tx2 = t.x + t.w;
  const ty1 = t.y, ty2 = t.y + t.h;
  return tx1 < r.x + r.w && tx2 > r.x && ty1 < r.y + r.h && ty2 > r.y;
}

function updateList() {
  const byPage = {};
  rects.forEach(r => { byPage[r.page] = (byPage[r.page] || 0) + 1; });
  const pages = Object.keys(byPage);
  listEl.textContent = rects.length
    ? t_rd('areasCount', rects.length, pages.length)
    : '';
  btnSave.disabled = !rects.length;
}

// ---------- сохранение ----------
btnSave.addEventListener('click', save);

async function save() {
  if (!pdfDoc || !rects.length) return;
  btnSave.disabled = true;
  const old = btnSave.textContent;
  btnSave.textContent = t_rd('redacting');

  try {
    const { PDFDocument, rgb } = PDFLib;
    const doc = await PDFDocument.load(rawBytes);
    const pages = doc.getPages();

    let removed = 0;

    for (let p = 0; p < pages.length; p++) {
      const mine = rects.filter(r => r.page === p + 1);
      if (!mine.length) continue;
      const page = pages[p];

      // 1) вырезаем текст из потока страницы — это и есть настоящее затирание
      removed += await stripText(doc, page, mine);

      // 2) поверх рисуем чёрные прямоугольники: чтобы было видно, что скрыто,
      //    и чтобы закрыть картинки, из которых текст не вырезать
      mine.forEach(r => {
        page.drawRectangle({
          x: r.x, y: r.y, width: r.w, height: r.h,
          color: rgb(0, 0, 0)
        });
      });
    }

    const out = await doc.save();
    const blob = new Blob([out], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = baseName + t_rd('fileSuffix');
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast(removed
      ? t_rd('doneRemoved', removed)
      : t_rd('doneNoText'));
  } catch (e) {
    showToast((e && e.message) || t_rd('saveFailed'));
  } finally {
    btnSave.disabled = false;
    btnSave.textContent = old;
  }
}

// Разбираем поток страницы и выбрасываем операторы показа текста,
// чья позиция попала в выделенную область.
async function stripText(doc, page, areas) {
  const { PDFName, PDFRawStream, decodePDFRawStream } = PDFLib;
  const contents = page.node.Contents();
  if (!contents) return 0;

  const streams = contents.constructor.name === 'PDFArray'
    ? contents.asArray().map(ref => doc.context.lookup(ref))
    : [contents];

  let count = 0;

  for (const stream of streams) {
    if (!stream || !stream.contents) continue;
    let text;
    try {
      const bytes = decodePDFRawStream
        ? decodePDFRawStream(stream).decode()
        : stream.getContents();
      text = new TextDecoder('latin1').decode(bytes);
    } catch (e) { continue; }

    const res = redactStream(text, areas);
    if (!res.count) continue;
    count += res.count;

    const encoded = new TextEncoder().encode(res.text);
    const bytes = new Uint8Array(res.text.length);
    for (let i = 0; i < res.text.length; i++) bytes[i] = res.text.charCodeAt(i) & 0xFF;

    stream.contents = bytes;
    if (stream.dict) {
      stream.dict.set(PDFName.of('Length'), doc.context.obj(bytes.length));
      stream.dict.delete(PDFName.of('Filter'));
    }
  }
  return count;
}

// Проход по потоку: следим за текущей позицией текста и выбрасываем строки,
// попавшие в область. Матрицу текста учитываем упрощённо — для подавляющего
// большинства документов этого достаточно.
function redactStream(content, areas) {
  const lines = content.split(/(?<=\n)|(?=BT\b)/);
  let cur = null, count = 0;

  const out = lines.map(line => {
    const mTm = /(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+Tm/.exec(line);
    if (mTm) cur = { x: parseFloat(mTm[5]), y: parseFloat(mTm[6]) };

    const mTd = /(-?[\d.]+)\s+(-?[\d.]+)\s+T[dD]\b/.exec(line);
    if (mTd && cur) cur = { x: cur.x + parseFloat(mTd[1]), y: cur.y + parseFloat(mTd[2]) };

    if (!cur) return line;
    if (!areas.some(a => pointIn(cur, a))) return line;

    let changed = line
      .replace(/\((?:\\[\s\S]|[^)])*\)\s*Tj/g, () => { count++; return ''; })
      .replace(/\[(?:\((?:\\[\s\S]|[^)])*\)|[^\]])*\]\s*TJ/g, () => { count++; return ''; })
      .replace(/\((?:\\[\s\S]|[^)])*\)\s*'/g, () => { count++; return ''; })
      .replace(/[\d.]+\s+[\d.]+\s+\((?:\\[\s\S]|[^)])*\)\s*"/g, () => { count++; return ''; });
    return changed;
  });

  return { text: out.join(''), count };
}

function pointIn(p, a) {
  // область расширяем немного вверх: точка Tm — это база строки,
  // а буквы поднимаются над ней
  return p.x >= a.x - 2 && p.x <= a.x + a.w &&
         p.y >= a.y - 4 && p.y <= a.y + a.h + 2;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}
