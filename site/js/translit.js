// ============================================================
// Таблицы транслитерации
// ============================================================

const MAPS = {

  // Чтение — понятный транслит для русскоязычного читателя
  read: {
    'а':'a',  'б':'b',  'в':'v',  'г':'g',  'д':'d',
    'е':'e',  'ё':'yo', 'ж':'zh', 'з':'z',  'и':'i',
    'й':'y',  'к':'k',  'л':'l',  'м':'m',  'н':'n',
    'о':'o',  'п':'p',  'р':'r',  'с':'s',  'т':'t',
    'у':'u',  'ф':'f',  'х':'kh', 'ц':'ts', 'ч':'ch',
    'ш':'sh', 'щ':'sch','ъ':'',   'ы':'y',  'ь':'',
    'э':'e',  'ю':'yu', 'я':'ya',
    'А':'A',  'Б':'B',  'В':'V',  'Г':'G',  'Д':'D',
    'Е':'E',  'Ё':'Yo', 'Ж':'Zh', 'З':'Z',  'И':'I',
    'Й':'Y',  'К':'K',  'Л':'L',  'М':'M',  'Н':'N',
    'О':'O',  'П':'P',  'Р':'R',  'С':'S',  'Т':'T',
    'У':'U',  'Ф':'F',  'Х':'Kh', 'Ц':'Ts', 'Ч':'Ch',
    'Ш':'Sh', 'Щ':'Sch','Ъ':'',   'Ы':'Y',  'Ь':'',
    'Э':'E',  'Ю':'Yu', 'Я':'Ya',
  },

  // ГОСТ Р 52535.1-2006
  gost: {
    'а':'a',  'б':'b',  'в':'v',  'г':'g',  'д':'d',
    'е':'e',  'ё':'e',  'ж':'zh', 'з':'z',  'и':'i',
    'й':'i',  'к':'k',  'л':'l',  'м':'m',  'н':'n',
    'о':'o',  'п':'p',  'р':'r',  'с':'s',  'т':'t',
    'у':'u',  'ф':'f',  'х':'kh', 'ц':'ts', 'ч':'ch',
    'ш':'sh', 'щ':'shch','ъ':'ie','ы':'y',  'ь':'',
    'э':'e',  'ю':'iu', 'я':'ia',
    'А':'A',  'Б':'B',  'В':'V',  'Г':'G',  'Д':'D',
    'Е':'E',  'Ё':'E',  'Ж':'Zh', 'З':'Z',  'И':'I',
    'Й':'I',  'К':'K',  'Л':'L',  'М':'M',  'Н':'N',
    'О':'O',  'П':'P',  'Р':'R',  'С':'S',  'Т':'T',
    'У':'U',  'Ф':'F',  'Х':'Kh', 'Ц':'Ts', 'Ч':'Ch',
    'Ш':'Sh', 'Щ':'Shch','Ъ':'Ie','Ы':'Y',  'Ь':'',
    'Э':'E',  'Ю':'Iu', 'Я':'Ia',
  },

  // Поиск URL — slug для ЧПУ (Яндекс / Google), нижний регистр, пробел → дефис
  url: {
    'а':'a',  'б':'b',  'в':'v',  'г':'g',  'д':'d',
    'е':'e',  'ё':'yo', 'ж':'zh', 'з':'z',  'и':'i',
    'й':'j',  'к':'k',  'л':'l',  'м':'m',  'н':'n',
    'о':'o',  'п':'p',  'р':'r',  'с':'s',  'т':'t',
    'у':'u',  'ф':'f',  'х':'x',  'ц':'cz', 'ч':'ch',
    'ш':'sh', 'щ':'shh','ъ':'',   'ы':'y',  'ь':'',
    'э':'e',  'ю':'yu', 'я':'ya',
    'А':'a',  'Б':'b',  'В':'v',  'Г':'g',  'Д':'d',
    'Е':'e',  'Ё':'yo', 'Ж':'zh', 'З':'z',  'И':'i',
    'Й':'j',  'К':'k',  'Л':'l',  'М':'m',  'Н':'n',
    'О':'o',  'П':'p',  'Р':'r',  'С':'s',  'Т':'t',
    'У':'u',  'Ф':'f',  'Х':'x',  'Ц':'cz', 'Ч':'ch',
    'Ш':'sh', 'Щ':'shh','Ъ':'',   'Ы':'y',  'Ь':'',
    'Э':'e',  'Ю':'yu', 'Я':'ya',
  },

  // ABC — международный стандарт (близко к ISO 9)
  abc: {
    'а':'a',  'б':'b',  'в':'v',  'г':'g',  'д':'d',
    'е':'e',  'ё':'jo', 'ж':'z',  'з':'z',  'и':'i',
    'й':'j',  'к':'k',  'л':'l',  'м':'m',  'н':'n',
    'о':'o',  'п':'p',  'р':'r',  'с':'s',  'т':'t',
    'у':'u',  'ф':'f',  'х':'h',  'ц':'c',  'ч':'c',
    'ш':'s',  'щ':'s',  'ъ':'',   'ы':'y',  'ь':'',
    'э':'e',  'ю':'ju', 'я':'ja',
    'А':'A',  'Б':'B',  'В':'V',  'Г':'G',  'Д':'D',
    'Е':'E',  'Ё':'Jo', 'Ж':'Z',  'З':'Z',  'И':'I',
    'Й':'J',  'К':'K',  'Л':'L',  'М':'M',  'Н':'N',
    'О':'O',  'П':'P',  'Р':'R',  'С':'S',  'Т':'T',
    'У':'U',  'Ф':'F',  'Х':'H',  'Ц':'C',  'Ч':'C',
    'Ш':'S',  'Щ':'S',  'Ъ':'',   'Ы':'Y',  'Ь':'',
    'Э':'E',  'Ю':'Ju', 'Я':'Ja',
  },
};

const T_TL = {
  ru: {
    hints: {
      read: 'Удобочитаемый транслит для имён и текста',
      gost: 'ГОСТ Р 52535.1-2006 — для загранпаспортов и официальных документов',
      url:  'ЧПУ для Яндекса и Google — пробелы заменяются дефисами',
      abc:  'Международный стандарт, близкий к ISO 9',
    },
    copied: 'Скопировано!',
    charWord: (n) => n === 1 ? 'символ' : n < 5 ? 'символа' : 'символов',
  },
  en: {
    hints: {
      read: 'Readable transliteration for names and text',
      gost: 'GOST R 52535.1-2006 — for passports and official documents',
      url:  'SEO-friendly slug for Yandex and Google — spaces become hyphens',
      abc:  'International standard, close to ISO 9',
    },
    copied: 'Copied!',
    charWord: (n) => n === 1 ? 'character' : 'characters',
  },
  es: {
    hints: {
      read: 'Transliteración legible para nombres y texto',
      gost: 'GOST R 52535.1-2006 — para pasaportes y documentos oficiales',
      url:  'Slug amigable para Yandex y Google — los espacios se convierten en guiones',
      abc:  'Estándar internacional, cercano a ISO 9',
    },
    copied: '¡Copiado!',
    charWord: (n) => n === 1 ? 'carácter' : 'caracteres',
  },
    uk: {
    hints: {
      read: 'Зручна для читання транслітерація для імен і тексту',
      gost: 'Постанова КМУ № 55 (2010) — для закордонних паспортів та офіційних документів',
      url:  'ЧПУ для Google — пробіли замінюються дефісами',
      abc:  'Спрощена латиниця без діакритики, близька до ISO 9',
    },
    copied: 'Скопійовано!',
    charWord: (n) => n === 1 ? 'символ' : n < 5 ? 'символи' : 'символів',
  },
};
const L_TL = (typeof SOLVLY_LANG !== 'undefined' && T_TL[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_tl(key) {
  const v = T_TL[L_TL][key];
  return v !== undefined ? v : T_TL.ru[key];
}
const ALGO_HINTS = t_tl('hints');


// ---- Українська транслітерація (uk) ----
const UK_BASE = {
  'а':'a','б':'b','в':'v','г':'h','ґ':'g','д':'d','е':'e','ж':'zh','з':'z','и':'y','і':'i',
  'к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f',
  'х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'shch','ь':'','ъ':'','ы':'y','э':'e','ё':'yo'
};
const UK_YOT = { 'є':'ye','ї':'yi','й':'y','ю':'yu','я':'ya' };
const UK_YOT_MID = { 'є':'ie','ї':'i','й':'i','ю':'iu','я':'ia' };
const UK_ABC = { 'г':'h','ґ':'g','є':'je','ж':'z','и':'y','і':'i','ї':'ji','й':'j','х':'h','ц':'c','ч':'c','ш':'s','щ':'s','ю':'ju','я':'ja' };
const UK_READ_MID = { 'є':'ie','ї':'i','й':'y','ю':'yu','я':'ya' };
function _ukIsLetter(c) { return /[а-щьюяіїєґ’ʼ'`]/i.test(c || ''); }
function translitUk(text, algo) {
  if (algo === 'gost') text = text.replace(/зг/g, 'zgh').replace(/Зг/g, 'Zgh').replace(/ЗГ/g, 'ZGH');
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (/['’ʼ`]/.test(ch)) continue;
    const lower = ch.toLowerCase();
    const isUp = ch !== lower;
    let v;
    if (UK_YOT[lower] !== undefined) {
      if (algo === 'gost') v = _ukIsLetter(text[i - 1]) ? UK_YOT_MID[lower] : UK_YOT[lower];
      else if (algo === 'abc') v = UK_ABC[lower];
      else v = _ukIsLetter(text[i - 1]) ? UK_READ_MID[lower] : UK_YOT[lower];
    } else if (algo === 'abc' && UK_ABC[lower] !== undefined) {
      v = UK_ABC[lower];
    } else if (UK_BASE[lower] !== undefined) {
      v = UK_BASE[lower];
    } else {
      out += ch;
      continue;
    }
    if (algo === 'url') v = v.toLowerCase();
    else if (isUp && v) v = v[0].toUpperCase() + v.slice(1);
    out += v;
  }
  if (algo === 'url') {
    out = out.replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
  }
  return out;
}

function transliterate(text, algo) {
  if (typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk') return translitUk(text, algo);
  const map = MAPS[algo];
  let result = text.split('').map(ch => {
    return map[ch] !== undefined ? map[ch] : ch;
  }).join('');

  // Для URL: заменяем пробелы на дефисы, убираем лишние символы
  if (algo === 'url') {
    result = result
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9\-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  return result;
}

// ============================================================
// DOM
// ============================================================

const inputRus  = document.getElementById('input-rus');
const inputLat  = document.getElementById('input-lat');
const btnToLat  = document.getElementById('btn-to-lat');
const btnClear  = document.getElementById('btn-clear');
const copyRus   = document.getElementById('copy-rus');
const copyLat   = document.getElementById('copy-lat');
const countRus  = document.getElementById('count-rus');
const countLat  = document.getElementById('count-lat');
const algoSelect= document.getElementById('algo-select');
const algoHint  = document.getElementById('algo-hint');
const toast     = document.getElementById('toast');

function getAlgo() { return algoSelect.value; }

function convert() {
  const result = transliterate(inputRus.value, getAlgo());
  inputLat.value = result;
  updateCount(inputLat, countLat);
}

// Convert on button click
btnToLat.addEventListener('click', convert);

// Auto-convert on input
inputRus.addEventListener('input', () => {
  updateCount(inputRus, countRus);
  convert();
});

// Re-convert when algorithm changes
algoSelect.addEventListener('change', () => {
  algoHint.textContent = ALGO_HINTS[getAlgo()];
  convert();
});

// Clear
btnClear.addEventListener('click', () => {
  inputRus.value = '';
  inputLat.value = '';
  updateCount(inputRus, countRus);
  updateCount(inputLat, countLat);
  inputRus.focus();
});

// Copy
function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast(t_tl('copied'))).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(t_tl('copied'));
  });
}

copyRus.addEventListener('click', () => copyText(inputRus.value));
copyLat.addEventListener('click', () => copyText(inputLat.value));

// Char counter
function updateCount(el, countEl) {
  const n = el.value.length;
  countEl.textContent = n + ' ' + t_tl('charWord')(n);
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
    q.closest('.faq-item').classList.toggle('open');
  });
});
