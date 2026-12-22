// ============================================================
// Объединение картинок в одну: столбцом, строкой или сеткой.
// Всё в браузере, файлы никуда не уходят.
// ============================================================

const T_IM = {
  ru: {
    needImages: 'Нужны картинки — JPG, PNG, WebP, GIF, BMP',
    dupOne: 'Эта картинка уже добавлена',
    dupMany: 'Все выбранные картинки уже добавлены',
    reading: 'Читаем картинки…',
    readingProgress: (i, total, bytes) => i + ' из ' + total + ' · ' + bytes,
    ofTotal: (total, bytes) => '0 из ' + total + ' · ' + bytes,
    failedOpen: (n) => 'Не удалось открыть файлов: ' + n,
    skippedDupes: (n) => 'Пропущено повторов: ' + n,
    dupAgainTitle: 'Добавить ещё раз',
    upTitle: 'Выше',
    downTitle: 'Ниже',
    removeTitle: 'Убрать',
    resultSize: (w, h) => 'Итоговая картинка: ' + w + ' × ' + h + ' точек',
    tooBig: '. Слишком крупно — браузер может отдать пустой файл. Уберите часть картинок или выберите подгонку «по самой маленькой».',
    needAtLeastOne: 'Добавьте хотя бы одну картинку',
    tooBigSave: 'Слишком большая картинка — уменьшите число файлов или подгоните размер',
    createFailed: 'Не удалось создать файл',
    notSaved: (fmt) => 'Браузер не сохраняет в ' + fmt,
    downloadName: 'склейка',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
  en: {
    needImages: 'Images needed — JPG, PNG, WebP, GIF, BMP',
    dupOne: 'This image is already added',
    dupMany: 'All the selected images are already added',
    reading: 'Reading images…',
    readingProgress: (i, total, bytes) => i + ' of ' + total + ' · ' + bytes,
    ofTotal: (total, bytes) => '0 of ' + total + ' · ' + bytes,
    failedOpen: (n) => 'Failed to open files: ' + n,
    skippedDupes: (n) => 'Skipped duplicates: ' + n,
    dupAgainTitle: 'Add again',
    upTitle: 'Move up',
    downTitle: 'Move down',
    removeTitle: 'Remove',
    resultSize: (w, h) => 'Final image: ' + w + ' × ' + h + ' px',
    tooBig: '. Too large — the browser may produce an empty file. Remove some images or choose "fit to smallest".',
    needAtLeastOne: 'Add at least one image',
    tooBigSave: 'The image is too large — reduce the number of files or adjust the fit',
    createFailed: 'Could not create the file',
    notSaved: (fmt) => 'The browser cannot save as ' + fmt,
    downloadName: 'merged',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
  es: {
    needImages: 'Se necesitan imágenes — JPG, PNG, WebP, GIF, BMP',
    dupOne: 'Esta imagen ya está añadida',
    dupMany: 'Todas las imágenes seleccionadas ya están añadidas',
    reading: 'Leyendo imágenes…',
    readingProgress: (i, total, bytes) => i + ' de ' + total + ' · ' + bytes,
    ofTotal: (total, bytes) => '0 de ' + total + ' · ' + bytes,
    failedOpen: (n) => 'No se pudieron abrir archivos: ' + n,
    skippedDupes: (n) => 'Duplicados omitidos: ' + n,
    dupAgainTitle: 'Añadir de nuevo',
    upTitle: 'Subir',
    downTitle: 'Bajar',
    removeTitle: 'Quitar',
    resultSize: (w, h) => 'Imagen final: ' + w + ' × ' + h + ' píxeles',
    tooBig: '. Demasiado grande — el navegador puede generar un archivo vacío. Quita algunas imágenes o elige el ajuste "a la más pequeña".',
    needAtLeastOne: 'Añade al menos una imagen',
    tooBigSave: 'La imagen es demasiado grande — reduce el número de archivos o ajusta el tamaño',
    createFailed: 'No se pudo crear el archivo',
    notSaved: (fmt) => 'El navegador no puede guardar en ' + fmt,
    downloadName: 'combinada',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
    uk: {
    needImages: 'Потрібні картинки — JPG, PNG, WebP, GIF, BMP',
    dupOne: 'Ця картинка вже додана',
    dupMany: 'Усі обрані картинки вже додані',
    reading: 'Читаємо картинки…',
    readingProgress: (i, total, bytes) => i + ' з ' + total + ' · ' + bytes,
    ofTotal: (total, bytes) => '0 з ' + total + ' · ' + bytes,
    failedOpen: (n) => 'Не вдалося відкрити файлів: ' + n,
    skippedDupes: (n) => 'Пропущено повторів: ' + n,
    dupAgainTitle: 'Додати ще раз',
    upTitle: 'Вище',
    downTitle: 'Нижче',
    removeTitle: 'Прибрати',
    resultSize: (w, h) => 'Підсумкова картинка: ' + w + ' × ' + h + ' точок',
    tooBig: '. Завелике — браузер може віддати порожній файл. Приберіть частину картинок або оберіть підгонку «за найменшою».',
    needAtLeastOne: 'Додайте хоча б одну картинку',
    tooBigSave: 'Завелика картинка — зменште кількість файлів або підженіть розмір',
    createFailed: 'Не вдалося створити файл',
    notSaved: (fmt) => 'Браузер не зберігає в ' + fmt,
    downloadName: 'склейка',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
};
const L_IM = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_im(key) {
  const dict = T_IM[L_IM] || T_IM.ru;
  return dict[key] !== undefined ? dict[key] : T_IM.ru[key];
}

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const workspace  = document.getElementById('workspace');
const loadingEl  = document.getElementById('loading');
const loadTitle  = document.getElementById('load-title');
const loadSub    = document.getElementById('load-sub');
const listEl     = document.getElementById('file-list');
const previewWrap= document.getElementById('preview-wrap');
const canvas     = document.getElementById('preview');
const sizeNote   = document.getElementById('size-note');
const dirTabs    = document.getElementById('dir-tabs');
const colsRow    = document.getElementById('cols-row');
const colsInput  = document.getElementById('cols');
const gapInput   = document.getElementById('gap');
const bgInput    = document.getElementById('bg-color');
const bgHex      = document.getElementById('bg-hex');
const fitSel     = document.getElementById('fit-mode');
const fmtSel     = document.getElementById('out-format');
const qualityRow = document.getElementById('quality-row');
const qualitySel = document.getElementById('out-quality');
const toast      = document.getElementById('toast');

let items = [];        // { file, img, name }
let direction = 'col';
let dragIndex = null;

// Предохранитель: холст больше этого браузеры отказываются рисовать,
// причём молча — получается пустая картинка. Лучше сказать заранее.
const MAX_SIDE = 16384;
const MAX_AREA = 120e6;

const IMG_EXT = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;

// ============================================================
// Загрузка
// ============================================================
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  addFiles(e.dataTransfer.files);
});
fileInput.addEventListener('change', () => addFiles(fileInput.files));

async function addFiles(fileList) {
  const files = [...fileList].filter(f => f.type.startsWith('image/') || IMG_EXT.test(f.name));
  if (!files.length) { showToast(t_im('needImages')); return; }

  // Один и тот же файл добавляли повторно, если выбрать его ещё раз, —
  // получались дубли, которых человек не просил. Считаем файл тем же
  // по имени, размеру и времени изменения. Осознанный повтор остаётся
  // возможен: рядом с каждой строкой есть кнопка «дублировать».
  const known = new Set(items.map(keyOf));
  const fresh = [], dupes = [];
  files.forEach(f => (known.has(keyOf({ file: f })) ? dupes : fresh).push(f));
  fresh.forEach(f => known.add(keyOf({ file: f })));

  if (!fresh.length) {
    showToast(dupes.length === 1 ? t_im('dupOne') : t_im('dupMany'));
    fileInput.value = '';
    return;
  }

  // Показываем, что идёт чтение: на больших файлах пауза заметная,
  // и без этого страница выглядит зависшей.
  const totalBytes = fresh.reduce((sum, f) => sum + f.size, 0);
  const showLoader = totalBytes > 3 * 1024 * 1024 || fresh.length > 3;
  if (showLoader) {
    loadTitle.textContent = t_im('reading');
    loadSub.textContent = t_im('ofTotal')(fresh.length, formatBytes(totalBytes));
    loadingEl.style.display = 'flex';
    await paint();
  }

  let failed = 0;
  for (let i = 0; i < fresh.length; i++) {
    const f = fresh[i];
    if (showLoader) {
      loadSub.textContent = t_im('readingProgress')(i + 1, fresh.length, f.name);
      await paint();   // без паузы браузер не успевает перерисовать строку
    }
    try {
      const img = await loadImage(f);
      items.push({ file: f, img: img, name: f.name });
    } catch (e) {
      failed++;
    }
  }

  loadingEl.style.display = 'none';
  fileInput.value = '';   // иначе повторный выбор того же файла не сработает

  if (failed) showToast(t_im('failedOpen')(failed));
  else if (dupes.length) showToast(t_im('skippedDupes')(dupes.length));

  if (!items.length) return;
  workspace.style.display = 'block';
  dropzone.classList.add('compact');
  render();
}

// Ключ «тот же файл»: имени мало — одинаково назвать можно что угодно.
function keyOf(it) {
  const f = it.file;
  return f.name + '|' + f.size + '|' + (f.lastModified || 0);
}

// Отдаём кадр браузеру, иначе весь цикл пройдёт до первой перерисовки
// и человек не увидит ни одной промежуточной строки.
function paint() {
  return new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
}

function loadImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { res(img); };   // URL не освобождаем: картинка нужна для отрисовки
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    img.src = url;
  });
}

// ============================================================
// Список и перетаскивание
// ============================================================
function renderList() {
  listEl.innerHTML = '';
  items.forEach((it, i) => {
    const row = document.createElement('div');
    row.className = 'im-row';
    row.draggable = true;
    row.dataset.index = i;

    const num = document.createElement('span');
    num.className = 'im-num';
    num.textContent = i + 1;

    const thumb = document.createElement('img');
    thumb.className = 'im-thumb';
    thumb.src = it.img.src;
    thumb.alt = '';

    const meta = document.createElement('div');
    meta.className = 'im-meta';
    const nm = document.createElement('div');
    nm.className = 'im-name';
    nm.textContent = it.name;          // textContent, а не innerHTML: имя файла чужое
    const sz = document.createElement('div');
    sz.className = 'im-size';
    sz.textContent = it.img.naturalWidth + ' × ' + it.img.naturalHeight;
    meta.appendChild(nm); meta.appendChild(sz);

    const cp = mkBtn('⧉', t_im('dupAgainTitle'), () => {
      // Повтор той же картинки бывает нужен осознанно — например,
      // для рамки или повторяющегося узора в сетке.
      items.splice(i + 1, 0, { file: it.file, img: it.img, name: it.name });
      render();
    });
    const up = mkBtn('↑', t_im('upTitle'), () => move(i, -1));
    const dn = mkBtn('↓', t_im('downTitle'), () => move(i, 1));
    const rm = mkBtn('✕', t_im('removeTitle'), () => { items.splice(i, 1); render(); });

    row.appendChild(num); row.appendChild(thumb); row.appendChild(meta);
    row.appendChild(cp); row.appendChild(up); row.appendChild(dn); row.appendChild(rm);

    row.addEventListener('dragstart', () => { dragIndex = i; row.classList.add('dragging'); });
    row.addEventListener('dragend', () => row.classList.remove('dragging'));
    row.addEventListener('dragover', e => e.preventDefault());
    row.addEventListener('drop', e => {
      e.preventDefault();
      if (dragIndex === null || dragIndex === i) return;
      const [moved] = items.splice(dragIndex, 1);
      items.splice(i, 0, moved);
      dragIndex = null;
      render();
    });

    listEl.appendChild(row);
  });
}

function mkBtn(text, title, fn) {
  const b = document.createElement('button');
  b.className = 'im-btn';
  b.type = 'button';
  b.textContent = text;
  b.title = title;
  b.addEventListener('click', e => { e.stopPropagation(); fn(); });
  return b;
}

function move(i, delta) {
  const j = i + delta;
  if (j < 0 || j >= items.length) return;
  const t = items[i]; items[i] = items[j]; items[j] = t;
  render();
}

// ============================================================
// Раскладка
// ============================================================
// Считаем геометрию отдельно от рисования: одну и ту же раскладку
// используют и предпросмотр, и сохранение — иначе они разъезжаются.
function layout() {
  const gap = Math.max(0, +gapInput.value || 0);
  const fit = fitSel.value;
  const n = items.length;
  if (!n) return null;

  let cols;
  if (direction === 'col') cols = 1;
  else if (direction === 'row') cols = n;
  else cols = Math.max(1, Math.min(n, +colsInput.value || 2));

  const rows = Math.ceil(n / cols);

  // Приводим картинки к общему размеру, чтобы не было ступенек:
  // в столбце — по одинаковой ширине, в строке — по одинаковой высоте.
  const sizes = items.map(it => ({ w: it.img.naturalWidth, h: it.img.naturalHeight }));
  let scaled;

  if (fit === 'none') {
    scaled = sizes.map(s => ({ w: s.w, h: s.h }));
  } else if (direction === 'col') {
    const target = fit === 'min' ? Math.min(...sizes.map(s => s.w)) : Math.max(...sizes.map(s => s.w));
    scaled = sizes.map(s => ({ w: target, h: Math.round(s.h * target / s.w) }));
  } else if (direction === 'row') {
    const target = fit === 'min' ? Math.min(...sizes.map(s => s.h)) : Math.max(...sizes.map(s => s.h));
    scaled = sizes.map(s => ({ w: Math.round(s.w * target / s.h), h: target }));
  } else {
    const target = fit === 'min' ? Math.min(...sizes.map(s => s.w)) : Math.max(...sizes.map(s => s.w));
    scaled = sizes.map(s => ({ w: target, h: Math.round(s.h * target / s.w) }));
  }

  // Ширина столбца — по самой широкой в нём, высота ряда — по самой высокой.
  const colW = new Array(cols).fill(0);
  const rowH = new Array(rows).fill(0);
  scaled.forEach((s, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    colW[c] = Math.max(colW[c], s.w);
    rowH[r] = Math.max(rowH[r], s.h);
  });

  const total = {
    w: colW.reduce((a, b) => a + b, 0) + gap * (cols - 1),
    h: rowH.reduce((a, b) => a + b, 0) + gap * (rows - 1)
  };

  const places = scaled.map((s, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    let x = gap * c, y = gap * r;
    for (let k = 0; k < c; k++) x += colW[k];
    for (let k = 0; k < r; k++) y += rowH[k];
    // Внутри своей клетки картинку ставим по центру — так пустоты
    // распределяются симметрично и склейка выглядит опрятно.
    x += Math.round((colW[c] - s.w) / 2);
    y += Math.round((rowH[r] - s.h) / 2);
    return { x: x, y: y, w: s.w, h: s.h };
  });

  return { w: total.w, h: total.h, places: places, cols: cols, rows: rows };
}

function draw(target, lay) {
  const ctx = target.getContext('2d');
  target.width = lay.w;
  target.height = lay.h;

  // Заливка фона всегда: JPG не умеет прозрачность, и без неё
  // промежутки между картинками стали бы чёрными.
  ctx.fillStyle = bgInput.value;
  ctx.fillRect(0, 0, lay.w, lay.h);

  items.forEach((it, i) => {
    const p = lay.places[i];
    ctx.drawImage(it.img, p.x, p.y, p.w, p.h);
  });
}

// ============================================================
// Отрисовка
// ============================================================
function render() {
  if (!items.length) {
    workspace.style.display = 'none';
    dropzone.classList.remove('compact');
    return;
  }
  renderList();
  colsRow.style.display = direction === 'grid' ? 'flex' : 'none';
  qualityRow.style.display = fmtSel.value === 'image/png' ? 'none' : 'flex';

  const lay = layout();
  if (!lay) return;

  const tooBig = lay.w > MAX_SIDE || lay.h > MAX_SIDE || lay.w * lay.h > MAX_AREA;
  sizeNote.textContent = t_im('resultSize')(lay.w, lay.h);
  sizeNote.classList.toggle('warn', tooBig);
  if (tooBig) {
    sizeNote.textContent += t_im('tooBig');
    previewWrap.style.display = 'none';
    return;
  }

  previewWrap.style.display = 'block';
  draw(canvas, lay);
}

dirTabs.querySelectorAll('.im-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    dirTabs.querySelectorAll('.im-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    direction = tab.dataset.dir;
    render();
  });
});

[colsInput, gapInput, fitSel, fmtSel, qualitySel].forEach(el => {
  el.addEventListener('input', render);
  el.addEventListener('change', render);
});

// Поле цвета и его шестнадцатеричная запись — две стороны одного значения.
bgInput.addEventListener('input', () => { bgHex.value = bgInput.value.toUpperCase(); render(); });
bgHex.addEventListener('input', () => {
  const v = bgHex.value.trim();
  if (/^#[0-9a-f]{6}$/i.test(v)) { bgInput.value = v; render(); }
});

// ============================================================
// Сохранение
// ============================================================
document.getElementById('btn-save').addEventListener('click', () => {
  const lay = layout();
  if (!lay) { showToast(t_im('needAtLeastOne')); return; }
  if (lay.w > MAX_SIDE || lay.h > MAX_SIDE || lay.w * lay.h > MAX_AREA) {
    showToast(t_im('tooBigSave'));
    return;
  }

  // Рисуем в отдельный холст в полном размере: предпросмотр на экране
  // может быть ужат стилями, а сохранять надо исходное.
  const out = document.createElement('canvas');
  draw(out, lay);

  const fmt = fmtSel.value;
  const q = +qualitySel.value;
  out.toBlob(blob => {
    if (!blob) { showToast(t_im('createFailed')); return; }
    if (fmt !== 'image/png' && blob.type && blob.type !== fmt) {
      showToast(t_im('notSaved')(fmt.split('/')[1].toUpperCase()));
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = t_im('downloadName') + '.' + ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[fmt] || 'png');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    out.width = out.height = 0;
  }, fmt, fmt === 'image/png' ? undefined : q);
});

document.getElementById('btn-clear').addEventListener('click', () => {
  // Дубли ссылаются на ту же картинку — освобождаем каждый адрес один раз,
  // иначе второй вызов сработает вхолостую по уже отозванному адресу.
  new Set(items.map(it => it.img.src)).forEach(u => URL.revokeObjectURL(u));
  items = [];
  fileInput.value = '';
  render();
});

function formatBytes(b) {
  if (b < 1024) return b + ' ' + t_im('bytesUnit');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_im('kbUnit');
  return (b / 1024 / 1024).toFixed(1) + ' ' + t_im('mbUnit');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}
