const T_IC = {
  ru: {
    avifDisabledTitle: 'Этот браузер не умеет сохранять в AVIF',
    tooBig: (name) => 'Файл ' + name + ' слишком большой (макс. 20 МБ)',
    statusDone: (size) => `✅ Готово · ${size}`,
    statusError: (err) => `⚠ ${err}`,
    statusProcessing: 'Конвертируется…',
    statusPending: 'Ожидает конвертации',
    btnDownload: '⬇ Скачать',
    btnConvert: 'Конвертировать',
    genericError: 'Ошибка',
    createFailed: 'Не удалось создать файл',
    notSaved: (fmt) => 'Браузер не сохраняет в ' + fmt,
    loadFailed: 'Load failed',
    imageWord: 'ИЗОБРАЖЕНИЕ',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
  en: {
    avifDisabledTitle: 'This browser cannot save AVIF files',
    tooBig: (name) => 'The file ' + name + ' is too large (max. 20 MB)',
    statusDone: (size) => `✅ Done · ${size}`,
    statusError: (err) => `⚠ ${err}`,
    statusProcessing: 'Converting…',
    statusPending: 'Waiting to convert',
    btnDownload: '⬇ Download',
    btnConvert: 'Convert',
    genericError: 'Error',
    createFailed: 'Could not create the file',
    notSaved: (fmt) => 'The browser cannot save as ' + fmt,
    loadFailed: 'Load failed',
    imageWord: 'IMAGE',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
  es: {
    avifDisabledTitle: 'Este navegador no puede guardar archivos AVIF',
    tooBig: (name) => 'El archivo ' + name + ' es demasiado grande (máx. 20 MB)',
    statusDone: (size) => `✅ Listo · ${size}`,
    statusError: (err) => `⚠ ${err}`,
    statusProcessing: 'Convirtiendo…',
    statusPending: 'Esperando conversión',
    btnDownload: '⬇ Descargar',
    btnConvert: 'Convertir',
    genericError: 'Error',
    createFailed: 'No se pudo crear el archivo',
    notSaved: (fmt) => 'El navegador no puede guardar en ' + fmt,
    loadFailed: 'Error al cargar',
    imageWord: 'IMAGEN',
    bytesUnit: 'B', kbUnit: 'KB', mbUnit: 'MB',
  },
    uk: {
    avifDisabledTitle: 'Цей браузер не вміє зберігати в AVIF',
    tooBig: (name) => 'Файл ' + name + ' завеликий (макс. 20 МБ)',
    statusDone: (size) => `✅ Готово · ${size}`,
    statusError: (err) => `⚠ ${err}`,
    statusProcessing: 'Конвертується…',
    statusPending: 'Очікує конвертації',
    btnDownload: '⬇ Завантажити',
    btnConvert: 'Конвертувати',
    genericError: 'Помилка',
    createFailed: 'Не вдалося створити файл',
    notSaved: (fmt) => 'Браузер не зберігає в ' + fmt,
    loadFailed: 'Load failed',
    imageWord: 'ЗОБРАЖЕННЯ',
    bytesUnit: 'Б', kbUnit: 'КБ', mbUnit: 'МБ',
  },
};
const L_IC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_ic(key) {
  const dict = T_IC[L_IC] || T_IC.ru;
  return dict[key] !== undefined ? dict[key] : T_IC.ru[key];
}

const dropzone   = document.getElementById('dropzone');
    const fileInput  = document.getElementById('file-input');
    const settings   = document.getElementById('img-settings');
    const filesList  = document.getElementById('files-list');
    const filesItems = document.getElementById('files-items');
    const formatTabs = document.getElementById('format-tabs');
    const qualityRange = document.getElementById('quality-range');
    const qualityVal   = document.getElementById('quality-val');
    const btnConvertAll = document.getElementById('btn-convert-all');
    const btnClearAll   = document.getElementById('btn-clear-all');
    const toast         = document.getElementById('toast');

    let files = [];
    let targetFormat = 'image/jpeg';
    let quality = 0.90;

    // Расширения на случай, когда система не проставила MIME-тип файлу.
    const IMG_EXT = /\.(jpe?g|png|webp|gif|bmp|avif|ico|tiff?)$/i;

    // Умеет ли браузер СОХРАНЯТЬ в этот формат.
    // По спецификации canvas.toBlob при незнакомом формате молча отдаёт PNG,
    // без всякой ошибки. Если не проверить, человек скачает файл с именем
    // .avif, внутри которого PNG, и будет гадать, почему тот вдвое тяжелее.
    // Поэтому спрашиваем браузер заранее — и ещё раз сверяем каждый результат.
    function canEncode(mime) {
      return new Promise(resolve => {
        try {
          const c = document.createElement('canvas');
          c.width = 1; c.height = 1;
          let done = false;
          const finish = v => { if (!done) { done = true; resolve(v); } };
          // подстраховка: у части сборок колбэк для неподдержанного формата не приходит вовсе
          setTimeout(() => finish(false), 3000);
          c.toBlob(b => finish(!!b && b.type === mime), mime, 0.5);
        } catch (e) { resolve(false); }
      });
    }

    const avifTab  = formatTabs.querySelector('.img-format-tab[data-fmt="image/avif"]');
    const avifNote = document.getElementById('avif-note');
    canEncode('image/avif').then(ok => {
      if (ok || !avifTab) return;
      avifTab.disabled = true;                 // disabled-кнопка не отдаёт click
      avifTab.classList.add('disabled');
      avifTab.title = t_ic('avifDisabledTitle');
      if (avifNote) avifNote.style.display = 'block';
    });

    // Drag & drop
    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
    dropzone.addEventListener('drop', e => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      addFiles([...e.dataTransfer.files]);
    });
    fileInput.addEventListener('change', () => addFiles([...fileInput.files]));

    // Format tabs
    formatTabs.querySelectorAll('.img-format-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        formatTabs.querySelectorAll('.img-format-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        targetFormat = tab.dataset.fmt;
        // PNG — качество не применяется
        document.getElementById('quality-wrap').style.opacity = targetFormat === 'image/png' ? '0.4' : '1';
      });
    });

    // Quality
    qualityRange.addEventListener('input', () => {
      quality = qualityRange.value / 100;
      qualityVal.textContent = qualityRange.value;
    });

    // Add files
    function addFiles(newFiles) {
      newFiles.forEach(f => {
        // По одному только type отсеивать нельзя: для новых форматов (AVIF
        // особенно) система нередко отдаёт пустой тип, и файл терялся молча.
        if (!f.type.startsWith('image/') && !IMG_EXT.test(f.name)) return;
        if (f.size > 20 * 1024 * 1024) { showToast(t_ic('tooBig')(f.name)); return; }
        files.push({ file: f, id: Date.now() + Math.random(), result: null, status: 'pending' });
      });
      if (files.length > 0) {
        settings.style.display = 'block';
        filesList.style.display = 'block';
        renderFiles();
      }
    }

    function renderFiles() {
      filesItems.innerHTML = files.map((f, i) => `
        <div class="img-file-item" id="fitem-${f.id}">
          <div class="img-file-preview-wrap">
            <img class="img-file-preview" id="fpreview-${f.id}" src="${URL.createObjectURL(f.file)}" alt="">
          </div>
          <div class="img-file-info">
            <div class="img-file-name">${escHtml(f.file.name)}</div>
            <div class="img-file-meta">${formatSize(f.file.size)} · ${fileKind(f.file)}</div>
            <div class="img-file-status" id="fstatus-${f.id}">
              ${f.status === 'done'
                ? `<span class="img-status-done">${t_ic('statusDone')(formatSize(f.resultSize))}</span>`
                : f.status === 'error'
                  ? `<span class="img-status-error">${t_ic('statusError')(f.error || t_ic('genericError'))}</span>`
                  : f.status === 'processing'
                    ? `<span class="img-status-pending">${t_ic('statusProcessing')}</span>`
                    : `<span class="img-status-pending">${t_ic('statusPending')}</span>`
              }
            </div>
          </div>
          <div class="img-file-actions">
            ${f.status === 'done'
              ? `<button class="btn-action" onclick="downloadFile(${i})">${t_ic('btnDownload')}</button>`
              : `<button class="btn-action-outline" onclick="convertOne(${i})">${t_ic('btnConvert')}</button>`
            }
            <button class="btn-copy" onclick="removeFile(${i})" style="margin-top:6px;">✕</button>
          </div>
        </div>
      `).join('');
    }

    // Convert
    async function convertOne(idx) {
      const item = files[idx];
      item.status = 'processing';
      item.error = null;
      renderFiles();

      try {
        const blob = await convertImage(item.file, targetFormat, quality);
        item.result = blob;
        item.resultSize = blob.size;
        item.status = 'done';
        item.ext = formatExt(targetFormat);
      } catch(e) {
        item.status = 'error';
        item.error = e && e.message ? e.message : t_ic('genericError');
      }
      renderFiles();
    }

    btnConvertAll.addEventListener('click', async () => {
      for (let i = 0; i < files.length; i++) {
        if (files[i].status !== 'done') await convertOne(i);
      }
    });

    function convertImage(file, fmt, q) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          // Белый фон для JPG (убирает прозрачность)
          if (fmt === 'image/jpeg') {
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          URL.revokeObjectURL(url);
          canvas.toBlob(blob => {
            if (!blob) { reject(new Error(t_ic('createFailed'))); return; }
            // Тот самый молчаливый откат на PNG — см. комментарий к canEncode.
            // Лучше честная ошибка, чем подменённый файл с чужим расширением.
            if (fmt !== 'image/png' && blob.type && blob.type !== fmt) {
              reject(new Error(t_ic('notSaved')(fmt.split('/')[1].toUpperCase())));
              return;
            }
            resolve(blob);
          }, fmt, fmt === 'image/png' ? undefined : q);
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(t_ic('loadFailed'))); };
        img.src = url;
      });
    }

    function downloadFile(idx) {
      const item = files[idx];
      if (!item.result) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(item.result);
      const base = item.file.name.replace(/\.[^.]+$/, '');
      a.download = base + '.' + item.ext;
      a.click();
    }

    window.convertOne = convertOne;
    window.downloadFile = downloadFile;
    window.removeFile = (idx) => { files.splice(idx, 1); if (!files.length) { settings.style.display='none'; filesList.style.display='none'; } renderFiles(); };

    function formatExt(fmt) {
      return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' }[fmt] || 'jpg';
    }

    function fileKind(f) {
      if (f.type && f.type.indexOf('/') !== -1) return f.type.split('/')[1].toUpperCase();
      const m = f.name.match(/\.([^.]+)$/);
      return m ? m[1].toUpperCase() : t_ic('imageWord');
    }

    function formatSize(bytes) {
      if (bytes < 1024) return bytes + ' ' + t_ic('bytesUnit');
      if (bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' ' + t_ic('kbUnit');
      return (bytes/1024/1024).toFixed(2) + ' ' + t_ic('mbUnit');
    }

    btnClearAll.addEventListener('click', () => {
      files = [];
      settings.style.display = 'none';
      filesList.style.display = 'none';
      filesItems.innerHTML = '';
      fileInput.value = '';
    });

    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3000);
    }

// Имя файла приходит извне и может содержать «<», «>», «&». Без экранирования
// браузер принимает «<» за начало тега: остаток имени пропадает, карточка едет,
// а подготовленное имя может внести в страницу чужую разметку.
function escHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
