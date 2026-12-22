const T_ED = {
  ru: {
    placeholder: 'Начните вводить текст...',
    stats: (w, c) => `${w} слов · ${c} символов`,
    htmlCopied: 'HTML скопирован!',
    textCopied: 'Текст скопирован!',
    formatReset: 'Форматирование сброшено',
    confirmClear: 'Очистить весь текст?',
  },
  en: {
    placeholder: 'Start typing...',
    stats: (w, c) => `${w} words · ${c} characters`,
    htmlCopied: 'HTML copied!',
    textCopied: 'Text copied!',
    formatReset: 'Formatting reset',
    confirmClear: 'Clear all the text?',
  },
  es: {
    placeholder: 'Empieza a escribir...',
    stats: (w, c) => `${w} palabras · ${c} caracteres`,
    htmlCopied: '¡HTML copiado!',
    textCopied: '¡Texto copiado!',
    formatReset: 'Formato restablecido',
    confirmClear: '¿Borrar todo el texto?',
  },
    uk: {
    placeholder: 'Почніть вводити текст...',
    stats: (w, c) => `${w} слів · ${c} символів`,
    htmlCopied: 'HTML скопійовано!',
    textCopied: 'Текст скопійовано!',
    formatReset: 'Форматування скинуто',
    confirmClear: 'Очистити весь текст?',
  },
};
const L_ED = (typeof SOLVLY_LANG !== 'undefined' && T_ED[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_ed(key) {
  const v = T_ED[L_ED][key];
  return v !== undefined ? v : T_ED.ru[key];
}

// Инициализация Quill
const quill = new Quill('#quill-editor', {
  theme: 'snow',
  placeholder: t_ed('placeholder'),
  modules: {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'indent': '-1' }, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'blockquote', 'code-block'],
      ['clean'],
    ],
  },
});

const toast       = document.getElementById('toast');
const statsEl     = document.getElementById('editor-stats');
const htmlWrap    = document.getElementById('html-wrap');
const htmlOutput  = document.getElementById('html-output');

// Восстанавливаем из localStorage
try {
  const saved = localStorage.getItem('editor_content');
  if (saved) quill.setContents(JSON.parse(saved));
} catch {}

// Сохраняем при изменении + статистика
quill.on('text-change', () => {
  const text = quill.getText().trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const chars = text.length;
  statsEl.textContent = t_ed('stats')(words, chars);

  try { localStorage.setItem('editor_content', JSON.stringify(quill.getContents())); } catch {}

  // Обновляем HTML вывод если он открыт
  if (htmlWrap.style.display !== 'none') showHtml();
});

// Копировать HTML
document.getElementById('btn-copy-html').addEventListener('click', () => {
  const html = quill.root.innerHTML;
  navigator.clipboard.writeText(html).then(() => showToast(t_ed('htmlCopied')));
  showHtml();
});

document.getElementById('btn-copy-html2').addEventListener('click', () => {
  navigator.clipboard.writeText(htmlOutput.textContent).then(() => showToast(t_ed('htmlCopied')));
});

// Копировать текст
document.getElementById('btn-copy-text').addEventListener('click', () => {
  const text = quill.getText();
  navigator.clipboard.writeText(text).then(() => showToast(t_ed('textCopied')));
});

// Сбросить форматирование — оставляем текст, убираем стили
document.getElementById('btn-strip').addEventListener('click', () => {
  const text = quill.getText();
  quill.setContents([{ insert: text }]);
  showToast(t_ed('formatReset'));
});

// Очистить всё
document.getElementById('btn-clear').addEventListener('click', () => {
  if (!confirm(t_ed('confirmClear'))) return;
  quill.setContents([]);
  htmlWrap.style.display = 'none';
  try { localStorage.removeItem('editor_content'); } catch {}
});

function showHtml() {
  const html = quill.root.innerHTML;
  // Форматируем HTML для отображения
  const formatted = html
    .replace(/></g, '>\n<')
    .replace(/^\s*\n/gm, '');
  htmlOutput.textContent = formatted;
  htmlWrap.style.display = 'block';
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
