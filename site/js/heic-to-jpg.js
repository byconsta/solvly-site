// ============================================================
// HEIC → JPG / PNG — конвертация в браузере через heic2any (libheif-wasm).
// Батч + скачивание ZIP через JSZip. Ничего не уходит на сервер.
// Структура и конвенции повторяют img-convert.js.
// Canvas не декодирует HEIC (нет нативной поддержки в браузерах кроме Safari),
// поэтому нужна wasm-библиотека heic2any, а не canvas.toBlob как в img-convert.
// ============================================================

const T_HJ = {
  ru: {
    loadFailed: (src) => 'Не удалось загрузить ' + src,
    tooBig: (name) => 'Файл ' + name + ' слишком большой (макс. 50 МБ)',
    skippedNonHeic: (n) => 'Пропущено не-HEIC файлов: ' + n,
    btnDownloadAllZip: '⬇ Скачать все (ZIP)',
    btnDownloadOne: '⬇ Скачать',
    statusDone: '✅ Готово',
    statusError: (err) => `⚠ ${err}`,
    statusProcessing: 'Конвертация…',
    statusPending: 'Ожидает конвертации',
    btnConvert: 'Конвертировать',
    genericError: 'Ошибка',
    noFilesReady: 'Нет готовых файлов',
    zipping: 'Упаковка ZIP…',
    zipFailed: 'Не удалось собрать ZIP',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
  en: {
    loadFailed: (src) => 'Failed to load ' + src,
    tooBig: (name) => 'The file ' + name + ' is too large (max. 50 MB)',
    skippedNonHeic: (n) => 'Skipped non-HEIC files: ' + n,
    btnDownloadAllZip: '⬇ Download All (ZIP)',
    btnDownloadOne: '⬇ Download',
    statusDone: '✅ Done',
    statusError: (err) => `⚠ ${err}`,
    statusProcessing: 'Converting…',
    statusPending: 'Waiting to convert',
    btnConvert: 'Convert',
    genericError: 'Error',
    noFilesReady: 'No files are ready yet',
    zipping: 'Building ZIP…',
    zipFailed: 'Could not build the ZIP file',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
  es: {
    loadFailed: (src) => 'No se pudo cargar ' + src,
    tooBig: (name) => 'El archivo ' + name + ' es demasiado grande (máx. 50 MB)',
    skippedNonHeic: (n) => 'Archivos no HEIC omitidos: ' + n,
    btnDownloadAllZip: '⬇ Descargar Todo (ZIP)',
    btnDownloadOne: '⬇ Descargar',
    statusDone: '✅ Listo',
    statusError: (err) => `⚠ ${err}`,
    statusProcessing: 'Convirtiendo…',
    statusPending: 'Esperando conversión',
    btnConvert: 'Convertir',
    genericError: 'Error',
    noFilesReady: 'No hay archivos listos todavía',
    zipping: 'Empaquetando ZIP…',
    zipFailed: 'No se pudo crear el ZIP',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
    uk: {
    loadFailed: (src) => 'Не вдалося завантажити ' + src,
    tooBig: (name) => 'Файл ' + name + ' завеликий (макс. 50 МБ)',
    skippedNonHeic: (n) => 'Пропущено не-HEIC файлів: ' + n,
    btnDownloadAllZip: '⬇ Завантажити всі (ZIP)',
    btnDownloadOne: '⬇ Завантажити',
    statusDone: '✅ Готово',
    statusError: (err) => `⚠ ${err}`,
    statusProcessing: 'Конвертація…',
    statusPending: 'Очікує конвертації',
    btnConvert: 'Конвертувати',
    genericError: 'Помилка',
    noFilesReady: 'Немає готових файлів',
    zipping: 'Пакуємо ZIP…',
    zipFailed: 'Не вдалося зібрати ZIP',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
};
const L_HJ = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_hj(key) {
  const dict = T_HJ[L_HJ] || T_HJ.ru;
  return dict[key] !== undefined ? dict[key] : T_HJ.ru[key];
}

const CDN_HEIC2ANY = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
const CDN_JSZIP    = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';

const dropzone      = document.getElementById('dropzone');
const fileInput     = document.getElementById('file-input');
const settings      = document.getElementById('img-settings');
const filesList     = document.getElementById('files-list');
const filesItems    = document.getElementById('files-items');
const formatTabs    = document.getElementById('format-tabs');
const qualityRange  = document.getElementById('quality-range');
const qualityVal    = document.getElementById('quality-val');
const qualityWrap   = document.getElementById('quality-wrap');
const btnConvertAll = document.getElementById('btn-convert-all');
const btnDownloadAll= document.getElementById('btn-download-all');
const btnClearAll   = document.getElementById('btn-clear-all');
const libLoading    = document.getElementById('lib-loading');
const toast         = document.getElementById('toast');

let files = [];
let targetFormat = 'image/jpeg';   // 'image/jpeg' | 'image/png'
let quality = 0.92;
let libLoaded = false;

// ---------- Drag & drop ----------
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  addFiles([...e.dataTransfer.files]);
});
fileInput.addEventListener('change', () => { addFiles([...fileInput.files]); fileInput.value = ''; });

// ---------- Format tabs ----------
formatTabs.querySelectorAll('.img-format-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    formatTabs.querySelectorAll('.img-format-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    targetFormat = tab.dataset.fmt;
    qualityWrap.style.opacity = targetFormat === 'image/png' ? '0.4' : '1';
  });
});

// ---------- Quality ----------
qualityRange.addEventListener('input', () => {
  quality = qualityRange.value / 100;
  qualityVal.textContent = qualityRange.value;
});

// ---------- Загрузка внешних скриптов ----------
function loadScript(src) {
  return new Promise((resolve, reject) => {
    for (const s of document.scripts) { if (s.src === src) { resolve(); return; } }
    const el = document.createElement('script');
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(t_hj('loadFailed')(src)));
    document.head.appendChild(el);
  });
}

async function ensureLib() {
  if (libLoaded) return;
  libLoading.classList.add('show');
  try { await loadScript(CDN_HEIC2ANY); libLoaded = true; }
  finally { libLoading.classList.remove('show'); }
}

// ---------- Приём файлов ----------
function isHeic(file) {
  const n = file.name.toLowerCase();
  return n.endsWith('.heic') || n.endsWith('.heif') ||
         file.type === 'image/heic' || file.type === 'image/heif';
}

function addFiles(newFiles) {
  let rejected = 0;
  newFiles.forEach(f => {
    if (!isHeic(f)) { rejected++; return; }
    if (f.size > 50 * 1024 * 1024) { showToast(t_hj('tooBig')(f.name)); return; }
    files.push({ file: f, id: Date.now() + Math.random(), result: null, status: 'pending' });
  });
  if (rejected > 0) showToast(t_hj('skippedNonHeic')(rejected));
  if (files.length > 0) {
    settings.style.display = 'block';
    filesList.style.display = 'block';
    renderFiles();
  }
}

function renderFiles() {
  const doneCount = files.filter(f => f.status === 'done').length;
  btnDownloadAll.style.display = doneCount > 0 ? 'inline-flex' : 'none';
  btnDownloadAll.textContent = doneCount > 1 ? t_hj('btnDownloadAllZip') : t_hj('btnDownloadOne');

  filesItems.innerHTML = files.map((f, i) => `
    <div class="img-file-item" id="fitem-${f.id}">
      <div class="img-file-preview-wrap">
        ${f.previewUrl ? `<img class="img-file-preview" src="${f.previewUrl}" alt="">` : ''}
      </div>
      <div class="img-file-info">
        <div class="img-file-name">${escapeHtml(f.file.name)}${
          f.status === 'done' ? `<span class="heic-fmt-badge">${f.ext.toUpperCase()}</span>` : ''
        }</div>
        <div class="img-file-meta">${formatSize(f.file.size)}${
          f.status === 'done' ? ' → ' + formatSize(f.resultSize) : ''
        }</div>
        <div class="img-file-status" id="fstatus-${f.id}">
          ${f.status === 'done'
            ? `<span class="img-status-done">${t_hj('statusDone')}</span>`
            : f.status === 'error'
              ? `<span class="img-status-error">${t_hj('statusError')(escapeHtml(f.error || t_hj('genericError')))}</span>`
              : f.status === 'processing'
                ? `<span class="img-status-pending"><span class="heic-spin"></span>${t_hj('statusProcessing')}</span>`
                : `<span class="img-status-pending">${t_hj('statusPending')}</span>`
          }
        </div>
      </div>
      <div class="img-file-actions">
        ${f.status === 'done'
          ? `<button class="btn-action" onclick="downloadFile(${i})">${t_hj('btnDownloadOne')}</button>`
          : `<button class="btn-action-outline" onclick="convertOne(${i})">${t_hj('btnConvert')}</button>`
        }
        <button class="btn-copy" onclick="removeFile(${i})" style="margin-top:6px;">✕</button>
      </div>
    </div>
  `).join('');
}

// ---------- Конвертация ----------
async function convertOne(idx) {
  const item = files[idx];
  if (!item || item.status === 'done' || item.status === 'processing') return;
  await ensureLib();
  item.status = 'processing';
  renderFiles();
  try {
    let result = await heic2any({
      blob: item.file,
      toType: targetFormat,
      quality: targetFormat === 'image/jpeg' ? quality : undefined,
    });
    if (Array.isArray(result)) result = result[0];  // Live Photo / burst → первый кадр
    item.result = result;
    item.resultSize = result.size;
    item.previewUrl = URL.createObjectURL(result);
    item.ext = formatExt(targetFormat);
    item.status = 'done';
  } catch (e) {
    item.status = 'error';
    item.error = (e && e.message) ? e.message : t_hj('genericError');
  }
  renderFiles();
}

btnConvertAll.addEventListener('click', async () => {
  await ensureLib();
  for (let i = 0; i < files.length; i++) {
    if (files[i].status !== 'done') await convertOne(i);
  }
});

// ---------- Скачивание ----------
function downloadFile(idx) {
  const item = files[idx];
  if (!item || !item.result) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(item.result);
  a.download = item.file.name.replace(/\.[^.]+$/, '') + '.' + item.ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function downloadAll() {
  const done = files.filter(f => f.status === 'done');
  if (done.length === 0) { showToast(t_hj('noFilesReady')); return; }
  if (done.length === 1) { downloadFile(files.indexOf(done[0])); return; }

  btnDownloadAll.disabled = true;
  const prev = btnDownloadAll.textContent;
  btnDownloadAll.textContent = t_hj('zipping');
  try {
    await loadScript(CDN_JSZIP);
    const zip = new JSZip();
    const used = {};
    done.forEach(f => {
      const base = f.file.name.replace(/\.[^.]+$/, '') + '.' + f.ext;
      let name = base;
      if (used[base]) name = base.replace(/(\.\w+)$/, `_${used[base]}$1`);
      used[base] = (used[base] || 0) + 1;
      zip.file(name, f.result);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(content);
    a.download = 'heic-converted.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch (e) {
    showToast(t_hj('zipFailed'));
  } finally {
    btnDownloadAll.disabled = false;
    btnDownloadAll.textContent = prev;
  }
}

btnDownloadAll.addEventListener('click', downloadAll);

btnClearAll.addEventListener('click', () => {
  files.forEach(f => { if (f.previewUrl) URL.revokeObjectURL(f.previewUrl); });
  files = [];
  settings.style.display = 'none';
  filesList.style.display = 'none';
  filesItems.innerHTML = '';
  fileInput.value = '';
});

// ---------- Глобальные (для inline onclick в карточках) ----------
window.convertOne = convertOne;
window.downloadFile = downloadFile;
window.removeFile = (idx) => {
  const f = files[idx];
  if (f && f.previewUrl) URL.revokeObjectURL(f.previewUrl);
  files.splice(idx, 1);
  if (!files.length) { settings.style.display = 'none'; filesList.style.display = 'none'; }
  renderFiles();
};

// ---------- Утилиты ----------
function formatExt(fmt) {
  return { 'image/jpeg': 'jpg', 'image/png': 'png' }[fmt] || 'jpg';
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' ' + t_hj('bytesUnit');
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ' + t_hj('kbUnit');
  return (bytes / 1024 / 1024).toFixed(2) + ' ' + t_hj('mbUnit');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
