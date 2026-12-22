// ============================================================
  // Ядро: число → слова (RU / EN / ES)
  // ============================================================

  // ---------- RU ----------
  const ONES_M = ['','один','два','три','четыре','пять','шесть','семь','восемь','девять',
    'десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать',
    'шестнадцать','семнадцать','восемнадцать','девятнадцать'];

  const ONES_F = ['','одна','две','три','четыре','пять','шесть','семь','восемь','девять',
    'десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать',
    'шестнадцать','семнадцать','восемнадцать','девятнадцать'];

  const TENS = ['','','двадцать','тридцать','сорок','пятьдесят','шестьдесят','семьдесят','восемьдесят','девяносто'];
  const HUNDREDS = ['','сто','двести','триста','четыреста','пятьсот','шестьсот','семьсот','восемьсот','девятьсот'];

  // [именительный ед, родительный ед, родительный мн, род(м/ж)]
  const GROUPS = [
    ['', '', '', 'm'],
    ['тысяча', 'тысячи', 'тысяч', 'f'],
    ['миллион', 'миллиона', 'миллионов', 'm'],
    ['миллиард', 'миллиарда', 'миллиардов', 'm'],
    ['триллион', 'триллиона', 'триллионов', 'm'],
    ['квадриллион', 'квадриллиона', 'квадриллионов', 'm'],
  ];

  function plural(n, one, two, five) {
    n = Math.abs(n) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return five;
    if (n1 === 1) return one;
    if (n1 >= 2 && n1 <= 4) return two;
    return five;
  }

  function threeDigits(n, gender) {
    const parts = [];
    const h = Math.floor(n / 100);
    const rest = n % 100;
    const t = Math.floor(rest / 10);
    const o = rest % 10;

    if (h) parts.push(HUNDREDS[h]);

    if (rest < 20) {
      if (rest > 0) parts.push(gender === 'f' ? ONES_F[rest] : ONES_M[rest]);
    } else {
      if (t) parts.push(TENS[t]);
      if (o) parts.push(gender === 'f' ? ONES_F[o] : ONES_M[o]);
    }

    return parts.join(' ');
  }

  function intToWords(n, gender = 'm') {
    if (n === 0) return gender === 'f' ? 'ноль' : 'ноль';

    const parts = [];
    let groupIdx = 0;
    const chunks = [];

    while (n > 0) {
      chunks.push(n % 1000);
      n = Math.floor(n / 1000);
    }

    for (let i = chunks.length - 1; i >= 0; i--) {
      const chunk = chunks[i];
      if (chunk === 0) { groupIdx++; continue; }

      const group = GROUPS[i];
      const g = i === 0 ? gender : group[3];
      const words = threeDigits(chunk, g);
      const lastTwo = chunk % 100;
      const last = chunk % 10;

      let groupName = '';
      if (i > 0) {
        if (lastTwo > 10 && lastTwo < 20) groupName = group[2];
        else if (last === 1) groupName = group[0];
        else if (last >= 2 && last <= 4) groupName = group[1];
        else groupName = group[2];
      }

      parts.push([words, groupName].filter(Boolean).join(' '));
    }

    return parts.join(' ');
  }

  function numberToWordsRU(numStr, mode) {
    numStr = numStr.trim().replace(/\s/g, '').replace(',', '.');
    const negative = numStr.startsWith('-');
    if (negative) numStr = numStr.slice(1);

    if (!/^\d+(\.\d+)?$/.test(numStr)) return null;

    const [intPart, fracPart = ''] = numStr.split('.');
    const intNum = parseInt(intPart, 10);

    if (mode === 'number') {
      let result = '';
      if (intNum === 0 && !fracPart) {
        result = 'Ноль';
      } else {
        result = intNum === 0 ? '' : capitalize(intToWords(intNum));
      }

      if (fracPart) {
        const fracNum = parseInt(fracPart, 10);
        const denominator = Math.pow(10, fracPart.length);
        const denomWords = {
          10: ['десятая','десятых','десятых'],
          100: ['сотая','сотых','сотых'],
          1000: ['тысячная','тысячных','тысячных'],
          10000: ['десятитысячная','десятитысячных','десятитысячных'],
        };
        const denom = denomWords[denominator] || null;
        if (result) result += ' целых ';
        else result = 'Ноль целых ';
        result += intToWords(fracNum, 'f') + ' ';
        result += denom ? plural(fracNum, denom[0], denom[1], denom[2]) : '/' + denominator;
      }

      return (negative ? 'Минус ' : '') + result.trim();
    }

    if (mode === 'rub' || mode === 'rub-words') {
      const kopStr = fracPart ? fracPart.padEnd(2,'0').slice(0,2) : '00';
      const kop = parseInt(kopStr, 10);

      const rubWords = intNum === 0
        ? 'Ноль'
        : capitalize((negative ? 'минус ' : '') + intToWords(intNum, 'm'));

      const rubForm = plural(intNum, 'рубль', 'рубля', 'рублей');
      const kopForm = plural(kop, 'копейка', 'копейки', 'копеек');
      const kopWords = kop === 0 ? 'ноль' : intToWords(kop, 'f');

      if (mode === 'rub') {
        return `${rubWords} ${rubForm} ${kopStr} ${kopForm}`;
      } else {
        return `${rubWords} ${rubForm} ${capitalize(kopWords)} ${kopForm}`;
      }
    }

    return null;
  }

  // ---------- EN ----------
  const ONES_EN = ['','one','two','three','four','five','six','seven','eight','nine',
    'ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const TENS_EN = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const GROUPS_EN = ['','thousand','million','billion','trillion','quadrillion'];

  function threeDigitsEN(n) {
    const parts = [];
    const h = Math.floor(n / 100);
    const rest = n % 100;
    if (h) parts.push(ONES_EN[h] + ' hundred');
    if (rest > 0) {
      if (rest < 20) parts.push(ONES_EN[rest]);
      else {
        const t = Math.floor(rest / 10);
        const o = rest % 10;
        parts.push(TENS_EN[t] + (o ? '-' + ONES_EN[o] : ''));
      }
    }
    return parts.join(' ');
  }

  function intToWordsEN(n) {
    if (n === 0) return 'zero';
    const chunks = [];
    while (n > 0) { chunks.push(n % 1000); n = Math.floor(n / 1000); }
    const parts = [];
    for (let i = chunks.length - 1; i >= 0; i--) {
      const c = chunks[i];
      if (c === 0) continue;
      const words = threeDigitsEN(c);
      parts.push(GROUPS_EN[i] ? words + ' ' + GROUPS_EN[i] : words);
    }
    return parts.join(' ');
  }

  function numberToWordsEN(numStr, mode) {
    numStr = numStr.trim().replace(/\s/g, '').replace(',', '.');
    const negative = numStr.startsWith('-');
    if (negative) numStr = numStr.slice(1);

    if (!/^\d+(\.\d+)?$/.test(numStr)) return null;

    const [intPart, fracPart = ''] = numStr.split('.');
    const intNum = parseInt(intPart, 10);

    if (mode === 'number') {
      let result = '';
      if (intNum === 0 && !fracPart) {
        result = 'Zero';
      } else {
        result = intNum === 0 ? '' : capitalize(intToWordsEN(intNum));
      }

      if (fracPart) {
        const digitWords = fracPart.split('').map(d => d === '0' ? 'zero' : ONES_EN[parseInt(d, 10)]).join(' ');
        result = result ? result + ' point ' + digitWords : 'Zero point ' + digitWords;
      }

      return (negative ? 'Minus ' : '') + result.trim();
    }

    if (mode === 'rub' || mode === 'rub-words') {
      const centStr = fracPart ? fracPart.padEnd(2,'0').slice(0,2) : '00';
      const cent = parseInt(centStr, 10);

      const dollarWords = intNum === 0
        ? 'Zero'
        : capitalize((negative ? 'minus ' : '') + intToWordsEN(intNum));

      const dollarForm = intNum === 1 ? 'dollar' : 'dollars';
      const centForm = cent === 1 ? 'cent' : 'cents';
      const centWords = cent === 0 ? 'zero' : intToWordsEN(cent);

      if (mode === 'rub') {
        return `${dollarWords} ${dollarForm} and ${centStr} ${centForm}`;
      } else {
        return `${dollarWords} ${dollarForm} and ${capitalize(centWords)} ${centForm}`;
      }
    }

    return null;
  }

  // ---------- ES ----------
  const ONES_ES = ['','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve',
    'diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve'];
  const TENS20_ES = ['veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
  const TENS_ES = ['','','veinte','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'];
  const HUNDREDS_ES = ['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];

  function threeDigitsES(n) {
    const parts = [];
    const h = Math.floor(n / 100);
    const rest = n % 100;

    if (h === 1 && rest === 0) parts.push('cien');
    else if (h) parts.push(HUNDREDS_ES[h]);

    if (rest > 0) {
      if (rest < 20) parts.push(ONES_ES[rest]);
      else if (rest < 30) parts.push(TENS20_ES[rest - 20]);
      else {
        const t = Math.floor(rest / 10);
        const o = rest % 10;
        parts.push(TENS_ES[t] + (o ? ' y ' + ONES_ES[o] : ''));
      }
    }
    return parts.join(' ');
  }

  function apocopeES(words) {
    if (/veintiuno$/.test(words)) return words.replace(/veintiuno$/, 'veintiún');
    return words.replace(/\buno$/, 'un');
  }

  function intToWordsES(n) {
    if (n === 0) return 'cero';
    const chunks = [];
    let x = n;
    while (x > 0) { chunks.push(x % 1000); x = Math.floor(x / 1000); }

    const GROUP_NAMES = ['', 'mil', 'millón|millones', 'mil millones', 'billón|billones', 'mil billones'];
    const parts = [];
    for (let i = chunks.length - 1; i >= 0; i--) {
      const c = chunks[i];
      if (c === 0) continue;

      if (i === 0) { parts.push(threeDigitsES(c)); continue; }

      const gname = GROUP_NAMES[i];
      if (gname === 'mil' || gname === 'mil millones' || gname === 'mil billones') {
        if (c === 1) parts.push(gname);
        else parts.push(apocopeES(threeDigitsES(c)) + ' ' + gname);
      } else {
        const [sing, plur] = gname.split('|');
        if (c === 1) parts.push('un ' + sing);
        else parts.push(apocopeES(threeDigitsES(c)) + ' ' + plur);
      }
    }
    return parts.join(' ');
  }

  function numberToWordsES(numStr, mode) {
    numStr = numStr.trim().replace(/\s/g, '').replace(',', '.');
    const negative = numStr.startsWith('-');
    if (negative) numStr = numStr.slice(1);

    if (!/^\d+(\.\d+)?$/.test(numStr)) return null;

    const [intPart, fracPart = ''] = numStr.split('.');
    const intNum = parseInt(intPart, 10);

    if (mode === 'number') {
      let result = '';
      if (intNum === 0 && !fracPart) {
        result = 'Cero';
      } else {
        result = intNum === 0 ? '' : capitalize(intToWordsES(intNum));
      }

      if (fracPart) {
        const digitWords = fracPart.split('').map(d => d === '0' ? 'cero' : ONES_ES[parseInt(d, 10)]).join(' ');
        result = result ? result + ' coma ' + digitWords : 'Cero coma ' + digitWords;
      }

      return (negative ? 'Menos ' : '') + result.trim();
    }

    if (mode === 'rub' || mode === 'rub-words') {
      const centStr = fracPart ? fracPart.padEnd(2,'0').slice(0,2) : '00';
      const cent = parseInt(centStr, 10);

      const euroWords = intNum === 0
        ? 'Cero'
        : capitalize((negative ? 'menos ' : '') + intToWordsES(intNum));

      const euroForm = intNum === 1 ? 'euro' : 'euros';
      const centForm = cent === 1 ? 'céntimo' : 'céntimos';
      const centWords = cent === 0 ? 'cero' : intToWordsES(cent);

      if (mode === 'rub') {
        return `${euroWords} ${euroForm} con ${centStr} ${centForm}`;
      } else {
        return `${euroWords} ${euroForm} con ${capitalize(centWords)} ${centForm}`;
      }
    }

    return null;
  }

  // ---------- UK ----------
  const ONES_M_UK = ['','один','два','три','чотири','п’ять','шість','сім','вісім','дев’ять',
    'десять','одинадцять','дванадцять','тринадцять','чотирнадцять','п’ятнадцять',
    'шістнадцять','сімнадцять','вісімнадцять','дев’ятнадцять'];
  const ONES_F_UK = ['','одна','дві','три','чотири','п’ять','шість','сім','вісім','дев’ять',
    'десять','одинадцять','дванадцять','тринадцять','чотирнадцять','п’ятнадцять',
    'шістнадцять','сімнадцять','вісімнадцять','дев’ятнадцять'];
  const TENS_UK = ['','','двадцять','тридцять','сорок','п’ятдесят','шістдесят','сімдесят','вісімдесят','дев’яносто'];
  const HUNDREDS_UK = ['','сто','двісті','триста','чотириста','п’ятсот','шістсот','сімсот','вісімсот','дев’ятсот'];
  const GROUPS_UK = [
    ['', '', '', 'm'],
    ['тисяча', 'тисячі', 'тисяч', 'f'],
    ['мільйон', 'мільйони', 'мільйонів', 'm'],
    ['мільярд', 'мільярди', 'мільярдів', 'm'],
    ['трильйон', 'трильйони', 'трильйонів', 'm'],
    ['квадрильйон', 'квадрильйони', 'квадрильйонів', 'm'],
  ];

  function threeDigitsUK(n, gender) {
    const parts = [];
    const h = Math.floor(n / 100);
    const rest = n % 100;
    const t = Math.floor(rest / 10);
    const o = rest % 10;
    const ones = gender === 'f' ? ONES_F_UK : ONES_M_UK;
    if (h) parts.push(HUNDREDS_UK[h]);
    if (rest < 20) {
      if (rest > 0) parts.push(ones[rest]);
    } else {
      if (t) parts.push(TENS_UK[t]);
      if (o) parts.push(ones[o]);
    }
    return parts.join(' ');
  }

  function intToWordsUK(n, gender = 'm') {
    if (n === 0) return 'нуль';
    const chunks = [];
    while (n > 0) { chunks.push(n % 1000); n = Math.floor(n / 1000); }
    const parts = [];
    for (let i = chunks.length - 1; i >= 0; i--) {
      const chunk = chunks[i];
      if (chunk === 0) continue;
      const group = GROUPS_UK[i];
      const words = threeDigitsUK(chunk, i === 0 ? gender : group[3]);
      let groupName = '';
      if (i > 0) groupName = plural(chunk, group[0], group[1], group[2]);
      parts.push([words, groupName].filter(Boolean).join(' '));
    }
    return parts.join(' ');
  }

  function numberToWordsUK(numStr, mode) {
    numStr = numStr.trim().replace(/\s/g, '').replace(',', '.');
    const negative = numStr.startsWith('-');
    if (negative) numStr = numStr.slice(1);
    if (!/^\d+(\.\d+)?$/.test(numStr)) return null;

    const [intPart, fracPart = ''] = numStr.split('.');
    const intNum = parseInt(intPart, 10);

    if (mode === 'number') {
      let result = '';
      if (intNum === 0 && !fracPart) {
        result = 'Нуль';
      } else {
        result = intNum === 0 ? '' : capitalize(intToWordsUK(intNum, fracPart ? 'f' : 'm'));
      }
      if (fracPart) {
        const fracNum = parseInt(fracPart, 10);
        const denominator = Math.pow(10, fracPart.length);
        const denomWords = {
          10: ['десята','десяті','десятих'],
          100: ['сота','соті','сотих'],
          1000: ['тисячна','тисячні','тисячних'],
          10000: ['десятитисячна','десятитисячні','десятитисячних'],
        };
        const denom = denomWords[denominator] || null;
        if (result) result += ' цілих ';
        else result = 'Нуль цілих ';
        result += intToWordsUK(fracNum, 'f') + ' ';
        result += denom ? plural(fracNum, denom[0], denom[1], denom[2]) : '/' + denominator;
      }
      return (negative ? 'Мінус ' : '') + result.trim();
    }

    if (mode === 'rub' || mode === 'rub-words') {
      const kopStr = fracPart ? fracPart.padEnd(2,'0').slice(0,2) : '00';
      const kop = parseInt(kopStr, 10);
      const uahWords = intNum === 0
        ? 'Нуль'
        : capitalize((negative ? 'мінус ' : '') + intToWordsUK(intNum, 'f'));
      const uahForm = plural(intNum, 'гривня', 'гривні', 'гривень');
      const kopForm = plural(kop, 'копійка', 'копійки', 'копійок');
      const kopWords = kop === 0 ? 'нуль' : intToWordsUK(kop, 'f');
      if (mode === 'rub') return `${uahWords} ${uahForm} ${kopStr} ${kopForm}`;
      return `${uahWords} ${uahForm} ${capitalize(kopWords)} ${kopForm}`;
    }
    return null;
  }

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function numberToWords(numStr, mode) {
    if (L_NTW === 'en') return numberToWordsEN(numStr, mode);
    if (L_NTW === 'es') return numberToWordsES(numStr, mode);
    if (L_NTW === 'uk') return numberToWordsUK(numStr, mode);
    return numberToWordsRU(numStr, mode);
  }

  // ============================================================
  // Переводы интерфейса
  // ============================================================
  const T_NTW = {
    ru: {
      invalidNumber: '⚠ Введите корректное число',
      copied: 'Скопировано!',
      copyBtn: 'Копировать',
      copiedBtn: '✓ Скопировано',
      examples: [
        { num: '0', label: 'Ноль' },
        { num: '1', label: 'Один' },
        { num: '21', label: 'Двадцать один' },
        { num: '100', label: 'Сто' },
        { num: '1000', label: 'Одна тысяча' },
        { num: '1234.56', label: 'С копейками' },
        { num: '999999', label: 'Почти миллион' },
        { num: '1000000', label: 'Миллион' },
        { num: '1500000.99', label: '1.5 млн с копейками' },
        { num: '-42', label: 'Отрицательное' },
      ],
    },
    en: {
      invalidNumber: '⚠ Enter a valid number',
      copied: 'Copied!',
      copyBtn: 'Copy',
      copiedBtn: '✓ Copied',
      examples: [
        { num: '0', label: 'Zero' },
        { num: '1', label: 'One' },
        { num: '21', label: 'Twenty-one' },
        { num: '100', label: 'One hundred' },
        { num: '1000', label: 'One thousand' },
        { num: '1234.56', label: 'With cents' },
        { num: '999999', label: 'Almost a million' },
        { num: '1000000', label: 'One million' },
        { num: '1500000.99', label: '1.5M with cents' },
        { num: '-42', label: 'Negative' },
      ],
    },
    es: {
      invalidNumber: '⚠ Introduce un número válido',
      copied: '¡Copiado!',
      copyBtn: 'Copiar',
      copiedBtn: '✓ Copiado',
      examples: [
        { num: '0', label: 'Cero' },
        { num: '1', label: 'Uno' },
        { num: '21', label: 'Veintiuno' },
        { num: '100', label: 'Cien' },
        { num: '1000', label: 'Mil' },
        { num: '1234.56', label: 'Con céntimos' },
        { num: '999999', label: 'Casi un millón' },
        { num: '1000000', label: 'Un millón' },
        { num: '1500000.99', label: '1.5 M con céntimos' },
        { num: '-42', label: 'Negativo' },
      ],
    },
    uk: {
      invalidNumber: '⚠ Введіть коректне число',
      copied: 'Скопійовано!',
      copyBtn: 'Копіювати',
      copiedBtn: '✓ Скопійовано',
      examples: [
        { num: '0', label: 'Нуль' },
        { num: '1', label: 'Один' },
        { num: '21', label: 'Двадцять один' },
        { num: '100', label: 'Сто' },
        { num: '1000', label: 'Одна тисяча' },
        { num: '1234.56', label: 'З копійками' },
        { num: '999999', label: 'Майже мільйон' },
        { num: '1000000', label: 'Мільйон' },
        { num: '1500000.99', label: '1.5 млн з копійками' },
        { num: '-42', label: 'Від’ємне' },
      ],
    },
  };
  const L_NTW = (typeof SOLVLY_LANG !== 'undefined' && T_NTW[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_ntw(key) {
    const v = T_NTW[L_NTW][key];
    return v !== undefined ? v : T_NTW.ru[key];
  }

  // ============================================================
  // DOM
  // ============================================================

  const numInput     = document.getElementById('num-input');
  const resultWrap   = document.getElementById('ntw-result-wrap');
  const resultText   = document.getElementById('ntw-result-text');
  const resultCap    = document.getElementById('ntw-result-capital');
  const errorEl      = document.getElementById('ntw-error');
  const copyBtn      = document.getElementById('ntw-copy');
  const toast        = document.getElementById('toast');

  function getMode() {
    return document.querySelector('input[name="mode"]:checked').value;
  }

  function update() {
    const val = numInput.value.trim();
    errorEl.style.display = 'none';

    if (!val) {
      resultWrap.style.display = 'none';
      return;
    }

    const result = numberToWords(val, getMode());

    if (result === null) {
      resultWrap.style.display = 'none';
      errorEl.style.display = 'block';
      errorEl.textContent = t_ntw('invalidNumber');
      return;
    }

    resultText.textContent = result;

    const withCap = capitalize(result);
    if (withCap !== result) {
      resultCap.textContent = withCap;
      resultCap.style.display = 'block';
    } else {
      resultCap.style.display = 'none';
    }

    resultWrap.style.display = 'block';
  }

  numInput.addEventListener('input', update);
  document.querySelectorAll('input[name="mode"]').forEach(r => r.addEventListener('change', update));

  copyBtn.addEventListener('click', () => {
    const text = resultText.textContent;
    navigator.clipboard.writeText(text).then(() => showToast(t_ntw('copied'))).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
      showToast(t_ntw('copied'));
    });
    copyBtn.textContent = t_ntw('copiedBtn');
    copyBtn.classList.add('copied');
    setTimeout(() => { copyBtn.textContent = t_ntw('copyBtn'); copyBtn.classList.remove('copied'); }, 2000);
  });

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  }

  // Примеры
  const EXAMPLES = t_ntw('examples');

  const examplesEl = document.getElementById('ntw-examples');
  examplesEl.innerHTML = EXAMPLES.map(e =>
    `<button class="ntw-example-btn" data-num="${e.num}">${e.num} <span>${e.label}</span></button>`
  ).join('');

  examplesEl.querySelectorAll('.ntw-example-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      numInput.value = btn.dataset.num;
      update();
      numInput.focus();
    });
  });

  // FAQ handled via onclick in HTML
