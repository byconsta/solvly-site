const T_VC = {
  ru: {
    converting: 'Конвертируем... ', tooBig: (gb) => `Файл слишком большой (${gb} ГБ). Максимум — 2 ГБ: конвертация идёт в браузере и упирается в память.`,
    qualitySmall: 'Маленький файл', qualityBalance: 'Баланс', qualityHigh: 'Высокое',
    loadingFfmpeg: 'Загружаем FFmpeg...', readingFile: 'Читаем файл...', convertingTo: (ext) => `Конвертируем в ${ext}...`,
    readingResult: 'Читаем результат...', done: 'Готово!',
    emptyOutput: 'Получился пустой файл. Скорее всего, в исходном видео нет подходящей дорожки — например, вы выбрали MP3, а звука в файле нет.',
    errCorrupt: 'Не удалось прочитать видео: файл повреждён или обрезан. Так бывает с недокачанными роликами и файлами из мессенджеров. Проверьте, открывается ли он в плеере.',
    errOpen: 'Файл не удалось открыть. Возможно, расширение не соответствует настоящему формату.',
    errFormat: 'Выбранный формат не получается собрать из этого видео. Попробуйте другой формат — например, WebM или MP4.',
    errNoStream: 'В файле нет дорожки, подходящей для выбранного формата. Если выбрали MP3 — в видео, скорее всего, нет звука.',
    errMemory: 'Не хватило памяти браузера. Видео слишком большое или длинное: попробуйте разрешение поменьше, качество ниже или сначала обрежьте ролик.',
    errFrameSize: 'Не удалось подобрать размер кадра для этого видео. Выберите готовое разрешение из списка — например, 720p.',
    errConversion: 'Конвертация прервалась. Попробуйте другой выходной формат или разрешение поменьше.',
    errGeneric: 'Не удалось сконвертировать это видео. Попробуйте другой формат или разрешение — а если файл скачан из мессенджера, он может быть повреждён.',
    failedTitle: 'Не получилось', close: 'Закрыть',
    bytes: 'Б', kb: 'КБ', mb: 'МБ', gb: 'ГБ',
  },
  en: {
    converting: 'Converting... ', tooBig: (gb) => `File is too large (${gb} GB). Max is 2 GB: conversion runs in the browser and is limited by memory.`,
    qualitySmall: 'Smaller file', qualityBalance: 'Balanced', qualityHigh: 'High',
    loadingFfmpeg: 'Loading FFmpeg...', readingFile: 'Reading file...', convertingTo: (ext) => `Converting to ${ext}...`,
    readingResult: 'Reading result...', done: 'Done!',
    emptyOutput: "The output file is empty. The source video probably doesn't have a matching track — for example, you picked MP3 but the file has no audio.",
    errCorrupt: "Couldn't read the video: the file is corrupted or truncated. This happens with partially downloaded clips and files from messaging apps. Check whether it opens in a media player.",
    errOpen: "Couldn't open the file. The extension may not match the actual format.",
    errFormat: "The selected format can't be produced from this video. Try a different format — WebM or MP4, for example.",
    errNoStream: "The file has no track matching the selected format. If you picked MP3, the video probably has no audio.",
    errMemory: 'The browser ran out of memory. The video is too large or too long — try a lower resolution, lower quality, or trim the clip first.',
    errFrameSize: 'Could not fit a frame size for this video. Pick one of the preset resolutions — 720p, for example.',
    errConversion: 'Conversion was interrupted. Try a different output format or a lower resolution.',
    errGeneric: "Couldn't convert this video. Try a different format or resolution — and if the file came from a messaging app, it may be corrupted.",
    failedTitle: "Didn't work", close: 'Close',
    bytes: 'B', kb: 'KB', mb: 'MB', gb: 'GB',
  },
  es: {
    converting: 'Convirtiendo... ', tooBig: (gb) => `El archivo es demasiado grande (${gb} GB). El máximo es 2 GB: la conversión ocurre en el navegador y está limitada por la memoria.`,
    qualitySmall: 'Archivo pequeño', qualityBalance: 'Equilibrado', qualityHigh: 'Alta',
    loadingFfmpeg: 'Cargando FFmpeg...', readingFile: 'Leyendo archivo...', convertingTo: (ext) => `Convirtiendo a ${ext}...`,
    readingResult: 'Leyendo resultado...', done: '¡Listo!',
    emptyOutput: 'El archivo resultó vacío. Probablemente el video original no tenga la pista adecuada — por ejemplo, elegiste MP3 pero el archivo no tiene audio.',
    errCorrupt: 'No se pudo leer el video: el archivo está dañado o incompleto. Suele pasar con videos descargados a medias o archivos de mensajería. Comprueba si se abre en un reproductor.',
    errOpen: 'No se pudo abrir el archivo. Puede que la extensión no coincida con el formato real.',
    errFormat: 'No se puede generar el formato elegido a partir de este video. Prueba con otro formato — por ejemplo, WebM o MP4.',
    errNoStream: 'El archivo no tiene una pista adecuada para el formato elegido. Si elegiste MP3, es probable que el video no tenga audio.',
    errMemory: 'Se agotó la memoria del navegador. El video es demasiado grande o largo: prueba con menor resolución, menor calidad o recorta el video primero.',
    errFrameSize: 'No se pudo ajustar el tamaño de fotograma para este video. Elige una resolución predefinida de la lista — por ejemplo, 720p.',
    errConversion: 'La conversión se interrumpió. Prueba con otro formato de salida o una resolución menor.',
    errGeneric: 'No se pudo convertir este video. Prueba con otro formato o resolución — y si el archivo viene de una app de mensajería, puede estar dañado.',
    failedTitle: 'No funcionó', close: 'Cerrar',
    bytes: 'B', kb: 'KB', mb: 'MB', gb: 'GB',
  },
    uk: {
    converting: 'Конвертуємо... ', tooBig: (gb) => `Файл завеликий (${gb} ГБ). Максимум — 2 ГБ: конвертація йде в браузері й упирається в пам’ять.`,
    qualitySmall: 'Малий файл', qualityBalance: 'Баланс', qualityHigh: 'Висока',
    loadingFfmpeg: 'Завантажуємо FFmpeg...', readingFile: 'Читаємо файл...', convertingTo: (ext) => `Конвертуємо в ${ext}...`,
    readingResult: 'Читаємо результат...', done: 'Готово!',
    emptyOutput: 'Вийшов порожній файл. Найімовірніше, у вихідному відео немає потрібної доріжки — наприклад, ви вибрали MP3, а звуку у файлі немає.',
    errCorrupt: 'Не вдалося прочитати відео: файл пошкоджено або обрізано. Так буває з недокачаними роликами й файлами з месенджерів. Перевірте, чи відкривається він у плеєрі.',
    errOpen: 'Файл не вдалося відкрити. Можливо, розширення не відповідає справжньому формату.',
    errFormat: 'Вибраний формат не виходить зібрати з цього відео. Спробуйте інший формат — наприклад, WebM або MP4.',
    errNoStream: 'У файлі немає доріжки, придатної для вибраного формату. Якщо вибрали MP3 — у відео, найімовірніше, немає звуку.',
    errMemory: 'Не вистачило пам’яті браузера. Відео завелике або задовге: спробуйте меншу роздільність, нижчу якість або спершу обріжте ролик.',
    errFrameSize: 'Не вдалося підібрати розмір кадру для цього відео. Виберіть готову роздільність зі списку — наприклад, 720p.',
    errConversion: 'Конвертація перервалася. Спробуйте інший вихідний формат або меншу роздільність.',
    errGeneric: 'Не вдалося сконвертувати це відео. Спробуйте інший формат або роздільність — а якщо файл завантажено з месенджера, він може бути пошкоджений.',
    failedTitle: 'Не вийшло', close: 'Закрити',
    bytes: 'Б', kb: 'КБ', mb: 'МБ', gb: 'ГБ',
  },
};
const L_VC = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
function t_vc(k) { return (T_VC[L_VC] || T_VC.ru)[k]; }

const { createFFmpeg, fetchFile } = FFmpeg;
// Копим последние строки лога ffmpeg: сообщение об ошибке у него уходит
// в консоль, а наружу прилетает лишь «нет выходного файла». По логу можно
// понять настоящую причину и сказать человеку что-то осмысленное.
const ffLog = [];

const ffmpeg = createFFmpeg({
  log: true,
  logger: ({ message }) => {
    if (!message) return;
    ffLog.push(message);
    if (ffLog.length > 60) ffLog.shift();
  },
  corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
  progress: ({ ratio }) => {
    if (ratio > 0) setProgress(Math.round(ratio * 100), `${t_vc('converting')}${Math.round(ratio * 100)}%`);
  },
});

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const settingsEl = document.getElementById('vc-settings');
const progressEl = document.getElementById('vc-progress');
const resultEl   = document.getElementById('vc-result');
const toast      = document.getElementById('toast');

let currentFile = null;
let currentFormat = 'mp4';
let currentExt = 'mp4';
let currentRes = 'original';
let currentQuality = 2;
let outputData = null;
let outputMime = 'video/mp4';
let cancelled = false;

// Drag & drop
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  loadFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => loadFile(fileInput.files[0]));

// Загрузка файла
function loadFile(file) {
  if (!file) return;

  // FFmpeg.wasm (32-бит) не адресует больше ~2 ГБ — большой файл повесит вкладку.
  const MAX_BYTES = 2 * 1024 * 1024 * 1024; // 2 ГБ
  if (file.size > MAX_BYTES) {
    const gb = (file.size / 1024 / 1024 / 1024).toFixed(2);
    showToast(t_vc('tooBig')(gb));
    return;
  }

  currentFile = file;

  const ext = file.name.split('.').pop().toLowerCase();
  document.getElementById('vc-file-info').innerHTML = `
    <div class="vc-file-card">
      <span class="vc-file-icon">🎬</span>
      <div>
        <div class="vc-file-name">${escHtml(file.name)}</div>
        <div class="vc-file-size">${formatBytes(file.size)}</div>
      </div>
    </div>
  `;

  dropzone.style.display = 'none';
  settingsEl.style.display = 'block';
  progressEl.style.display = 'none';
  resultEl.style.display = 'none';
}

// Формат
document.querySelectorAll('.vc-format-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vc-format-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFormat = btn.dataset.format;
    currentExt = btn.dataset.ext;

    // GIF — показываем особые настройки
    const isGif = currentFormat === 'gif';
    const isAudio = currentFormat === 'mp3';
    document.getElementById('gif-group').style.display = isGif ? 'block' : 'none';
    document.getElementById('resolution-group').style.display = (isGif || isAudio) ? 'none' : 'block';
    document.getElementById('quality-group').style.display = isGif ? 'none' : 'block';
  });
});

// Разрешение
document.querySelectorAll('[data-res]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-res]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentRes = btn.dataset.res;
  });
});

// Качество
const qualityLabels = ['', t_vc('qualitySmall'), t_vc('qualityBalance'), t_vc('qualityHigh')];
document.getElementById('quality').addEventListener('input', function() {
  currentQuality = +this.value;
  document.getElementById('quality-val').textContent = qualityLabels[currentQuality];
});

// GIF ползунки
document.getElementById('gif-size').addEventListener('input', function() {
  document.getElementById('gif-size-val').textContent = this.value + 'px';
});
document.getElementById('gif-fps').addEventListener('input', function() {
  document.getElementById('gif-fps-val').textContent = this.value;
});

// Сброс
function reset() {
  currentFile = null;
  outputData = null;
  fileInput.value = '';
  dropzone.style.display = 'block';
  settingsEl.style.display = 'none';
  progressEl.style.display = 'none';
  resultEl.style.display = 'none';
  document.getElementById('vc-video-preview').src = '';
}
document.getElementById('btn-reset').addEventListener('click', reset);
document.getElementById('btn-reset2').addEventListener('click', reset);
document.getElementById('btn-convert-again').addEventListener('click', () => {
  resultEl.style.display = 'none';
  settingsEl.style.display = 'block';
});
document.getElementById('btn-cancel').addEventListener('click', () => {
  cancelled = true;
  reset();
});

// ============================================================
// Конвертация
// ============================================================
document.getElementById('btn-convert').addEventListener('click', convert);

async function convert() {
  if (!currentFile) return;
  cancelled = false;

  settingsEl.style.display = 'none';
  progressEl.style.display = 'block';
  resultEl.style.display = 'none';

  setProgress(5, t_vc('loadingFfmpeg'));

  try {
    // Загружаем FFmpeg если ещё не загружен
    if (!ffmpeg.isLoaded()) {
      await ffmpeg.load();
    }

    if (cancelled) return;
    setProgress(15, t_vc('readingFile'));

    // Записываем файл во виртуальную ФС FFmpeg
    const inputName = 'input.' + currentFile.name.split('.').pop().toLowerCase();
    ffmpeg.FS('writeFile', inputName, await fetchFile(currentFile));

    if (cancelled) return;
    setProgress(20, t_vc('convertingTo')(currentExt.toUpperCase()));

    // Строим команду FFmpeg
    const outputName = 'output.' + currentExt;
    const args = buildArgs(inputName, outputName);

    ffLog.length = 0;
    await ffmpeg.run(...args);

    if (cancelled) return;
    setProgress(95, t_vc('readingResult'));

    // Файла может не быть: ffmpeg падает молча, а readFile тогда бросает
    // невнятное «check if the path exists». Проверяем сами и объясняем.
    if (!fileExists(outputName)) {
      try { ffmpeg.FS('unlink', inputName); } catch {}
      throw new Error(explainFailure(ffLog.join('\n')));
    }

    // Читаем результат
    const data = ffmpeg.FS('readFile', outputName);
    if (!data || !data.length) {
      try { ffmpeg.FS('unlink', inputName); } catch {}
      try { ffmpeg.FS('unlink', outputName); } catch {}
      throw new Error(t_vc('emptyOutput'));
    }
    outputData = data;

    // Убираем файлы из ФС
    try { ffmpeg.FS('unlink', inputName); } catch {}
    try { ffmpeg.FS('unlink', outputName); } catch {}

    setProgress(100, t_vc('done'));
    setTimeout(() => showResult(data), 300);

  } catch(e) {
    console.error(e, ffLog.slice(-25).join('\n'));
    progressEl.style.display = 'none';
    settingsEl.style.display = 'block';
    showError(e && e.friendly ? e.message : explainFailure(ffLog.join('\n'), e));
  }
}

// Есть ли файл в виртуальной файловой системе ffmpeg
function fileExists(name) {
  try { return ffmpeg.FS('readdir', '/').indexOf(name) !== -1; }
  catch (e) { return false; }
}

// Переводим лог ffmpeg в понятную человеку причину.
// Порядок проверок важен: частные случаи идут раньше общих.
function explainFailure(log, err) {
  const L = (log || '').toLowerCase();
  const E = ((err && err.message) || '').toLowerCase();

  if (/invalid data found|moov atom not found|error splitting the input|could not find codec parameters/.test(L)) {
    return t_vc('errCorrupt');
  }
  if (/no such file or directory|invalid argument.*input/.test(L)) {
    return t_vc('errOpen');
  }
  if (/unknown encoder|encoder .* not found|automatic encoder selection failed/.test(L)) {
    return t_vc('errFormat');
  }
  if (/does not contain any stream|output file .* does not contain any stream/.test(L)) {
    return t_vc('errNoStream');
  }
  if (/out of memory|memory access out of bounds|abort|maximum call stack/.test(L + E)) {
    return t_vc('errMemory');
  }
  if (/height not divisible by 2|width not divisible by 2/.test(L)) {
    return t_vc('errFrameSize');
  }
  if (/conversion failed/.test(L)) {
    return t_vc('errConversion');
  }
  return t_vc('errGeneric');
}

// Ошибку показываем не всплывашкой на три секунды, а панелью:
// человеку нужно успеть прочитать и понять, что делать дальше
function showError(text) {
  let box = document.getElementById('vc-error');
  if (!box) {
    box = document.createElement('div');
    box.id = 'vc-error';
    box.className = 'vc-error';
    settingsEl.parentNode.insertBefore(box, settingsEl);
  }
  box.innerHTML = '<span class="vc-error-i">⚠️</span><div><b>' + t_vc('failedTitle') + '</b><p></p></div>' +
    '<button class="vc-error-x" type="button" aria-label="' + t_vc('close') + '">✕</button>';
  box.querySelector('p').textContent = text;
  box.querySelector('.vc-error-x').addEventListener('click', () => box.remove());
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function buildArgs(input, output) {
  const args = ['-i', input];

  if (currentFormat === 'gif') {
    const size = document.getElementById('gif-size').value;
    const fps  = document.getElementById('gif-fps').value;
    args.push('-vf', `fps=${fps},scale=${size}:-1:flags=lanczos`, '-loop', '0');

  } else if (currentFormat === 'mp3') {
    args.push('-vn', '-acodec', 'libmp3lame', '-q:a', '2');

  } else {
    // Видео кодеки
    const codecMap = {
      mp4:  ['-c:v', 'libx264', '-c:a', 'aac'],
      webm: ['-c:v', 'libvpx-vp9', '-c:a', 'libopus'],
      avi:  ['-c:v', 'libx264', '-c:a', 'mp3'],
      mov:  ['-c:v', 'libx264', '-c:a', 'aac'],
    };

    const codecs = codecMap[currentFormat] || codecMap.mp4;
    args.push(...codecs);

    // Качество
    const crf = { 1: 28, 2: 23, 3: 18 }[currentQuality] || 23;
    if (currentFormat !== 'webm') {
      args.push('-crf', String(crf));
    } else {
      const br = { 1: '1M', 2: '2M', 3: '4M' }[currentQuality];
      args.push('-b:v', br);
    }

    // Разрешение
    if (currentRes !== 'original') {
      const [w, h] = currentRes.split('x');
      args.push('-vf', `scale=${w}:${h}:force_original_aspect_ratio=decrease`);
    }

    args.push('-preset', 'fast');
  }

  args.push(output);
  return args;
}

function showResult(data) {
  progressEl.style.display = 'none';

  const mime = getMime(currentExt);
  const blob = new Blob([data.buffer], { type: mime });
  const url  = URL.createObjectURL(blob);

  // Инфо
  const origSize = formatBytes(currentFile.size);
  const newSize  = formatBytes(data.byteLength);
  const saved    = Math.round((1 - data.byteLength / currentFile.size) * 100);
  document.getElementById('vc-result-info').innerHTML = `
    <div class="vc-result-stats">
      <div class="vc-result-stat">
        <div class="vc-result-stat-val">${origSize}</div>
        <div class="vc-result-stat-label">Оригинал</div>
      </div>
      <div class="vc-result-arrow">→</div>
      <div class="vc-result-stat accent">
        <div class="vc-result-stat-val">${newSize}</div>
        <div class="vc-result-stat-label">${currentExt.toUpperCase()} ${saved > 0 ? '(−'+saved+'%)' : ''}</div>
      </div>
    </div>
  `;

  // Превью
  if (currentFormat === 'gif') {
    document.getElementById('vc-gif-preview-wrap').style.display = 'block';
    document.getElementById('vc-video-preview-wrap') && (document.getElementById('vc-video-preview-wrap').style.display = 'none');
    document.getElementById('vc-gif-preview').src = url;
  } else if (currentFormat !== 'mp3') {
    document.getElementById('vc-preview-wrap').style.display = 'block';
    const video = document.getElementById('vc-video-preview');
    video.src = url;
    video.load();
  }

  // Кнопка скачать
  document.getElementById('btn-download').onclick = () => {
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.name.replace(/\.[^.]+$/, '') + '.' + currentExt;
    a.click();
  };

  resultEl.style.display = 'block';
}

function getMime(ext) {
  const map = { mp4: 'video/mp4', webm: 'video/webm', avi: 'video/avi', mov: 'video/quicktime', gif: 'image/gif', mp3: 'audio/mp3' };
  return map[ext] || 'video/mp4';
}

function setProgress(pct, text) {
  document.getElementById('vc-progress-fill').style.width = pct + '%';
  document.getElementById('vc-progress-text').textContent = text;
}

function formatBytes(b) {
  if (b < 1024) return b + ' ' + t_vc('bytes');
  if (b < 1024*1024) return (b/1024).toFixed(1) + ' ' + t_vc('kb');
  if (b < 1024*1024*1024) return (b/1024/1024).toFixed(1) + ' ' + t_vc('mb');
  return (b/1024/1024/1024).toFixed(2) + ' ' + t_vc('gb');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// Имя файла приходит извне и может содержать «<», «>», «&». Без экранирования
// браузер принимает «<» за начало тега: остаток имени пропадает, карточка едет,
// а подготовленное имя может внести в страницу чужую разметку.
function escHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
