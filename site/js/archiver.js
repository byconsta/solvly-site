// ============================================================
// Архиватор — упаковка и распаковка ZIP прямо в браузере (JSZip).
// 7z-режим зарезервирован (грузится 7z-wasm), пока заглушка.
// Ничего не уходит на сервер.
// ============================================================

const CDN_JSZIP = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';
// 7z-wasm лежит локально на нашем домене (в РФ CDN часто режется),
// движок и wasm грузятся с solvly.xyz.
const LOCAL_7Z_JS = 'js/7z/7zz.umd.js';
const LOCAL_7Z_WASM = 'js/7z/7zz.wasm';

// ---------- i18n ----------
const T_AR = {
  ru: {
    dzTitlePack: 'Перетащите файлы для архивации',
    dzSubPack: 'или нажмите для выбора · любые файлы, можно несколько',
    filesTitlePack: 'Файлы для архива',
    btnGoPack: '⚡ Создать архив',
    dzTitleUnpack: 'Перетащите архив для распаковки',
    dzSubUnpack: 'или нажмите для выбора · ZIP и 7z',
    filesTitleUnpack: 'Содержимое архива',
    btnGoUnpack: '📂 Распаковать',
    passLabelPack: 'Пароль (для 7z)',
    passLabelUnpack: 'Пароль архива (если есть)',
    loadFailed: (src) => 'Не удалось загрузить ' + src,
    engineFailed: 'Движок 7z не загрузился',
    onlyZip7z: 'Поддерживаются ZIP и 7z',
    filesTitlePackCount: (n, size) => `Файлы для архива (${n}, ${size})`,
    readyToUnpack: 'готов к распаковке',
    archiveWord: 'Архив',
    packing: 'Упаковка…',
    packingPct: (p) => `Упаковка… ${p}%`,
    addFiles: 'Добавьте файлы',
    archiveReady: 'Архив готов',
    downloadLabel: (name) => '⬇ Скачать ' + name,
    packError: (msg) => 'Ошибка упаковки: ' + msg,
    selectArchive: 'Выберите архив',
    unpacking: 'Распаковка…',
    archiveEmpty: 'Архив пуст',
    downloadAllLabel: '⬇ Скачать всё (ZIP)',
    unpackedCount: (n) => `Распаковано файлов: ${n}`,
    fromArchive: (name) => `из ${name}`,
    unpackFailedZip: 'Не удалось распаковать (повреждён или защищён паролем?)',
    loadingEngine: 'Загрузка движка 7z…',
    packing7z: 'Упаковка в 7z…',
    archive7zReady: 'Архив 7z готов',
    withPassword: ' · 🔒 с паролем',
    pack7zError: (msg) => 'Ошибка упаковки 7z: ' + msg,
    tryAgain: 'попробуйте ещё раз',
    unpacking7z: 'Распаковка 7z…',
    unpack7zFailed: 'Не удалось распаковать (неверный пароль или повреждён?)',
    unpack7zError: (msg) => 'Ошибка распаковки 7z: ' + msg,
    checkPassword: 'проверьте пароль',
    contentsCount: (n) => `Содержимое (${n})`,
    b: 'Б', kb: 'КБ', mb: 'МБ',
  },
  en: {
    dzTitlePack: 'Drop files here to archive',
    dzSubPack: 'or click to choose · any files, multiple allowed',
    filesTitlePack: 'Files for the archive',
    btnGoPack: '⚡ Create archive',
    dzTitleUnpack: 'Drop an archive here to extract',
    dzSubUnpack: 'or click to choose · ZIP and 7z',
    filesTitleUnpack: 'Archive contents',
    btnGoUnpack: '📂 Extract',
    passLabelPack: 'Password (for 7z)',
    passLabelUnpack: 'Archive password (if any)',
    loadFailed: (src) => 'Failed to load ' + src,
    engineFailed: '7z engine failed to load',
    onlyZip7z: 'ZIP and 7z are supported',
    filesTitlePackCount: (n, size) => `Files for the archive (${n}, ${size})`,
    readyToUnpack: 'ready to extract',
    archiveWord: 'Archive',
    packing: 'Archiving…',
    packingPct: (p) => `Archiving… ${p}%`,
    addFiles: 'Add files',
    archiveReady: 'Archive ready',
    downloadLabel: (name) => '⬇ Download ' + name,
    packError: (msg) => 'Archiving failed: ' + msg,
    selectArchive: 'Select an archive',
    unpacking: 'Extracting…',
    archiveEmpty: 'Archive is empty',
    downloadAllLabel: '⬇ Download all (ZIP)',
    unpackedCount: (n) => `Extracted files: ${n}`,
    fromArchive: (name) => `from ${name}`,
    unpackFailedZip: 'Could not extract (corrupted or password-protected?)',
    loadingEngine: 'Loading the 7z engine…',
    packing7z: 'Archiving to 7z…',
    archive7zReady: '7z archive ready',
    withPassword: ' · 🔒 password-protected',
    pack7zError: (msg) => '7z archiving failed: ' + msg,
    tryAgain: 'please try again',
    unpacking7z: 'Extracting 7z…',
    unpack7zFailed: 'Could not extract (wrong password or corrupted?)',
    unpack7zError: (msg) => '7z extraction failed: ' + msg,
    checkPassword: 'check the password',
    contentsCount: (n) => `Contents (${n})`,
    b: 'B', kb: 'KB', mb: 'MB',
  },
  es: {
    dzTitlePack: 'Arrastra archivos para comprimir',
    dzSubPack: 'o haz clic para elegir · cualquier archivo, varios a la vez',
    filesTitlePack: 'Archivos para el archivo comprimido',
    btnGoPack: '⚡ Crear archivo',
    dzTitleUnpack: 'Arrastra un archivo comprimido para extraer',
    dzSubUnpack: 'o haz clic para elegir · ZIP y 7z',
    filesTitleUnpack: 'Contenido del archivo',
    btnGoUnpack: '📂 Extraer',
    passLabelPack: 'Contraseña (para 7z)',
    passLabelUnpack: 'Contraseña del archivo (si tiene)',
    loadFailed: (src) => 'No se pudo cargar ' + src,
    engineFailed: 'No se pudo cargar el motor 7z',
    onlyZip7z: 'Se admiten ZIP y 7z',
    filesTitlePackCount: (n, size) => `Archivos para el archivo comprimido (${n}, ${size})`,
    readyToUnpack: 'listo para extraer',
    archiveWord: 'Archivo comprimido',
    packing: 'Comprimiendo…',
    packingPct: (p) => `Comprimiendo… ${p}%`,
    addFiles: 'Añade archivos',
    archiveReady: 'Archivo comprimido listo',
    downloadLabel: (name) => '⬇ Descargar ' + name,
    packError: (msg) => 'Error al comprimir: ' + msg,
    selectArchive: 'Selecciona un archivo comprimido',
    unpacking: 'Extrayendo…',
    archiveEmpty: 'El archivo está vacío',
    downloadAllLabel: '⬇ Descargar todo (ZIP)',
    unpackedCount: (n) => `Archivos extraídos: ${n}`,
    fromArchive: (name) => `de ${name}`,
    unpackFailedZip: '¿No se pudo extraer (dañado o protegido con contraseña)?',
    loadingEngine: 'Cargando el motor 7z…',
    packing7z: 'Comprimiendo a 7z…',
    archive7zReady: 'Archivo 7z listo',
    withPassword: ' · 🔒 con contraseña',
    pack7zError: (msg) => 'Error al comprimir 7z: ' + msg,
    tryAgain: 'inténtalo de nuevo',
    unpacking7z: 'Extrayendo 7z…',
    unpack7zFailed: '¿No se pudo extraer (contraseña incorrecta o dañado)?',
    unpack7zError: (msg) => 'Error al extraer 7z: ' + msg,
    checkPassword: 'comprueba la contraseña',
    contentsCount: (n) => `Contenido (${n})`,
    b: 'B', kb: 'KB', mb: 'MB',
  },
    uk: {
    dzTitlePack: 'Перетягніть файли для архівації',
    dzSubPack: 'або натисніть для вибору · будь-які файли, можна кілька',
    filesTitlePack: 'Файли для архіву',
    btnGoPack: '⚡ Створити архів',
    dzTitleUnpack: 'Перетягніть архів для розпакування',
    dzSubUnpack: 'або натисніть для вибору · ZIP і 7z',
    filesTitleUnpack: 'Вміст архіву',
    btnGoUnpack: '📂 Розпакувати',
    passLabelPack: 'Пароль (для 7z)',
    passLabelUnpack: 'Пароль архіву (якщо є)',
    loadFailed: (src) => 'Не вдалося завантажити ' + src,
    engineFailed: 'Рушій 7z не завантажився',
    onlyZip7z: 'Підтримуються ZIP і 7z',
    filesTitlePackCount: (n, size) => `Файли для архіву (${n}, ${size})`,
    readyToUnpack: 'готовий до розпакування',
    archiveWord: 'Архів',
    packing: 'Пакування…',
    packingPct: (p) => `Пакування… ${p}%`,
    addFiles: 'Додайте файли',
    archiveReady: 'Архів готовий',
    downloadLabel: (name) => '⬇ Завантажити ' + name,
    packError: (msg) => 'Помилка пакування: ' + msg,
    selectArchive: 'Виберіть архів',
    unpacking: 'Розпакування…',
    archiveEmpty: 'Архів порожній',
    downloadAllLabel: '⬇ Завантажити все (ZIP)',
    unpackedCount: (n) => `Розпаковано файлів: ${n}`,
    fromArchive: (name) => `з ${name}`,
    unpackFailedZip: 'Не вдалося розпакувати (пошкоджений або захищений паролем?)',
    loadingEngine: 'Завантаження рушія 7z…',
    packing7z: 'Пакування в 7z…',
    archive7zReady: 'Архів 7z готовий',
    withPassword: ' · 🔒 з паролем',
    pack7zError: (msg) => 'Помилка пакування 7z: ' + msg,
    tryAgain: 'спробуйте ще раз',
    unpacking7z: 'Розпакування 7z…',
    unpack7zFailed: 'Не вдалося розпакувати (хибний пароль чи пошкоджений?)',
    unpack7zError: (msg) => 'Помилка розпакування 7z: ' + msg,
    checkPassword: 'перевірте пароль',
    contentsCount: (n) => `Вміст (${n})`,
    b: 'Б', kb: 'КБ', mb: 'МБ',
  },
};
const L_AR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_ar(key, ...args) {
  const entry = (T_AR[L_AR] && T_AR[L_AR][key] !== undefined) ? T_AR[L_AR][key] : T_AR.ru[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}

let mode = 'pack';        // 'pack' | 'unpack'
let format = 'zip';       // 'zip' | '7z'
let files = [];           // упаковка: [{file, id}]; распаковка: [{name, blob, dir, id}]
let archiveFile = null;   // выбранный архив для распаковки
let jszipLoaded = false;
let sevenZipMod = null;   // инициализированный модуль 7z-wasm

// DOM
const modeTabs   = document.querySelectorAll('.vat-mode-tab');
const formatTabs = document.querySelectorAll('.img-format-tab');
const dropzone   = document.getElementById('dropzone');
const dzTitle    = document.getElementById('dz-title');
const dzSub      = document.getElementById('dz-sub');
const fileInput  = document.getElementById('file-input');
const settings   = document.getElementById('img-settings');
const filesList  = document.getElementById('files-list');
const filesItems = document.getElementById('files-items');
const filesTitle = document.getElementById('files-title');
const nameRow    = document.getElementById('name-row');
const nameInput  = document.getElementById('arc-name');
const passRow    = document.getElementById('pass-row');
const passInput  = document.getElementById('arc-pass');
const btnGo      = document.getElementById('btn-go');
const btnClear   = document.getElementById('btn-clear-all');
const resultEl   = document.getElementById('arc-result');
const resultTitle= document.getElementById('result-title');
const resultMeta = document.getElementById('result-meta');
const resultActions = document.getElementById('result-actions');
const toast      = document.getElementById('toast');

// ---------- Режим ----------
modeTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    modeTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    resetAll();
    applyModeUI();
  });
});

function applyModeUI() {
  if (mode === 'pack') {
    dzTitle.textContent = t_ar('dzTitlePack');
    dzSub.textContent = t_ar('dzSubPack');
    fileInput.removeAttribute('accept');
    fileInput.setAttribute('multiple', '');
    filesTitle.textContent = t_ar('filesTitlePack');
    nameRow.style.display = '';
    btnGo.textContent = t_ar('btnGoPack');
  } else {
    dzTitle.textContent = t_ar('dzTitleUnpack');
    dzSub.textContent = t_ar('dzSubUnpack');
    fileInput.setAttribute('accept', '.zip,.7z');
    fileInput.removeAttribute('multiple');
    filesTitle.textContent = t_ar('filesTitleUnpack');
    nameRow.style.display = 'none';
    btnGo.textContent = t_ar('btnGoUnpack');
  }
  updatePassVisibility();
}

// ---------- Формат ----------
formatTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    formatTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    format = tab.dataset.fmt;
    updatePassVisibility();
  });
});

// пароль показываем для 7z (при упаковке — задать, при распаковке — ввести для защищённого)
function updatePassVisibility() {
  passRow.style.display = (format === '7z') ? '' : 'none';
  const label = passRow.querySelector('.img-setting-label');
  if (label) label.textContent = mode === 'pack' ? t_ar('passLabelPack') : t_ar('passLabelUnpack');
}

// синхронизировать активную вкладку формата с переменной format
function syncFormatTab(fmt) {
  formatTabs.forEach(t => t.classList.toggle('active', t.dataset.fmt === fmt));
  updatePassVisibility();
}

// ---------- Приём файлов ----------
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  handleInput([...e.dataTransfer.files]);
});
fileInput.addEventListener('change', () => { handleInput([...fileInput.files]); fileInput.value = ''; });

function handleInput(incoming) {
  if (incoming.length === 0) return;
  if (mode === 'pack') {
    incoming.forEach(f => files.push({ file: f, id: Date.now() + Math.random() }));
    settings.style.display = 'block';
    filesList.style.display = 'block';
    renderPackList();
  } else {
    // распаковка — берём один архив (ZIP или 7z)
    const arc = incoming[0];
    if (!/\.(zip|7z)$/i.test(arc.name)) {
      showToast(t_ar('onlyZip7z')); return;
    }
    // авто-переключение формата по расширению
    if (/\.7z$/i.test(arc.name)) { format = '7z'; syncFormatTab('7z'); }
    else { format = 'zip'; syncFormatTab('zip'); }
    archiveFile = arc;
    settings.style.display = 'block';
    filesList.style.display = 'none';
    resultEl.classList.remove('show');
    renderArchiveInfo();
  }
}

// ---------- Рендер списка (упаковка) ----------
function renderPackList() {
  filesItems.innerHTML = files.map((f, i) => `
    <div class="img-file-item">
      <div class="arc-file-icon">${iconFor(f.file.name)}</div>
      <div class="img-file-info">
        <div class="img-file-name">${escapeHtml(f.file.name)}</div>
        <div class="img-file-meta">${formatSize(f.file.size)}</div>
      </div>
      <div class="img-file-actions">
        <button class="btn-copy" onclick="removeFile(${i})">✕</button>
      </div>
    </div>
  `).join('');
  const total = files.reduce((s, f) => s + f.file.size, 0);
  filesTitle.textContent = t_ar('filesTitlePackCount', files.length, formatSize(total));
}

function renderArchiveInfo() {
  filesList.style.display = 'block';
  filesItems.innerHTML = `
    <div class="img-file-item">
      <div class="arc-file-icon">🗜️</div>
      <div class="img-file-info">
        <div class="img-file-name">${escapeHtml(archiveFile.name)}</div>
        <div class="img-file-meta">${formatSize(archiveFile.size)} · ${t_ar('readyToUnpack')}</div>
      </div>
      <div class="img-file-actions">
        <button class="btn-copy" onclick="removeFile(0)">✕</button>
      </div>
    </div>`;
  filesTitle.textContent = t_ar('archiveWord');
}

// ---------- JSZip loader ----------
function loadScript(src) {
  return new Promise((resolve, reject) => {
    for (const s of document.scripts) { if (s.src === src) { resolve(); return; } }
    const el = document.createElement('script');
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(t_ar('loadFailed', src)));
    document.head.appendChild(el);
  });
}
async function ensureJSZip() {
  if (jszipLoaded) return;
  await loadScript(CDN_JSZIP);
  jszipLoaded = true;
}

// ---------- 7z-wasm loader (локальный) ----------
async function ensure7z() {
  if (sevenZipMod) return sevenZipMod;
  await loadScript(LOCAL_7Z_JS);   // определяет глобальную SevenZip
  if (typeof SevenZip !== 'function') throw new Error(t_ar('engineFailed'));
  sevenZipMod = await SevenZip({
    // wasm берём с нашего домена
    locateFile: (path) => path.endsWith('.wasm') ? LOCAL_7Z_WASM : path,
    print: () => {}, printErr: () => {},
  });
  return sevenZipMod;
}

// ---------- Действие ----------
btnGo.addEventListener('click', () => {
  if (mode === 'pack') {
    format === '7z' ? doPack7z() : doPack();
  } else {
    format === '7z' ? doUnpack7z() : doUnpack();
  }
});

async function doPack() {
  if (files.length === 0) { showToast(t_ar('addFiles')); return; }
  setBusy(true, t_ar('packing'));
  try {
    await ensureJSZip();
    const zip = new JSZip();
    const used = {};
    files.forEach(f => {
      let name = f.file.name;
      if (used[name]) name = name.replace(/(\.[^.]+)?$/, m => `_${used[name]}${m}`);
      used[f.file.name] = (used[f.file.name] || 0) + 1;
      zip.file(name, f.file);
    });
    const blob = await zip.generateAsync(
      { type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } },
      meta => setBusy(true, t_ar('packingPct', Math.round(meta.percent)))
    );
    let outName = (nameInput.value.trim() || 'archive').replace(/\.zip$/i, '') + '.zip';
    showResult(t_ar('archiveReady'), `${outName} · ${formatSize(blob.size)}`, [
      { label: t_ar('downloadLabel', outName), blob, name: outName },
    ]);
  } catch (e) {
    showToast(t_ar('packError', e.message || ''));
  } finally { setBusy(false); }
}

async function doUnpack() {
  if (!archiveFile) { showToast(t_ar('selectArchive')); return; }
  setBusy(true, t_ar('unpacking'));
  try {
    await ensureJSZip();
    const zip = await JSZip.loadAsync(archiveFile);
    const entries = [];
    zip.forEach((path, entry) => { if (!entry.dir) entries.push(entry); });
    if (entries.length === 0) { showToast(t_ar('archiveEmpty')); setBusy(false); return; }

    files = [];
    for (const entry of entries) {
      const blob = await entry.async('blob');
      files.push({ name: entry.name, blob, id: Date.now() + Math.random() });
    }
    renderUnpackList();

    // если файлов несколько — предложим «скачать всё ZIP» (пере-упаковка распакованного не нужна,
    // просто отдаём каждый; для «скачать всё» собираем их обратно в один zip для удобства)
    const actions = [];
    if (files.length > 1) {
      actions.push({ label: t_ar('downloadAllLabel'), special: 'all' });
    }
    showResult(
      t_ar('unpackedCount', files.length),
      t_ar('fromArchive', escapeHtml(archiveFile.name)),
      actions
    );
  } catch (e) {
    showToast(t_ar('unpackFailedZip'));
  } finally { setBusy(false); }
}

// ============================================================
// 7z через 7z-wasm (эмуляция CLI 7-Zip в WebAssembly)
// ============================================================

// уникальная рабочая папка в виртуальной ФС, чтобы не конфликтовать между запусками
function fsWorkDir() { return '/work_' + Date.now(); }

async function doPack7z() {
  if (files.length === 0) { showToast(t_ar('addFiles')); return; }
  setBusy(true, t_ar('loadingEngine'));
  try {
    const sz = await ensure7z();
    setBusy(true, t_ar('packing7z'));

    const work = fsWorkDir();
    sz.FS.mkdir(work);

    // записываем входные файлы в виртуальную ФС
    const used = {};
    const names = [];
    for (const f of files) {
      let name = f.file.name.split('/').pop();
      if (used[name]) name = name.replace(/(\.[^.]+)?$/, m => `_${used[name]}${m}`);
      used[f.file.name] = (used[f.file.name] || 0) + 1;
      const buf = new Uint8Array(await f.file.arrayBuffer());
      sz.FS.writeFile(work + '/' + name, buf);
      names.push(name);
    }

    const outName = (nameInput.value.trim() || 'archive').replace(/\.7z$/i, '') + '.7z';
    const outPath = work + '/' + outName;

    // команда: a (add) archive files... -mx=5 (уровень), опц. пароль -pXXX -mhe (шифр. заголовков)
    const args = ['a', outPath, ...names.map(n => work + '/' + n), '-mx=5'];
    const pass = passInput.value;
    if (pass) { args.push('-p' + pass, '-mhe=on'); }

    // 7z пишет пути как есть; чтобы в архиве не было /work_.../ — заходим в рабочую папку
    sz.FS.chdir(work);
    const relArgs = ['a', outName, ...names, '-mx=5'];
    if (pass) { relArgs.push('-p' + pass, '-mhe=on'); }
    sz.callMain(relArgs);

    // читаем результат
    const outData = sz.FS.readFile(work + '/' + outName);
    const blob = new Blob([outData], { type: 'application/x-7z-compressed' });

    // чистим ФС
    try { names.forEach(n => sz.FS.unlink(work + '/' + n)); sz.FS.unlink(work + '/' + outName); sz.FS.rmdir(work); } catch (e) {}

    showResult(t_ar('archive7zReady'), `${outName} · ${formatSize(blob.size)}${pass ? t_ar('withPassword') : ''}`, [
      { label: t_ar('downloadLabel', outName), blob, name: outName },
    ]);
  } catch (e) {
    showToast(t_ar('pack7zError', e.message || t_ar('tryAgain')));
  } finally { setBusy(false); }
}

async function doUnpack7z() {
  if (!archiveFile) { showToast(t_ar('selectArchive')); return; }
  setBusy(true, t_ar('loadingEngine'));
  try {
    const sz = await ensure7z();
    setBusy(true, t_ar('unpacking7z'));

    const work = fsWorkDir();
    sz.FS.mkdir(work);
    const outDir = work + '/out';
    sz.FS.mkdir(outDir);

    // пишем архив в ФС
    const arcData = new Uint8Array(await archiveFile.arrayBuffer());
    const arcName = 'input.7z';
    sz.FS.writeFile(work + '/' + arcName, arcData);

    sz.FS.chdir(work);
    // x = extract с сохранением путей, -o<dir> вывод, -y на всё «да», пароль если задан
    const args = ['x', arcName, '-o' + 'out', '-y'];
    const pass = passInput.value;
    if (pass) args.push('-p' + pass);
    sz.callMain(args);

    // рекурсивно собираем файлы из outDir
    files = [];
    collectFsFiles(sz, outDir, '', files);

    if (files.length === 0) {
      showToast(t_ar('unpack7zFailed'));
      setBusy(false); return;
    }
    renderUnpackList();
    const actions = [];
    if (files.length > 1) actions.push({ label: t_ar('downloadAllLabel'), special: 'all' });
    showResult(t_ar('unpackedCount', files.length), t_ar('fromArchive', escapeHtml(archiveFile.name)), actions);

    // чистим
    try { cleanFsDir(sz, work); } catch (e) {}
  } catch (e) {
    showToast(t_ar('unpack7zError', e.message || t_ar('checkPassword')));
  } finally { setBusy(false); }
}

// рекурсивный обход виртуальной ФС → files[{name, blob}]
function collectFsFiles(sz, dir, prefix, out) {
  const entries = sz.FS.readdir(dir).filter(n => n !== '.' && n !== '..');
  for (const name of entries) {
    const path = dir + '/' + name;
    const stat = sz.FS.stat(path);
    const isDir = sz.FS.isDir(stat.mode);
    if (isDir) {
      collectFsFiles(sz, path, prefix + name + '/', out);
    } else {
      const data = sz.FS.readFile(path);
      out.push({ name: prefix + name, blob: new Blob([data]), id: Date.now() + Math.random() });
    }
  }
}

function cleanFsDir(sz, dir) {
  const entries = sz.FS.readdir(dir).filter(n => n !== '.' && n !== '..');
  for (const name of entries) {
    const path = dir + '/' + name;
    const stat = sz.FS.stat(path);
    if (sz.FS.isDir(stat.mode)) { cleanFsDir(sz, path); sz.FS.rmdir(path); }
    else sz.FS.unlink(path);
  }
}

function renderUnpackList() {
  filesList.style.display = 'block';
  filesTitle.textContent = t_ar('contentsCount', files.length);
  filesItems.innerHTML = files.map((f, i) => `
    <div class="img-file-item">
      <div class="arc-file-icon">${iconFor(f.name)}</div>
      <div class="img-file-info">
        <div class="img-file-name">${escapeHtml(f.name)}</div>
        <div class="img-file-meta">${formatSize(f.blob.size)}</div>
      </div>
      <div class="img-file-actions">
        <button class="btn-action" onclick="dlUnpacked(${i})">⬇</button>
      </div>
    </div>
  `).join('');
}

// ---------- Результат ----------
function showResult(title, meta, actions) {
  resultTitle.textContent = title;
  resultMeta.textContent = meta;
  resultActions.innerHTML = '';
  actions.forEach(a => {
    const btn = document.createElement('button');
    btn.className = 'btn-action';
    btn.style.margin = '0 6px';
    btn.textContent = a.label;
    btn.addEventListener('click', () => {
      if (a.special === 'all') return downloadAllUnpacked();
      downloadBlob(a.blob, a.name);
    });
    resultActions.appendChild(btn);
  });
  resultEl.classList.add('show');
}

async function downloadAllUnpacked() {
  await ensureJSZip();
  const zip = new JSZip();
  files.forEach(f => zip.file(f.name, f.blob));
  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, 'unpacked.zip');
}

// ---------- Скачивание / удаление (глобальные для inline onclick) ----------
function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
window.dlUnpacked = (i) => { const f = files[i]; if (f) downloadBlob(f.blob, f.name.split('/').pop()); };
window.removeFile = (i) => {
  if (mode === 'unpack' && archiveFile) { archiveFile = null; files = []; settings.style.display = 'none'; filesList.style.display = 'none'; resultEl.classList.remove('show'); return; }
  files.splice(i, 1);
  if (!files.length) { settings.style.display = 'none'; filesList.style.display = 'none'; }
  else renderPackList();
};

btnClear.addEventListener('click', resetAll);

function resetAll() {
  files = []; archiveFile = null;
  settings.style.display = 'none';
  filesList.style.display = 'none';
  filesItems.innerHTML = '';
  resultEl.classList.remove('show');
  fileInput.value = '';
  if (nameInput) nameInput.value = '';
  if (passInput) passInput.value = '';
}

// ---------- Busy ----------
function setBusy(on, text) {
  btnGo.disabled = on;
  if (on) { btnGo.dataset.prev = btnGo.dataset.prev || btnGo.textContent; btnGo.innerHTML = `<span class="arc-spin"></span>${text}`; }
  else if (btnGo.dataset.prev) { btnGo.textContent = btnGo.dataset.prev; delete btnGo.dataset.prev; }
}

// ---------- Утилиты ----------
function iconFor(name) {
  const ext = name.split('.').pop().toLowerCase();
  if (['jpg','jpeg','png','gif','webp','bmp','svg','heic'].includes(ext)) return '🖼️';
  if (['mp4','mov','avi','mkv','webm'].includes(ext)) return '🎬';
  if (['mp3','wav','ogg','flac','m4a'].includes(ext)) return '🎵';
  if (['pdf'].includes(ext)) return '📄';
  if (['doc','docx','txt','rtf','odt'].includes(ext)) return '📝';
  if (['xls','xlsx','csv'].includes(ext)) return '📊';
  if (['zip','7z','rar','tar','gz'].includes(ext)) return '🗜️';
  return '📁';
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' ' + t_ar('b');
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ' + t_ar('kb');
  return (bytes / 1024 / 1024).toFixed(2) + ' ' + t_ar('mb');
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

// ---------- Старт ----------
applyModeUI();
