(function () {
  'use strict';

  var pwd       = document.getElementById('pwd');
  var meterFill = document.getElementById('meter-fill');
  var verdict   = document.getElementById('verdict');
  var vText     = document.getElementById('verdict-text');
  var composeEl = document.getElementById('compose');
  var issuesEl  = document.getElementById('issues');

  var L_PS = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_PS = {
    ru: {
      groupLower: 'строчные латинские',
      groupUpper: 'прописные латинские',
      groupDigit: 'цифры',
      groupSymbol: 'спецсимволы',
      groupCyr: 'кириллица',
      tooShort: 'Слишком короткий — меньше 8 символов подбирается почти мгновенно',
      short: 'Короткий — надёжные пароли начинаются от 12 символов',
      oneType: function (label) { return 'Используется только один тип символов (' + label + ')'; },
      commonWord: function (w) { return 'Содержит распространённое слово «' + w + '» — такие пароли есть в любом словаре'; },
      keyboardSeq: function (k) { return 'Содержит последовательность «' + k + '» — подбирается первой'; },
      repeatChar: 'Есть повтор одного символа три раза подряд',
      sequence: 'Есть идущие подряд символы (например abcd или 1234)',
      yearFound: function (y) { return 'Содержит год «' + y + '» — очень частый приём, проверяется в первую очередь'; },
      dateLike: 'Похоже на дату — даты рождения подбираются по спискам',
      digitsAtEnd: 'Цифры только в конце — самый предсказуемый шаблон',
      capitalFirst: 'Заглавная только первая буква — это учитывают при подборе',
      noIssues: 'Типичных слабостей не найдено',
      enterPassword: 'Введите пароль',
      show: 'Показать',
      hide: 'Скрыть',
      levelVeryWeak: 'Очень слабый',
      levelWeak: 'Слабый',
      levelMedium: 'Средний',
      levelGood: 'Хороший',
      levelGreat: 'Отличный',
      instant: 'мгновенно',
      lessSecond: 'меньше секунды',
      thousandYears: 'тыс. лет',
      millionYears: 'млн лет',
      billionYears: 'млрд лет',
      longerThanUniverse: 'дольше возраста Вселенной',
      locale: 'ru-RU',
    },
    en: {
      groupLower: 'lowercase Latin',
      groupUpper: 'uppercase Latin',
      groupDigit: 'digits',
      groupSymbol: 'special characters',
      groupCyr: 'Cyrillic',
      tooShort: 'Too short — under 8 characters can be cracked almost instantly',
      short: 'Short — strong passwords start at 12 characters',
      oneType: function (label) { return 'Only one character type is used (' + label + ')'; },
      commonWord: function (w) { return 'Contains the common word "' + w + '" — passwords like this are in every wordlist'; },
      keyboardSeq: function (k) { return 'Contains the sequence "' + k + '" — it’s guessed first'; },
      repeatChar: 'The same character repeats three times in a row',
      sequence: 'Has consecutive characters (like abcd or 1234)',
      yearFound: function (y) { return 'Contains the year "' + y + '" — a very common trick, checked first'; },
      dateLike: 'Looks like a date — birth dates are guessed from lists',
      digitsAtEnd: 'Digits only at the end — the most predictable pattern',
      capitalFirst: 'Only the first letter is capitalized — this is accounted for when guessing',
      noIssues: 'No typical weaknesses found',
      enterPassword: 'Enter a password',
      show: 'Show',
      hide: 'Hide',
      levelVeryWeak: 'Very weak',
      levelWeak: 'Weak',
      levelMedium: 'Medium',
      levelGood: 'Good',
      levelGreat: 'Excellent',
      instant: 'instantly',
      lessSecond: 'less than a second',
      thousandYears: 'thousand years',
      millionYears: 'million years',
      billionYears: 'billion years',
      longerThanUniverse: 'longer than the age of the universe',
      locale: 'en-US',
    },
    es: {
      groupLower: 'minúsculas latinas',
      groupUpper: 'mayúsculas latinas',
      groupDigit: 'números',
      groupSymbol: 'símbolos especiales',
      groupCyr: 'cirílico',
      tooShort: 'Demasiado corta — menos de 8 caracteres se adivina casi al instante',
      short: 'Corta — las contraseñas seguras empiezan en 12 caracteres',
      oneType: function (label) { return 'Solo se usa un tipo de carácter (' + label + ')'; },
      commonWord: function (w) { return 'Contiene la palabra común «' + w + '» — este tipo de contraseñas está en cualquier lista'; },
      keyboardSeq: function (k) { return 'Contiene la secuencia «' + k + '» — es la primera que se prueba'; },
      repeatChar: 'Hay un carácter repetido tres veces seguidas',
      sequence: 'Hay caracteres consecutivos (como abcd o 1234)',
      yearFound: function (y) { return 'Contiene el año «' + y + '» — un truco muy común, se comprueba el primero'; },
      dateLike: 'Parece una fecha — las fechas de nacimiento se prueban por listas',
      digitsAtEnd: 'Números solo al final — el patrón más predecible',
      capitalFirst: 'Solo la primera letra en mayúscula — esto se tiene en cuenta al adivinar',
      noIssues: 'No se encontraron debilidades típicas',
      enterPassword: 'Introduce una contraseña',
      show: 'Mostrar',
      hide: 'Ocultar',
      levelVeryWeak: 'Muy débil',
      levelWeak: 'Débil',
      levelMedium: 'Media',
      levelGood: 'Buena',
      levelGreat: 'Excelente',
      instant: 'al instante',
      lessSecond: 'menos de un segundo',
      thousandYears: 'mil años',
      millionYears: 'millones de años',
      billionYears: 'miles de millones de años',
      longerThanUniverse: 'más que la edad del universo',
      locale: 'es-ES',
    },
    uk: {
      groupLower: 'малі латинські',
      groupUpper: 'великі латинські',
      groupDigit: 'цифри',
      groupSymbol: 'спецсимволи',
      groupCyr: 'кирилиця',
      tooShort: 'Занадто короткий — менше 8 символів добирається майже миттєво',
      short: 'Короткий — надійні паролі починаються від 12 символів',
      oneType: function (label) { return 'Використовується лише один тип символів (' + label + ')'; },
      commonWord: function (w) { return 'Містить поширене слово «' + w + '» — такі паролі є в будь-якому словнику'; },
      keyboardSeq: function (k) { return 'Містить послідовність «' + k + '» — добирається першою'; },
      repeatChar: 'Є повтор одного символу тричі поспіль',
      sequence: 'Є символи, що йдуть поспіль (наприклад abcd або 1234)',
      yearFound: function (y) { return 'Містить рік «' + y + '» — дуже частий прийом, перевіряється в першу чергу'; },
      dateLike: 'Схоже на дату — дати народження добираються за списками',
      digitsAtEnd: 'Цифри лише наприкінці — найпередбачуваніший шаблон',
      capitalFirst: 'З великої лише перша літера — це враховують під час добору',
      noIssues: 'Типових слабкостей не знайдено',
      enterPassword: 'Введіть пароль',
      show: 'Показати',
      hide: 'Сховати',
      levelVeryWeak: 'Дуже слабкий',
      levelWeak: 'Слабкий',
      levelMedium: 'Середній',
      levelGood: 'Добрий',
      levelGreat: 'Відмінний',
      instant: 'миттєво',
      lessSecond: 'менше секунди',
      thousandYears: 'тис. років',
      millionYears: 'млн років',
      billionYears: 'млрд років',
      longerThanUniverse: 'довше за вік Всесвіту',
      locale: 'ru-RU',
    },
  };

  function t_ps(key) {
    var dict = T_PS[L_PS] || T_PS.ru;
    var v = dict[key];
    return v !== undefined ? v : T_PS.ru[key];
  }

  // Скорость перебора: 100 млрд проверок/сек (мощное оборудование по украденной базе хешей)
  var GUESSES_PER_SEC = 1e11;

  // ============================================================
  // Состав символов
  // ============================================================
  var GROUPS = [
    { key: 'lower',  re: /[a-z]/,                size: 26, labelKey: 'groupLower' },
    { key: 'upper',  re: /[A-Z]/,                size: 26, labelKey: 'groupUpper' },
    { key: 'digit',  re: /[0-9]/,                size: 10, labelKey: 'groupDigit' },
    { key: 'symbol', re: /[^a-zA-Z0-9Ѐ-ӿ]/, size: 33, labelKey: 'groupSymbol' },
    { key: 'cyr',    re: /[а-яё]/i,              size: 33, labelKey: 'groupCyr' }
  ];

  function alphabetSize(p) {
    var size = 0;
    var used = [];
    GROUPS.forEach(function (g) {
      if (g.re.test(p)) { size += g.size; used.push(g); }
    });
    return { size: size, used: used };
  }

  // ============================================================
  // Типичные слабости
  // ============================================================

  // Популярные пароли и слова — локализованный список: для RU-страницы —
  // смесь международных и русских слов (как было исторически), для en/es —
  // международные плюс локально распространённые слова. Клавиатурные
  // раскладки йцукен/фыва имеют смысл только для человека, печатающего на
  // русской раскладке, поэтому в en/es их нет — там латинская раскладка
  // всё равно QWERTY.
  var COMMON_BY_LANG = {
    ru: [
      'password', 'qwerty', 'admin', 'welcome', 'login', 'master', 'dragon',
      'monkey', 'letmein', 'iloveyou', 'sunshine', 'princess', 'football',
      'baseball', 'superman', 'batman', 'trustno', 'shadow', 'michael',
      'пароль', 'привет', 'любовь', 'россия', 'москва', 'солнышко'
    ],
    en: [
      'password', 'qwerty', 'admin', 'welcome', 'login', 'master', 'dragon',
      'monkey', 'letmein', 'iloveyou', 'sunshine', 'princess', 'football',
      'baseball', 'superman', 'batman', 'trustno', 'shadow', 'michael',
      'freedom', 'whatever', 'starwars', 'hello', 'summer', 'ninja'
    ],
    es: [
      'password', 'qwerty', 'admin', 'welcome', 'login', 'master', 'dragon',
      'monkey', 'letmein', 'iloveyou', 'sunshine', 'princess', 'football',
      'baseball', 'superman', 'batman', 'trustno', 'shadow', 'michael',
      'contraseña', 'hola', 'amor', 'españa', 'madrid', 'futbol'
    ],
  };
  var COMMON = COMMON_BY_LANG[L_PS] || COMMON_BY_LANG.ru;

  // Клавиатурные последовательности
  var KEYBOARD_BY_LANG = {
    ru: ['qwerty', 'qwertyu', 'asdf', 'asdfgh', 'zxcv', 'zxcvbn',
         'йцукен', 'фыва', 'ячсми', '1234', '12345', '123456',
         'abcd', 'abcdef', 'qazwsx', '1qaz', 'password'],
    en: ['qwerty', 'qwertyu', 'asdf', 'asdfgh', 'zxcv', 'zxcvbn',
         '1234', '12345', '123456',
         'abcd', 'abcdef', 'qazwsx', '1qaz', 'password'],
    es: ['qwerty', 'qwertyu', 'asdf', 'asdfgh', 'zxcv', 'zxcvbn',
         '1234', '12345', '123456',
         'abcd', 'abcdef', 'qazwsx', '1qaz', 'password'],
  };
  var KEYBOARD = KEYBOARD_BY_LANG[L_PS] || KEYBOARD_BY_LANG.ru;

  // Leet-замены — приводим к «обычному» виду для поиска слов
  function deLeet(s) {
    return s.toLowerCase()
      .replace(/[4@]/g, 'a')
      .replace(/[3€]/g, 'e')
      .replace(/[1!|]/g, 'i')
      .replace(/0/g, 'o')
      .replace(/[5$]/g, 's')
      .replace(/7/g, 't')
      .replace(/8/g, 'b')
      .replace(/9/g, 'g');
  }

  function findIssues(p) {
    var issues = [];
    var lower = p.toLowerCase();
    var deleeted = deLeet(p);

    // Длина
    if (p.length < 8) {
      issues.push({ t: 'err', m: t_ps('tooShort') });
    } else if (p.length < 12) {
      issues.push({ t: 'warn', m: t_ps('short') });
    }

    // Только один тип символов
    var alpha = alphabetSize(p);
    if (alpha.used.length === 1 && p.length > 0) {
      issues.push({ t: 'warn', m: t_ps('oneType')(t_ps(alpha.used[0].labelKey)) });
    }

    // Популярные слова (в том числе после leet-замен)
    var foundCommon = null;
    COMMON.forEach(function (w) {
      if (deleeted.indexOf(w) !== -1 || lower.indexOf(w) !== -1) foundCommon = w;
    });
    if (foundCommon) {
      issues.push({ t: 'err', m: t_ps('commonWord')(foundCommon) });
    }

    // Клавиатурные последовательности
    var foundKb = null;
    KEYBOARD.forEach(function (k) {
      if (lower.indexOf(k) !== -1) foundKb = k;
    });
    if (foundKb && !foundCommon) {
      issues.push({ t: 'err', m: t_ps('keyboardSeq')(foundKb) });
    }

    // Повторы одного символа
    if (/(.)\1{2,}/.test(p)) {
      issues.push({ t: 'warn', m: t_ps('repeatChar') });
    }

    // Последовательности типа abc, 123
    if (hasSequence(lower, 4)) {
      issues.push({ t: 'warn', m: t_ps('sequence') });
    }

    // Год
    var year = p.match(/(19|20)\d{2}/);
    if (year) {
      issues.push({ t: 'warn', m: t_ps('yearFound')(year[0]) });
    }

    // Дата
    if (/\d{2}[.\-/]\d{2}[.\-/]\d{2,4}/.test(p)) {
      issues.push({ t: 'warn', m: t_ps('dateLike') });
    }

    // Цифры только в конце (типичный приём: слово + год)
    if (/^[^\d]+\d{1,4}$/.test(p) && p.length >= 6) {
      issues.push({ t: 'warn', m: t_ps('digitsAtEnd') });
    }

    // Заглавная только первая (тоже шаблон)
    if (/^[A-ZА-ЯЁ][^A-ZА-ЯЁ]*$/.test(p) && p.length >= 6) {
      issues.push({ t: 'warn', m: t_ps('capitalFirst') });
    }

    return issues;
  }

  // Поиск последовательностей возрастающих/убывающих кодов
  function hasSequence(s, minLen) {
    var run = 1;
    for (var i = 1; i < s.length; i++) {
      var d = s.charCodeAt(i) - s.charCodeAt(i - 1);
      if (d === 1 || d === -1) {
        run++;
        if (run >= minLen) return true;
      } else {
        run = 1;
      }
    }
    return false;
  }

  // ============================================================
  // Энтропия и штрафы
  // ============================================================
  function calcEntropy(p) {
    if (!p) return 0;
    var alpha = alphabetSize(p);
    if (alpha.size === 0) return 0;

    // база: длина × log2(размер алфавита)
    var bits = p.length * Math.log2(alpha.size);

    // Штрафы за предсказуемость — грубо, но честнее чистой формулы
    var issues = findIssues(p);
    issues.forEach(function (i) {
      if (i.t === 'err') bits *= 0.4;   // словарное слово рушит стойкость
      else bits *= 0.85;
    });

    return Math.max(0, bits);
  }

  // ============================================================
  // Время подбора
  // ============================================================
  // Единицы времени по языкам: ru — 3 формы (1/2-4/5+), en/es — 2 формы
  // (единственное/множественное).
  var UNITS_BY_LANG = {
    ru: { second: ['секунда', 'секунды', 'секунд'], minute: ['минута', 'минуты', 'минут'],
          hour: ['час', 'часа', 'часов'], day: ['день', 'дня', 'дней'], year: ['год', 'года', 'лет'] },
    en: { second: ['second', 'seconds'], minute: ['minute', 'minutes'],
          hour: ['hour', 'hours'], day: ['day', 'days'], year: ['year', 'years'] },
    es: { second: ['segundo', 'segundos'], minute: ['minuto', 'minutos'],
          hour: ['hora', 'horas'], day: ['día', 'días'], year: ['año', 'años'] },
    uk: { second: ['секунда', 'секунди', 'секунд'], minute: ['хвилина', 'хвилини', 'хвилин'],
          hour: ['година', 'години', 'годин'], day: ['день', 'дні', 'днів'], year: ['рік', 'роки', 'років'] },
  };

  function pluralRu(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function unit(n, key) {
    var forms = (UNITS_BY_LANG[L_PS] || UNITS_BY_LANG.ru)[key];
    if (L_PS === 'ru' || L_PS === 'uk') return pluralRu(n, forms[0], forms[1], forms[2]);
    return n === 1 ? forms[0] : forms[1];
  }

  function crackTime(bits) {
    if (bits <= 0) return '—';
    // В среднем половина пространства
    var guesses = Math.pow(2, bits) / 2;
    var sec = guesses / GUESSES_PER_SEC;

    if (sec < 0.001) return t_ps('instant');
    if (sec < 1) return t_ps('lessSecond');
    if (sec < 60) return Math.round(sec) + ' ' + unit(Math.round(sec), 'second');
    var min = sec / 60;
    if (min < 60) return Math.round(min) + ' ' + unit(Math.round(min), 'minute');
    var h = min / 60;
    if (h < 24) return Math.round(h) + ' ' + unit(Math.round(h), 'hour');
    var d = h / 24;
    if (d < 365) return Math.round(d) + ' ' + unit(Math.round(d), 'day');
    var y = d / 365;
    if (y < 1000) return Math.round(y) + ' ' + unit(Math.round(y), 'year');
    if (y < 1e6) return Math.round(y / 1000) + ' ' + t_ps('thousandYears');
    if (y < 1e9) return Math.round(y / 1e6) + ' ' + t_ps('millionYears');
    if (y < 1e12) return Math.round(y / 1e9) + ' ' + t_ps('billionYears');
    return t_ps('longerThanUniverse');
  }

  function fmtVariants(bits) {
    if (bits <= 0) return '—';
    var v = Math.pow(2, bits);
    if (v < 1e6) return Math.round(v).toLocaleString(t_ps('locale'));
    var exp = Math.floor(Math.log10(v));
    return '10^' + exp;
  }

  // ============================================================
  // Уровень
  // ============================================================
  function levelOf(bits) {
    if (bits < 28)  return { i: 0, name: t_ps('levelVeryWeak'), cls: 'vbad',  pct: 12 };
    if (bits < 40)  return { i: 1, name: t_ps('levelWeak'),     cls: 'bad',   pct: 32 };
    if (bits < 60)  return { i: 2, name: t_ps('levelMedium'),   cls: 'mid',   pct: 55 };
    if (bits < 80)  return { i: 3, name: t_ps('levelGood'),     cls: 'good',  pct: 78 };
    return             { i: 4, name: t_ps('levelGreat'),   cls: 'great', pct: 100 };
  }

  // ============================================================
  // Отрисовка
  // ============================================================
  function update() {
    var p = pwd.value;

    document.getElementById('r-length').textContent = p.length;

    if (!p) {
      meterFill.style.width = '0%';
      meterFill.className = 'ps-meter-fill';
      verdict.className = 'ps-verdict';
      vText.textContent = t_ps('enterPassword');
      document.getElementById('r-crack').textContent = '—';
      document.getElementById('r-entropy').textContent = '—';
      document.getElementById('r-variants').textContent = '—';
      composeEl.innerHTML = '';
      issuesEl.innerHTML = '';
      return;
    }

    var bits = calcEntropy(p);
    var lvl = levelOf(bits);

    meterFill.style.width = lvl.pct + '%';
    meterFill.className = 'ps-meter-fill ps-meter-fill--' + lvl.cls;

    verdict.className = 'ps-verdict ps-verdict--' + lvl.cls;
    vText.textContent = lvl.name;

    document.getElementById('r-crack').textContent = crackTime(bits);
    document.getElementById('r-entropy').textContent = Math.round(bits);
    document.getElementById('r-variants').textContent = fmtVariants(bits);

    // Состав
    var alpha = alphabetSize(p);
    composeEl.innerHTML = GROUPS.map(function (g) {
      var has = g.re.test(p);
      return '<span class="ps-chip' + (has ? ' ps-chip--on' : '') + '">' +
        (has ? '✓' : '○') + ' ' + t_ps(g.labelKey) + '</span>';
    }).join('');

    // Замечания
    var issues = findIssues(p);
    if (!issues.length) {
      issuesEl.innerHTML = '<div class="ps-issue ps-issue--ok">' +
        '<span class="ps-issue-icon">✓</span>' +
        '<span>' + t_ps('noIssues') + '</span></div>';
    } else {
      issuesEl.innerHTML = issues.map(function (i) {
        return '<div class="ps-issue ps-issue--' + i.t + '">' +
          '<span class="ps-issue-icon">' + (i.t === 'err' ? '✕' : '!') + '</span>' +
          '<span>' + escapeHtml(i.m) + '</span></div>';
      }).join('');
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ============================================================
  // События
  // ============================================================
  pwd.addEventListener('input', update);

  document.getElementById('btn-toggle').addEventListener('click', function () {
    var show = pwd.type === 'password';
    pwd.type = show ? 'text' : 'password';
    this.textContent = show ? t_ps('hide') : t_ps('show');
  });

  update();

})();
