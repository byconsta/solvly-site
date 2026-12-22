// ============================================================
// Универсальный просмотрщик: docx, xlsx/xls/csv, pdf, картинки,
// текст, JSON, Markdown, код. Всё открывается в браузере, файл
// никуда не отправляется.
//
// Библиотеки грузим ЛЕНИВО — по факту открытого формата. SheetJS весит
// под мегабайт, mammoth ещё полторы сотни килобайт: тянуть их всем подряд
// ради картинки или текстового файла незачем.
//
// Честные границы, которые заложены в поведение:
//  - docx превращается в HTML, а не рендерится как в Word: колонтитулы,
//    сноски и разбивка по страницам теряются. Об этом пишем прямо в шапке.
//  - старый .doc (бинарный, до 2007) не поддерживается вовсе.
//  - HTML из docx перед вставкой чистим: файл чужой, доверять ему нельзя.
// ============================================================

import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

const CDN = {
  xlsx: 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  mammoth: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js'
};

const T_VW = {
  ru: {
    tooBig: 'Файл больше 100 МБ — браузер его не потянет',
    oldDoc: 'Это старый формат .doc (Word до 2007 года) — он бинарный и в браузере не открывается. Пересохраните файл как .docx или откройте в любом офисном пакете.',
    unsupported: 'Формат не поддерживается. Откройте docx, xlsx, xls, csv, pdf, картинку или текстовый файл.',
    openFailed: (msg) => 'Не удалось открыть файл: ' + (msg || 'повреждён или защищён паролем'),
    libFailed: 'не удалось загрузить библиотеку — проверьте соединение',
    docxEmpty: '<p><i>Документ пуст</i></p>',
    docxNote: 'Показано содержимое документа. Точная вёрстка Word — колонтитулы, сноски, разбивка по страницам — здесь не воспроизводится: это не редактор, а просмотр.',
    wordLabel: 'Word',
    copyText: 'Копировать текст',
    downloadText: 'Скачать текстом',
    print: 'Печать',
    noSheets: 'В книге нет листов',
    csvLabel: 'CSV',
    sheetLabel: 'таблица',
    sheetsCount: (n) => ' · листов: ' + n,
    sheetEmpty: 'Лист пуст',
    shownRows: (shown, total) => 'Показаны первые ' + shown + ' строк из ' + total + ' — дальше браузер начал бы заметно тормозить. Полные данные есть в скачанном CSV.',
    downloadCsv: 'Скачать лист в CSV',
    copyAsText: 'Копировать как текст',
    pdfLabel: (n) => ' · PDF · страниц: ' + n,
    pdfPageLabel: (n) => 'Страница ' + n,
    extractText: 'Извлечь текст',
    noTextLayer: 'В этом PDF нет текстового слоя — только картинки',
    textLabel: 'текст',
    jsonLabel: 'JSON',
    jsonError: 'JSON с ошибкой синтаксиса — показан как есть.',
    linesCount: (n) => ' · строк: ' + n,
    copy: 'Копировать',
    copied: 'Скопировано',
    copyFailed: 'Не удалось скопировать',
    copyUnavailable: 'Копирование недоступно в этом браузере',
    b: 'Б', kb: 'КБ', mb: 'МБ',
  },
  en: {
    tooBig: 'The file is over 100 MB — the browser won’t handle it',
    oldDoc: 'This is the old .doc format (Word before 2007) — it’s binary and can’t be opened in a browser. Re-save the file as .docx or open it in any office suite.',
    unsupported: 'This format isn’t supported. Open a docx, xlsx, xls, csv, pdf, image or text file.',
    openFailed: (msg) => 'Could not open the file: ' + (msg || 'it’s corrupted or password-protected'),
    libFailed: 'the library failed to load — check your connection',
    docxEmpty: '<p><i>The document is empty</i></p>',
    docxNote: 'The document’s content is shown. Exact Word layout — headers/footers, footnotes, page breaks — isn’t reproduced here: this is a viewer, not an editor.',
    wordLabel: 'Word',
    copyText: 'Copy text',
    downloadText: 'Download as text',
    print: 'Print',
    noSheets: 'The workbook has no sheets',
    csvLabel: 'CSV',
    sheetLabel: 'spreadsheet',
    sheetsCount: (n) => ' · sheets: ' + n,
    sheetEmpty: 'The sheet is empty',
    shownRows: (shown, total) => 'Showing the first ' + shown + ' rows out of ' + total + ' — beyond that the browser would start to lag noticeably. The full data is in the downloaded CSV.',
    downloadCsv: 'Download sheet as CSV',
    copyAsText: 'Copy as text',
    pdfLabel: (n) => ' · PDF · pages: ' + n,
    pdfPageLabel: (n) => 'Page ' + n,
    extractText: 'Extract text',
    noTextLayer: 'This PDF has no text layer — only images',
    textLabel: 'text',
    jsonLabel: 'JSON',
    jsonError: 'The JSON has a syntax error — shown as-is.',
    linesCount: (n) => ' · lines: ' + n,
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Could not copy',
    copyUnavailable: 'Copying isn’t available in this browser',
    b: 'B', kb: 'KB', mb: 'MB',
  },
  es: {
    tooBig: 'El archivo pesa más de 100 MB — el navegador no podrá con él',
    oldDoc: 'Este es el formato antiguo .doc (Word anterior a 2007) — es binario y no se puede abrir en el navegador. Vuelve a guardar el archivo como .docx o ábrelo en cualquier paquete ofimático.',
    unsupported: 'El formato no es compatible. Abre un docx, xlsx, xls, csv, pdf, imagen o archivo de texto.',
    openFailed: (msg) => 'No se pudo abrir el archivo: ' + (msg || 'está dañado o protegido con contraseña'),
    libFailed: 'no se pudo cargar la librería — revisa tu conexión',
    docxEmpty: '<p><i>El documento está vacío</i></p>',
    docxNote: 'Se muestra el contenido del documento. El diseño exacto de Word — encabezados/pies, notas al pie, saltos de página — no se reproduce aquí: esto es un visor, no un editor.',
    wordLabel: 'Word',
    copyText: 'Copiar texto',
    downloadText: 'Descargar como texto',
    print: 'Imprimir',
    noSheets: 'El libro no tiene hojas',
    csvLabel: 'CSV',
    sheetLabel: 'tabla',
    sheetsCount: (n) => ' · hojas: ' + n,
    sheetEmpty: 'La hoja está vacía',
    shownRows: (shown, total) => 'Se muestran las primeras ' + shown + ' filas de ' + total + ' — más allá el navegador empezaría a ir notablemente lento. Los datos completos están en el CSV descargado.',
    downloadCsv: 'Descargar hoja en CSV',
    copyAsText: 'Copiar como texto',
    pdfLabel: (n) => ' · PDF · páginas: ' + n,
    pdfPageLabel: (n) => 'Página ' + n,
    extractText: 'Extraer texto',
    noTextLayer: 'Este PDF no tiene capa de texto — solo imágenes',
    textLabel: 'texto',
    jsonLabel: 'JSON',
    jsonError: 'El JSON tiene un error de sintaxis — se muestra tal cual.',
    linesCount: (n) => ' · líneas: ' + n,
    copy: 'Copiar',
    copied: 'Copiado',
    copyFailed: 'No se pudo copiar',
    copyUnavailable: 'Copiar no está disponible en este navegador',
    b: 'B', kb: 'KB', mb: 'MB',
  },
    uk: {
    tooBig: 'Файл більший за 100 МБ — браузер його не потягне',
    oldDoc: 'Це старий формат .doc (Word до 2007 року) — він бінарний і в браузері не відкривається. Пересохраніть файл як .docx або відкрийте в будь-якому офісному пакеті.',
    unsupported: 'Формат не підтримується. Відкрийте docx, xlsx, xls, csv, pdf, картинку або текстовий файл.',
    openFailed: (msg) => 'Не вдалося відкрити файл: ' + (msg || 'пошкоджений або захищений паролем'),
    libFailed: 'не вдалося завантажити бібліотеку — перевірте з’єднання',
    docxEmpty: '<p><i>Документ порожній</i></p>',
    docxNote: 'Показано вміст документа. Точну верстку Word — колонтитули, виноски, розбивку за сторінками — тут не відтворено: це не редактор, а перегляд.',
    wordLabel: 'Word',
    copyText: 'Копіювати текст',
    downloadText: 'Завантажити текстом',
    print: 'Друк',
    noSheets: 'У книзі немає аркушів',
    csvLabel: 'CSV',
    sheetLabel: 'таблиця',
    sheetsCount: (n) => ' · аркушів: ' + n,
    sheetEmpty: 'Аркуш порожній',
    shownRows: (shown, total) => 'Показано перші ' + shown + ' рядків із ' + total + ' — далі браузер почав би помітно гальмувати. Повні дані є в завантаженому CSV.',
    downloadCsv: 'Завантажити аркуш у CSV',
    copyAsText: 'Копіювати як текст',
    pdfLabel: (n) => ' · PDF · сторінок: ' + n,
    pdfPageLabel: (n) => 'Сторінка ' + n,
    extractText: 'Витягти текст',
    noTextLayer: 'У цьому PDF немає текстового шару — лише картинки',
    textLabel: 'текст',
    jsonLabel: 'JSON',
    jsonError: 'JSON із помилкою синтаксису — показано як є.',
    linesCount: (n) => ' · рядків: ' + n,
    copy: 'Копіювати',
    copied: 'Скопійовано',
    copyFailed: 'Не вдалося скопіювати',
    copyUnavailable: 'Копіювання недоступне в цьому браузері',
    b: 'Б', kb: 'КБ', mb: 'МБ',
  },
};
const L_VW = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_vw(key, ...args) {
  const dict = T_VW[L_VW] || T_VW.ru;
  const v = dict[key] !== undefined ? dict[key] : T_VW.ru[key];
  return typeof v === 'function' ? v(...args) : v;
}

const dropzone  = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const stage     = document.getElementById('view-stage');
const body      = document.getElementById('view-body');
const titleEl   = document.getElementById('view-title');
const metaEl    = document.getElementById('view-meta');
const noticeEl  = document.getElementById('view-notice');
const tabsEl    = document.getElementById('view-tabs');
const toolsEl   = document.getElementById('view-tools');
const btnNew    = document.getElementById('btn-new');
const loaderEl  = document.getElementById('view-loader');
const toast     = document.getElementById('toast');

const MAX_SIZE = 100 * 1024 * 1024;
const SHEET_ROW_LIMIT = 3000;      // дальше браузер начинает задыхаться на таблице

let current = null;                // { file, kind, text }
const loaded = {};                 // какие библиотеки уже подтянуты

// ---------- загрузка файла ----------
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault(); dropzone.classList.remove('drag-over');
  open(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => { open(fileInput.files[0]); fileInput.value = ''; });
btnNew.addEventListener('click', () => fileInput.click());

function extOf(name) {
  const m = /\.([a-z0-9]+)$/i.exec(name || '');
  return m ? m[1].toLowerCase() : '';
}

const TEXTY = ['txt', 'md', 'markdown', 'json', 'xml', 'csv', 'tsv', 'log', 'ini', 'yml', 'yaml',
               'js', 'ts', 'css', 'html', 'htm', 'py', 'java', 'c', 'cpp', 'cs', 'php', 'rb',
               'go', 'rs', 'sh', 'sql', 'svg'];
const IMAGES = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'avif', 'ico'];

function kindOf(name) {
  const e = extOf(name);
  if (e === 'docx') return 'docx';
  if (e === 'doc') return 'doc-old';
  if (['xlsx', 'xls', 'xlsm', 'ods'].includes(e)) return 'sheet';
  if (['csv', 'tsv'].includes(e)) return 'csv';
  if (e === 'pdf') return 'pdf';
  if (IMAGES.includes(e)) return 'image';
  if (TEXTY.includes(e)) return 'text';
  return 'unknown';
}

async function open(file) {
  if (!file) return;
  if (file.size > MAX_SIZE) { showToast(t_vw('tooBig')); return; }

  current = { file, kind: kindOf(file.name) };
  dropzone.style.display = 'none';
  stage.classList.add('show');
  tabsEl.innerHTML = '';
  toolsEl.innerHTML = '';
  noticeEl.className = 'view-notice';
  noticeEl.textContent = '';
  body.innerHTML = '';
  titleEl.textContent = file.name;
  metaEl.textContent = fmt(file.size);
  setLoading(true);

  try {
    switch (current.kind) {
      case 'docx':    await showDocx(file); break;
      case 'sheet':   await showSheet(file); break;
      case 'csv':     await showSheet(file, true); break;
      case 'pdf':     await showPdf(file); break;
      case 'image':   await showImage(file); break;
      case 'text':    await showText(file); break;
      case 'doc-old':
        fail(t_vw('oldDoc'));
        break;
      default:
        fail(t_vw('unsupported'));
    }
  } catch (e) {
    fail(t_vw('openFailed', e && e.message));
  }
  setLoading(false);
}

function setLoading(on) { loaderEl.classList.toggle('show', on); }

function fail(msg) {
  noticeEl.className = 'view-notice is-bad show';
  noticeEl.textContent = msg;
}

function note(msg) {
  noticeEl.className = 'view-notice show';
  noticeEl.textContent = msg;
}

// ---------- ленивая подгрузка библиотек ----------
function loadScript(key) {
  if (loaded[key]) return loaded[key];
  loaded[key] = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = CDN[key];
    s.onload = res;
    s.onerror = () => rej(new Error(t_vw('libFailed')));
    document.head.appendChild(s);
  });
  return loaded[key];
}

// ---------- DOCX ----------
async function showDocx(file) {
  await loadScript('mammoth');
  const buf = await file.arrayBuffer();
  const result = await window.mammoth.convertToHtml(
    { arrayBuffer: buf },
    { convertImage: window.mammoth.images.imgElement(img =>
        img.read('base64').then(b64 => ({ src: 'data:' + img.contentType + ';base64,' + b64 }))) }
  );

  const doc = document.createElement('div');
  doc.className = 'view-doc';
  doc.innerHTML = sanitize(result.value || t_vw('docxEmpty'));
  body.appendChild(doc);

  note(t_vw('docxNote'));
  metaEl.textContent = fmt(file.size) + ' · ' + t_vw('wordLabel');
  addTool(t_vw('copyText'), () => copy(doc.innerText));
  addTool(t_vw('downloadText'), () => saveText(doc.innerText, base(file.name) + '.txt'));
  addTool(t_vw('print'), () => window.print());
}

// HTML из чужого файла нельзя вставлять как есть: убираем скрипты,
// обработчики событий и javascript: в ссылках.
function sanitize(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  tpl.content.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach(n => n.remove());
  tpl.content.querySelectorAll('*').forEach(el => {
    [...el.attributes].forEach(a => {
      const n = a.name.toLowerCase();
      const v = (a.value || '').replace(/\s+/g, '').toLowerCase();
      if (n.startsWith('on')) el.removeAttribute(a.name);
      else if ((n === 'href' || n === 'src') && v.startsWith('javascript:')) el.removeAttribute(a.name);
    });
  });
  return tpl.innerHTML;
}

// ---------- Таблицы ----------
async function showSheet(file, isCsv) {
  await loadScript('xlsx');
  const buf = await file.arrayBuffer();
  const wb = window.XLSX.read(buf, { type: 'array', cellDates: true });
  const names = wb.SheetNames;
  if (!names.length) { fail(t_vw('noSheets')); return; }

  metaEl.textContent = fmt(file.size) + ' · ' + (isCsv ? t_vw('csvLabel') : t_vw('sheetLabel')) +
                       (names.length > 1 ? t_vw('sheetsCount', names.length) : '');

  const render = (name) => {
    const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, blankrows: false, raw: false });
    body.innerHTML = '';
    if (!rows.length) { body.innerHTML = '<p class="view-empty">' + t_vw('sheetEmpty') + '</p>'; return; }

    const shown = rows.slice(0, SHEET_ROW_LIMIT);
    const wrap = document.createElement('div');
    wrap.className = 'view-sheet';
    const table = document.createElement('table');

    shown.forEach((r, i) => {
      const tr = document.createElement('tr');
      const th = document.createElement('td');
      th.className = 'view-rownum';
      th.textContent = i + 1;
      tr.appendChild(th);
      for (let c = 0; c < Math.max(r.length, 1); c++) {
        const td = document.createElement(i === 0 ? 'th' : 'td');
        td.textContent = r[c] === undefined || r[c] === null ? '' : String(r[c]);
        tr.appendChild(td);
      }
      table.appendChild(tr);
    });
    wrap.appendChild(table);
    body.appendChild(wrap);

    if (rows.length > SHEET_ROW_LIMIT) {
      note(t_vw('shownRows', SHEET_ROW_LIMIT, rows.length));
    }
    toolsEl.innerHTML = '';
    addTool(t_vw('downloadCsv'), () => {
      const csv = window.XLSX.utils.sheet_to_csv(wb.Sheets[name]);
      saveText('﻿' + csv, base(file.name) + '-' + name + '.csv', 'text/csv');
    });
    addTool(t_vw('copyAsText'), () => copy(window.XLSX.utils.sheet_to_csv(wb.Sheets[name], { FS: '\t' })));
  };

  if (names.length > 1) {
    names.forEach((n, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'view-tab' + (i === 0 ? ' is-active' : '');
      b.textContent = n;
      b.addEventListener('click', () => {
        tabsEl.querySelectorAll('.view-tab').forEach(x => x.classList.remove('is-active'));
        b.classList.add('is-active');
        noticeEl.className = 'view-notice';
        render(n);
      });
      tabsEl.appendChild(b);
    });
  }
  render(names[0]);
}

// ---------- PDF ----------
async function showPdf(file) {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  metaEl.textContent = fmt(file.size) + t_vw('pdfLabel', pdf.numPages);

  const wrap = document.createElement('div');
  wrap.className = 'view-pdf';
  body.appendChild(wrap);

  // рисуем страницы по мере прокрутки: у стостраничного файла отрисовка
  // всего сразу съела бы память и подвесила вкладку
  const observer = new IntersectionObserver(async (entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const holder = en.target;
      observer.unobserve(holder);
      if (holder.dataset.done) continue;
      holder.dataset.done = '1';
      const page = await pdf.getPage(+holder.dataset.page);
      const scale = Math.min(2, (wrap.clientWidth - 20) / page.getViewport({ scale: 1 }).width);
      const vp = page.getViewport({ scale: Math.max(0.4, scale) });
      const cv = document.createElement('canvas');
      cv.width = vp.width; cv.height = vp.height;
      holder.innerHTML = '';
      holder.appendChild(cv);
      await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    }
  }, { rootMargin: '400px' });

  for (let i = 1; i <= pdf.numPages; i++) {
    const holder = document.createElement('div');
    holder.className = 'view-pdf-page';
    holder.dataset.page = i;
    holder.innerHTML = '<span class="view-pdf-num">' + t_vw('pdfPageLabel', i) + '</span>';
    wrap.appendChild(holder);
    observer.observe(holder);
  }

  addTool(t_vw('extractText'), async () => {
    let out = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const c = await (await pdf.getPage(i)).getTextContent();
      out += c.items.map(x => x.str).join(' ') + '\n\n';
    }
    if (!out.trim()) { showToast(t_vw('noTextLayer')); return; }
    saveText(out, base(file.name) + '.txt');
  });
}

// ---------- Картинки ----------
async function showImage(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.className = 'view-img';
  img.src = url;
  await new Promise(r => { img.onload = r; img.onerror = r; });
  metaEl.textContent = fmt(file.size) + ' · ' + (img.naturalWidth || '?') + '×' + (img.naturalHeight || '?') + ' px';
  body.appendChild(img);
}

// ---------- Текст ----------
async function showText(file) {
  let text = await file.text();
  const e = extOf(file.name);
  let label = t_vw('textLabel');

  if (e === 'json') {
    try { text = JSON.stringify(JSON.parse(text), null, 2); label = t_vw('jsonLabel'); }
    catch (err) { note(t_vw('jsonError')); label = t_vw('jsonLabel'); }
  }
  metaEl.textContent = fmt(file.size) + ' · ' + label + t_vw('linesCount', text.split('\n').length);

  const pre = document.createElement('pre');
  pre.className = 'view-pre';
  pre.textContent = text;
  body.appendChild(pre);

  current.text = text;
  addTool(t_vw('copy'), () => copy(text));
}

// ---------- мелочи ----------
function addTool(label, fn) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'view-tool';
  b.textContent = label;
  b.addEventListener('click', fn);
  toolsEl.appendChild(b);
}

function copy(text) {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(t_vw('copied')), () => showToast(t_vw('copyFailed')));
  } else showToast(t_vw('copyUnavailable'));
}

function saveText(text, name, type) {
  const blob = new Blob([text], { type: (type || 'text/plain') + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

function base(name) { return name.replace(/\.[^.]+$/, ''); }

function fmt(b) {
  if (b < 1024) return b + ' ' + t_vw('b');
  if (b < 1048576) return (b / 1024).toFixed(0) + ' ' + t_vw('kb');
  return (b / 1048576).toFixed(2) + ' ' + t_vw('mb');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3200);
}
