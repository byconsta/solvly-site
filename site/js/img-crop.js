const T_IMGCROP = {
  ru: { tooBig: 'Файл слишком большой (макс. 20 МБ)', done: 'Изображение скачано!' },
  en: { tooBig: 'File is too large (max 20 MB)', done: 'Image downloaded!' },
  es: { tooBig: 'El archivo es demasiado grande (máx. 20 MB)', done: '¡Imagen descargada!' },
    uk: { tooBig: 'Файл завеликий (макс. 20 МБ)', done: 'Зображення завантажено!' },
};
const L_IMGCROP = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
function t_imgcrop(k) { return (T_IMGCROP[L_IMGCROP] || T_IMGCROP.ru)[k]; }

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const editorEl   = document.getElementById('crop-editor');
const stage      = document.getElementById('crop-stage');
const imgEl      = document.getElementById('crop-img');
const cropBox    = document.getElementById('crop-box');
const infoEl     = document.getElementById('crop-info');
const toast      = document.getElementById('toast');

let currentFile = null;
let naturalW = 0, naturalH = 0;
let currentRatio = null; // null = свободно, иначе {w,h}

// Состояние рамки в координатах stage (px)
let box = { x: 50, y: 50, w: 200, h: 200 };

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
  if (!file || !file.type.startsWith('image/')) return;
  if (file.size > 20 * 1024 * 1024) { showToast(t_imgcrop('tooBig')); return; }
  currentFile = file;

  const url = URL.createObjectURL(file);
  imgEl.onload = () => {
    naturalW = imgEl.naturalWidth;
    naturalH = imgEl.naturalHeight;
    dropzone.style.display = 'none';
    editorEl.style.display = 'block';
    initBox();
  };
  imgEl.src = url;
}

// ============================================================
// Инициализация рамки
// ============================================================
function initBox() {
  // Ждём пока изображение отрендерится
  requestAnimationFrame(() => {
    const rect = imgEl.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const imgW = rect.width;
    const imgH = rect.height;
    const offX = rect.left - stageRect.left;
    const offY = rect.top - stageRect.top;

    stage.dataset.offX = offX;
    stage.dataset.offY = offY;
    stage.dataset.imgW = imgW;
    stage.dataset.imgH = imgH;

    // Рамка по умолчанию — 80% изображения, по центру
    const w = imgW * 0.8;
    const h = imgH * 0.8;
    box = { x: offX + (imgW - w) / 2, y: offY + (imgH - h) / 2, w, h };

    applyRatioConstraint();
    renderBox();
  });
}

// ============================================================
// Пропорции
// ============================================================
document.querySelectorAll('[data-ratio]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-ratio]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const r = btn.dataset.ratio;
    currentRatio = r === 'free' ? null : r.split(':').map(Number);
    applyRatioConstraint();
    renderBox();
  });
});

function applyRatioConstraint() {
  if (!currentRatio) return;
  const [rw, rh] = currentRatio;
  const targetRatio = rw / rh;

  // Подгоняем высоту под текущую ширину
  const newH = box.w / targetRatio;
  box.h = newH;

  // Не выходим за границы изображения
  const offX = +stage.dataset.offX;
  const offY = +stage.dataset.offY;
  const imgW = +stage.dataset.imgW;
  const imgH = +stage.dataset.imgH;

  if (box.y + box.h > offY + imgH) {
    box.h = offY + imgH - box.y;
    box.w = box.h * targetRatio;
  }
  if (box.x + box.w > offX + imgW) {
    box.w = offX + imgW - box.x;
    box.h = box.w / targetRatio;
  }
}

// ============================================================
// Рендер рамки
// ============================================================
function renderBox() {
  cropBox.style.left   = box.x + 'px';
  cropBox.style.top    = box.y + 'px';
  cropBox.style.width  = box.w + 'px';
  cropBox.style.height = box.h + 'px';

  // Инфо о реальном размере
  const scale = naturalW / +stage.dataset.imgW;
  const realW = Math.round(box.w * scale);
  const realH = Math.round(box.h * scale);
  infoEl.textContent = `${realW} × ${realH} px`;
}

// ============================================================
// Драг и ресайз
// ============================================================
let dragMode = null; // 'move' | 'tl' | 'tr' | 'bl' | 'br' | 't' | 'b' | 'l' | 'r'
let dragStart = { x: 0, y: 0 };
let boxStart  = null;

cropBox.addEventListener('mousedown', e => {
  if (e.target.classList.contains('crop-handle')) {
    dragMode = e.target.dataset.handle;
  } else {
    dragMode = 'move';
  }
  dragStart = { x: e.clientX, y: e.clientY };
  boxStart = { ...box };
  e.preventDefault();
});

// Touch support
cropBox.addEventListener('touchstart', e => {
  const target = e.target;
  dragMode = target.classList.contains('crop-handle') ? target.dataset.handle : 'move';
  const t = e.touches[0];
  dragStart = { x: t.clientX, y: t.clientY };
  boxStart = { ...box };
}, { passive: true });

document.addEventListener('mousemove', e => handleDrag(e.clientX, e.clientY));
document.addEventListener('touchmove', e => {
  if (!dragMode) return;
  const t = e.touches[0];
  handleDrag(t.clientX, t.clientY);
}, { passive: true });

document.addEventListener('mouseup', () => dragMode = null);
document.addEventListener('touchend', () => dragMode = null);

function handleDrag(clientX, clientY) {
  if (!dragMode) return;

  const dx = clientX - dragStart.x;
  const dy = clientY - dragStart.y;

  const offX = +stage.dataset.offX;
  const offY = +stage.dataset.offY;
  const imgW = +stage.dataset.imgW;
  const imgH = +stage.dataset.imgH;
  const minSize = 30;

  let nb = { ...boxStart };

  if (dragMode === 'move') {
    nb.x = boxStart.x + dx;
    nb.y = boxStart.y + dy;
    nb.x = Math.max(offX, Math.min(nb.x, offX + imgW - nb.w));
    nb.y = Math.max(offY, Math.min(nb.y, offY + imgH - nb.h));
  } else {
    // Ресайз с учётом ручки
    if (dragMode.includes('l')) {
      const newX = boxStart.x + dx;
      const newW = boxStart.w - dx;
      if (newW > minSize && newX >= offX) { nb.x = newX; nb.w = newW; }
    }
    if (dragMode.includes('r')) {
      const newW = boxStart.w + dx;
      if (newW > minSize && boxStart.x + newW <= offX + imgW) { nb.w = newW; }
    }
    if (dragMode.includes('t')) {
      const newY = boxStart.y + dy;
      const newH = boxStart.h - dy;
      if (newH > minSize && newY >= offY) { nb.y = newY; nb.h = newH; }
    }
    if (dragMode.includes('b')) {
      const newH = boxStart.h + dy;
      if (newH > minSize && boxStart.y + newH <= offY + imgH) { nb.h = newH; }
    }

    // Если зафиксирована пропорция — подгоняем
    if (currentRatio) {
      const [rw, rh] = currentRatio;
      const ratio = rw / rh;
      if (dragMode === 'l' || dragMode === 'r') {
        nb.h = nb.w / ratio;
      } else if (dragMode === 't' || dragMode === 'b') {
        nb.w = nb.h * ratio;
      } else {
        // Углы — фиксируем по ширине
        nb.h = nb.w / ratio;
      }
      // Проверка границ после корректировки
      if (nb.y + nb.h > offY + imgH) nb.h = offY + imgH - nb.y;
      if (nb.x + nb.w > offX + imgW) nb.w = offX + imgW - nb.x;
    }
  }

  box = nb;
  renderBox();
}

// ============================================================
// Сброс
// ============================================================
document.getElementById('btn-reset').addEventListener('click', () => {
  initBox();
});

document.getElementById('btn-new-image').addEventListener('click', () => {
  currentFile = null;
  fileInput.value = '';
  dropzone.style.display = 'block';
  editorEl.style.display = 'none';
});

// ============================================================
// Обрезка и скачивание
// ============================================================
document.getElementById('btn-crop').addEventListener('click', () => {
  if (!currentFile) return;

  const scale = naturalW / +stage.dataset.imgW;
  const offX = +stage.dataset.offX;
  const offY = +stage.dataset.offY;

  const sx = (box.x - offX) * scale;
  const sy = (box.y - offY) * scale;
  const sw = box.w * scale;
  const sh = box.h * scale;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sw);
  canvas.height = Math.round(sh);
  const ctx = canvas.getContext('2d');

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

    const format = document.getElementById('crop-format').value;
    const mime = format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg';
    const quality = format === 'jpeg' ? 0.92 : undefined;

    canvas.toBlob(blob => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (currentFile.name.replace(/\.[^.]+$/, '') || 'cropped') + '_cropped.' + format;
      a.click();
      showToast(t_imgcrop('done'));
    }, mime, quality);
  };
  img.src = imgEl.src;
});

// Перерасчёт при изменении размера окна
window.addEventListener('resize', () => {
  if (currentFile) initBox();
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
