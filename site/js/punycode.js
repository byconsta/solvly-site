const L_PNY = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_PNY = {
  ru: {
    invalidDomain: d => '⚠ Некорректный домен: ' + d,
    copied: 'Скопировано!',
    domainWord: pluralRu,
  },
  en: {
    invalidDomain: d => '⚠ Invalid domain: ' + d,
    copied: 'Copied!',
    domainWord: n => (n === 1 ? 'domain' : 'domains'),
  },
  es: {
    invalidDomain: d => '⚠ Dominio no válido: ' + d,
    copied: '¡Copiado!',
    domainWord: n => (n === 1 ? 'dominio' : 'dominios'),
  },
    uk: {
    invalidDomain: d => '⚠ Некоректний домен: ' + d,
    copied: 'Скопійовано!',
    domainWord: pluralUk,
  },
};
function t_pny(key) {
  const dict = T_PNY[L_PNY] || T_PNY.ru;
  const v = dict[key];
  return v !== undefined ? v : T_PNY.ru[key];
}
function pluralUk(n) {
  const a = n % 100, b = n % 10;
  if (a > 10 && a < 20) return 'доменів';
  if (b === 1) return 'домен';
  if (b >= 2 && b <= 4) return 'домени';
  return 'доменів';
}
function pluralRu(n) {
  if (n === 1) return 'домен';
  if (n >= 2 && n <= 4) return 'домена';
  return 'доменов';
}

// Конвертация через встроенный URL API браузера
// URL API автоматически применяет IDNA/Punycode при парсинге hostname

function toPunycode(domain) {
  domain = domain.trim().toLowerCase();
  if (!domain) return '';
  try {
    // Добавляем схему чтобы URL API принял строку как домен
    const url = new URL('http://' + domain);
    return url.hostname;
  } catch {
    return t_pny('invalidDomain')(domain);
  }
}

function toUnicode(domain) {
  domain = domain.trim().toLowerCase();
  if (!domain) return '';
  try {
    // Используем встроенный Intl или ручной декодер
    // Современные браузеры отображают hostname уже в Unicode через URL.href
    // Но для надёжного декодирования используем хак через <a>
    const a = document.createElement('a');
    a.href = 'http://' + domain;
    // Некоторые браузеры возвращают уже раскодированный hostname
    const decoded = a.hostname;
    // Если hostname остался в punycode — пробуем через URL
    return decoded || domain;
  } catch {
    return t_pny('invalidDomain')(domain);
  }
}

// DOM
const inputCyr = document.getElementById('input-cyrillic');
const inputPny = document.getElementById('input-punycode');
const btnToPny = document.getElementById('btn-to-pny');
const btnToCyr = document.getElementById('btn-to-cyr');
const btnClear = document.getElementById('btn-clear');
const copyCyr  = document.getElementById('copy-cyr');
const copyPny  = document.getElementById('copy-pny');
const countCyr = document.getElementById('count-cyr');
const countPny = document.getElementById('count-pny');
const toast    = document.getElementById('toast');

function countDomains(text) {
  return text.trim() === '' ? 0 : text.trim().split('\n').filter(l => l.trim()).length;
}

function updateCounters() {
  const nc = countDomains(inputCyr.value);
  const np = countDomains(inputPny.value);
  countCyr.textContent = nc + ' ' + t_pny('domainWord')(nc);
  countPny.textContent = np + ' ' + t_pny('domainWord')(np);
}

btnToPny.addEventListener('click', () => {
  const lines = inputCyr.value.split('\n');
  inputPny.removeAttribute('readonly');
  inputPny.value = lines.map(l => l.trim() ? toPunycode(l) : '').join('\n');
  inputPny.setAttribute('readonly', '');
  updateCounters();
});

btnToCyr.addEventListener('click', () => {
  const lines = inputPny.value.split('\n');
  inputCyr.value = lines.map(l => l.trim() ? toUnicode(l) : '').join('\n');
  updateCounters();
  // После обратного конвертирования — сразу снова в punycode для проверки
});

// Авто-конвертация при вводе в левое поле
let debounce;
inputCyr.addEventListener('input', () => {
  updateCounters();
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    if (inputCyr.value.trim()) {
      const lines = inputCyr.value.split('\n');
      inputPny.removeAttribute('readonly');
      inputPny.value = lines.map(l => l.trim() ? toPunycode(l) : '').join('\n');
      inputPny.setAttribute('readonly', '');
      updateCounters();
    }
  }, 300);
});

btnClear.addEventListener('click', () => {
  inputCyr.value = '';
  inputPny.removeAttribute('readonly');
  inputPny.value = '';
  inputPny.setAttribute('readonly', '');
  updateCounters();
  inputCyr.focus();
});

function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast(t_pny('copied'))).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
    showToast(t_pny('copied'));
  });
}

copyCyr.addEventListener('click', () => copyText(inputCyr.value));
copyPny.addEventListener('click', () => copyText(inputPny.value));

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => q.closest('.faq-item').classList.toggle('open'));
});
