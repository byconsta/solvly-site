const { createFFmpeg, fetchFile } = FFmpeg;
const ffmpeg = createFFmpeg({
  log: true,
  corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
  progress: ({ ratio }) => {
    if (ratio > 0 && ratio <= 1) setProgress(20 + Math.round(ratio * 70), `Обрезаем... ${Math.round(ratio * 100)}%`);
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
const modeHint   = document.getElementById('mode-hint');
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
let mode = 'fast';
let outputUrl = null;
let cancelled = false;
let clipPlayTimer = null;

const HINTS = {
  fast: 'Копирует поток без пересжатия — занимает секунды, качество не меняется. ' +
        'Рез «примагничивается» к ближайшему ключевому кадру, поэтому начало может сдвинуться на доли секунды.',
  exact: 'Перекодирует видео заново — рез идёт ровно по заданному времени, но обработка занимает больше времени ' +
         'и качество слегка снижается.'
};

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
    showToast('Нужен видеофайл');
    return;
  }
  currentFile = file;

  const url = URL.createObjectURL(file);
  preview.src = url;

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

    fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${formatBytes(file.size)} · ${fmtTime(duration)}`;
    updateClipInfo();

    showPanel(editor);
  };
  preview.onerror = () => showToast('Не удалось открыть видео — возможно, формат не поддерживается браузером');
}

// ============================================================
// Ползунки и время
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
  clipDur.textContent = `длительность фрагмента: ${fmtTime(len)}`;
}

// ============================================================
// Режим
// ============================================================
document.querySelectorAll('#mode-tabs .vat-mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#mode-tabs .vat-mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    modeHint.textContent = HINTS[mode];
  });
});

// ============================================================
// Обрезка
// ============================================================
document.getElementById('btn-trim').addEventListener('click', trim);

async function trim() {
  if (!currentFile) return;
  if (endSec - startSec < 0.1) { showToast('Фрагмент слишком короткий'); return; }

  cancelled = false;
  showPanel(progressEl);

  setProgress(5, 'Загружаем FFmpeg...');

  try {
    if (!ffmpeg.isLoaded()) {
      await ffmpeg.load();
    }
    if (cancelled) return;

    setProgress(15, 'Читаем файл...');
    const ext = (currentFile.name.split('.').pop() || 'mp4').toLowerCase();
    const inputName = 'input.' + ext;
    const outputName = 'output.' + ext;

    ffmpeg.FS('writeFile', inputName, await fetchFile(currentFile));
    if (cancelled) return;

    setProgress(20, mode === 'fast' ? 'Вырезаем фрагмент...' : 'Перекодируем...');

    const args = buildArgs(inputName, outputName);
    await ffmpeg.run(...args);
    if (cancelled) return;

    setProgress(95, 'Читаем результат...');
    const data = ffmpeg.FS('readFile', outputName);

    try { ffmpeg.FS('unlink', inputName); } catch (e) {}
    try { ffmpeg.FS('unlink', outputName); } catch (e) {}

    setProgress(100, 'Готово!');
    setTimeout(() => showResult(data, ext), 300);

  } catch (e) {
    console.error(e);
    showPanel(editor);
    showToast('Ошибка обрезки: ' + (e.message || 'попробуйте другой файл или точный режим'));
  }
}

function buildArgs(input, output) {
  const dur = (endSec - startSec).toFixed(3);
  const ss = startSec.toFixed(3);

  if (mode === 'fast') {
    // -ss ДО -i = быстрый поиск, -c copy = без пересжатия
    return ['-ss', ss, '-i', input, '-t', dur, '-c', 'copy', '-avoid_negative_ts', 'make_zero', output];
  }
  // Точный: -ss после -i, перекодирование
  return ['-i', input, '-ss', ss, '-t', dur, '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-c:a', 'aac', output];
}

function showResult(data, ext) {
  const mime = getMime(ext);
  const blob = new Blob([data.buffer], { type: mime });
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = URL.createObjectURL(blob);

  document.getElementById('result-info').innerHTML = `
    <div class="vt-result-stats">
      <div class="vt-result-stat">
        <div class="vt-result-stat-val">${fmtTime(endSec - startSec)}</div>
        <div class="vt-result-stat-label">Длительность</div>
      </div>
      <div class="vt-result-stat accent">
        <div class="vt-result-stat-val">${formatBytes(data.byteLength)}</div>
        <div class="vt-result-stat-label">Размер файла</div>
      </div>
      <div class="vt-result-stat">
        <div class="vt-result-stat-val">${mode === 'fast' ? 'Быстрый' : 'Точный'}</div>
        <div class="vt-result-stat-label">Режим</div>
      </div>
    </div>
  `;

  const rp = document.getElementById('result-preview');
  rp.src = outputUrl;
  rp.load();

  document.getElementById('btn-download').onclick = () => {
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = currentFile.name.replace(/\.[^.]+$/, '') + '_clip.' + ext;
    document.body.appendChild(a); a.click(); a.remove();
  };

  // Показываем в конце: прогресс гаснет, когда результат уже собран,
  // иначе на кадр мелькает пустое место.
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

// "01:23.5" или "83.5" -> секунды
function parseTime(str) {
  str = String(str).trim();
  let m = str.match(/^(\d+):(\d+(?:\.\d+)?)$/);
  if (m) return +m[1] * 60 + parseFloat(m[2]);
  if (/^\d+(\.\d+)?$/.test(str)) return parseFloat(str);
  return null;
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
  if (b < 1024) return b + ' Б';
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' КБ';
  if (b < 1024 * 1024 * 1024) return (b / 1024 / 1024).toFixed(1) + ' МБ';
  return (b / 1024 / 1024 / 1024).toFixed(2) + ' ГБ';
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}
