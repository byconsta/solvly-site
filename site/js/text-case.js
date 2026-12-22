const T_TC = {
  ru: {
    charWord: 'символов',
    labels: {
      upper:    'ВСЕ ЗАГЛАВНЫЕ',
      lower:    'все строчные',
      title:    'Каждое Слово С Большой',
      sentence: 'Первое в предложении',
      alternate:'чЕРЕДОВАНИЕ',
      invert:   'иНВЕРТИРОВАНО',
      random:   'сЛуЧаЙнЫй РеГиСтР',
    },
    copied: 'Скопировано!',
    textReplaced: 'Текст заменён',
    locale: 'ru',
  },
  en: {
    charWord: 'characters',
    labels: {
      upper:    'ALL UPPERCASE',
      lower:    'all lowercase',
      title:    'Each Word Capitalized',
      sentence: 'First in each sentence',
      alternate:'aLTERNATING cASE',
      invert:   'iNVERTED cASE',
      random:   'rAnDoM CaSe',
    },
    copied: 'Copied!',
    textReplaced: 'Text replaced',
    locale: 'en',
  },
  es: {
    charWord: 'caracteres',
    labels: {
      upper:    'TODO MAYÚSCULAS',
      lower:    'todo minúsculas',
      title:    'Cada Palabra Con Mayúscula',
      sentence: 'Primera de cada frase',
      alternate:'aLTERNANDO mAYÚSCULAS',
      invert:   'iNVERTIR mAYÚSCULAS',
      random:   'aLEATORIO eN MaYúScUlAs',
    },
    copied: '¡Copiado!',
    textReplaced: 'Texto reemplazado',
    locale: 'es',
  },
    uk: {
    charWord: 'символів',
    labels: {
      upper:    'УСІ ВЕЛИКІ',
      lower:    'усі малі',
      title:    'Кожне Слово З Великої',
      sentence: 'Перше в реченні',
      alternate:'чЕРГУВАННЯ',
      invert:   'іНВЕРТОВАНО',
      random:   'вИпАдКоВиЙ РеГіСтР',
    },
    copied: 'Скопійовано!',
    textReplaced: 'Текст замінено',
    locale: 'uk',
  },
};
const L_TC = (typeof SOLVLY_LANG !== 'undefined' && T_TC[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_tc(key) {
  const v = T_TC[L_TC][key];
  return v !== undefined ? v : T_TC.ru[key];
}

let currentCase = 'upper';

const input      = document.getElementById('tcase-input');
const output     = document.getElementById('tcase-output');
const outputWrap = document.getElementById('tcase-output-wrap');
const outputLbl  = document.getElementById('output-label');
const hint       = document.getElementById('tcase-hint');
const outputHint = document.getElementById('output-hint');
const toast      = document.getElementById('toast');

const LABELS = t_tc('labels');

// Кнопки выбора регистра
document.querySelectorAll('.tcase-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tcase-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCase = btn.dataset.case;
    convert();
  });
});

// Авто-конвертация при вводе
input.addEventListener('input', () => {
  hint.textContent = input.value.length.toLocaleString(t_tc('locale')) + ' ' + t_tc('charWord');
  convert();
});

function convert() {
  const text = input.value;
  if (!text) {
    outputWrap.style.display = 'none';
    return;
  }

  const result = applyCase(text, currentCase);
  output.value = result;
  outputLbl.textContent = LABELS[currentCase];
  outputHint.textContent = result.length.toLocaleString(t_tc('locale')) + ' ' + t_tc('charWord');
  outputWrap.style.display = 'block';
}

// ============================================================
// Конверторы регистра
// ============================================================
function applyCase(text, mode) {
  switch (mode) {
    case 'upper':
      return text.toUpperCase();

    case 'lower':
      return text.toLowerCase();

    case 'title':
      // Каждое слово с большой буквы
      return text.replace(/\S+/g, word =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      );

    case 'sentence':
      // Первая буква каждого предложения заглавная
      return text.toLowerCase().replace(
        /(^|[.!?…]\s+|[.!?…]$)([а-яёіїєґa-z])/gmu,
        (_, sep, ch) => sep + ch.toUpperCase()
      );

    case 'alternate':
      // чЕРЕДОВАНИЕ — чётные строчные, нечётные заглавные
      let idx = 0;
      return text.replace(/[а-яёіїєґА-ЯЁІЇЄҐa-zA-Z]/gu, ch => {
        const result = idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase();
        idx++;
        return result;
      });

    case 'invert':
      // иНВЕРТИРОВАТЬ — меняем регистр каждой буквы
      return text.replace(/[а-яёіїєґА-ЯЁІЇЄҐa-zA-Z]/gu, ch =>
        ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()
      );

    case 'random':
      // сЛуЧаЙнЫй — случайный регистр
      return text.replace(/[а-яёіїєґА-ЯЁІЇЄҐa-zA-Z]/gu, ch =>
        Math.random() > 0.5 ? ch.toUpperCase() : ch.toLowerCase()
      );

    default:
      return text;
  }
}

// Копировать результат
document.getElementById('btn-copy-result').addEventListener('click', () => {
  if (!output.value) return;
  navigator.clipboard.writeText(output.value).then(() => showToast(t_tc('copied')));
});

// Использовать результат как входной текст
document.getElementById('btn-use-result').addEventListener('click', () => {
  if (!output.value) return;
  input.value = output.value;
  hint.textContent = input.value.length.toLocaleString(t_tc('locale')) + ' ' + t_tc('charWord');
  convert();
  showToast(t_tc('textReplaced'));
});

// Очистить
document.getElementById('btn-clear').addEventListener('click', () => {
  input.value = '';
  hint.textContent = '0 ' + t_tc('charWord');
  outputWrap.style.display = 'none';
  input.focus();
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
