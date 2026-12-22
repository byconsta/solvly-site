const T_SVG = {
  ru: {
    tooBig: 'Файл слишком большой (макс. 10 МБ)',
    loadFail: 'Не удалось загрузить изображение',
    svgCopied: 'SVG скопирован!',
    svgLabel: (size) => `SVG · ${size}`,
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
  en: {
    tooBig: 'The file is too large (max. 10 MB)',
    loadFail: 'Could not load the image',
    svgCopied: 'SVG copied!',
    svgLabel: (size) => `SVG · ${size}`,
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
  es: {
    tooBig: 'El archivo es demasiado grande (máx. 10 MB)',
    loadFail: 'No se pudo cargar la imagen',
    svgCopied: '¡SVG copiado!',
    svgLabel: (size) => `SVG · ${size}`,
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
    uk: {
    tooBig: 'Файл завеликий (макс. 10 МБ)',
    loadFail: 'Не вдалося завантажити зображення',
    svgCopied: 'SVG скопійовано!',
    svgLabel: (size) => `SVG · ${size}`,
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
};
const L_SVG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_svg(key) {
  const dict = T_SVG[L_SVG] || T_SVG.ru;
  return dict[key] !== undefined ? dict[key] : T_SVG.ru[key];
}

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const settings   = document.getElementById('svg-settings');
const resultEl   = document.getElementById('svg-result');
const loadingEl  = document.getElementById('svg-loading');
const toast      = document.getElementById('toast');

let currentFile = null;
let currentSvg  = '';

// Drag & drop
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  loadFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => loadFile(fileInput.files[0]));

// Ползунки
document.getElementById('threshold').addEventListener('input', function() {
  document.getElementById('threshold-val').textContent = this.value;
});
document.getElementById('smooth').addEventListener('input', function() {
  document.getElementById('smooth-val').textContent = this.value;
});
document.getElementById('optcurve').addEventListener('input', function() {
  document.getElementById('optcurve-val').textContent = this.value;
});
document.getElementById('fill-color').addEventListener('input', function() {
  document.getElementById('fill-color-val').textContent = this.value.toUpperCase();
});

// Загрузка файла
function loadFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  if (file.size > 10 * 1024 * 1024) { showToast(t_svg('tooBig')); return; }

  currentFile = file;

  // Показываем превью оригинала
  const url = URL.createObjectURL(file);
  document.getElementById('original-preview').src = url;
  document.getElementById('original-meta').textContent =
    file.name + ' · ' + formatBytes(file.size);

  dropzone.style.display = 'none';
  settings.style.display = 'block';
  resultEl.style.display = 'none';

  // Сразу запускаем векторизацию
  vectorize();
}

document.getElementById('btn-reset').addEventListener('click', () => {
  currentFile = null;
  currentSvg  = '';
  fileInput.value = '';
  dropzone.style.display = 'block';
  settings.style.display = 'none';
  resultEl.style.display = 'none';
  loadingEl.style.display = 'none';
});

// Векторизация
document.getElementById('btn-vectorize').addEventListener('click', vectorize);

function vectorize() {
  if (!currentFile) return;

  settings.style.display = 'block';
  loadingEl.style.display = 'flex';
  resultEl.style.display = 'none';

  const threshold = +document.getElementById('threshold').value;
  const smooth    = +document.getElementById('smooth').value;
  const optcurve  = +document.getElementById('optcurve').value;
  const color     = document.getElementById('fill-color').value;

  // Читаем изображение через canvas
  const img = new Image();
  const url = URL.createObjectURL(currentFile);

  img.onload = () => {
    URL.revokeObjectURL(url);

    // Уменьшаем если слишком большое (для скорости)
    const MAX = 1000;
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    if (w > MAX || h > MAX) {
      const ratio = Math.min(MAX/w, MAX/h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Получаем ImageData
    const imageData = ctx.getImageData(0, 0, w, h);

    // Конвертируем в bitmap для Potrace
    // Potrace ожидает массив байт (0=белый, 1=чёрный)
    const bitmap = imageDataToBitmap(imageData, threshold);

    try {
      // Используем Potrace
      const trace = new Potrace();
      trace.setParameters({
        threshold:  threshold,
        turdsize:   2,
        alphamax:   smooth,
        opticurve:  true,
        opttolerance: optcurve,
        color:      color,
        background: 'transparent',
      });

      trace.loadImageData(imageData, w, h, () => {
        try {
          const svg = trace.getSVG(1);
          showResult(svg, color);
        } catch(e) {
          fallbackTrace(imageData, w, h, threshold, color);
        }
      });
    } catch(e) {
      fallbackTrace(imageData, w, h, threshold, color);
    }
  };

  img.onerror = () => {
    loadingEl.style.display = 'none';
    showToast(t_svg('loadFail'));
  };

  img.src = URL.createObjectURL(currentFile);
}

// Fallback — собственная простая трассировка
function fallbackTrace(imageData, w, h, threshold, color) {
  // Конвертируем в чёрно-белое
  const data = imageData.data;
  const bw = [];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
    const lum = (0.299*r + 0.587*g + 0.114*b) * (a/255);
    bw.push(lum < threshold ? 1 : 0);
  }

  // Строим простые прямоугольники для каждого тёмного пикселя (pixel art style)
  // Группируем горизонтальные отрезки
  let paths = '';
  for (let y = 0; y < h; y++) {
    let x = 0;
    while (x < w) {
      if (bw[y * w + x]) {
        let len = 0;
        while (x + len < w && bw[y * w + x + len]) len++;
        paths += `<rect x="${x}" y="${y}" width="${len}" height="1"/>`;
        x += len;
      } else {
        x++;
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <g fill="${color}">${paths}</g>
</svg>`;

  showResult(svg, color);
}

function imageDataToBitmap(imageData, threshold) {
  const data = imageData.data;
  const bitmap = [];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
    const lum = (0.299*r + 0.587*g + 0.114*b) * (a/255);
    bitmap.push(lum < threshold ? 1 : 0);
  }
  return bitmap;
}

function showResult(svg, color) {
  loadingEl.style.display = 'none';
  currentSvg = svg;

  // Превью
  document.getElementById('svg-preview').innerHTML = svg;
  const svgEl = document.getElementById('svg-preview').querySelector('svg');
  if (svgEl) {
    svgEl.style.maxWidth = '100%';
    svgEl.style.maxHeight = '100%';
    svgEl.style.width = 'auto';
    svgEl.style.height = 'auto';
  }

  // Размер SVG
  const svgSize = new Blob([svg]).size;
  document.getElementById('svg-meta').textContent = t_svg('svgLabel')(formatBytes(svgSize));

  // Код
  document.getElementById('svg-code').textContent = svg;

  resultEl.style.display = 'block';
}

// Скачать SVG
document.getElementById('btn-dl-svg').addEventListener('click', () => {
  if (!currentSvg) return;
  const blob = new Blob([currentSvg], { type: 'image/svg+xml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (currentFile?.name?.replace(/\.[^.]+$/, '') || 'image') + '.svg';
  a.click();
});

// Копировать SVG
document.getElementById('btn-copy-svg').addEventListener('click', () => {
  if (!currentSvg) return;
  navigator.clipboard.writeText(currentSvg).then(() => showToast(t_svg('svgCopied')));
});

function formatBytes(b) {
  if (b < 1024) return b + ' ' + t_svg('bytesUnit');
  if (b < 1024*1024) return (b/1024).toFixed(1) + ' ' + t_svg('kbUnit');
  return (b/1024/1024).toFixed(2) + ' ' + t_svg('mbUnit');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}
