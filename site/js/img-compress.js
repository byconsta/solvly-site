const T_IMC = {
  ru: {
    tooBig: (name) => 'Файл ' + name + ' слишком большой',
    pending: 'Ожидает',
    btnCompress: 'Сжать',
    statusDone: '✅ Сжато',
    statusProcessing: '⏳ Сжимаем...',
    statusError: '⚠️ Ошибка',
    btnDownload: '⬇ Скачать',
    unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ',
  },
  en: {
    tooBig: (name) => 'File ' + name + ' is too large',
    pending: 'Pending',
    btnCompress: 'Compress',
    statusDone: '✅ Compressed',
    statusProcessing: '⏳ Compressing...',
    statusError: '⚠️ Error',
    btnDownload: '⬇ Download',
    unitB: 'B', unitKB: 'KB', unitMB: 'MB',
  },
  es: {
    tooBig: (name) => 'El archivo ' + name + ' es demasiado grande',
    pending: 'Pendiente',
    btnCompress: 'Comprimir',
    statusDone: '✅ Comprimido',
    statusProcessing: '⏳ Comprimiendo...',
    statusError: '⚠️ Error',
    btnDownload: '⬇ Descargar',
    unitB: 'B', unitKB: 'KB', unitMB: 'MB',
  },
    uk: {
    tooBig: (name) => 'Файл ' + name + ' завеликий',
    pending: 'Очікує',
    btnCompress: 'Стиснути',
    statusDone: '✅ Стиснуто',
    statusProcessing: '⏳ Стискаємо...',
    statusError: '⚠️ Помилка',
    btnDownload: '⬇ Завантажити',
    unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ',
  },
};
const L_IMC = (typeof SOLVLY_LANG !== 'undefined' && T_IMC[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_imc(key) {
  const v = T_IMC[L_IMC][key];
  return v !== undefined ? v : T_IMC.ru[key];
}

const dropzone      = document.getElementById('dropzone');
    const fileInput     = document.getElementById('file-input');
    const settings      = document.getElementById('img-settings');
    const filesList     = document.getElementById('files-list');
    const filesItems    = document.getElementById('files-items');
    const qualityRange  = document.getElementById('quality-range');
    const qualityVal    = document.getElementById('quality-val');
    const btnCompressAll = document.getElementById('btn-compress-all');
    const btnClearAll   = document.getElementById('btn-clear-all');
    const toast         = document.getElementById('toast');

    // sources — загруженные оригиналы (сжатие ВСЕГДА идёт из них, не из результата)
    // variants — результаты сжатия; у одного оригинала может быть несколько вариантов
    let sources = [];
    let variants = [];
    let quality = 0.82;
    let uid = 0;
    const nextId = () => ++uid;

    // Drag & drop
    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
    dropzone.addEventListener('drop', e => { e.preventDefault(); dropzone.classList.remove('drag-over'); addFiles([...e.dataTransfer.files]); });
    fileInput.addEventListener('change', () => addFiles([...fileInput.files]));

    // Ползунок качества — авто-пересжатие с debounce
    let requalifyTimer = null;
    qualityRange.addEventListener('input', () => {
      quality = qualityRange.value / 100;
      qualityVal.textContent = qualityRange.value;
      updatePresets();
      scheduleRequalify();
    });

    // Пресеты — меняют качество и сразу пересжимают
    document.querySelectorAll('[data-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        quality = btn.dataset.q / 100;
        qualityRange.value = btn.dataset.q;
        qualityVal.textContent = btn.dataset.q;
        updatePresets();
        scheduleRequalify(0);
      });
    });

    function updatePresets() {
      document.querySelectorAll('[data-q]').forEach(b => {
        b.classList.toggle('active', +b.dataset.q === Math.round(quality * 100));
      });
    }

    // Запланировать авто-пересжатие всех уже сжатых оригиналов при новом качестве
    function scheduleRequalify(delay) {
      if (delay === undefined) delay = 450;
      clearTimeout(requalifyTimer);
      requalifyTimer = setTimeout(requalifyAll, delay);
    }

    async function requalifyAll() {
      const q = Math.round(quality * 100);
      // оригиналы, которые уже сжаты, но ещё НЕ имеют варианта с текущим качеством
      const targets = sources.filter(src =>
        variants.some(v => v.srcId === src.id) &&
        !variants.some(v => v.srcId === src.id && v.quality === q)
      );
      for (const src of targets) {
        await compressSource(src, quality);
      }
    }

    function addFiles(newFiles) {
      newFiles.forEach(f => {
        if (!f.type.startsWith('image/')) return;
        if (f.size > 20 * 1024 * 1024) { showToast(t_imc('tooBig')(f.name)); return; }
        sources.push({ id: nextId(), file: f, previewUrl: URL.createObjectURL(f) });
      });
      if (sources.length) {
        settings.style.display = 'block';
        filesList.style.display = 'block';
        renderFiles();
      }
    }

    // Сжать оригинал с заданным качеством → добавить НОВЫЙ вариант (строку)
    async function compressSource(src, q) {
      const qPct = Math.round(q * 100);

      // не плодим дубликат: если вариант с таким качеством уже есть — пропускаем
      if (variants.some(v => v.srcId === src.id && v.quality === qPct)) return;

      const variant = {
        id: nextId(),
        srcId: src.id,
        name: src.file.name,
        previewUrl: src.previewUrl,
        originalSize: src.file.size,
        quality: qPct,
        status: 'processing',
        result: null,
        resultSize: null,
      };
      variants.push(variant);
      renderFiles();

      try {
        const options = {
          initialQuality: q,            // сжимаем ВСЕГДА из оригинала src.file
          useWebWorker: true,
          fileType: src.file.type,
          alwaysKeepResolution: true,
        };
        const compressed = await imageCompression(src.file, options);
        // страховка: если результат больше оригинала — оставляем оригинал
        variant.result = compressed.size < src.file.size ? compressed : src.file;
        variant.resultSize = variant.result.size;
        variant.status = 'done';
      } catch (e) {
        console.error(e);
        variant.status = 'error';
      }
      renderFiles();
    }

    // Первичное сжатие оригинала (кнопка «Сжать» в строке-ожидании)
    async function compressFirst(srcId) {
      const src = sources.find(s => s.id === srcId);
      if (src) await compressSource(src, quality);
    }

    function renderFiles() {
      const rows = [];
      sources.forEach(src => {
        const myVariants = variants.filter(v => v.srcId === src.id);
        if (myVariants.length === 0) {
          rows.push(renderPendingRow(src));
        } else {
          myVariants.forEach(v => rows.push(renderVariantRow(v)));
        }
      });
      filesItems.innerHTML = rows.join('');
    }

    function renderPendingRow(src) {
      return `
      <div class="img-file-item">
        <div class="img-file-preview-wrap">
          <img class="img-file-preview" src="${src.previewUrl}" alt="">
        </div>
        <div class="img-file-info">
          <div class="img-file-name">${escHtml(src.file.name)}</div>
          <div class="compress-sizes">
            <span class="compress-original">${formatSize(src.file.size)}</span>
          </div>
          <div class="img-file-status"><span class="img-status-pending">${t_imc('pending')}</span></div>
        </div>
        <div class="img-file-actions">
          <button class="btn-action-outline" onclick="compressFirst(${src.id})">${t_imc('btnCompress')}</button>
          <button class="btn-copy" onclick="removeSource(${src.id})" style="margin-top:6px;">✕</button>
        </div>
      </div>`;
    }

    function renderVariantRow(v) {
      const saving = v.resultSize != null
        ? Math.round((1 - v.resultSize / v.originalSize) * 100)
        : null;

      const sizesHtml = v.resultSize != null ? `
        <span class="compress-arrow">→</span>
        <span class="compress-result">${formatSize(v.resultSize)}</span>
        <span class="compress-saving ${saving > 0 ? 'positive' : 'negative'}">
          ${saving > 0 ? '−' + saving + '%' : '+' + Math.abs(saving) + '%'}
        </span>` : '';

      const statusHtml = v.status === 'done'
        ? '<span class="img-status-done">' + t_imc('statusDone') + '</span>'
        : v.status === 'processing'
          ? '<span class="img-status-pending">' + t_imc('statusProcessing') + '</span>'
          : v.status === 'error'
            ? '<span class="img-status-pending">' + t_imc('statusError') + '</span>'
            : '<span class="img-status-pending">' + t_imc('pending') + '</span>';

      const actionHtml = v.status === 'done'
        ? `<button class="btn-action" onclick="downloadVariant(${v.id})">${t_imc('btnDownload')}</button>`
        : '';

      return `
      <div class="img-file-item${v.status === 'done' ? ' compressed' : ''}">
        <div class="img-file-preview-wrap">
          <img class="img-file-preview" src="${v.previewUrl}" alt="">
        </div>
        <div class="img-file-info">
          <div class="img-file-name">${v.name} <span class="compress-q-badge">${v.quality}%</span></div>
          <div class="compress-sizes">
            <span class="compress-original">${formatSize(v.originalSize)}</span>
            ${sizesHtml}
          </div>
          <div class="img-file-status">${statusHtml}</div>
        </div>
        <div class="img-file-actions">
          ${actionHtml}
          <button class="btn-copy" onclick="removeVariant(${v.id})" style="margin-top:6px;">✕</button>
        </div>
      </div>`;
    }

    btnCompressAll.addEventListener('click', async () => {
      const q = Math.round(quality * 100);
      for (const src of sources) {
        if (!variants.some(v => v.srcId === src.id && v.quality === q)) {
          await compressSource(src, quality);
        }
      }
    });

    function downloadVariant(id) {
      const v = variants.find(x => x.id === id);
      if (!v || !v.result) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(v.result);
      a.download = v.name.replace(/(\.[^.]+)$/, '_q' + v.quality + '$1');
      a.click();
    }

    function removeVariant(id) {
      variants = variants.filter(v => v.id !== id);
      cleanupIfEmpty();
      renderFiles();
    }

    function removeSource(srcId) {
      const src = sources.find(s => s.id === srcId);
      if (src) URL.revokeObjectURL(src.previewUrl);
      sources = sources.filter(s => s.id !== srcId);
      variants = variants.filter(v => v.srcId !== srcId);
      cleanupIfEmpty();
      renderFiles();
    }

    function cleanupIfEmpty() {
      if (!sources.length) {
        settings.style.display = 'none';
        filesList.style.display = 'none';
      }
    }

    window.compressFirst   = compressFirst;
    window.downloadVariant = downloadVariant;
    window.removeVariant   = removeVariant;
    window.removeSource    = removeSource;

    btnClearAll.addEventListener('click', () => {
      sources.forEach(s => URL.revokeObjectURL(s.previewUrl));
      sources = [];
      variants = [];
      settings.style.display = 'none';
      filesList.style.display = 'none';
      filesItems.innerHTML = '';
      fileInput.value = '';
    });

    function formatSize(bytes) {
      if (bytes < 1024) return bytes + ' ' + t_imc('unitB');
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ' + t_imc('unitKB');
      return (bytes / 1024 / 1024).toFixed(2) + ' ' + t_imc('unitMB');
    }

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
