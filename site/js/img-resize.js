const T_IRZ = {
  ru: {
    tooBig: 'Файл слишком большой (макс. 30 МБ)',
    original: (w, h) => `Оригинал: ${w} × ${h} пикселей`,
    fileSize: (s) => `Размер файла: ${s}`,
    pctResult: (w, h) => `→ ${w} × ${h} px`,
    newSize: (w, h) => `Новый размер: ${w} × ${h} пикселей`,
    badDims: 'Укажите корректные размеры',
    convertError: 'Ошибка конвертации',
    biggerThanOriginal: (n) => `+${n}% (больше оригинала)`,
    unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ',
  },
  en: {
    tooBig: 'File is too large (max 30 MB)',
    original: (w, h) => `Original: ${w} × ${h} pixels`,
    fileSize: (s) => `File size: ${s}`,
    pctResult: (w, h) => `→ ${w} × ${h} px`,
    newSize: (w, h) => `New size: ${w} × ${h} pixels`,
    badDims: 'Enter valid dimensions',
    convertError: 'Conversion error',
    biggerThanOriginal: (n) => `+${n}% (larger than original)`,
    unitB: 'B', unitKB: 'KB', unitMB: 'MB',
  },
  es: {
    tooBig: 'El archivo es demasiado grande (máx. 30 MB)',
    original: (w, h) => `Original: ${w} × ${h} píxeles`,
    fileSize: (s) => `Tamaño del archivo: ${s}`,
    pctResult: (w, h) => `→ ${w} × ${h} px`,
    newSize: (w, h) => `Nuevo tamaño: ${w} × ${h} píxeles`,
    badDims: 'Indica unas dimensiones válidas',
    convertError: 'Error de conversión',
    biggerThanOriginal: (n) => `+${n}% (mayor que el original)`,
    unitB: 'B', unitKB: 'KB', unitMB: 'MB',
  },
    uk: {
    tooBig: 'Файл завеликий (макс. 30 МБ)',
    original: (w, h) => `Оригінал: ${w} × ${h} пікселів`,
    fileSize: (s) => `Розмір файлу: ${s}`,
    pctResult: (w, h) => `→ ${w} × ${h} px`,
    newSize: (w, h) => `Новий розмір: ${w} × ${h} пікселів`,
    badDims: 'Вкажіть коректні розміри',
    convertError: 'Помилка конвертації',
    biggerThanOriginal: (n) => `+${n}% (більше за оригінал)`,
    unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ',
  },
};
const L_IRZ = (typeof SOLVLY_LANG !== 'undefined' && T_IRZ[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_irz(key) {
  const v = T_IRZ[L_IRZ][key];
  return v !== undefined ? v : T_IRZ.ru[key];
}

const dropzone    = document.getElementById('dropzone');
    const fileInput   = document.getElementById('file-input');
    const editor      = document.getElementById('resize-editor');
    const previewImg  = document.getElementById('preview-img');
    const resultDiv   = document.getElementById('resize-result');
    const resultImg   = document.getElementById('result-img');
    const toast       = document.getElementById('toast');

    let origW = 0, origH = 0, origFile = null, resultBlob = null;
    let locked = true;
    let mode = 'px';
    let outputFmt = 'image/jpeg';
    let quality = 0.90;

    // Drag & drop
    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
    dropzone.addEventListener('drop', e => { e.preventDefault(); dropzone.classList.remove('drag-over'); loadFile(e.dataTransfer.files[0]); });
    fileInput.addEventListener('change', () => loadFile(fileInput.files[0]));

    function loadFile(file) {
      if (!file || !file.type.startsWith('image/')) return;
      if (file.size > 30 * 1024 * 1024) { showToast(t_irz('tooBig')); return; }
      origFile = file;

      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        origW = img.naturalWidth;
        origH = img.naturalHeight;
        URL.revokeObjectURL(url);

        previewImg.src = URL.createObjectURL(file);
        document.getElementById('resize-filename').textContent = file.name;
        document.getElementById('resize-dims-orig').textContent = t_irz('original')(origW, origH);
        document.getElementById('resize-filesize').textContent = t_irz('fileSize')(formatSize(file.size));

        document.getElementById('inp-w').value = origW;
        document.getElementById('inp-h').value = origH;
        document.getElementById('inp-pct').value = 50;
        updatePctDims();
        updateNewDims();

        dropzone.style.display = 'none';
        editor.style.display = 'block';
        resultDiv.style.display = 'none';
      };
      img.src = url;
    }

    // Lock
    const lockBtn = document.getElementById('lock-btn');
    lockBtn.addEventListener('click', () => {
      locked = !locked;
      lockBtn.textContent = locked ? '🔒' : '🔓';
      lockBtn.style.opacity = locked ? '1' : '0.5';
    });

    // Width input
    document.getElementById('inp-w').addEventListener('input', function() {
      if (locked && origW) {
        document.getElementById('inp-h').value = Math.round(this.value * origH / origW);
      }
      updateNewDims();
    });

    // Height input
    document.getElementById('inp-h').addEventListener('input', function() {
      if (locked && origH) {
        document.getElementById('inp-w').value = Math.round(this.value * origW / origH);
      }
      updateNewDims();
    });

    // Percent
    document.getElementById('inp-pct').addEventListener('input', () => {
      updatePctDims();
      updateNewDims();
    });

    function updatePctDims() {
      const pct = +document.getElementById('inp-pct').value / 100;
      const w = Math.round(origW * pct);
      const h = Math.round(origH * pct);
      document.getElementById('pct-result-dims').textContent = t_irz('pctResult')(w, h);
    }

    function updateNewDims() {
      const [w, h] = getTargetDims();
      document.getElementById('resize-new-dims').textContent =
        w && h ? t_irz('newSize')(w, h) : '';
    }

    function getTargetDims() {
      if (mode === 'pct') {
        const pct = +document.getElementById('inp-pct').value / 100;
        return [Math.round(origW * pct), Math.round(origH * pct)];
      }
      return [+document.getElementById('inp-w').value, +document.getElementById('inp-h').value];
    }

    // Mode tabs
    document.querySelectorAll('.resize-mode-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.resize-mode-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        mode = tab.dataset.mode;
        document.getElementById('mode-px').style.display = mode === 'px' ? 'flex' : 'none';
        document.getElementById('mode-pct').style.display = mode === 'pct' ? 'flex' : 'none';
        updateNewDims();
      });
    });

    // Presets
    document.querySelectorAll('[data-pw]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pw = +btn.dataset.pw;
        const ph = +btn.dataset.ph;
        // Вписываем в preset с сохранением пропорций
        const ratio = origW / origH;
        let w = pw, h = ph;
        if (ratio > pw / ph) { h = Math.round(pw / ratio); }
        else { w = Math.round(ph * ratio); }
        document.getElementById('inp-w').value = w;
        document.getElementById('inp-h').value = h;
        mode = 'px';
        document.querySelectorAll('.resize-mode-tab').forEach(t => t.classList.remove('active'));
        document.querySelector('.resize-mode-tab[data-mode="px"]').classList.add('active');
        document.getElementById('mode-px').style.display = 'flex';
        document.getElementById('mode-pct').style.display = 'none';
        updateNewDims();
      });
    });

    // Format
    document.querySelectorAll('[data-fmt]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-fmt]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        outputFmt = tab.dataset.fmt;
        document.getElementById('quality-group').style.opacity = outputFmt === 'image/png' ? '0.4' : '1';
      });
    });

    // Quality
    const resizeQ = document.getElementById('resize-q');
    resizeQ.addEventListener('input', () => {
      quality = resizeQ.value / 100;
      document.getElementById('resize-q-val').textContent = resizeQ.value;
    });

    // Resize
    document.getElementById('btn-resize').addEventListener('click', () => {
      if (!origFile) return;
      const [w, h] = getTargetDims();
      if (!w || !h || w < 1 || h < 1) { showToast(t_irz('badDims')); return; }

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');

        if (outputFmt === 'image/jpeg') {
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, w, h);
        }

        // Высококачественное масштабирование
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);

        canvas.toBlob(blob => {
          if (!blob) { showToast(t_irz('convertError')); return; }
          resultBlob = blob;

          const url = URL.createObjectURL(blob);
          resultImg.src = url;

          const saving = Math.round((1 - blob.size / origFile.size) * 100);
          document.getElementById('res-dims').textContent = `${w} × ${h} px`;
          document.getElementById('res-size').textContent = formatSize(blob.size);
          document.getElementById('res-saving').textContent =
            saving > 0 ? `−${saving}%` : saving < 0 ? t_irz('biggerThanOriginal')(Math.abs(saving)) : '0%';
          document.getElementById('res-saving').style.color = saving > 0 ? '#16A34A' : saving < 0 ? '#DC2626' : 'var(--muted)';

          resultDiv.style.display = 'block';
          resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, outputFmt, outputFmt === 'image/png' ? undefined : quality);
      };
      img.src = URL.createObjectURL(origFile);
    });

    // Download
    document.getElementById('btn-download').addEventListener('click', () => {
      if (!resultBlob) return;
      const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[outputFmt] || 'jpg';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(resultBlob);
      a.download = origFile.name.replace(/\.[^.]+$/, '') + '_resized.' + ext;
      a.click();
    });

    // Reset
    document.getElementById('btn-reset').addEventListener('click', () => {
      document.getElementById('inp-w').value = origW;
      document.getElementById('inp-h').value = origH;
      document.getElementById('inp-pct').value = 50;
      updatePctDims();
      updateNewDims();
      resultDiv.style.display = 'none';
    });

    function formatSize(bytes) {
      if (bytes < 1024) return bytes + ' ' + t_irz('unitB');
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ' + t_irz('unitKB');
      return (bytes / 1024 / 1024).toFixed(2) + ' ' + t_irz('unitMB');
    }

    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3000);
    }
