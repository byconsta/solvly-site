const T_PR = {
  ru: {
    copied: 'Скопировано!',
    charWord: (n) => n === 1 ? 'символ' : n < 5 ? 'символа' : 'символов',
  },
  en: {
    copied: 'Copied!',
    charWord: (n) => n === 1 ? 'character' : 'characters',
  },
  es: {
    copied: '¡Copiado!',
    charWord: (n) => n === 1 ? 'carácter' : 'caracteres',
  },
    uk: {
    copied: 'Скопійовано!',
    charWord: (n) => n === 1 ? 'символ' : n < 5 ? 'символи' : 'символів',
  },
};
const L_PR = (typeof SOLVLY_LANG !== 'undefined' && T_PR[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_pr(key) {
  const v = T_PR[L_PR][key];
  return v !== undefined ? v : T_PR.ru[key];
}

// Keyboard layout maps
const IS_UK_LAYOUT = (typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk');
const RU = IS_UK_LAYOUT
  ? 'йцукенгшщзхїфівапролджєячсмитьбю\u02bcґЙЦУКЕНГШЩЗХЇФІВАПРОЛДЖЄЯЧСМИТЬБЮ\u02bcҐ'
  : 'йцукенгшщзхъфывапролджэячсмитьбюёЙЦУКЕНГШЩЗХЪФЫВАПРОЛДЖЭЯЧСМИТЬБЮЁ';
const EN = IS_UK_LAYOUT
  ? 'qwertyuiop[]asdfghjkl;\'zxcvbnm,.`\\QWERTYUIOP{}ASDFGHJKL:"ZXCVBNM<>~|'
  : 'qwertyuiop[]asdfghjkl;\'zxcvbnm,.`QWERTYUIOP{}ASDFGHJKL:"ZXCVBNM<>~';
const UK_LAYOUT = IS_UK_LAYOUT;

function toRus(text) {
  return text.split('').map(ch => {
    const i = EN.indexOf(ch);
    return i >= 0 ? RU[i] : ch;
  }).join('');
}

function toEng(text) {
  return text.split('').map(ch => {
    const i = RU.indexOf(ch);
    return i >= 0 ? EN[i] : ch;
  }).join('');
}

// DOM refs
const inputEng = document.getElementById('input-eng');
const inputRus = document.getElementById('input-rus');
const btnToRus  = document.getElementById('btn-to-rus');
const btnToEng  = document.getElementById('btn-to-eng');
const btnClear  = document.getElementById('btn-clear');
const copyEng   = document.getElementById('copy-eng');
const copyRus   = document.getElementById('copy-rus');
const countEng  = document.getElementById('count-eng');
const countRus  = document.getElementById('count-rus');
const toast     = document.getElementById('toast');

// Convert
btnToRus.addEventListener('click', () => {
  inputRus.value = toRus(inputEng.value);
  updateCount(inputRus, countRus);
});

btnToEng.addEventListener('click', () => {
  inputEng.value = toEng(inputRus.value);
  updateCount(inputEng, countEng);
});

// Auto-convert on input
inputEng.addEventListener('input', () => {
  updateCount(inputEng, countEng);
  if (inputEng.value) {
    inputRus.value = toRus(inputEng.value);
    updateCount(inputRus, countRus);
  }
});

inputRus.addEventListener('input', () => {
  updateCount(inputRus, countRus);
});

// Clear
btnClear.addEventListener('click', () => {
  inputEng.value = '';
  inputRus.value = '';
  updateCount(inputEng, countEng);
  updateCount(inputRus, countRus);
  inputEng.focus();
});

// Copy
function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast(t_pr('copied'))).catch(() => {
    // fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(t_pr('copied'));
  });
}

copyEng.addEventListener('click', () => copyText(inputEng.value));
copyRus.addEventListener('click', () => copyText(inputRus.value));

// Char counter
function updateCount(el, countEl) {
  const n = el.value.length;
  countEl.textContent = n + ' ' + t_pr('charWord')(n);
}

// Toast
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// FAQ accordion
document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => {
    const item = q.closest('.faq-item');
    item.classList.toggle('open');
  });
});
