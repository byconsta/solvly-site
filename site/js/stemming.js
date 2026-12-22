const T_ST = {
  ru: { notEnough: 'Недостаточно русских слов для анализа', locale: 'ru' },
  en: { notEnough: 'Not enough Russian words to analyze', locale: 'en' },
  es: { notEnough: 'No hay suficientes palabras rusas para analizar', locale: 'es' },
    uk: { notEnough: 'Недостатньо українських слів для аналізу', locale: 'uk' },
};
const L_ST = (typeof SOLVLY_LANG !== 'undefined' && T_ST[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_st(key) {
  const v = T_ST[L_ST][key];
  return v !== undefined ? v : T_ST.ru[key];
}

// ============================================================
// Стеммер Портера для русского языка
// Адаптация алгоритма: http://snowball.tartarus.org/algorithms/russian/
// ============================================================

const VOWELS = 'аеиоуыьэюя';

function isVowel(ch) {
  return VOWELS.includes(ch.toLowerCase());
}

function findRV(word) {
  // RV: область после первой гласной
  for (let i = 0; i < word.length; i++) {
    if (isVowel(word[i])) return i + 1;
  }
  return word.length;
}

function findR1(word) {
  // R1: область после первой гласной, за которой следует согласная
  for (let i = 0; i < word.length - 1; i++) {
    if (isVowel(word[i]) && !isVowel(word[i + 1])) return i + 2;
  }
  return word.length;
}

function findR2(word) {
  const r1 = findR1(word);
  const sub = word.slice(r1);
  for (let i = 0; i < sub.length - 1; i++) {
    if (isVowel(sub[i]) && !isVowel(sub[i + 1])) return r1 + i + 2;
  }
  return word.length;
}

function removeEnding(word, region, suffixes) {
  for (const suf of suffixes.sort((a, b) => b.length - a.length)) {
    if (word.endsWith(suf) && word.length - suf.length >= region) {
      return word.slice(0, word.length - suf.length);
    }
  }
  return null;
}


// ---- Спрощений стемер для української (uk): правила відсікання закінчень і суфіксів, без словника ----
const IS_UK_ST = (typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk');
const UK_ENDINGS = [...new Set([
  'ування','ювання','ському','ського','ськими','ськiй','ськими','ською','ських','ським','ська','ське','ські','ський','ську',
  'ності','ність','ннями','ення','ання','іння','ття','ами','ями','ові','еві','єві','ому','ого','ими','ній','нім',
  'ами','ами','ою','ею','єю','ій','ої','их','им','ім','ів','їв','ам','ям','ом','ем','єм','ою',
  'ить','ать','ять','уть','ють','ємо','имо','ємо','ете','єте','ите','ати','яти','ити','іти','ути','ють','ала','ила','ули','али','или','яли',
  'ше','ий','ій','ої','ою','ую','юю','ая','яя','ов','ев','єв','ий',
  'а','я','е','є','и','і','ї','о','у','ю','ь'
])].sort((a, b) => b.length - a.length);
const UK_DERIV = ['ість','ості','остей','ство','цтво','ник','ниц','ськ','цьк','ач','ун','ок','ик'];
function stemUk(word) {
  word = word.toLowerCase().replace(/[’ʼ'`]/g, '');
  if (word.length <= 3) return word;
  for (const suf of UK_ENDINGS) {
    if (word.endsWith(suf) && word.length - suf.length >= 3) { word = word.slice(0, word.length - suf.length); break; }
  }
  for (const suf of UK_DERIV) {
    if (word.endsWith(suf) && word.length - suf.length >= 4) { word = word.slice(0, word.length - suf.length); break; }
  }
  if (word.endsWith('нн')) word = word.slice(0, -1);
  if (word.endsWith('ь')) word = word.slice(0, -1);
  return word;
}

function stemRu(word) {
  if (IS_UK_ST) return stemUk(word);
  word = word.toLowerCase();

  // Замена ё → е
  word = word.replace(/ё/g, 'е');

  const rv = findRV(word);

  // Шаг 1: PERFECTIVE GERUND
  const perfGerund1 = ['вшись','вши','вшись','в'];
  const perfGerund2 = ['ившись','ывшись','ивши','ывши','ив','ыв'];
  let res = null;

  // группа 1 — предшествует а или я
  for (const suf of ['вшись','вши','в']) {
    if (word.endsWith(suf)) {
      const base = word.slice(0, word.length - suf.length);
      if (base.endsWith('а') || base.endsWith('я')) {
        word = base; res = true; break;
      }
    }
  }

  // группа 2
  if (!res) {
    const r = removeEnding(word, rv, perfGerund2);
    if (r !== null) { word = r; res = true; }
  }

  // Шаг 1 alt: REFLEXIVE
  if (!res) {
    for (const suf of ['ться','сь']) {
      if (word.endsWith(suf) && word.length - suf.length >= rv) {
        word = word.slice(0, word.length - suf.length); break;
      }
    }

    // ADJECTIVE
    const adjSuf = ['ими','ыми','ей','ий','ый','ой','ем','им','ым','ом','его','ого','ему','ому','их','ых','ую','юю','ая','яя','ое','ее','ие','ые'];
    const adjRes = removeEnding(word, rv, adjSuf);

    // PARTICIPLE — предшествует ADJECTIVE
    if (adjRes !== null) {
      const partSuf1 = ['ем','нн','вш','ющ','щ'];
      const partSuf2 = ['ивш','ывш','ующ'];
      let partRes = removeEnding(adjRes, rv, partSuf2);
      if (partRes === null) partRes = removeEnding(adjRes, rv, partSuf1);
      word = partRes !== null ? partRes : adjRes;
      res = true;
    }

    // VERB
    if (!res) {
      const verb1 = ['ла','на','ете','йте','ли','й','л','ем','н','ло','но','ет','ют','ны','ть','ешь','нно'];
      const verb2 = ['ила','ыла','ена','ейте','уйте','ите','или','ыли','ей','уй','ил','ыл','им','ым','ен','ило','ыло','ено','ят','ует','уют','ит','ыт','ены','ить','ыть','ишь','ую','ю'];

      // группа 1 — предшествует а или я
      let verbRes = null;
      for (const suf of verb1.sort((a,b) => b.length - a.length)) {
        if (word.endsWith(suf) && word.length - suf.length >= rv) {
          const base = word.slice(0, word.length - suf.length);
          if (base.endsWith('а') || base.endsWith('я')) {
            verbRes = base; break;
          }
        }
      }
      if (verbRes === null) verbRes = removeEnding(word, rv, verb2);
      if (verbRes !== null) { word = verbRes; res = true; }
    }

    // NOUN
    if (!res) {
      const nounSuf = ['а','ев','ов','ие','ье','е','иями','ями','ами','еи','ии','и','ией','ей','ой','ий','й','иям','ям','ием','ем','ам','ом','о','у','ах','иях','ях','ы','ь','ию','ью','ю','ия','ья','я'];
      const r = removeEnding(word, rv, nounSuf);
      if (r !== null) { word = r; res = true; }
    }
  }

  // Шаг 2: убрать и
  if (word.length > rv && word.endsWith('и')) {
    word = word.slice(0, -1);
  }

  // Шаг 3: derivational suffixes в R2
  const r2 = findR2(word);
  for (const suf of ['ость','ост']) {
    if (word.endsWith(suf) && word.length - suf.length >= r2) {
      word = word.slice(0, word.length - suf.length); break;
    }
  }

  // Шаг 4: superlative / double н / soft sign
  for (const suf of ['ейш','ейше']) {
    if (word.endsWith(suf) && word.length - suf.length >= rv) {
      word = word.slice(0, word.length - suf.length); break;
    }
  }
  if (word.endsWith('нн')) word = word.slice(0, -1);
  if (word.endsWith('ь')) word = word.slice(0, -1);

  return word;
}

// ============================================================
// Статистика текста
// ============================================================

function getStats(text) {
  const noSpaces = text.replace(/\s/g, '').length;
  const withSpaces = text.length;
  const words = text.trim() === '' ? [] : text.trim().split(/\s+/);
  const sentences = text.trim() === '' ? 0 : (text.match(/[.!?…]+/g) || []).length || (text.trim() ? 1 : 0);
  return { withSpaces, noSpaces, words: words.length, sentences };
}

function getFrequency(text) {
  const raw = text.toLowerCase().replace(/ё/g, 'е');
  const tokens = raw.match(IS_UK_ST ? /[а-щьюяіїєґ'\u2019\u02bca-z]+/g : /[а-яa-z]+/g) || [];

  // Минимальная длина слова для анализа — 3 символа
  const MIN_LEN = 3;
  const freq = {};
  const stemMap = {}; // stem → [оригинальные формы]

  tokens.forEach(token => {
    if (token.length < MIN_LEN) return;
    // только русские слова
    if (!(IS_UK_ST ? /[а-щьюяіїєґ]/ : /[а-я]/).test(token)) return;

    const stem = stemRu(token);
    if (!freq[stem]) { freq[stem] = 0; stemMap[stem] = new Set(); }
    freq[stem]++;
    stemMap[stem].add(token);
  });

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([stem, count]) => ({
      stem,
      count,
      forms: [...stemMap[stem]].slice(0, 4).join(', '),
    }));
}

// ============================================================
// DOM
// ============================================================

const inputText  = document.getElementById('input-text');
const btnAnalyze = document.getElementById('btn-analyze');
const btnClear   = document.getElementById('btn-clear');
const statsBlock = document.getElementById('stats-block');
const freqBlock  = document.getElementById('freq-block');
const results    = document.getElementById('results');

// счётчики
const elWithSpaces  = document.getElementById('stat-with-spaces');
const elNoSpaces    = document.getElementById('stat-no-spaces');
const elWords       = document.getElementById('stat-words');
const elSentences   = document.getElementById('stat-sentences');

function analyze() {
  const text = inputText.value;
  if (!text.trim()) return;

  // Статистика
  const stats = getStats(text);
  elWithSpaces.textContent = stats.withSpaces.toLocaleString(t_st('locale'));
  elNoSpaces.textContent   = stats.noSpaces.toLocaleString(t_st('locale'));
  elWords.textContent      = stats.words.toLocaleString(t_st('locale'));
  elSentences.textContent  = stats.sentences.toLocaleString(t_st('locale'));

  // Частота
  const freq = getFrequency(text);
  if (freq.length === 0) {
    freqBlock.innerHTML = `<p class="freq-empty">${t_st('notEnough')}</p>`;
  } else {
    const maxCount = freq[0].count;
    freqBlock.innerHTML = freq.map((item, i) => `
      <div class="freq-row">
        <span class="freq-rank">${i + 1}</span>
        <div class="freq-info">
          <div class="freq-top">
            <span class="freq-stem">${item.stem}</span>
            <span class="freq-forms">${item.forms}</span>
          </div>
          <div class="freq-bar-wrap">
            <div class="freq-bar" style="width:${Math.round(item.count / maxCount * 100)}%"></div>
          </div>
        </div>
        <span class="freq-count">${item.count}</span>
      </div>
    `).join('');
  }

  results.style.display = 'block';
}

btnAnalyze.addEventListener('click', analyze);

// Авто-анализ при вводе с дебаунсом
let debounceTimer;
inputText.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(analyze, 400);
});

btnClear.addEventListener('click', () => {
  inputText.value = '';
  results.style.display = 'none';
  inputText.focus();
});

// FAQ
document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => {
    q.closest('.faq-item').classList.toggle('open');
  });
});
