const T_UP = {
  ru: {
    resultDims: (w, h) => `Результат: ${w} × ${h} пикселей`,
    tooBig: 'Файл слишком большой (макс. 20 МБ)',
    loadingModel: 'Загружаем AI модель...',
    preparing: 'Подготавливаем изображение...',
    processing: (scale) => `Обрабатываем AI апскейл ×${scale}...`,
    passProgress: (pass, total) => `Апскейл ×2 (проход ${pass}/${total})...`,
    finalizing: 'Финализируем...',
    aiFallback: 'AI недоступен, используем высококачественное масштабирование...',
    done: 'Готово!',
    resultLabel: (scale) => `Апскейл ×${scale}`,
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
  en: {
    resultDims: (w, h) => `Result: ${w} × ${h} pixels`,
    tooBig: 'The file is too large (max. 20 MB)',
    loadingModel: 'Loading the AI model...',
    preparing: 'Preparing the image...',
    processing: (scale) => `Running AI upscale ×${scale}...`,
    passProgress: (pass, total) => `Upscale ×2 (pass ${pass}/${total})...`,
    finalizing: 'Finalizing...',
    aiFallback: 'AI unavailable, using high-quality scaling instead...',
    done: 'Done!',
    resultLabel: (scale) => `Upscale ×${scale}`,
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
  es: {
    resultDims: (w, h) => `Resultado: ${w} × ${h} píxeles`,
    tooBig: 'El archivo es demasiado grande (máx. 20 MB)',
    loadingModel: 'Cargando el modelo de IA...',
    preparing: 'Preparando la imagen...',
    processing: (scale) => `Aplicando escalado IA ×${scale}...`,
    passProgress: (pass, total) => `Escalado ×2 (pasada ${pass}/${total})...`,
    finalizing: 'Finalizando...',
    aiFallback: 'La IA no está disponible, usando escalado de alta calidad...',
    done: '¡Listo!',
    resultLabel: (scale) => `Escalado ×${scale}`,
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
    uk: {
    resultDims: (w, h) => `Результат: ${w} × ${h} пікселів`,
    tooBig: 'Файл завеликий (макс. 20 МБ)',
    loadingModel: 'Завантажуємо AI-модель...',
    preparing: 'Готуємо зображення...',
    processing: (scale) => `Обробляємо AI-апскейл ×${scale}...`,
    passProgress: (pass, total) => `Апскейл ×2 (прохід ${pass}/${total})...`,
    finalizing: 'Фіналізуємо...',
    aiFallback: 'AI недоступний, використовуємо високоякісне масштабування...',
    done: 'Готово!',
    resultLabel: (scale) => `Апскейл ×${scale}`,
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
};
const L_UP = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_up(key) {
  const dict = T_UP[L_UP] || T_UP.ru;
  return dict[key] !== undefined ? dict[key] : T_UP.ru[key];
}

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const settingsEl = document.getElementById('upscale-settings');
const loadingEl  = document.getElementById('upscale-loading');
const resultEl   = document.getElementById('upscale-result');
const toast      = document.getElementById('toast');

let currentFile = null;
let currentScale = 2;
let upscaler = null;
let resultDataUrl = null;

// Drag & drop
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  loadFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => loadFile(fileInput.files[0]));

// Масштаб
document.querySelectorAll('[data-scale]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-scale]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentScale = +btn.dataset.scale;
    updateScaleHint();
  });
});

function updateScaleHint() {
  const hint = document.getElementById('scale-hint');
  const dimsEl = document.getElementById('upscale-orig-dims');
  if (!dimsEl.dataset.w) return;
  const w = +dimsEl.dataset.w * currentScale;
  const h = +dimsEl.dataset.h * currentScale;
  hint.textContent = t_up('resultDims')(w, h);
}

function loadFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  if (file.size > 20 * 1024 * 1024) { showToast(t_up('tooBig')); return; }
  currentFile = file;

  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    document.getElementById('upscale-orig-preview').src = url;
    document.getElementById('upscale-orig-name').textContent = file.name;

    const dimsEl = document.getElementById('upscale-orig-dims');
    dimsEl.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
    dimsEl.dataset.w = img.naturalWidth;
    dimsEl.dataset.h = img.naturalHeight;

    document.getElementById('upscale-orig-size').textContent = formatBytes(file.size);

    dropzone.style.display = 'none';
    settingsEl.style.display = 'block';
    resultEl.style.display = 'none';
    updateScaleHint();
  };
  img.src = url;
}

// Апскейл
document.getElementById('btn-upscale').addEventListener('click', doUpscale);

async function doUpscale() {
  if (!currentFile) return;

  settingsEl.style.display = 'none';
  loadingEl.style.display = 'block';
  resultEl.style.display = 'none';

  setProgress(10, t_up('loadingModel'));

  try {
    // Инициализируем Upscaler если ещё не инициализирован
    if (!upscaler) {
      upscaler = new Upscaler({
        model: {
          path: 'https://cdn.jsdelivr.net/npm/@upscalerjs/default-model@1.0.0-beta.18/models/2x/model.json',
          scale: 2,
        }
      });
    }

    setProgress(30, t_up('preparing'));

    // Загружаем изображение
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = URL.createObjectURL(currentFile);
    });

    setProgress(50, t_up('processing')(currentScale));

    let upscaledImg = img;

    // Если нужен ×3 или ×4 — делаем несколько проходов
    const passes = currentScale === 4 ? 2 : currentScale === 3 ? 2 : 1;

    for (let pass = 0; pass < passes; pass++) {
      const progress = 50 + (pass / passes) * 40;
      setProgress(progress, t_up('passProgress')(pass + 1, passes));

      const canvas = document.createElement('canvas');
      canvas.width  = upscaledImg.width  || upscaledImg.naturalWidth;
      canvas.height = upscaledImg.height || upscaledImg.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(upscaledImg, 0, 0);

      const result = await upscaler.upscale(canvas);
      upscaledImg = result;
    }

    setProgress(95, t_up('finalizing'));

    // Получаем результат
    let dataUrl;
    if (typeof upscaledImg === 'string') {
      dataUrl = upscaledImg;
    } else if (upscaledImg instanceof HTMLCanvasElement) {
      dataUrl = upscaledImg.toDataURL('image/png');
    } else if (upscaledImg instanceof HTMLImageElement) {
      const c = document.createElement('canvas');
      c.width = upscaledImg.naturalWidth;
      c.height = upscaledImg.naturalHeight;
      c.getContext('2d').drawImage(upscaledImg, 0, 0);
      dataUrl = c.toDataURL('image/png');
    }

    resultDataUrl = dataUrl;
    showResult(img, dataUrl);

  } catch(e) {
    console.error(e);
    // Fallback — canvas bicubic upscale
    setProgress(60, t_up('aiFallback'));
    await fallbackUpscale();
  }
}

async function fallbackUpscale() {
  const img = new Image();
  await new Promise(r => { img.onload = r; img.src = URL.createObjectURL(currentFile); });

  const w = img.naturalWidth  * currentScale;
  const h = img.naturalHeight * currentScale;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  resultDataUrl = canvas.toDataURL('image/png');
  setProgress(100, t_up('done'));
  setTimeout(() => showResult(img, resultDataUrl), 300);
}

function showResult(origImg, dataUrl) {
  loadingEl.style.display = 'none';
  settingsEl.style.display = 'none';

  // Оригинал
  document.getElementById('result-orig').src = origImg.src || URL.createObjectURL(currentFile);
  document.getElementById('result-orig-meta').textContent =
    `${origImg.naturalWidth} × ${origImg.naturalHeight} px · ${formatBytes(currentFile.size)}`;

  // Результат
  const resImg = new Image();
  resImg.onload = () => {
    document.getElementById('result-upscaled-meta').textContent =
      `${resImg.naturalWidth} × ${resImg.naturalHeight} px`;
  };
  resImg.src = dataUrl;
  document.getElementById('result-upscaled').src = dataUrl;
  document.getElementById('result-label').textContent = t_up('resultLabel')(currentScale);

  resultEl.style.display = 'block';
}

// Скачать
document.getElementById('btn-download').addEventListener('click', () => {
  if (!resultDataUrl) return;
  const a = document.createElement('a');
  a.href = resultDataUrl;
  a.download = (currentFile?.name?.replace(/\.[^.]+$/, '') || 'image') + `_x${currentScale}.png`;
  a.click();
});

// Сброс
function reset() {
  currentFile = null;
  resultDataUrl = null;
  fileInput.value = '';
  dropzone.style.display = 'block';
  settingsEl.style.display = 'none';
  loadingEl.style.display = 'none';
  resultEl.style.display = 'none';
}

document.getElementById('btn-reset').addEventListener('click', reset);
document.getElementById('btn-reset2').addEventListener('click', reset);
document.getElementById('btn-try-again').addEventListener('click', () => {
  loadingEl.style.display = 'none';
  resultEl.style.display = 'none';
  settingsEl.style.display = 'block';
});

function setProgress(pct, text) {
  document.getElementById('upscale-loading-fill').style.width = pct + '%';
  document.getElementById('upscale-loading-text').textContent = text;
}

function formatBytes(b) {
  if (b < 1024) return b + ' ' + t_up('bytesUnit');
  if (b < 1024*1024) return (b/1024).toFixed(1) + ' ' + t_up('kbUnit');
  return (b/1024/1024).toFixed(2) + ' ' + t_up('mbUnit');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
