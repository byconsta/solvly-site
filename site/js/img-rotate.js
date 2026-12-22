// ============================================================
// Поворот и отражение фото — в браузере через canvas.
// Поворот на 90° (кнопки), произвольный угол (слайдер),
// отражение по горизонтали/вертикали. Ничего не уходит на сервер.
// ============================================================

const T_ROTATE = {
  ru: { chooseImage: 'Выберите изображение', tooBig: 'Файл слишком большой (макс. 20 МБ)', openFail: 'Не удалось открыть изображение', exportFail: 'Ошибка экспорта', size: 'Размер', rotation: 'поворот', flippedH: 'отражено ↔', flippedV: 'отражено ↕' },
  en: { chooseImage: 'Choose an image', tooBig: 'File is too large (max 20 MB)', openFail: 'Could not open the image', exportFail: 'Export error', size: 'Size', rotation: 'rotation', flippedH: 'flipped ↔', flippedV: 'flipped ↕' },
  es: { chooseImage: 'Elige una imagen', tooBig: 'El archivo es demasiado grande (máx. 20 MB)', openFail: 'No se pudo abrir la imagen', exportFail: 'Error al exportar', size: 'Tamaño', rotation: 'rotación', flippedH: 'volteado ↔', flippedV: 'volteado ↕' },
    uk: { chooseImage: 'Виберіть зображення', tooBig: 'Файл завеликий (макс. 20 МБ)', openFail: 'Не вдалося відкрити зображення', exportFail: 'Помилка експорту', size: 'Розмір', rotation: 'поворот', flippedH: 'віддзеркалено ↔', flippedV: 'віддзеркалено ↕' },
};
const L_ROTATE = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
function t_rotate(k) { return (T_ROTATE[L_ROTATE] || T_ROTATE.ru)[k]; }

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const stage = document.getElementById('rot-stage');
const canvas = document.getElementById('rot-canvas');
const ctx = canvas.getContext('2d');
const angleSlider = document.getElementById('angle-slider');
const angleVal = document.getElementById('angle-val');
const formatTabs = document.getElementById('format-tabs');
const infoEl = document.getElementById('rot-info');
const toast = document.getElementById('toast');

let img = null;
let rotation = 0;      // кратное 90 (кнопки)
let fineAngle = 0;     // произвольный угол слайдера (-45..45)
let flipH = false, flipV = false;
let outFormat = 'image/png';

// ---------- Загрузка ----------
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault(); dropzone.classList.remove('drag-over');
  if (e.dataTransfer.files[0]) loadImage(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => { if (fileInput.files[0]) loadImage(fileInput.files[0]); });

function loadImage(file) {
  if (!file.type.startsWith('image/')) { showToast(t_rotate('chooseImage')); return; }
  if (file.size > 20 * 1024 * 1024) { showToast(t_rotate('tooBig')); return; }
  const reader = new FileReader();
  reader.onload = e => {
    const image = new Image();
    image.onload = () => {
      img = image;
      rotation = 0; fineAngle = 0; flipH = false; flipV = false;
      angleSlider.value = 0; angleVal.textContent = '0°';
      dropzone.style.display = 'none';
      stage.classList.add('show');
      render();
    };
    image.onerror = () => showToast(t_rotate('openFail'));
    image.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// ---------- Кнопки поворота/отражения ----------
document.getElementById('rot-left').addEventListener('click', () => { rotation = (rotation - 90 + 360) % 360; render(); });
document.getElementById('rot-right').addEventListener('click', () => { rotation = (rotation + 90) % 360; render(); });
document.getElementById('rot-180').addEventListener('click', () => { rotation = (rotation + 180) % 360; render(); });
document.getElementById('flip-h').addEventListener('click', () => { flipH = !flipH; render(); });
document.getElementById('flip-v').addEventListener('click', () => { flipV = !flipV; render(); });

// ---------- Слайдер угла ----------
angleSlider.addEventListener('input', () => {
  fineAngle = parseInt(angleSlider.value);
  angleVal.textContent = fineAngle + '°';
  render();
});

// ---------- Формат ----------
formatTabs.querySelectorAll('.img-format-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    formatTabs.querySelectorAll('.img-format-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    outFormat = tab.dataset.fmt;
  });
});

// ---------- Рендер на canvas ----------
function render() {
  if (!img) return;
  const totalAngle = (rotation + fineAngle) * Math.PI / 180;
  const w = img.width, h = img.height;

  // размер canvas с учётом поворота (bounding box)
  const cos = Math.abs(Math.cos(totalAngle));
  const sin = Math.abs(Math.sin(totalAngle));
  const cw = Math.round(w * cos + h * sin);
  const ch = Math.round(w * sin + h * cos);

  canvas.width = cw;
  canvas.height = ch;

  ctx.clearRect(0, 0, cw, ch);
  ctx.save();
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate(totalAngle);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  ctx.drawImage(img, -w / 2, -h / 2);
  ctx.restore();

  infoEl.innerHTML = `${t_rotate('size')}: <b>${cw} × ${ch}</b> px · ${t_rotate('rotation')} <b>${(rotation + fineAngle)}°</b>${flipH ? ' · ' + t_rotate('flippedH') : ''}${flipV ? ' · ' + t_rotate('flippedV') : ''}`;
}

// ---------- Сброс / другое фото ----------
document.getElementById('btn-reset').addEventListener('click', () => {
  rotation = 0; fineAngle = 0; flipH = false; flipV = false;
  angleSlider.value = 0; angleVal.textContent = '0°';
  render();
});
document.getElementById('btn-new').addEventListener('click', () => {
  img = null;
  stage.classList.remove('show');
  dropzone.style.display = '';
  fileInput.value = '';
});

// ---------- Скачивание ----------
document.getElementById('btn-download').addEventListener('click', () => {
  if (!img) return;
  const ext = outFormat === 'image/png' ? 'png' : outFormat === 'image/webp' ? 'webp' : 'jpg';
  const quality = outFormat === 'image/png' ? undefined : 0.92;
  canvas.toBlob(blob => {
    if (!blob) { showToast(t_rotate('exportFail')); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rotated.' + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, outFormat, quality);
});

// ---------- Утилиты ----------
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}
