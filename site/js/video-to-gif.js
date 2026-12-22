const T_VG = {
  ru: {
    needVideo: 'Нужен видеофайл',
    openFail: 'Не удалось открыть видео — формат не поддерживается браузером',
    clipDuration: (t) => `длительность: ${t}`,
    qualityLow: 'Палитра из 64 цветов — самый лёгкий файл, подходит для схем и скринкастов.',
    qualityMid: 'Палитра из 128 цветов — компромисс между весом и картинкой.',
    qualityHigh: 'Палитра из 256 цветов — лучшая картинка, но файл заметно тяжелее.',
    estLabel: 'Примерный вес:',
    estNote: (frames, w, h, warn) => `${frames} кадров · ${w}×${h}${warn}`,
    warnHeavy: ' — очень тяжело, уменьшите фрагмент или ширину',
    warnMuch: ' — многовато для мессенджеров',
    tooShort: 'Фрагмент слишком короткий',
    loadingFfmpeg: 'Загружаем FFmpeg...',
    readingFile: 'Читаем файл...',
    buildingPalette: 'Подбираем палитру…',
    buildingAnimation: 'Собираем анимацию…',
    readingResult: 'Читаем результат...',
    emptyResult: 'Пустой результат',
    done: 'Готово!',
    gifError: (msg) => `Ошибка создания GIF: ${msg || 'попробуйте фрагмент покороче'}`,
    statSize: 'Размер',
    statResolution: 'Разрешение',
    statDuration: 'Длительность',
    statFps: 'Плавность',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
  en: {
    needVideo: 'Please choose a video file',
    openFail: 'Could not open the video — the format is not supported by your browser',
    clipDuration: (t) => `duration: ${t}`,
    qualityLow: '64-color palette — the smallest file, good for screencasts and diagrams.',
    qualityMid: '128-color palette — a balance between file size and image quality.',
    qualityHigh: '256-color palette — the best picture, but a noticeably heavier file.',
    estLabel: 'Estimated size:',
    estNote: (frames, w, h, warn) => `${frames} frames · ${w}×${h}${warn}`,
    warnHeavy: ' — very heavy, reduce the clip length or width',
    warnMuch: ' — a bit much for messaging apps',
    tooShort: 'The clip is too short',
    loadingFfmpeg: 'Loading FFmpeg...',
    readingFile: 'Reading file...',
    buildingPalette: 'Building the palette…',
    buildingAnimation: 'Building the animation…',
    readingResult: 'Reading result...',
    emptyResult: 'Empty result',
    done: 'Done!',
    gifError: (msg) => `Error creating GIF: ${msg || 'try a shorter clip'}`,
    statSize: 'Size',
    statResolution: 'Resolution',
    statDuration: 'Duration',
    statFps: 'Smoothness',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
  es: {
    needVideo: 'Elige un archivo de video',
    openFail: 'No se pudo abrir el video — el formato no es compatible con tu navegador',
    clipDuration: (t) => `duración: ${t}`,
    qualityLow: 'Paleta de 64 colores — el archivo más ligero, ideal para capturas de pantalla y diagramas.',
    qualityMid: 'Paleta de 128 colores — un equilibrio entre peso e imagen.',
    qualityHigh: 'Paleta de 256 colores — la mejor imagen, pero el archivo pesa notablemente más.',
    estLabel: 'Peso estimado:',
    estNote: (frames, w, h, warn) => `${frames} fotogramas · ${w}×${h}${warn}`,
    warnHeavy: ' — muy pesado, reduce el fragmento o el ancho',
    warnMuch: ' — bastante para apps de mensajería',
    tooShort: 'El fragmento es demasiado corto',
    loadingFfmpeg: 'Cargando FFmpeg...',
    readingFile: 'Leyendo archivo...',
    buildingPalette: 'Generando la paleta…',
    buildingAnimation: 'Generando la animación…',
    readingResult: 'Leyendo resultado...',
    emptyResult: 'Resultado vacío',
    done: '¡Listo!',
    gifError: (msg) => `Error al crear el GIF: ${msg || 'prueba con un fragmento más corto'}`,
    statSize: 'Tamaño',
    statResolution: 'Resolución',
    statDuration: 'Duración',
    statFps: 'Fluidez',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
    uk: {
    needVideo: 'Потрібен відеофайл',
    openFail: 'Не вдалося відкрити відео — формат не підтримується браузером',
    clipDuration: (t) => `тривалість: ${t}`,
    qualityLow: 'Палітра з 64 кольорів — найлегший файл, підходить для схем і скринкастів.',
    qualityMid: 'Палітра зі 128 кольорів — компроміс між вагою та картинкою.',
    qualityHigh: 'Палітра з 256 кольорів — найкраща картинка, але файл помітно важчий.',
    estLabel: 'Приблизна вага:',
    estNote: (frames, w, h, warn) => `${frames} кадрів · ${w}×${h}${warn}`,
    warnHeavy: ' — дуже важко, зменште фрагмент або ширину',
    warnMuch: ' — забагато для месенджерів',
    tooShort: 'Фрагмент закороткий',
    loadingFfmpeg: 'Завантажуємо FFmpeg...',
    readingFile: 'Читаємо файл...',
    buildingPalette: 'Підбираємо палітру…',
    buildingAnimation: 'Збираємо анімацію…',
    readingResult: 'Читаємо результат...',
    emptyResult: 'Порожній результат',
    done: 'Готово!',
    gifError: (msg) => `Помилка створення GIF: ${msg || 'спробуйте коротший фрагмент'}`,
    statSize: 'Розмір',
    statResolution: 'Роздільність',
    statDuration: 'Тривалість',
    statFps: 'Плавність',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
};
const L_VG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_vg(key) {
  const dict = T_VG[L_VG] || T_VG.ru;
  return dict[key] !== undefined ? dict[key] : T_VG.ru[key];
}

const { createFFmpeg, fetchFile } = FFmpeg;
const ffmpeg = createFFmpeg({
  log: true,
  corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
  progress: ({ ratio }) => {
    if (ratio > 0 && ratio <= 1) {
      const base = passStage === 1 ? 25 : 55;
      const span = passStage === 1 ? 30 : 35;
      setProgress(base + Math.round(ratio * span), passStage === 1 ? t_vg('buildingPalette') : t_vg('buildingAnimation'));
    }
  },
});

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const editor     = document.getElementById('editor');
const progressEl = document.getElementById('progress');
const resultEl   = document.getElementById('result');
const preview    = document.getElementById('preview');
const fileMeta   = document.getElementById('file-meta');
const startRange = document.getElementById('start-range');
const endRange   = document.getElementById('end-range');
const startTime  = document.getElementById('start-time');
const endTime    = document.getElementById('end-time');
const clipDur    = document.getElementById('clip-duration');
const widthRange = document.getElementById('width-range');
const widthVal   = document.getElementById('width-val');
const fpsRange   = document.getElementById('fps-range');
const fpsVal     = document.getElementById('fps-val');
const qualityHint = document.getElementById('quality-hint');
const estimate   = document.getElementById('estimate');
const toast      = document.getElementById('toast');

// ============================================================
// Смена панелей
// ============================================================
// Панели сильно разной высоты. Раньше они переключались голым display,
// и страницу дёргало: документ становился короче, прокрутка оставалась
// на прежнем числе пикселей, и человек оказывался посреди текста под
// шапкой. Теперь переключение в одном месте: гасим все, показываем нужную,
// мягко проявляем и подтягиваем к экрану, если её не видно.
const PANELS = [dropzone, editor, progressEl, resultEl];
const HEADER_H = 60; // высота липкой шапки, см. header в css/style.css

function showPanel(target) {
  PANELS.forEach(p => { if (p && p !== target) p.style.display = 'none'; });
  if (!target) return;
  target.style.display = 'block';

  // Класс надо снять и заставить браузер пересчитать стиль, иначе при
  // повторном показе той же панели анимация не запустится заново.
  target.classList.remove('panel-appear');
  void target.offsetWidth;
  target.classList.add('panel-appear');

  keepInView(target);
}

function keepInView(el) {
  const top = el.getBoundingClientRect().top;
  // Прокручиваем только когда панель уехала под шапку или ниже середины
  // экрана. Дёргать страницу на каждом шаге хуже, чем исходный скачок.
  if (top >= HEADER_H + 8 && top < window.innerHeight * 0.6) return;
  const reduce = window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({
    top: window.pageYOffset + top - HEADER_H - 16,
    behavior: reduce ? 'auto' : 'smooth'
  });
}

let currentFile = null;
let duration = 0;
let startSec = 0;
let endSec = 0;
let quality = 'mid';
let outputUrl = null;
let cancelled = false;
let passStage = 0;
let clipPlayTimer = null;

const QUALITY = {
  low:  { colors: 64,  dither: 'bayer:bayer_scale=3', get hint() { return t_vg('qualityLow'); } },
  mid:  { colors: 128, dither: 'bayer:bayer_scale=2', get hint() { return t_vg('qualityMid'); } },
  high: { colors: 256, dither: 'sierra2_4a',          get hint() { return t_vg('qualityHigh'); } }
};

// ============================================================
// Загрузка
// ============================================================
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  loadFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => loadFile(fileInput.files[0]));

function loadFile(file) {
  if (!file) return;
  if (!file.type.startsWith('video/')) { showToast(t_vg('needVideo')); return; }
  currentFile = file;
  preview.src = URL.createObjectURL(file);

  preview.onloadedmetadata = () => {
    duration = preview.duration;
    startSec = 0;
    // по умолчанию — первые 5 секунд или всё видео, если короче
    endSec = Math.min(duration, 5);

    startRange.max = duration;
    endRange.max = duration;
    startRange.value = startSec;
    endRange.value = endSec;
    startTime.value = fmtTime(startSec);
    endTime.value = fmtTime(endSec);

    // ширина по умолчанию — не больше исходной
    const nativeW = preview.videoWidth || 480;
    widthRange.max = Math.min(800, Math.max(160, nativeW));
    if (+widthRange.value > +widthRange.max) widthRange.value = widthRange.max;
    widthVal.textContent = widthRange.value;

    fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${formatBytes(file.size)} · ${fmtTime(duration)} · ${preview.videoWidth}×${preview.videoHeight}`;

    updateClipInfo();
    showPanel(editor);
  };
  preview.onerror = () => showToast(t_vg('openFail'));
}

// ============================================================
// Фрагмент
// ============================================================
startRange.addEventListener('input', () => {
  startSec = +startRange.value;
  if (startSec >= endSec) { startSec = Math.max(0, endSec - 0.1); startRange.value = startSec; }
  startTime.value = fmtTime(startSec);
  preview.currentTime = startSec;
  updateClipInfo();
});

endRange.addEventListener('input', () => {
  endSec = +endRange.value;
  if (endSec <= startSec) { endSec = Math.min(duration, startSec + 0.1); endRange.value = endSec; }
  endTime.value = fmtTime(endSec);
  preview.currentTime = endSec;
  updateClipInfo();
});

startTime.addEventListener('change', () => {
  const v = parseTime(startTime.value);
  if (v === null) { startTime.value = fmtTime(startSec); return; }
  startSec = Math.max(0, Math.min(v, endSec - 0.1));
  startRange.value = startSec;
  startTime.value = fmtTime(startSec);
  updateClipInfo();
});

endTime.addEventListener('change', () => {
  const v = parseTime(endTime.value);
  if (v === null) { endTime.value = fmtTime(endSec); return; }
  endSec = Math.min(duration, Math.max(v, startSec + 0.1));
  endRange.value = endSec;
  endTime.value = fmtTime(endSec);
  updateClipInfo();
});

document.getElementById('btn-set-start').addEventListener('click', () => {
  startSec = Math.min(preview.currentTime, endSec - 0.1);
  startRange.value = startSec;
  startTime.value = fmtTime(startSec);
  updateClipInfo();
});

document.getElementById('btn-set-end').addEventListener('click', () => {
  endSec = Math.max(preview.currentTime, startSec + 0.1);
  endRange.value = endSec;
  endTime.value = fmtTime(endSec);
  updateClipInfo();
});

document.getElementById('btn-play-clip').addEventListener('click', () => {
  clearTimeout(clipPlayTimer);
  preview.currentTime = startSec;
  preview.play();
  clipPlayTimer = setTimeout(() => preview.pause(), (endSec - startSec) * 1000);
});

function updateClipInfo() {
  const len = Math.max(0, endSec - startSec);
  clipDur.textContent = t_vg('clipDuration')(fmtTime(len));
  updateEstimate();
}

// ============================================================
// Настройки
// ============================================================
widthRange.addEventListener('input', () => {
  widthVal.textContent = widthRange.value;
  updateEstimate();
});

fpsRange.addEventListener('input', () => {
  fpsVal.textContent = fpsRange.value;
  updateEstimate();
});

document.querySelectorAll('#quality-tabs .img-format-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#quality-tabs .img-format-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    quality = btn.dataset.q;
    qualityHint.textContent = QUALITY[quality].hint;
    updateEstimate();
  });
}); 

// Грубая оценка веса: кадры × пиксели × коэффициент палитры
function updateEstimate() {
  if (!currentFile || !preview.videoWidth) return;
  const len = Math.max(0, endSec - startSec);
  const w = +widthRange.value;
  const h = Math.round(w * preview.videoHeight / preview.videoWidth / 2) * 2;
  const frames = Math.ceil(len * +fpsRange.value);
  const colorFactor = { low: 0.12, mid: 0.18, high: 0.28 }[quality];
  const bytes = frames * w * h * colorFactor;

  let warn = '';
  if (bytes > 15 * 1024 * 1024) warn = t_vg('warnHeavy');
  else if (bytes > 5 * 1024 * 1024) warn = t_vg('warnMuch');

  estimate.innerHTML = `<span class="vg-est-label">${t_vg('estLabel')}</span> ` +
    `<span class="vg-est-val${warn ? ' vg-est-val--warn' : ''}">~${formatBytes(bytes)}</span>` +
    `<span class="vg-est-note">${t_vg('estNote')(frames, w, h, warn)}</span>`;
}

// ============================================================
// Конвертация: два прохода с палитрой
// ============================================================
document.getElementById('btn-convert').addEventListener('click', convert);

async function convert() {
  if (!currentFile) return;
  if (endSec - startSec < 0.1) { showToast(t_vg('tooShort')); return; }

  cancelled = false;
  showPanel(progressEl);

  setProgress(5, t_vg('loadingFfmpeg'));

  try {
    if (!ffmpeg.isLoaded()) await ffmpeg.load();
    if (cancelled) return;

    setProgress(15, t_vg('readingFile'));
    const ext = (currentFile.name.split('.').pop() || 'mp4').toLowerCase();
    const inputName = 'input.' + ext;
    ffmpeg.FS('writeFile', inputName, await fetchFile(currentFile));
    if (cancelled) return;

    const w = +widthRange.value;
    const fps = +fpsRange.value;
    const q = QUALITY[quality];
    const ss = startSec.toFixed(3);
    const dur = (endSec - startSec).toFixed(3);
    const filters = `fps=${fps},scale=${w}:-1:flags=lanczos`;

    // ---- Проход 1: палитра ----
    passStage = 1;
    setProgress(25, t_vg('buildingPalette'));
    await ffmpeg.run(
      '-ss', ss, '-t', dur, '-i', inputName,
      '-vf', `${filters},palettegen=max_colors=${q.colors}:stats_mode=diff`,
      '-y', 'palette.png'
    );
    if (cancelled) return;

    // ---- Проход 2: сборка GIF с палитрой ----
    passStage = 2;
    setProgress(55, t_vg('buildingAnimation'));
    await ffmpeg.run(
      '-ss', ss, '-t', dur, '-i', inputName,
      '-i', 'palette.png',
      '-lavfi', `${filters}[x];[x][1:v]paletteuse=dither=${q.dither}`,
      '-loop', '0',
      '-y', 'output.gif'
    );
    if (cancelled) return;

    setProgress(95, t_vg('readingResult'));
    const data = ffmpeg.FS('readFile', 'output.gif');

    try { ffmpeg.FS('unlink', inputName); } catch (e) {}
    try { ffmpeg.FS('unlink', 'palette.png'); } catch (e) {}
    try { ffmpeg.FS('unlink', 'output.gif'); } catch (e) {}

    if (!data || data.byteLength === 0) throw new Error(t_vg('emptyResult'));

    setProgress(100, t_vg('done'));
    setTimeout(() => showResult(data), 300);

  } catch (e) {
    console.error(e);
    showPanel(editor);
    showToast(t_vg('gifError')(e.message));
  } finally {
    passStage = 0;
  }
}

function showResult(data) {
  const blob = new Blob([data.buffer], { type: 'image/gif' });
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = URL.createObjectURL(blob);

  const len = endSec - startSec;
  const w = +widthRange.value;
  const h = Math.round(w * preview.videoHeight / preview.videoWidth / 2) * 2;

  document.getElementById('result-info').innerHTML = `
    <div class="vg-result-stats">
      <div class="vg-result-stat accent">
        <div class="vg-result-stat-val">${formatBytes(data.byteLength)}</div>
        <div class="vg-result-stat-label">${t_vg('statSize')}</div>
      </div>
      <div class="vg-result-stat">
        <div class="vg-result-stat-val">${w}×${h}</div>
        <div class="vg-result-stat-label">${t_vg('statResolution')}</div>
      </div>
      <div class="vg-result-stat">
        <div class="vg-result-stat-val">${fmtTime(len)}</div>
        <div class="vg-result-stat-label">${t_vg('statDuration')}</div>
      </div>
      <div class="vg-result-stat">
        <div class="vg-result-stat-val">${fpsRange.value} fps</div>
        <div class="vg-result-stat-label">${t_vg('statFps')}</div>
      </div>
    </div>
  `;

  document.getElementById('result-gif').src = outputUrl;

  document.getElementById('btn-download').onclick = () => {
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = currentFile.name.replace(/\.[^.]+$/, '') + '.gif';
    document.body.appendChild(a); a.click(); a.remove();
  };

  // Показываем в конце: прогресс гаснет, когда результат уже собран.
  showPanel(resultEl);
}

document.getElementById('btn-again').addEventListener('click', () => {
  showPanel(editor);
});

document.getElementById('btn-cancel').addEventListener('click', () => {
  cancelled = true;
  reset();
});

document.getElementById('btn-clear').addEventListener('click', reset);

function reset() {
  currentFile = null;
  fileInput.value = '';
  preview.src = '';
  if (outputUrl) { URL.revokeObjectURL(outputUrl); outputUrl = null; }
  showPanel(dropzone);
}

// ============================================================
// Утилиты
// ============================================================
function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return String(m).padStart(2, '0') + ':' + s.toFixed(1).padStart(4, '0');
}

function parseTime(str) {
  str = String(str).trim();
  const m = str.match(/^(\d+):(\d+(?:\.\d+)?)$/);
  if (m) return +m[1] * 60 + parseFloat(m[2]);
  if (/^\d+(\.\d+)?$/.test(str)) return parseFloat(str);
  return null;
}

function setProgress(pct, text) {
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = text;
}

function formatBytes(b) {
  if (b < 1024) return Math.round(b) + ' ' + t_vg('bytesUnit');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_vg('kbUnit');
  return (b / 1024 / 1024).toFixed(2) + ' ' + t_vg('mbUnit');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}
