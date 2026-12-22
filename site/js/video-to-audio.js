const T_VA = {
  ru: {
    needVideo: 'Нужен видеофайл',
    openFail: 'Не удалось открыть видео — формат не поддерживается браузером',
    fmtMp3: 'Универсальный формат со сжатием — открывается везде.',
    fmtWav: 'Без сжатия: максимальное качество, но файл заметно тяжелее.',
    fmtM4a: 'Сжатие AAC — при том же размере звучит чуть лучше MP3.',
    clipDuration: (t) => `Длительность фрагмента: ${t}`,
    loadingFfmpeg: 'Загружаем FFmpeg...',
    readingFile: 'Читаем файл...',
    extracting: 'Извлекаем звук...',
    readingResult: 'Читаем результат...',
    done: 'Готово!',
    progressPct: (r) => `Извлекаем звук... ${r}%`,
    noAudioTrack: 'В этом видео нет звуковой дорожки',
    noAudioToast: 'В этом видео нет звуковой дорожки — извлекать нечего',
    extractError: (msg) => `Ошибка извлечения: ${msg || 'попробуйте другой файл'}`,
    statFormat: 'Формат',
    statSize: 'Размер',
    statDuration: 'Длительность',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ', gbUnit: 'ГБ',
  },
  en: {
    needVideo: 'Please choose a video file',
    openFail: 'Could not open the video — the format is not supported by your browser',
    fmtMp3: 'Universal compressed format — opens everywhere.',
    fmtWav: 'Uncompressed: maximum quality, but the file is noticeably heavier.',
    fmtM4a: 'AAC compression — sounds slightly better than MP3 at the same size.',
    clipDuration: (t) => `Clip duration: ${t}`,
    loadingFfmpeg: 'Loading FFmpeg...',
    readingFile: 'Reading file...',
    extracting: 'Extracting audio...',
    readingResult: 'Reading result...',
    done: 'Done!',
    progressPct: (r) => `Extracting audio... ${r}%`,
    noAudioTrack: 'This video has no audio track',
    noAudioToast: 'This video has no audio track — there is nothing to extract',
    extractError: (msg) => `Extraction error: ${msg || 'try another file'}`,
    statFormat: 'Format',
    statSize: 'Size',
    statDuration: 'Duration',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB', gbUnit: 'GB',
  },
  es: {
    needVideo: 'Elige un archivo de video',
    openFail: 'No se pudo abrir el video — el formato no es compatible con tu navegador',
    fmtMp3: 'Formato universal comprimido — se abre en cualquier lugar.',
    fmtWav: 'Sin comprimir: calidad máxima, pero el archivo es notablemente más pesado.',
    fmtM4a: 'Compresión AAC — suena un poco mejor que MP3 con el mismo tamaño.',
    clipDuration: (t) => `Duración del fragmento: ${t}`,
    loadingFfmpeg: 'Cargando FFmpeg...',
    readingFile: 'Leyendo archivo...',
    extracting: 'Extrayendo audio...',
    readingResult: 'Leyendo resultado...',
    done: '¡Listo!',
    progressPct: (r) => `Extrayendo audio... ${r}%`,
    noAudioTrack: 'Este video no tiene pista de audio',
    noAudioToast: 'Este video no tiene pista de audio — no hay nada que extraer',
    extractError: (msg) => `Error de extracción: ${msg || 'prueba con otro archivo'}`,
    statFormat: 'Formato',
    statSize: 'Tamaño',
    statDuration: 'Duración',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB', gbUnit: 'GB',
  },
    uk: {
    needVideo: 'Потрібен відеофайл',
    openFail: 'Не вдалося відкрити відео — формат не підтримується браузером',
    fmtMp3: 'Універсальний формат зі стисненням — відкривається всюди.',
    fmtWav: 'Без стиснення: максимальна якість, але файл помітно важчий.',
    fmtM4a: 'Стиснення AAC — за того ж розміру звучить трохи краще за MP3.',
    clipDuration: (t) => `Тривалість фрагмента: ${t}`,
    loadingFfmpeg: 'Завантажуємо FFmpeg...',
    readingFile: 'Читаємо файл...',
    extracting: 'Видобуваємо звук...',
    readingResult: 'Читаємо результат...',
    done: 'Готово!',
    progressPct: (r) => `Видобуваємо звук... ${r}%`,
    noAudioTrack: 'У цьому відео немає звукової доріжки',
    noAudioToast: 'У цьому відео немає звукової доріжки — видобувати нічого',
    extractError: (msg) => `Помилка видобування: ${msg || 'спробуйте інший файл'}`,
    statFormat: 'Формат',
    statSize: 'Розмір',
    statDuration: 'Тривалість',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ', gbUnit: 'ГБ',
  },
};
const L_VA = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_va(key) {
  const dict = T_VA[L_VA] || T_VA.ru;
  return dict[key] !== undefined ? dict[key] : T_VA.ru[key];
}

const { createFFmpeg, fetchFile } = FFmpeg;
const ffmpeg = createFFmpeg({
  log: true,
  corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
  progress: ({ ratio }) => {
    if (ratio > 0 && ratio <= 1) setProgress(20 + Math.round(ratio * 70), t_va('progressPct')(Math.round(ratio * 100)));
  },
});

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const settingsEl = document.getElementById('settings');
const progressEl = document.getElementById('progress');
const resultEl   = document.getElementById('result');

// ============================================================
// Смена панелей
// ============================================================
// Панели (загрузка → настройки → прогресс → результат) сильно разной высоты.
// Раньше они переключались голым display, и страницу дёргало: документ
// становился короче, прокрутка оставалась на прежнем числе пикселей, и
// человек оказывался посреди текста под шапкой. Поэтому переключение
// собрано в одном месте: гасим все, показываем нужную, мягко проявляем
// и подтягиваем к экрану, если её не видно.
const PANELS = [dropzone, settingsEl, progressEl, resultEl];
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
const preview    = document.getElementById('preview');
const fileMeta   = document.getElementById('file-meta');
const fmtHint    = document.getElementById('fmt-hint');
const qualityGrp = document.getElementById('quality-group');
const qualityEl  = document.getElementById('quality');
const qualityVal = document.getElementById('quality-val');
const useRange   = document.getElementById('use-range');
const rangeBox   = document.getElementById('range-box');
const startRange = document.getElementById('start-range');
const endRange   = document.getElementById('end-range');
const startTime  = document.getElementById('start-time');
const endTime    = document.getElementById('end-time');
const clipDur    = document.getElementById('clip-duration');
const toast      = document.getElementById('toast');

let currentFile = null;
let format = 'mp3';
let duration = 0;
let startSec = 0;
let endSec = 0;
let outputUrl = null;
let cancelled = false;

const FMT_HINTS = {
  get mp3() { return t_va('fmtMp3'); },
  get wav() { return t_va('fmtWav'); },
  get m4a() { return t_va('fmtM4a'); }
};

const BITRATES = { 1: '96k', 2: '128k', 3: '192k', 4: '320k' };

// ============================================================
// Загрузка файла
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
  if (!file.type.startsWith('video/')) {
    showToast(t_va('needVideo'));
    return;
  }
  currentFile = file;
  preview.src = URL.createObjectURL(file);

  preview.onloadedmetadata = () => {
    duration = preview.duration;
    startSec = 0;
    endSec = duration;

    startRange.max = duration;
    endRange.max = duration;
    startRange.value = 0;
    endRange.value = duration;
    startTime.value = fmtTime(0);
    endTime.value = fmtTime(duration);
    updateClipInfo();

    fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${formatBytes(file.size)} · ${fmtTime(duration)}`;

    showPanel(settingsEl);
  };
  preview.onerror = () => showToast(t_va('openFail'));
}

// ============================================================
// Настройки
// ============================================================
document.querySelectorAll('#format-tabs .img-format-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#format-tabs .img-format-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    format = btn.dataset.fmt;
    fmtHint.textContent = FMT_HINTS[format];
    // WAV без сжатия — битрейт не применяется
    qualityGrp.style.display = format === 'wav' ? 'none' : 'block';
  });
});

qualityEl.addEventListener('input', () => {
  qualityVal.textContent = BITRATES[qualityEl.value].replace('k', ' kbps');
});

useRange.addEventListener('change', () => {
  rangeBox.style.display = useRange.checked ? 'block' : 'none';
});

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

function updateClipInfo() {
  clipDur.textContent = t_va('clipDuration')(fmtTime(Math.max(0, endSec - startSec)));
}

// ============================================================
// Извлечение
// ============================================================
document.getElementById('btn-extract').addEventListener('click', extract);

async function extract() {
  if (!currentFile) return;
  cancelled = false;

  showPanel(progressEl);

  setProgress(5, t_va('loadingFfmpeg'));

  try {
    if (!ffmpeg.isLoaded()) await ffmpeg.load();
    if (cancelled) return;

    setProgress(15, t_va('readingFile'));
    const ext = (currentFile.name.split('.').pop() || 'mp4').toLowerCase();
    const inputName = 'input.' + ext;
    const outputName = 'output.' + format;

    ffmpeg.FS('writeFile', inputName, await fetchFile(currentFile));
    if (cancelled) return;

    setProgress(20, t_va('extracting'));
    await ffmpeg.run(...buildArgs(inputName, outputName));
    if (cancelled) return;

    setProgress(95, t_va('readingResult'));
    const data = ffmpeg.FS('readFile', outputName);

    try { ffmpeg.FS('unlink', inputName); } catch (e) {}
    try { ffmpeg.FS('unlink', outputName); } catch (e) {}

    if (!data || data.byteLength === 0) {
      throw new Error(t_va('noAudioTrack'));
    }

    setProgress(100, t_va('done'));
    setTimeout(() => showResult(data), 300);

  } catch (e) {
    console.error(e);
    showPanel(settingsEl);
    const msg = e.message || '';
    if (/нет звуковой|no audio track|pista de audio|Output file is empty|does not contain any stream/i.test(msg)) {
      showToast(t_va('noAudioToast'));
    } else {
      showToast(t_va('extractError')(msg));
    }
  }
}

function buildArgs(input, output) {
  const args = [];

  // Обрезка (если включена) — -ss до -i для скорости
  if (useRange.checked) {
    args.push('-ss', startSec.toFixed(3));
  }
  args.push('-i', input);
  if (useRange.checked) {
    args.push('-t', (endSec - startSec).toFixed(3));
  }

  // Без видео
  args.push('-vn');

  if (format === 'mp3') {
    args.push('-acodec', 'libmp3lame', '-b:a', BITRATES[qualityEl.value]);
  } else if (format === 'wav') {
    args.push('-acodec', 'pcm_s16le');
  } else { // m4a
    args.push('-acodec', 'aac', '-b:a', BITRATES[qualityEl.value]);
  }

  args.push(output);
  return args;
}

function showResult(data) {
  const mime = { mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4' }[format];
  const blob = new Blob([data.buffer], { type: mime });
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = URL.createObjectURL(blob);

  const len = useRange.checked ? (endSec - startSec) : duration;

  document.getElementById('result-info').innerHTML = `
    <div class="va-result-stats">
      <div class="va-result-stat">
        <div class="va-result-stat-val">${format.toUpperCase()}</div>
        <div class="va-result-stat-label">${t_va('statFormat')}</div>
      </div>
      <div class="va-result-stat accent">
        <div class="va-result-stat-val">${formatBytes(data.byteLength)}</div>
        <div class="va-result-stat-label">${t_va('statSize')}</div>
      </div>
      <div class="va-result-stat">
        <div class="va-result-stat-val">${fmtTime(len)}</div>
        <div class="va-result-stat-label">${t_va('statDuration')}</div>
      </div>
    </div>
  `;

  const audio = document.getElementById('result-audio');
  audio.src = outputUrl;
  audio.load();

  document.getElementById('btn-download').onclick = () => {
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = currentFile.name.replace(/\.[^.]+$/, '') + '.' + format;
    document.body.appendChild(a); a.click(); a.remove();
  };

  // Показываем в самом конце: панель прогресса гаснет только когда
  // результат уже собран, иначе на миг мелькает пустое место.
  showPanel(resultEl);
}

document.getElementById('btn-again').addEventListener('click', () => {
  showPanel(settingsEl);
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
  useRange.checked = false;
  rangeBox.style.display = 'none';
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
  if (b < 1024) return b + ' ' + t_va('bytesUnit');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_va('kbUnit');
  if (b < 1024 * 1024 * 1024) return (b / 1024 / 1024).toFixed(1) + ' ' + t_va('mbUnit');
  return (b / 1024 / 1024 / 1024).toFixed(2) + ' ' + t_va('gbUnit');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}
