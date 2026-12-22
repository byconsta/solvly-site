// ============================================================
// Обрезка аудио. FFmpeg собран под WebAssembly, файл никуда не уходит.
// ============================================================

const T_AT = {
  ru: {
    needAudio: 'Нужен звуковой файл — MP3, WAV, M4A, OGG, FLAC и подобные',
    noDuration: 'Не удалось определить длительность файла',
    openFail: 'Не удалось открыть файл — браузер не понимает этот формат',
    buildingWave: 'Строим волну…',
    waveTooLong: 'Запись длиннее получаса — волну не рисуем, чтобы не занимать много памяти. Пользуйтесь ползунками, они работают так же.',
    waveClickHint: 'Нажмите на волну, чтобы перевести отметку воспроизведения.',
    waveFail: 'Волну построить не вышло — браузер не смог разобрать этот формат. На обрезку это не влияет.',
    hintCopy: 'Вырезает фрагмент без пересжатия — занимает секунды, качество не меняется ни на йоту. Рез идёт по границе звукового кадра, поэтому может сдвинуться на сотые доли секунды. Формат сохраняется исходный.',
    hintEncode: 'Пережимает звук заново — рез ровно по заданному времени, можно сменить формат и сгладить края. Обработка дольше, и качество немного снижается: пережатие уже сжатого звука всегда что-то отнимает.',
    clipDuration: (t) => `длительность фрагмента: ${t}`,
    tooShort: 'Фрагмент слишком короткий',
    loadingFfmpeg: 'Загружаем FFmpeg...',
    readingFile: 'Читаем файл...',
    trimming: 'Вырезаем фрагмент...',
    encoding: 'Пережимаем...',
    readingResult: 'Читаем результат...',
    done: 'Готово!',
    progressPct: (r) => `Обрезаем... ${r}%`,
    copyFailed: 'Без пересжатия не вышло — попробуйте режим «С перекодированием»',
    trimError: (msg) => `Ошибка обрезки: ${msg || 'попробуйте другой файл'}`,
    statDuration: 'Длительность',
    statSize: 'Размер',
    statFormat: 'Формат',
    fragmentSuffix: '_фрагмент',
    trimCancelled: 'Обрезка отменена',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ', gbUnit: 'ГБ',
  },
  en: {
    needAudio: 'Please choose an audio file — MP3, WAV, M4A, OGG, FLAC and similar',
    noDuration: 'Could not determine the file duration',
    openFail: 'Could not open the file — your browser does not support this format',
    buildingWave: 'Building waveform…',
    waveTooLong: 'The recording is longer than 30 minutes — we skip drawing the waveform to save memory. Use the sliders instead, they work the same way.',
    waveClickHint: 'Click the waveform to move the playback marker.',
    waveFail: 'Could not build the waveform — your browser could not decode this format. This does not affect trimming.',
    hintCopy: 'Cuts the clip without re-encoding — takes seconds, quality does not change at all. The cut follows audio frame boundaries, so it may shift by hundredths of a second. The original format is kept.',
    hintEncode: 'Re-encodes the audio — the cut lands exactly on the time you set, and you can change the format and smooth the edges. Processing takes longer and quality drops slightly: re-compressing already-compressed audio always loses something.',
    clipDuration: (t) => `clip duration: ${t}`,
    tooShort: 'The clip is too short',
    loadingFfmpeg: 'Loading FFmpeg...',
    readingFile: 'Reading file...',
    trimming: 'Trimming...',
    encoding: 'Re-encoding...',
    readingResult: 'Reading result...',
    done: 'Done!',
    progressPct: (r) => `Trimming... ${r}%`,
    copyFailed: 'Trimming without re-encoding failed — try "Re-encode" mode instead',
    trimError: (msg) => `Trim error: ${msg || 'try another file'}`,
    statDuration: 'Duration',
    statSize: 'Size',
    statFormat: 'Format',
    fragmentSuffix: '_clip',
    trimCancelled: 'Trimming cancelled',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB', gbUnit: 'GB',
  },
  es: {
    needAudio: 'Elige un archivo de audio — MP3, WAV, M4A, OGG, FLAC y similares',
    noDuration: 'No se pudo determinar la duración del archivo',
    openFail: 'No se pudo abrir el archivo — tu navegador no admite este formato',
    buildingWave: 'Generando la forma de onda…',
    waveTooLong: 'La grabación dura más de media hora — no dibujamos la forma de onda para no consumir mucha memoria. Usa los deslizadores, funcionan igual.',
    waveClickHint: 'Haz clic en la forma de onda para mover el marcador de reproducción.',
    waveFail: 'No se pudo generar la forma de onda — tu navegador no pudo decodificar este formato. Esto no afecta al recorte.',
    hintCopy: 'Recorta el fragmento sin recodificar — tarda segundos, la calidad no cambia en absoluto. El corte sigue los límites de los fotogramas de audio, por lo que puede desplazarse centésimas de segundo. Se conserva el formato original.',
    hintEncode: 'Recodifica el audio de nuevo — el corte cae exactamente en el tiempo indicado, puedes cambiar el formato y suavizar los bordes. El procesamiento es más lento y la calidad baja un poco: volver a comprimir audio ya comprimido siempre pierde algo.',
    clipDuration: (t) => `duración del fragmento: ${t}`,
    tooShort: 'El fragmento es demasiado corto',
    loadingFfmpeg: 'Cargando FFmpeg...',
    readingFile: 'Leyendo archivo...',
    trimming: 'Recortando...',
    encoding: 'Recodificando...',
    readingResult: 'Leyendo resultado...',
    done: '¡Listo!',
    progressPct: (r) => `Recortando... ${r}%`,
    copyFailed: 'El recorte sin recodificar falló — prueba el modo "Con recodificación"',
    trimError: (msg) => `Error al recortar: ${msg || 'prueba con otro archivo'}`,
    statDuration: 'Duración',
    statSize: 'Tamaño',
    statFormat: 'Formato',
    fragmentSuffix: '_fragmento',
    trimCancelled: 'Recorte cancelado',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB', gbUnit: 'GB',
  },
    uk: {
    needAudio: 'Потрібен звуковий файл — MP3, WAV, M4A, OGG, FLAC і подібні',
    noDuration: 'Не вдалося визначити тривалість файлу',
    openFail: 'Не вдалося відкрити файл — браузер не розуміє цей формат',
    buildingWave: 'Будуємо хвилю…',
    waveTooLong: 'Запис довший за пів години — хвилю не малюємо, щоб не займати багато пам’яті. Користуйтеся повзунками, вони працюють так само.',
    waveClickHint: 'Натисніть на хвилю, щоб перевести позначку відтворення.',
    waveFail: 'Хвилю побудувати не вийшло — браузер не зміг розібрати цей формат. На обрізання це не впливає.',
    hintCopy: 'Вирізає фрагмент без перестискання — займає секунди, якість не змінюється ні на йоту. Розріз іде по межі звукового кадру, тому може зсунутися на соті частки секунди. Формат зберігається початковий.',
    hintEncode: 'Перестискає звук заново — розріз рівно за заданим часом, можна змінити формат і згладити краї. Обробка довша, і якість трохи знижується: перестискання вже стиснутого звуку завжди щось забирає.',
    clipDuration: (t) => `тривалість фрагмента: ${t}`,
    tooShort: 'Фрагмент закороткий',
    loadingFfmpeg: 'Завантажуємо FFmpeg...',
    readingFile: 'Читаємо файл...',
    trimming: 'Вирізаємо фрагмент...',
    encoding: 'Перестискаємо...',
    readingResult: 'Читаємо результат...',
    done: 'Готово!',
    progressPct: (r) => `Обрізаємо... ${r}%`,
    copyFailed: 'Без перестискання не вийшло — спробуйте режим «З перекодуванням»',
    trimError: (msg) => `Помилка обрізання: ${msg || 'спробуйте інший файл'}`,
    statDuration: 'Тривалість',
    statSize: 'Розмір',
    statFormat: 'Формат',
    fragmentSuffix: '_фрагмент',
    trimCancelled: 'Обрізання скасовано',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ', gbUnit: 'ГБ',
  },
};
const L_AT = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_at(key) {
  const dict = T_AT[L_AT] || T_AT.ru;
  const v = dict[key] !== undefined ? dict[key] : T_AT.ru[key];
  return v;
}

const { createFFmpeg, fetchFile } = FFmpeg;
const ffmpeg = createFFmpeg({
  log: true,
  corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
  progress: ({ ratio }) => {
    if (ratio > 0 && ratio <= 1) setProgress(20 + Math.round(ratio * 70), t_at('progressPct')(Math.round(ratio * 100)));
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
const encodeOpts = document.getElementById('encode-opts');
const formatSel  = document.getElementById('out-format');
const qualitySel = document.getElementById('out-quality');
const qualityRow = document.getElementById('quality-row');
const fadeChk    = document.getElementById('use-fade');
const wave       = document.getElementById('wave');
const waveNote   = document.getElementById('wave-note');
const toast      = document.getElementById('toast');

let currentFile = null;
let duration = 0;
let startSec = 0;
let endSec = 0;
let mode = 'copy';
let outputUrl = null;
let cancelled = false;
let clipTimer = null;
let peaks = null;          // массив пар [min, max] для рисования волны
let srcExt = 'mp3';

const BITRATES = { high: '320k', medium: '192k', low: '128k' };

const HINTS = {
  get copy() { return t_at('hintCopy'); },
  get encode() { return t_at('hintEncode'); }
};

// Волну строим не для всякого файла: декодирование разворачивает звук
// в несжатый вид, и часовая запись съела бы сотни мегабайт памяти.
// Для длинных файлов обходимся ползунками — они работают одинаково.
const WAVE_MAX_SEC = 30 * 60;

// ============================================================
// Панели
// ============================================================
const PANELS = [dropzone, editor, progressEl, resultEl];
const HEADER_H = 60; // высота липкой шапки, см. header в css/style.css

function showPanel(target) {
  PANELS.forEach(p => { if (p && p !== target) p.style.display = 'none'; });
  if (!target) return;
  target.style.display = 'block';
  target.classList.remove('panel-appear');
  void target.offsetWidth;   // иначе анимация не перезапустится
  target.classList.add('panel-appear');
  keepInView(target);
}

function keepInView(el) {
  const top = el.getBoundingClientRect().top;
  if (top >= HEADER_H + 8 && top < window.innerHeight * 0.6) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({
    top: window.pageYOffset + top - HEADER_H - 16,
    behavior: reduce ? 'auto' : 'smooth'
  });
}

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

// Тип у аудиофайлов проставляется системой не всегда (особенно у opus и m4a),
// поэтому расширение — равноправная проверка, а не запасная.
const AUDIO_EXT = /\.(mp3|wav|m4a|aac|ogg|oga|opus|flac|wma|aiff?|amr|mp4|weba)$/i;

function loadFile(file) {
  if (!file) return;
  if (!file.type.startsWith('audio/') && !AUDIO_EXT.test(file.name)) {
    showToast(t_at('needAudio'));
    return;
  }
  currentFile = file;
  srcExt = (file.name.split('.').pop() || 'mp3').toLowerCase();
  peaks = null;

  const url = URL.createObjectURL(file);
  preview.src = url;

  preview.onloadedmetadata = () => {
    duration = preview.duration;
    if (!isFinite(duration) || duration <= 0) {
      showToast(t_at('noDuration'));
      return;
    }
    startSec = 0;
    endSec = duration;

    startRange.max = duration; startRange.value = 0;
    endRange.max = duration;   endRange.value = duration;
    startTime.value = fmtTime(0);
    endTime.value = fmtTime(duration);

    fileMeta.innerHTML = `<strong>${escapeHtml(file.name)}</strong> · ${formatBytes(file.size)} · ${fmtTime(duration)}`;
    updateClipInfo();
    showPanel(editor);
    buildWave(file);
  };
  preview.onerror = () => showToast(t_at('openFail'));
}

// ============================================================
// Волновая форма
// ============================================================
async function buildWave(file) {
  waveNote.textContent = t_at('buildingWave');
  drawWave();

  if (duration > WAVE_MAX_SEC) {
    waveNote.textContent = t_at('waveTooLong');
    return;
  }
  try {
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    // Декодируем на низкой частоте: для картинки её хватает с запасом,
    // а памяти уходит в пять с лишним раз меньше, чем на исходных 44 кГц.
    const ctx = new AC(1, 1, 8000);
    const buf = await ctx.decodeAudioData(await file.arrayBuffer());
    peaks = computePeaks(buf, 1200);
    waveNote.textContent = t_at('waveClickHint');
    drawWave();
  } catch (e) {
    peaks = null;
    waveNote.textContent = t_at('waveFail');
    drawWave();
  }
}

function computePeaks(buf, buckets) {
  const ch = buf.getChannelData(0);
  const step = Math.max(1, Math.floor(ch.length / buckets));
  const out = [];
  for (let i = 0; i < buckets; i++) {
    let min = 1, max = -1;
    const from = i * step, to = Math.min(ch.length, from + step);
    for (let j = from; j < to; j++) {
      const v = ch[j];
      if (v < min) min = v;
      if (v > max) max = v;
    }
    out.push(from >= ch.length ? [0, 0] : [min, max]);
  }
  return out;
}

function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function drawWave() {
  const dpr = window.devicePixelRatio || 1;
  const w = wave.clientWidth || 800;
  const h = wave.clientHeight || 120;
  wave.width = w * dpr;
  wave.height = h * dpr;
  const c = wave.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);

  const accent = cssVar('--accent', '#2563EB');
  const muted  = cssVar('--border', '#D8DEE9');

  const x1 = duration ? (startSec / duration) * w : 0;
  const x2 = duration ? (endSec / duration) * w : w;

  // Выбранный кусок подсвечиваем, остальное приглушаем — так границы
  // видны даже когда волна ещё не построена.
  c.fillStyle = 'rgba(37, 99, 235, 0.08)';
  c.fillRect(x1, 0, Math.max(1, x2 - x1), h);

  if (peaks) {
    const mid = h / 2;
    for (let i = 0; i < peaks.length; i++) {
      const x = (i / peaks.length) * w;
      const inSel = x >= x1 && x <= x2;
      c.fillStyle = inSel ? accent : muted;
      const [mn, mx] = peaks[i];
      const yTop = mid - mx * mid * 0.92;
      const yBot = mid - mn * mid * 0.92;
      c.fillRect(x, yTop, Math.max(1, w / peaks.length), Math.max(1, yBot - yTop));
    }
  }

  // Границы фрагмента
  c.fillStyle = accent;
  c.fillRect(x1 - 1, 0, 2, h);
  c.fillRect(x2 - 1, 0, 2, h);

  // Отметка воспроизведения
  if (preview.currentTime > 0 && duration) {
    const px = (preview.currentTime / duration) * w;
    c.fillStyle = '#EF4444';
    c.fillRect(px - 1, 0, 2, h);
  }
}

wave.addEventListener('click', e => {
  if (!duration) return;
  const r = wave.getBoundingClientRect();
  preview.currentTime = Math.max(0, Math.min(duration, ((e.clientX - r.left) / r.width) * duration));
  drawWave();
});

preview.addEventListener('timeupdate', drawWave);
window.addEventListener('resize', drawWave);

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
  clearTimeout(clipTimer);
  preview.currentTime = startSec;
  preview.play();
  clipTimer = setTimeout(() => preview.pause(), (endSec - startSec) * 1000);
});

function updateClipInfo() {
  clipDur.textContent = t_at('clipDuration')(fmtTime(Math.max(0, endSec - startSec)));
  drawWave();
}

// ============================================================
// Режим и настройки
// ============================================================
document.querySelectorAll('#mode-tabs .at-mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#mode-tabs .at-mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    modeHint.textContent = HINTS[mode];
    encodeOpts.style.display = mode === 'encode' ? 'block' : 'none';
  });
});

formatSel.addEventListener('change', () => {
  // WAV несжатый, у него нет битрейта — прятать поле честнее, чем показывать
  // настройку, которая ни на что не влияет.
  qualityRow.style.display = formatSel.value === 'wav' ? 'none' : 'flex';
});

// ============================================================
// Обрезка
// ============================================================
document.getElementById('btn-trim').addEventListener('click', trim);

async function trim() {
  if (!currentFile) return;
  if (endSec - startSec < 0.1) { showToast(t_at('tooShort')); return; }

  cancelled = false;
  showPanel(progressEl);
  setProgress(5, t_at('loadingFfmpeg'));

  const outExt = mode === 'copy' ? srcExt : formatSel.value;

  try {
    if (!ffmpeg.isLoaded()) await ffmpeg.load();
    if (cancelled) return;

    setProgress(15, t_at('readingFile'));
    const inputName = 'input.' + srcExt;
    const outputName = 'output.' + outExt;

    ffmpeg.FS('writeFile', inputName, await fetchFile(currentFile));
    if (cancelled) return;

    setProgress(20, mode === 'copy' ? t_at('trimming') : t_at('encoding'));
    await ffmpeg.run(...buildArgs(inputName, outputName));
    if (cancelled) return;

    setProgress(95, t_at('readingResult'));
    const data = ffmpeg.FS('readFile', outputName);

    try { ffmpeg.FS('unlink', inputName); } catch (e) {}
    try { ffmpeg.FS('unlink', outputName); } catch (e) {}

    if (!data || !data.byteLength) throw new Error('на выходе пусто');

    setProgress(100, t_at('done'));
    setTimeout(() => showResult(data, outExt), 300);

  } catch (e) {
    console.error(e);
    showPanel(editor);
    const msg = e.message || '';
    if (mode === 'copy') {
      // Частый случай: формат не переносит копирование потока как есть.
      showToast(t_at('copyFailed'));
    } else {
      showToast(t_at('trimError')(msg));
    }
  }
}

function buildArgs(input, output) {
  const ss  = startSec.toFixed(3);
  const dur = (endSec - startSec).toFixed(3);

  if (mode === 'copy') {
    // -ss до -i = быстрый поиск, -c copy = поток переносится байт в байт
    return ['-ss', ss, '-i', input, '-t', dur, '-c', 'copy', output];
  }

  // -ss после -i = точный рез по заданному времени
  const args = ['-i', input, '-ss', ss, '-t', dur, '-vn'];

  if (fadeChk.checked) {
    // Полсекунды на въезд и выезд — убирает щелчок на резе.
    // Для очень коротких кусков берём четверть длины, иначе затухание
    // съело бы весь фрагмент.
    const f = Math.min(0.5, (endSec - startSec) / 4);
    const outStart = Math.max(0, (endSec - startSec) - f).toFixed(3);
    args.push('-af', `afade=t=in:st=0:d=${f.toFixed(3)},afade=t=out:st=${outStart}:d=${f.toFixed(3)}`);
  }

  const fmt = formatSel.value;
  if (fmt === 'mp3')      args.push('-acodec', 'libmp3lame', '-b:a', BITRATES[qualitySel.value]);
  else if (fmt === 'wav') args.push('-acodec', 'pcm_s16le');
  else                    args.push('-acodec', 'aac', '-b:a', BITRATES[qualitySel.value]);

  args.push(output);
  return args;
}

// ============================================================
// Результат
// ============================================================
function showResult(data, ext) {
  const blob = new Blob([data.buffer], { type: getMime(ext) });
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = URL.createObjectURL(blob);

  document.getElementById('result-info').innerHTML = `
    <div class="at-result-stats">
      <div class="at-result-stat">
        <div class="at-result-stat-val">${fmtTime(endSec - startSec)}</div>
        <div class="at-result-stat-label">${t_at('statDuration')}</div>
      </div>
      <div class="at-result-stat accent">
        <div class="at-result-stat-val">${formatBytes(data.byteLength)}</div>
        <div class="at-result-stat-label">${t_at('statSize')}</div>
      </div>
      <div class="at-result-stat">
        <div class="at-result-stat-val">${ext.toUpperCase()}</div>
        <div class="at-result-stat-label">${t_at('statFormat')}</div>
      </div>
    </div>
  `;

  const rp = document.getElementById('result-audio');
  rp.src = outputUrl;
  rp.load();

  document.getElementById('btn-download').onclick = () => {
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = currentFile.name.replace(/\.[^.]+$/, '') + t_at('fragmentSuffix') + '.' + ext;
    document.body.appendChild(a); a.click(); a.remove();
  };

  showPanel(resultEl);
}

document.getElementById('btn-again').addEventListener('click', () => showPanel(editor));

document.getElementById('btn-cancel').addEventListener('click', () => {
  cancelled = true;
  showPanel(editor);
  showToast(t_at('trimCancelled'));
});

document.getElementById('btn-reset').addEventListener('click', reset);

function reset() {
  currentFile = null;
  fileInput.value = '';
  preview.pause();
  preview.src = '';
  peaks = null;
  duration = 0;
  if (outputUrl) { URL.revokeObjectURL(outputUrl); outputUrl = null; }
  showPanel(dropzone);
}

// ============================================================
// Утилиты
// ============================================================
// У аудио важны доли секунды, поэтому показываем десятые.
function fmtTime(s) {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = (s - m * 60).toFixed(1).padStart(4, '0');
  return `${m}:${sec}`;
}

// "1:23.5" или "83.5" -> секунды
function parseTime(str) {
  str = String(str).trim().replace(',', '.');
  const m = str.match(/^(\d+):(\d+(?:\.\d+)?)$/);
  if (m) return +m[1] * 60 + parseFloat(m[2]);
  if (/^\d+(\.\d+)?$/.test(str)) return parseFloat(str);
  return null;
}

function getMime(ext) {
  const map = {
    mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac',
    ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac'
  };
  return map[ext] || 'audio/mpeg';
}

function setProgress(pct, text) {
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = text;
}

function formatBytes(b) {
  if (b < 1024) return b + ' ' + t_at('bytesUnit');
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_at('kbUnit');
  if (b < 1024 * 1024 * 1024) return (b / 1024 / 1024).toFixed(1) + ' ' + t_at('mbUnit');
  return (b / 1024 / 1024 / 1024).toFixed(2) + ' ' + t_at('gbUnit');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}
