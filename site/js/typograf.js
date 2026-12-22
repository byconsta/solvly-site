var T_TG = {
  ru: {
    alreadyClean: 'Текст уже соответствует правилам — менять нечего',
    quotesLabel: (n) => 'кавычек: ' + n,
    dashLabel: (n) => 'тире: ' + n,
    nbspLabel: (n) => 'неразрывных: ' + n,
    ellipsisLabel: (n) => 'многоточий: ' + n,
    changesText: (parts) => 'замен · ' + (parts.join(', ') || ''),
    htmlHint: 'Спецсимволы заменяются на мнемоники — удобно для вёрстки HTML.',
    plainHint: 'Символы вставляются как есть — подходит для документов и соцсетей.',
    nothingToCopy: 'Нечего копировать',
    turnOffShowNbsp: 'Выключите «показать неразрывные» — точки скопируются как есть',
    copied: 'Текст скопирован',
    nothingToDownload: 'Нечего скачивать',
  },
  en: {
    alreadyClean: 'The text already follows the rules — nothing to change',
    quotesLabel: (n) => 'quotes: ' + n,
    dashLabel: (n) => 'dashes: ' + n,
    nbspLabel: (n) => 'non-breaking spaces: ' + n,
    ellipsisLabel: (n) => 'ellipses: ' + n,
    changesText: (parts) => 'changes · ' + (parts.join(', ') || ''),
    htmlHint: 'Special characters are replaced with entities — handy for HTML markup.',
    plainHint: 'Characters are inserted as-is — good for documents and social media.',
    nothingToCopy: 'Nothing to copy',
    turnOffShowNbsp: 'Turn off "show non-breaking spaces" — the dots would be copied as-is',
    copied: 'Text copied',
    nothingToDownload: 'Nothing to download',
  },
  es: {
    alreadyClean: 'El texto ya sigue las reglas — no hay nada que cambiar',
    quotesLabel: (n) => 'comillas: ' + n,
    dashLabel: (n) => 'rayas: ' + n,
    nbspLabel: (n) => 'espacios de no separación: ' + n,
    ellipsisLabel: (n) => 'puntos suspensivos: ' + n,
    changesText: (parts) => 'cambios · ' + (parts.join(', ') || ''),
    htmlHint: 'Los caracteres especiales se sustituyen por entidades — útil para maquetar en HTML.',
    plainHint: 'Los caracteres se insertan tal cual — adecuado para documentos y redes sociales.',
    nothingToCopy: 'Nada que copiar',
    turnOffShowNbsp: 'Desactiva «mostrar espacios de no separación» — los puntos se copiarían tal cual',
    copied: 'Texto copiado',
    nothingToDownload: 'Nada que descargar',
  },
    uk: {
    alreadyClean: 'Текст уже відповідає правилам — змінювати нічого',
    quotesLabel: (n) => 'лапок: ' + n,
    dashLabel: (n) => 'тире: ' + n,
    nbspLabel: (n) => 'нерозривних: ' + n,
    ellipsisLabel: (n) => 'багатокрапок: ' + n,
    changesText: (parts) => 'замін · ' + (parts.join(', ') || ''),
    htmlHint: 'Спецсимволи замінюються на мнемоніки — зручно для верстки HTML.',
    plainHint: 'Символи вставляються як є — підходить для документів і соцмереж.',
    nothingToCopy: 'Нічого копіювати',
    turnOffShowNbsp: 'Вимкніть «показати нерозривні» — крапки скопіюються як є',
    copied: 'Текст скопійовано',
    nothingToDownload: 'Нічого завантажувати',
  },
};
var L_TG = (typeof SOLVLY_LANG !== 'undefined' && T_TG[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_tg(key) {
  var v = T_TG[L_TG][key];
  return v !== undefined ? v : T_TG.ru[key];
}

(function () {
  'use strict';

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  var input   = document.getElementById('input');
  var output  = document.getElementById('output');
  var summary = document.getElementById('summary');
  var modeHint = document.getElementById('mode-hint');

  var NBSP = '\u00A0';
  var MDASH = '\u2014';
  var outMode = 'plain';

  // Короткие предлоги и союзы — после них ставим неразрывный пробел
  var IS_UK_TG = (typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk');
  var PREPS_RU = 'а|в|и|к|о|с|у|я|б|ж|бы|во|да|до|за|из|ко|ли|на|не|ни|но|об|от|по|со|то|уж|же|их|ее|её|он|мы|вы|ты|для|над|под|при|про|без|близ|вне|или|как|что|уже|еще|ещё|его|там|тут|этот|эта|это|все|всё|тот|та|те|чем|чтоб|если|même';

  // Единицы измерения — перед ними неразрывный пробел после числа
  var UNITS_RU = 'мм|см|дм|м|км|мг|г|кг|т|мл|л|м²|м³|га|сек|с|мин|ч|сут|дн|мес|г\\.|гг\\.|в\\.|вв\\.|руб|р\\.|коп|₽|\\$|€|%|шт|тыс|млн|млрд|чел|Гц|кГц|МГц|ГГц|Б|КБ|МБ|ГБ|ТБ|бит|Вт|кВт|В|А|°C|°|px|em|rem';

  var PREPS = IS_UK_TG ? 'а|в|у|і|й|з|ж|б|би|до|за|на|по|під|над|при|про|від|без|між|для|із|зі|ці|цей|ця|це|та|чи|як|що|або|але|щоб|не|ні|ти|ми|ви|він|вона|вони|їх|її|його|так|ще|вже|там|тут|все|той|ті|то|чим|якщо|од|об|ко' : PREPS_RU;
  var UNITS = IS_UK_TG ? 'мм|см|дм|м|км|мг|г|кг|т|мл|л|м²|м³|га|с|хв|год|доба|діб|міс|р\\.|рр\\.|ст\\.|грн|коп|₴|\\$|€|%|шт|тис|млн|млрд|осіб|Гц|кГц|МГц|ГГц|Б|КБ|МБ|ГБ|ТБ|біт|Вт|кВт|В|А|°C|°|px|em|rem' : UNITS_RU;

  var RULES = {
    // ---- Кавычки: ёлочки снаружи, лапки внутри ----
    quotes: function (t) {
      // Сначала все прямые кавычки -> ёлочки по позиции
      // Открывающая: начало строки или после пробела/скобки/тире
      t = t.replace(/(^|[\s(\[{\u2014\u2013-])"/gm, '$1«');
      // Закрывающая: всё остальное
      t = t.replace(/"/g, '»');

      // Вложенные: «текст «внутри» текст» -> «текст „внутри“ текст»
      // ищем ёлочки внутри уже открытых ёлочек
      var out = '';
      var depth = 0;
      for (var i = 0; i < t.length; i++) {
        var ch = t[i];
        if (ch === '«') {
          out += depth > 0 ? '„' : '«';
          depth++;
        } else if (ch === '»') {
          depth = Math.max(0, depth - 1);
          out += depth > 0 ? '“' : '»';
        } else {
          out += ch;
        }
      }
      return out;
    },

    // ---- Тире вместо дефиса ----
    dash: function (t) {
      // дефис в окружении пробелов -> длинное тире
      t = t.replace(/(^|[\s\u00A0])[-\u2013]([\s\u00A0])/gm, '$1' + MDASH + '$2');
      // тире в начале строки (прямая речь)
      t = t.replace(/^[-\u2013]([\s\u00A0])/gm, MDASH + '$1');
      // диапазоны чисел: 5-10 -> 5–10 (короткое тире)
      t = t.replace(/(\d)\s?[-\u2014]\s?(\d)/g, '$1\u2013$2');
      return t;
    },

    // ---- Многоточие ----
    ellipsis: function (t) {
      return t.replace(/\.{3,}/g, '…');
    },

    // ---- Спецзнаки ----
    signs: function (t) {
      return t
        .replace(/\(c\)/gi, '©')
        .replace(/\(r\)/gi, '®')
        .replace(/\(tm\)/gi, '™')
        .replace(/(\d)\s?[xх]\s?(\d)/g, '$1\u00D7$2')     // 3x4 -> 3×4 (и рус. х)
        .replace(/!=/g, '≠')
        .replace(/\+-/g, '±')
        .replace(/(\d)\s?deg\b/gi, '$1°')
        .replace(/\b1\/2\b/g, '½')
        .replace(/\b1\/4\b/g, '¼')
        .replace(/\b3\/4\b/g, '¾');
    },

    // ---- Настоящий минус ----
    minus: function (t) {
      return t.replace(/(^|[\s\u00A0(])-(\d)/gm, '$1\u2212$2');
    },

    // ---- Неразрывный после предлогов ----
    'nbsp-prep': function (t) {
      var re = new RegExp('(^|[\\s\\u00A0(«„])(' + PREPS + ')\\s+', 'gmi');
      return t.replace(re, function (m, pre, word) {
        return pre + word + NBSP;
      });
    },

    // ---- Неразрывный перед единицами ----
    'nbsp-units': function (t) {
      var re = new RegExp('(\\d)\\s+(' + UNITS + ')(?![\\p{L}])', 'gu');
      t = t.replace(re, '$1' + NBSP + '$2');
      // разряды: 1 000 000 -> неразрывные
      t = t.replace(/(\d)\s(?=\d{3}\b)/g, '$1' + NBSP);
      return t;
    },

    // ---- Неразрывный перед тире ----
    'nbsp-dash': function (t) {
      return t.replace(/\s+([\u2014\u2013])/g, NBSP + '$1');
    },

    // ---- Инициалы ----
    'nbsp-initials': function (t) {
      // А. С. Пушкин
      t = t.replace(/([А-ЯЁІЇЄҐ])\.\s*([А-ЯЁІЇЄҐ])\.\s*([А-ЯЁІЇЄҐ][а-яёіїєґ'’]+)/g, '$1.' + NBSP + '$2.' + NBSP + '$3');
      // А. Пушкин
      t = t.replace(/([А-ЯЁІЇЄҐ])\.\s+([А-ЯЁІЇЄҐ][а-яёіїєґ'’]+)/g, '$1.' + NBSP + '$2');
      return t;
    },

    // ---- Лишние пробелы ----
    spaces: function (t) {
      t = t.replace(/[ \t]{2,}/g, ' ');
      t = t.split('\n').map(function (l) { return l.replace(/^[ \t]+|[ \t]+$/g, ''); }).join('\n');
      return t;
    },

    // ---- Пробелы вокруг пунктуации ----
    'punct-space': function (t) {
      // убрать пробел перед знаком
      t = t.replace(/\s+([,.!?;:])/g, '$1');
      // добавить пробел после знака, если его нет (но не в числах и не в конце)
      t = t.replace(/([,;:])(?=[^\s\d])/g, '$1 ');
      t = t.replace(/([.!?])(?=[А-ЯЁA-Z])/g, '$1 ');
      // скобки
      t = t.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
      return t;
    },

    // ---- ё -> е ----
    yo: function (t) {
      if (IS_UK_TG) return t.replace(/([А-Яа-яІіЇїЄєҐґ])['`\u02bc]([А-Яа-яІіЇїЄєҐґ])/g, '$1\u2019$2');
      return t.replace(/ё/g, 'е').replace(/Ё/g, 'Е');
    }
  };

  // Порядок важен
  var ORDER = ['spaces', 'punct-space', 'ellipsis', 'signs', 'quotes', 'dash',
               'minus', 'nbsp-initials', 'nbsp-units', 'nbsp-prep', 'nbsp-dash', 'yo'];

  // HTML-мнемоники
  function toHtmlEntities(t) {
    return t
      .replace(/\u00A0/g, '&nbsp;')
      .replace(/\u2014/g, '&mdash;')
      .replace(/\u2013/g, '&ndash;')
      .replace(/«/g, '&laquo;')
      .replace(/»/g, '&raquo;')
      .replace(/„/g, '&bdquo;')
      .replace(/“/g, '&ldquo;')
      .replace(/…/g, '&hellip;')
      .replace(/©/g, '&copy;')
      .replace(/®/g, '&reg;')
      .replace(/™/g, '&trade;')
      .replace(/°/g, '&deg;')
      .replace(/\u00D7/g, '&times;')
      .replace(/±/g, '&plusmn;')
      .replace(/≠/g, '&ne;')
      .replace(/\u2212/g, '&minus;')
      .replace(/½/g, '&frac12;')
      .replace(/¼/g, '&frac14;')
      .replace(/¾/g, '&frac34;');
  }

  function activeRules() {
    var list = [];
    document.querySelectorAll('.rule').forEach(function (el) {
      if (el.checked) list.push(el.dataset.rule);
    });
    return list;
  }

  function process() {
    var src = input.value;
    var active = activeRules();
    var t = src;

    ORDER.forEach(function (r) {
      if (active.indexOf(r) !== -1 && RULES[r]) t = RULES[r](t);
    });

    var showNbsp = active.indexOf('show-nbsp') !== -1;

    // Считаем изменения ДО подстановки маркеров
    var changes = countChanges(src, t);

    if (outMode === 'html') {
      t = toHtmlEntities(t);
    } else if (showNbsp) {
      t = t.replace(/\u00A0/g, '·');
    }

    output.value = t;

    if (src.trim()) {
      summary.style.display = 'flex';
      if (changes.total > 0) {
        summary.innerHTML = '<span class="tg-sum-num">' + changes.total + '</span>' +
          '<span class="tg-sum-text">' + changes.text + '</span>';
      } else {
        summary.innerHTML = '<span class="tg-sum-text">' + t_tg('alreadyClean') + '</span>';
      }
    } else {
      summary.style.display = 'none';
    }
  }

  function countChanges(src, res) {
    var parts = [];
    var total = 0;

    function count(str, re) { return (str.match(re) || []).length; }

    var q = count(res, /[«»„“]/g);
    if (q) { parts.push(t_tg('quotesLabel')(q)); total += q; }

    var d = count(res, /\u2014/g) - count(src, /\u2014/g);
    if (d > 0) { parts.push(t_tg('dashLabel')(d)); total += d; }

    var n = count(res, /\u00A0/g) - count(src, /\u00A0/g);
    if (n > 0) { parts.push(t_tg('nbspLabel')(n)); total += n; }

    var e = count(res, /…/g) - count(src, /…/g);
    if (e > 0) { parts.push(t_tg('ellipsisLabel')(e)); total += e; }

    return { total: total, text: t_tg('changesText')(parts) };
  }

  // ============================================================
  // События
  // ============================================================
  input.addEventListener('input', process);
  document.querySelectorAll('.rule').forEach(function (el) {
    el.addEventListener('change', process);
  });

  document.querySelectorAll('#out-mode .vat-mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('#out-mode .vat-mode-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      outMode = tab.dataset.out;
      modeHint.textContent = outMode === 'html'
        ? t_tg('htmlHint')
        : t_tg('plainHint');
      process();
    });
  });

  document.getElementById('btn-example').addEventListener('click', function () {
    if (IS_UK_TG) {
      input.value = 'Компанія "Ромашка" - лідер ринку... Її заснував Т. Г. Шевченко в 2010 р.\n' +
        'Він сказав: "Ми працюємо з 9 до 18 год, а склад - 5 км від міста".\n' +
        'Розмір екрана 3x4 м, вага 5 кг, знижка 20 % (c) 2024. М\'ясо - 100 грн.\n' +
        'Температура -5 deg, діапазон 10-20 мм, похибка +-2 %.\n' +
        'У звіті "дані "внутрішніх" тестів" за 1 000 000 грн.';
      process();
      return;
    }
    input.value = 'Компания "Ромашка" - лидер рынка... Её основал А. С. Иванов в 2010 г.\n' +
      'Он сказал: "Мы работаем с 9 до 18 ч, а склад - 5 км от города".\n' +
      'Размер экрана 3x4 м, вес 5 кг, скидка 20 % (c) 2024.\n' +
      'Температура -5 deg, диапазон 10-20 мм, погрешность +-2 %.\n' +
      'В отчёте "данные "внутренних" тестов" за 1 000 000 руб.';
    process();
  });

  document.getElementById('btn-clear-in').addEventListener('click', function () {
    input.value = '';
    process();
  });

  document.getElementById('btn-copy').addEventListener('click', function () {
    if (!output.value) { showToast(t_tg('nothingToCopy')); return; }
    if (activeRules().indexOf('show-nbsp') !== -1 && outMode === 'plain') {
      showToast(t_tg('turnOffShowNbsp'));
      return;
    }
    navigator.clipboard.writeText(output.value).then(function () {
      showToast(t_tg('copied'));
    });
  });

  document.getElementById('btn-download').addEventListener('click', function () {
    if (!output.value) { showToast(t_tg('nothingToDownload')); return; }
    var blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'typograf.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  process();

})();
