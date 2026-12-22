const T_OCR = {
  ru: {
    onlyImages: 'Поддерживаются только изображения', tooBig: 'Файл слишком большой (макс. 20 МБ)',
    prepImage: 'Подготовка изображения...', enhanceImage: 'Улучшаем изображение...',
    loadingTesseract: 'Загружаем Tesseract...', loadingCore: 'Загружаем ядро...',
    loadingLangData: 'Загружаем языковые данные...', initializing: 'Инициализация...',
    recognizing: 'Распознаём... ', recognizingText: 'Распознаём текст...', done: 'Готово!',
    errorPrefix: 'Ошибка: ', tryAnother: 'Попробуйте другое изображение',
    excellent: 'Отлично', ok: 'Удовлетворительно', low: 'Низкое качество',
    words: 'слов', chars: 'символов', noText: 'Нет текста', copied: 'Скопировано!',
    dropHint: 'PNG, JPG, WebP, BMP · до 20 МБ · или Ctrl+V для вставки',
  },
  en: {
    onlyImages: 'Only images are supported', tooBig: 'File is too large (max 20 MB)',
    prepImage: 'Preparing image...', enhanceImage: 'Enhancing image...',
    loadingTesseract: 'Loading Tesseract...', loadingCore: 'Loading core...',
    loadingLangData: 'Loading language data...', initializing: 'Initializing...',
    recognizing: 'Recognizing... ', recognizingText: 'Recognizing text...', done: 'Done!',
    errorPrefix: 'Error: ', tryAnother: 'Try another image',
    excellent: 'Excellent', ok: 'Fair', low: 'Low quality',
    words: 'words', chars: 'characters', noText: 'No text', copied: 'Copied!',
    dropHint: 'PNG, JPG, WebP, BMP · up to 20 MB · or Ctrl+V to paste',
  },
  es: {
    onlyImages: 'Solo se admiten imágenes', tooBig: 'El archivo es demasiado grande (máx. 20 MB)',
    prepImage: 'Preparando imagen...', enhanceImage: 'Mejorando imagen...',
    loadingTesseract: 'Cargando Tesseract...', loadingCore: 'Cargando núcleo...',
    loadingLangData: 'Cargando datos de idioma...', initializing: 'Inicializando...',
    recognizing: 'Reconociendo... ', recognizingText: 'Reconociendo texto...', done: '¡Listo!',
    errorPrefix: 'Error: ', tryAnother: 'Prueba con otra imagen',
    excellent: 'Excelente', ok: 'Aceptable', low: 'Calidad baja',
    words: 'palabras', chars: 'caracteres', noText: 'Sin texto', copied: '¡Copiado!',
    dropHint: 'PNG, JPG, WebP, BMP · hasta 20 MB · o Ctrl+V para pegar',
  },
    uk: {
    onlyImages: 'Підтримуються лише зображення', tooBig: 'Файл завеликий (макс. 20 МБ)',
    prepImage: 'Готуємо зображення...', enhanceImage: 'Покращуємо зображення...',
    loadingTesseract: 'Завантажуємо Tesseract...', loadingCore: 'Завантажуємо ядро...',
    loadingLangData: 'Завантажуємо мовні дані...', initializing: 'Ініціалізація...',
    recognizing: 'Розпізнаємо... ', recognizingText: 'Розпізнаємо текст...', done: 'Готово!',
    errorPrefix: 'Помилка: ', tryAnother: 'Спробуйте інше зображення',
    excellent: 'Відмінно', ok: 'Задовільно', low: 'Низька якість',
    words: 'слів', chars: 'символів', noText: 'Немає тексту', copied: 'Скопійовано!',
    dropHint: 'PNG, JPG, WebP, BMP · до 20 МБ · або Ctrl+V для вставлення',
  },
};
const L_OCR = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
function t_ocr(k) { return (T_OCR[L_OCR] || T_OCR.ru)[k]; }

const dropzone  = document.getElementById('ocr-dropzone');
const fileInput = document.getElementById('ocr-file-input');
const progressEl= document.getElementById('ocr-progress');
const resultEl  = document.getElementById('ocr-result');
const uploadEl  = document.getElementById('ocr-upload-area');
const toast     = document.getElementById('toast');

let currentFile = null;

// ============================================================
// Загрузка файла
// ============================================================
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

// Ctrl+V
document.addEventListener('paste', e => {
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      handleFile(item.getAsFile());
      break;
    }
  }
});

function handleFile(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast(t_ocr('onlyImages')); return; }
  if (file.size > 20 * 1024 * 1024) { showToast(t_ocr('tooBig')); return; }
  currentFile = file;
  recognize(file);
}

function getLangs() {
  const checked = [...document.querySelectorAll('input[name="lang"]:checked')];
  return checked.length ? checked.map(c => c.value).join('+') : ((typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk') ? 'ukr+eng' : 'rus+eng');
}

// ============================================================
// Предобработка изображения для лучшего OCR
// ============================================================
async function preprocessImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);

      // Масштабируем если слишком маленькое (OCR лучше на крупных изображениях)
      const MIN_DIM = 1000;
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (w < MIN_DIM || h < MIN_DIM) {
        const scale = Math.max(MIN_DIM / w, MIN_DIM / h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }
      // Не увеличиваем сверх 4000px
      if (w > 4000 || h > 4000) {
        const scale = Math.min(4000 / w, 4000 / h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      // Белый фон
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      // Усиливаем контраст через imageData
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i+1], b = data[i+2];
        // Перевод в grayscale
        const gray = 0.299*r + 0.587*g + 0.114*b;
        // Контраст (S-кривая)
        const contrast = 1.5;
        const factor = (259 * (contrast * 255 + 255)) / (255 * (259 - contrast * 255));
        const enhanced = Math.min(255, Math.max(0, factor * (gray - 128) + 128));
        data[i] = data[i+1] = data[i+2] = enhanced;
      }
      ctx.putImageData(imageData, 0, 0);

      canvas.toBlob(blob => resolve(blob), 'image/png');
    };
    img.onerror = reject;
    img.src = url;
  });
}

// ============================================================
// Распознавание
// ============================================================
async function recognize(file) {
  uploadEl.style.display = 'none';
  progressEl.style.display = 'block';
  resultEl.style.display = 'none';

  setProgress(5, t_ocr('prepImage'));

  // Превью оригинала
  const origUrl = URL.createObjectURL(file);
  document.getElementById('ocr-img-preview').src = origUrl;

  try {
    // Предобработка
    setProgress(10, t_ocr('enhanceImage'));
    const processedBlob = await preprocessImage(file);

    const langs = getLangs();
    setProgress(20, t_ocr('loadingTesseract'));

    // Tesseract.js v5 API
    const worker = await Tesseract.createWorker(langs, 1, {
      logger: m => {
        if (m.status === 'loading tesseract core')
          setProgress(25, t_ocr('loadingCore'));
        if (m.status === 'loading language traineddata')
          setProgress(40, t_ocr('loadingLangData'));
        if (m.status === 'initializing api')
          setProgress(55, t_ocr('initializing'));
        if (m.status === 'recognizing text')
          setProgress(60 + Math.round((m.progress || 0) * 35),
            `${t_ocr('recognizing')}${Math.round((m.progress || 0) * 100)}%`);
      },
    });

    // Настройки для лучшего качества
    await worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.AUTO,        // авто-определение структуры
      preserve_interword_spaces: '1',
    });

    setProgress(60, t_ocr('recognizingText'));
    const result = await worker.recognize(processedBlob);
    await worker.terminate();

    const { text, confidence } = result.data;
    setProgress(100, t_ocr('done'));
    setTimeout(() => showResult(text, confidence), 200);

  } catch(e) {
    console.error(e);
    progressEl.style.display = 'none';
    uploadEl.style.display = 'block';
    showToast(t_ocr('errorPrefix') + (e.message || t_ocr('tryAnother')));
  }
}

function showResult(text, confidence) {
  progressEl.style.display = 'none';
  resultEl.style.display = 'block';

  const cleaned = text.trim();
  document.getElementById('ocr-text-output').value = cleaned;

  const pct = Math.round(confidence);
  const color = pct >= 80 ? '#16A34A' : pct >= 55 ? '#D97706' : '#DC2626';
  const label = pct >= 80 ? t_ocr('excellent') : pct >= 55 ? t_ocr('ok') : t_ocr('low');
  document.getElementById('ocr-confidence').innerHTML =
    `<span style="color:${color};font-weight:700;font-size:13px;margin-left:8px;">
      ${label} — ${pct}%
    </span>`;

  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean).length : 0;
  document.getElementById('ocr-stats').textContent = `${words} ${t_ocr('words')} · ${cleaned.length} ${t_ocr('chars')}`;
}

// Кнопки
document.getElementById('btn-copy-text').addEventListener('click', () => {
  const text = document.getElementById('ocr-text-output').value;
  if (!text) { showToast(t_ocr('noText')); return; }
  navigator.clipboard.writeText(text).then(() => showToast(t_ocr('copied')));
});

document.getElementById('btn-dl-txt').addEventListener('click', () => {
  const text = document.getElementById('ocr-text-output').value;
  if (!text) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  a.download = (currentFile?.name?.replace(/\.[^.]+$/, '') || 'ocr') + '.txt';
  a.click();
});

document.getElementById('btn-new-image').addEventListener('click', () => {
  currentFile = null;
  fileInput.value = '';
  resultEl.style.display = 'none';
  uploadEl.style.display = 'block';
  document.getElementById('ocr-text-output').value = '';
});

document.getElementById('btn-recognize-again').addEventListener('click', () => {
  if (currentFile) recognize(currentFile);
});

function setProgress(pct, text) {
  document.getElementById('ocr-progress-fill').style.width = pct + '%';
  document.getElementById('ocr-progress-text').textContent = text;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Подсказка про Ctrl+V
dropzone.querySelector('.img-dropzone-sub').textContent = t_ocr('dropHint');
