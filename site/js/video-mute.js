const T_VM = {
  ru: {
    needVideo: 'Нужен видеофайл',
    openFail: 'Не удалось открыть видео — формат не поддерживается браузером',
    noAudio: '⚠️ Похоже, в этом видео нет звуковой дорожки — убирать нечего.',
    hasAudio: '🔊 Звуковая дорожка будет удалена. Видео останется в исходном качестве — оно не перекодируется.',
    loadingFfmpeg: 'Загружаем FFmpeg...',
    readingFile: 'Читаем файл...',
    muting: 'Убираем звук...',
    progressPct: (r) => `Убираем звук... ${r}%`,
    readingResult: 'Читаем результат...',
    emptyResult: 'Пустой результат',
    done: 'Готово!',
    processError: (msg) => `Ошибка обработки: ${msg || 'попробуйте другой файл'}`,
    statBefore: 'Было',
    statAfter: (pct) => `Стало${pct > 0 ? ' (−' + pct + '%)' : ''}`,
    fileSuffix: '_muted',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ', gbUnit: 'ГБ',
  },
  en: {
    needVideo: 'Please choose a video file',
    openFail: 'Could not open the video — the format is not supported by your browser',
    noAudio: '⚠️ This video appears to have no audio track — there\'s nothing to remove.',
    hasAudio: '🔊 The audio track will be removed. The video stays at its original quality — it is not re-encoded.',
    loadingFfmpeg: 'Loading FFmpeg...',
    readingFile: 'Reading file...',
    muting: 'Removing audio...',
    progressPct: (r) => `Removing audio... ${r}%`,
    readingResult: 'Reading result...',
    emptyResult: 'Empty result',
    done: 'Done!',
    processError: (msg) => `Processing error: ${msg || 'try another file'}`,
    statBefore: 'Before',
    statAfter: (pct) => `After${pct > 0 ? ' (−' + pct + '%)' : ''}`,
    fileSuffix: '_muted',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB', gbUnit: 'GB',
  },
  es: {
    needVideo: 'Elige un archivo de video',
    openFail: 'No se pudo abrir el video — el formato no es compatible con tu navegador',
    noAudio: '⚠️ Parece que este video no tiene pista de audio — no hay nada que quitar.',
    hasAudio: '🔊 Se eliminará la pista de audio. El video conservará su calidad original — no se recodifica.',
    loadingFfmpeg: 'Cargando FFmpeg...',
    readingFile: 'Leyendo archivo...',
    muting: 'Quitando audio...',
    progressPct: (r) => `Quitando audio... ${r}%`,
    readingResult: 'Leyendo resultado...',
    emptyResult: 'Resultado vacío',
    done: '¡Listo!',
    processError: (msg) => `Error de procesamiento: ${msg || 'prueba con otro archivo'}`,
    statBefore: 'Antes',
    statAfter: (pct) => `Después${pct > 0 ? ' (−' + pct + '%)' : ''}`,
    fileSuffix: '_sin_audio',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB', gbUnit: 'GB',
  },
    uk: {
    needVideo: 'Потрібен відеофайл',
    openFail: 'Не вдалося відкрити відео — формат не підтримується браузером',
    noAudio: '⚠️ Схоже, у цьому відео немає звукової доріжки — прибирати нічого.',
    hasAudio: '🔊 Звукову доріжку буде видалено. Відео залишиться у початковій якості — воно не перекодовується.',
    loadingFfmpeg: 'Завантажуємо FFmpeg...',
    readingFile: 'Читаємо файл...',
    muting: 'Прибираємо звук...',
    progressPct: (r) => `Прибираємо звук... ${r}%`,
    readingResult: 'Читаємо результат...',
    emptyResult: 'Порожній результат',
    done: 'Готово!',
    processError: (msg) => `Помилка обробки: ${msg || 'спробуйте інший файл'}`,
    statBefore: 'Було',
    statAfter: (pct) => `Стало${pct > 0 ? ' (−' + pct + '%)' : ''}`,
    fileSuffix: '_muted',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ', gbUnit: 'ГБ',
  },
};
const L_VM = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_vm(key) {
  const dict = T_VM[L_VM] || T_VM.ru;
  return dict[key] !== undefined ? dict[key] : T_VM.ru[key];
}

const { createFFmpeg, fetchFile } = FFmpeg;
const ffmpeg = createFFmpeg({
  log: true,
  corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
  progress: ({ ratio }) => {
    if (ratio > 0 && ratio <= 1) setProgress(20 + Math.round(ratio * 70), t_vm('progressPct')(Math.round(ratio * 100)));
  },
});

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const panel      = document.getElementById('panel');
const progressEl = document.getElementById('progress');
const resultEl   = document.getElementById('result');
const preview    = document.getElementById('preview');
const fileMeta   = document.getElementById('file-meta');
const audioNote  = document.getElementById('audio-note');
const toast      = document.getElementById('toast');

// ============================================================
// Смена панелей
// ============================================================
// Панели сильно разной высоты. Раньше они переключались голым display,
// и страницу дёргало: документ становился короче, прокрутка оставалась
// на прежнем числе пикселей, и человек оказывался посреди текста под
// шапкой. Теперь переключение в одном месте: гасим все, показываем нужную,
// мягко проявляем и подтягиваем к экрану, если её не видно.
const PANELS = [dropzone, panel, progressEl, resultEl];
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
let outputUrl = null;
let cancelled = false;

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
  if (!file.type.startsWith('video/')) {
    showToast(t_vm('needVideo'));
    return;
  }
  currentFile = file;
  preview.src = URL.createObjectURL(file);

  preview.onloadedmetadata = () => {
    duration = preview.duration;
    fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${formatBytes(file.size)} · ${fmtTime(duration)}`;

    // Пытаемся определить наличие звука (поддерживается не везде)
    const hasAudio = detectAudio(preview);
    if (hasAudio === false) {
      audioNote.className = 'vm-note vm-note--warn';
      audioNote.innerHTML = t_vm('noAudio');
    } else {
      audioNote.className = 'vm-note vm-note--ok';
      audioNote.innerHTML = t_vm('hasAudio');
    }

    showPanel(panel);
  };
  preview.onerror = () => showToast(t_vm('openFail'));
}

// Определение аудиодорожки — работает не во всех браузерах
function detectAudio(video) {
  if (typeof video.mozHasAudio !== 'undefined') return video.mozHasAudio;
  if (typeof video.webkitAudioDecodedByteCount !== 'undefined') {
    return video.webkitAudioDecodedByteCount > 0 ? true : null; // 0 может значить «ещё не декодировали»
  }
  if (video.audioTracks && typeof video.audioTracks.length === 'number') {
    return video.audioTracks.length > 0;
  }
  return null; // не смогли определить
}

// ============================================================
// Обработка
// ============================================================
document.getElementById('btn-mute').addEventListener('click', mute);

async function mute() {
  if (!currentFile) return;
  cancelled = false;

  showPanel(progressEl);

  setProgress(5, t_vm('loadingFfmpeg'));

  try {
    if (!ffmpeg.isLoaded()) await ffmpeg.load();
    if (cancelled) return;

    setProgress(15, t_vm('readingFile'));
    const ext = (currentFile.name.split('.').pop() || 'mp4').toLowerCase();
    const inputName = 'input.' + ext;
    const outputName = 'output.' + ext;

    ffmpeg.FS('writeFile', inputName, await fetchFile(currentFile));
    if (cancelled) return;

    setProgress(20, t_vm('muting'));

    // -an = без аудио, -c:v copy = видео копируем без перекодирования
    await ffmpeg.run('-i', inputName, '-an', '-c:v', 'copy', outputName);
    if (cancelled) return;

    setProgress(95, t_vm('readingResult'));
    const data = ffmpeg.FS('readFile', outputName);

    try { ffmpeg.FS('unlink', inputName); } catch (e) {}
    try { ffmpeg.FS('unlink', outputName); } catch (e) {}

    if (!data || data.byteLength === 0) {
      throw new Error(t_vm('emptyResult'));
    }

    setProgress(100, t_vm('done'));
    setTimeout(() => showResult(data, ext), 300);

  } catch (e) {
    console.error(e);
    showPanel(panel);
    showToast(t_vm('processError')(e.message));
  }
}

function showResult(data, ext) {
  const mime = getMime(ext);
  const blob = new Blob([data.buffer], { type: mime });
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = URL.createObjectURL(blob);

  const saved = currentFile.size - data.byteLength;
  const pct = saved > 0 ? Math.round(saved / currentFile.size * 100) : 0;

  document.getElementById('result-info').innerHTML = `
    <div class="vm-result-stats">
      <div class="vm-result-stat">
        <div class="vm-result-stat-val">${formatBytes(currentFile.size)}</div>
        <div class="vm-result-stat-label">${t_vm('statBefore')}</div>
      </div>
      <div class="vm-result-arrow">→</div>
      <div class="vm-result-stat accent">
        <div class="vm-result-stat-val">${formatBytes(data.byteLength)}</div>
        <div class="vm-result-stat-label">${t_vm('statAfter')(pct)}</div>
      </div>
    </div>
  `;

  const rp = document.getElementById('result-preview');
  rp.src = outputUrl;
  rp.load();

  document.getElementById('btn-download').onclick = () => {
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = currentFile.name.replace(/\.[^.]+$/, '') + t_vm('fileSuffix') + '.' + ext;
    document.body.appendChild(a); a.click(); a.remove();
  };

  // Показываем в конце: прогресс гаснет, когда результат уже собран.
  showPanel(resultEl);
}

document.getElementById('btn-again').addEventListener('click', reset);
document.getElementById('btn-clear').addEventListener('click', reset);
document.getElementById('btn-cancel').addEventListener('click', () => {
  cancelled = true;
  reset();
});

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
  const s = Math.floor(sec % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function getMime(ext) {
  const map = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', avi: 'video/x-msvideo', mkv: 'video/x-matroska' };
  return map[ext] || 'video/mp4';
}

function setProgress(pct, text) {
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = text;
}

function formatBytes(b) {
  if (b < 1024) return b + ' ' + t_vm('bytesUnit');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_vm('kbUnit');
  if (b < 1024 * 1024 * 1024) return (b / 1024 / 1024).toFixed(1) + ' ' + t_vm('mbUnit');
  return (b / 1024 / 1024 / 1024).toFixed(2) + ' ' + t_vm('gbUnit');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}
