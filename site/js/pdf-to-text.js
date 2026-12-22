import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';

// worker с того же CDN
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

const T_PT = {
  ru: {
    notPdf: '⚠️ Это не PDF-файл. Загрузите файл с расширением .pdf',
    reading: 'Читаю PDF…',
    progressPage: (i, total) => `Страница ${i} из ${total}…`,
    noTextLayer: '📄 В этом PDF не найден текстовый слой — похоже, это скан или фотографии страниц.<br>Чтобы распознать текст с изображения, воспользуйтесь инструментом <a href="{ocrHref}">Картинка в текст (OCR)</a>.',
    metaNoText: (name, total) => `${name}.pdf · ${total} стр. · текст не найден`,
    metaOk: (name, total) => `${name}.pdf · ${total} ${plural(total)}`,
    passwordProtected: '🔒 PDF защищён паролем — сначала снимите защиту, затем загрузите файл.',
    readFailed: '⚠️ Не удалось прочитать PDF. Возможно, файл повреждён.',
    pageBreakLabel: (n) => `— Страница ${n} —`,
    stats: (words, chars) => `${words.toLocaleString('ru-RU')} слов · ${chars.toLocaleString('ru-RU')} символов`,
    copied: 'Текст скопирован',
    ocrHref: 'https://solvly.xyz/img-to-text.html',
  },
  en: {
    notPdf: '⚠️ This is not a PDF file. Upload a file with a .pdf extension',
    reading: 'Reading the PDF…',
    progressPage: (i, total) => `Page ${i} of ${total}…`,
    noTextLayer: '📄 No text layer was found in this PDF — it looks like a scan or photos of pages.<br>To recognize text from an image, use the <a href="{ocrHref}">Image to Text (OCR)</a> tool.',
    metaNoText: (name, total) => `${name}.pdf · ${total} pages · no text found`,
    metaOk: (name, total) => `${name}.pdf · ${total} ${plural(total)}`,
    passwordProtected: '🔒 The PDF is password-protected — remove the protection first, then upload the file.',
    readFailed: '⚠️ Could not read the PDF. The file may be corrupted.',
    pageBreakLabel: (n) => `— Page ${n} —`,
    stats: (words, chars) => `${words.toLocaleString('en-US')} words · ${chars.toLocaleString('en-US')} characters`,
    copied: 'Text copied',
    ocrHref: 'https://solvly.xyz/en/img-to-text.html',
  },
  es: {
    notPdf: '⚠️ Esto no es un archivo PDF. Sube un archivo con extensión .pdf',
    reading: 'Leyendo el PDF…',
    progressPage: (i, total) => `Página ${i} de ${total}…`,
    noTextLayer: '📄 No se encontró una capa de texto en este PDF — parece un escaneo o fotos de páginas.<br>Para reconocer el texto de una imagen, usa la herramienta <a href="{ocrHref}">Imagen a Texto (OCR)</a>.',
    metaNoText: (name, total) => `${name}.pdf · ${total} págs. · texto no encontrado`,
    metaOk: (name, total) => `${name}.pdf · ${total} ${plural(total)}`,
    passwordProtected: '🔒 El PDF está protegido con contraseña — quita la protección primero y luego sube el archivo.',
    readFailed: '⚠️ No se pudo leer el PDF. Puede que el archivo esté dañado.',
    pageBreakLabel: (n) => `— Página ${n} —`,
    stats: (words, chars) => `${words.toLocaleString('es-ES')} palabras · ${chars.toLocaleString('es-ES')} caracteres`,
    copied: 'Texto copiado',
    ocrHref: 'https://solvly.xyz/es/img-to-text.html',
  },
    uk: {
    notPdf: '⚠️ Це не PDF-файл. Завантажте файл із розширенням .pdf',
    reading: 'Читаю PDF…',
    progressPage: (i, total) => `Сторінка ${i} з ${total}…`,
    noTextLayer: '📄 У цьому PDF не знайдено текстового шару — схоже, це скан або фотографії сторінок.<br>Щоб розпізнати текст із зображення, скористайтеся інструментом <a href="{ocrHref}">Картинка в текст (OCR)</a>.',
    metaNoText: (name, total) => `${name}.pdf · ${total} стор. · текст не знайдено`,
    metaOk: (name, total) => `${name}.pdf · ${total} ${plural(total)}`,
    passwordProtected: '🔒 PDF захищено паролем — спершу зніміть захист, потім завантажте файл.',
    readFailed: '⚠️ Не вдалося прочитати PDF. Можливо, файл пошкоджено.',
    pageBreakLabel: (n) => `— Сторінка ${n} —`,
    stats: (words, chars) => `${words.toLocaleString('uk-UA')} слів · ${chars.toLocaleString('uk-UA')} символів`,
    copied: 'Текст скопійовано',
    ocrHref: 'https://solvly.xyz/uk/img-to-text.html',
  },
};
const L_PT = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_pt(key, ...args) {
  const dict = T_PT[L_PT] || T_PT.ru;
  const v = dict[key] !== undefined ? dict[key] : T_PT.ru[key];
  return typeof v === 'function' ? v(...args) : v;
}

const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('file-input');
const progress   = document.getElementById('progress');
const progFill   = document.getElementById('progress-fill');
const progText   = document.getElementById('progress-text');
const notice     = document.getElementById('notice');
const result     = document.getElementById('result');
const output     = document.getElementById('output');
const pdfMeta    = document.getElementById('pdf-meta');
const stats      = document.getElementById('stats');
const pageBreaks = document.getElementById('page-breaks');
const toast      = document.getElementById('toast');

let pagesText = [];   // текст по страницам
let fileName  = '';

let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

function showNotice(html, type) {
  notice.innerHTML = html;
  notice.className = 'pdf-notice' + (type === 'warn' ? ' pdf-notice--warn' : ' pdf-notice--err');
  notice.style.display = 'block';
}

function reset() {
  pagesText = [];
  notice.style.display = 'none';
  result.style.display = 'none';
  progress.style.display = 'none';
}

// ---- Загрузка файла ----
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault(); dropzone.classList.remove('drag-over');
  if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});

async function handleFile(file) {
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
    showNotice(t_pt('notPdf'), 'err');
    return;
  }
  reset();
  fileName = file.name.replace(/\.pdf$/i, '');
  progress.style.display = 'block';
  progFill.style.width = '0%';
  progText.textContent = t_pt('reading');

  try {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const total = pdf.numPages;
    pagesText = [];

    for (let i = 1; i <= total; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      // Склеиваем элементы; учитываем переносы строк по смене Y
      let lastY = null;
      let line = [];
      const lines = [];
      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = item.transform[5];
        if (lastY !== null && Math.abs(y - lastY) > 2) {
          lines.push(line.join(''));
          line = [];
        }
        line.push(item.str);
        lastY = y;
      }
      if (line.length) lines.push(line.join(''));
      pagesText.push(lines.join('\n').replace(/[ \t]+\n/g, '\n').trim());

      const pct = Math.round(i / total * 100);
      progFill.style.width = pct + '%';
      progText.textContent = t_pt('progressPage', i, total);
    }

    progress.style.display = 'none';

    const totalChars = pagesText.join('').replace(/\s/g, '').length;
    if (totalChars === 0) {
      showNotice(t_pt('noTextLayer').replace('{ocrHref}', t_pt('ocrHref')), 'warn');
      pdfMeta.textContent = t_pt('metaNoText', fileName, total);
      result.style.display = 'block';
      renderOutput();
      return;
    }

    pdfMeta.textContent = t_pt('metaOk', fileName, total);
    result.style.display = 'block';
    renderOutput();

  } catch (e) {
    console.error(e);
    progress.style.display = 'none';
    if (/password|encrypted/i.test(e.message || '')) {
      showNotice(t_pt('passwordProtected'), 'err');
    } else {
      showNotice(t_pt('readFailed'), 'err');
    }
  }
}

function plural(n) {
  if (L_PT === 'en') return n === 1 ? 'page' : 'pages';
  if (L_PT === 'es') return n === 1 ? 'página' : 'páginas';
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return 'страница';
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return 'страницы';
  return 'страниц';
}

function renderOutput() {
  let text;
  if (pageBreaks.checked && pagesText.length > 1) {
    text = pagesText.map((t, i) => `${t_pt('pageBreakLabel', i + 1)}\n${t}`).join('\n\n');
  } else {
    text = pagesText.join('\n\n');
  }
  output.value = text;

  const chars = text.length;
  const words = (text.match(/\S+/g) || []).length;
  stats.textContent = t_pt('stats', words, chars);
}

pageBreaks.addEventListener('change', renderOutput);

document.getElementById('btn-copy').addEventListener('click', () => {
  if (!output.value) return;
  navigator.clipboard.writeText(output.value).then(() => showToast(t_pt('copied')));
});

document.getElementById('btn-download').addEventListener('click', () => {
  if (!output.value) return;
  const blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = (fileName || 'text') + '.txt';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

document.getElementById('btn-clear').addEventListener('click', () => {
  fileInput.value = '';
  output.value = '';
  reset();
});
