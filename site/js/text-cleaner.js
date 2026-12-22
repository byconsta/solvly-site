var T_TCL = {
  ru: {
    locale: 'ru-RU',
    removed: (diff, pct) => `<span class="tc-sum-num">−${diff}</span><span class="tc-sum-text">символов убрано (${pct}% от исходного)</span>`,
    alreadyClean: 'Текст уже чистый — убирать нечего',
    statLine: (chars, words, lines) => `${chars} символов · ${words} слов · ${lines} строк`,
    nothingToCopy: 'Нечего копировать',
    copied: 'Текст скопирован',
    nothingToDownload: 'Нечего скачивать',
  },
  en: {
    locale: 'en-US',
    removed: (diff, pct) => `<span class="tc-sum-num">−${diff}</span><span class="tc-sum-text">characters removed (${pct}% of the original)</span>`,
    alreadyClean: 'The text is already clean — nothing to remove',
    statLine: (chars, words, lines) => `${chars} characters · ${words} words · ${lines} lines`,
    nothingToCopy: 'Nothing to copy',
    copied: 'Text copied',
    nothingToDownload: 'Nothing to download',
  },
  es: {
    locale: 'es-ES',
    removed: (diff, pct) => `<span class="tc-sum-num">−${diff}</span><span class="tc-sum-text">caracteres eliminados (${pct}% del original)</span>`,
    alreadyClean: 'El texto ya está limpio — no hay nada que quitar',
    statLine: (chars, words, lines) => `${chars} caracteres · ${words} palabras · ${lines} líneas`,
    nothingToCopy: 'Nada que copiar',
    copied: 'Texto copiado',
    nothingToDownload: 'Nada que descargar',
  },
    uk: {
    locale: 'uk-UA',
    removed: (diff, pct) => `<span class="tc-sum-num">−${diff}</span><span class="tc-sum-text">символів прибрано (${pct}% від початкового)</span>`,
    alreadyClean: 'Текст уже чистий — прибирати нічого',
    statLine: (chars, words, lines) => `${chars} символів · ${words} слів · ${lines} рядків`,
    nothingToCopy: 'Нічого копіювати',
    copied: 'Текст скопійовано',
    nothingToDownload: 'Нічого завантажувати',
  },
};
var L_TCL = (typeof SOLVLY_LANG !== 'undefined' && T_TCL[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_tcl(key) {
  var v = T_TCL[L_TCL][key];
  return v !== undefined ? v : T_TCL.ru[key];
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
  var statIn  = document.getElementById('stat-in');
  var statOut = document.getElementById('stat-out');
  var summary = document.getElementById('summary');

  // ============================================================
  // Правила очистки
  // ============================================================

  // HTML-мнемоники (самые ходовые)
  var ENTITIES = {
    '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
    '&apos;': "'", '&#39;': "'", '&mdash;': '—', '&ndash;': '–', '&hellip;': '…',
    '&laquo;': '«', '&raquo;': '»', '&bull;': '•', '&copy;': '©', '&reg;': '®',
    '&trade;': '™', '&deg;': '°', '&plusmn;': '±', '&times;': '×', '&divide;': '÷',
    '&euro;': '€', '&rsquo;': '’', '&lsquo;': '‘', '&ldquo;': '“', '&rdquo;': '”'
  };

  var RULES = {
    // Убрать HTML-теги
    html: function (t) {
      // сначала блочные теги -> перенос строки, чтобы не слиплось
      t = t.replace(/<\/(p|div|br|li|h[1-6]|tr)\s*>/gi, '\n');
      t = t.replace(/<br\s*\/?>/gi, '\n');
      // скрипты и стили — вместе с содержимым
      t = t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
      // остальные теги
      return t.replace(/<[^>]*>/g, '');
    },

    // Раскодировать мнемоники
    entities: function (t) {
      Object.keys(ENTITIES).forEach(function (k) {
        t = t.split(k).join(ENTITIES[k]);
      });
      // числовые: &#1234; и &#x41;
      t = t.replace(/&#(\d+);/g, function (_, n) {
        var c = parseInt(n, 10);
        return (c >= 32 || c === 10 || c === 9) ? String.fromCharCode(c) : '';
      });
      t = t.replace(/&#x([0-9a-f]+);/gi, function (_, n) {
        var c = parseInt(n, 16);
        return (c >= 32 || c === 10 || c === 9) ? String.fromCharCode(c) : '';
      });
      return t;
    },

    // Невидимые символы
    invisible: function (t) {
      return t
        .replace(/\u00A0/g, ' ')           // неразрывный пробел
        .replace(/[\u2000-\u200A]/g, ' ')  // типографские пробелы
        .replace(/\u202F/g, ' ')           // узкий неразрывный
        .replace(/\u3000/g, ' ')           // идеографический пробел
        .replace(/[\u200B-\u200D]/g, '')   // нулевой ширины
        .replace(/\uFEFF/g, '')            // BOM
        .replace(/\u00AD/g, '')            // мягкий перенос
        .replace(/[\u200E\u200F\u202A-\u202E]/g, '') // метки направления
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ''); // управляющие
    },

    // Эмодзи и пиктограммы
    emoji: function (t) {
      return t
        .replace(/[\u{1F000}-\u{1FAFF}]/gu, '')
        .replace(/[\u{2600}-\u{27BF}]/gu, '')
        .replace(/[\u{FE00}-\u{FE0F}]/gu, '')   // вариационные селекторы
        .replace(/\u{20E3}/gu, '')
        .replace(/[\u{1F1E6}-\u{1F1FF}]/gu, ''); // флаги
    },

    // Схлопнуть пробелы
    spaces: function (t) {
      return t.replace(/[ \t]{2,}/g, ' ');
    },

    // Обрезать края строк
    trim: function (t) {
      return t.split('\n').map(function (l) { return l.replace(/^[ \t]+|[ \t]+$/g, ''); }).join('\n');
    },

    // Пустые строки
    empty: function (t) {
      return t.split('\n').filter(function (l) { return l.trim() !== ''; }).join('\n');
    },

    // Склеить слова, разорванные переносом: "пере-\nнос" -> "перенос"
    hyphen: function (t) {
      return t.replace(/(\p{L})[-\u2010\u00AD]\s*\n\s*(\p{L})/gu, '$1$2');
    },

    // Склеить в один абзац
    breaks: function (t) {
      return t.replace(/\s*\n+\s*/g, ' ').trim();
    },

    // Ссылки
    urls: function (t) {
      return t
        .replace(/https?:\/\/\S+/gi, '')
        .replace(/www\.\S+/gi, '')
        .replace(/\b[\w.+-]+@[\w-]+\.[a-z]{2,}\b/gi, '');
    },

    // Цифры
    numbers: function (t) {
      return t.replace(/\d/g, '');
    },

    // Знаки препинания
    punct: function (t) {
      return t.replace(/[.,!?;:()[\]{}«»""''„“”‘’—–\-…"'`~@#$%^&*_+=|\\/<>]/g, ' ');
    },

    // Типографика -> простые символы
    quotes: function (t) {
      return t
        .replace(/[«»""„“”]/g, '"')
        .replace(/[''‘’‚]/g, "'")
        .replace(/[—–‒]/g, '-')
        .replace(/…/g, '...');
    }
  };

  // Порядок применения важен
  var ORDER = ['html', 'entities', 'invisible', 'emoji', 'quotes', 'urls',
               'numbers', 'punct', 'hyphen', 'spaces', 'trim', 'empty', 'breaks'];

  // ============================================================
  // Пресеты
  // ============================================================
  var PRESETS = {
    web:  ['html', 'entities', 'invisible', 'spaces', 'trim', 'empty'],
    pdf:  ['invisible', 'hyphen', 'spaces', 'trim', 'breaks'],
    soft: ['spaces', 'trim'],
    hard: ['html', 'entities', 'invisible', 'emoji', 'urls', 'numbers', 'punct', 'spaces', 'trim', 'empty'],
    none: []
  };

  function activeRules() {
    var list = [];
    document.querySelectorAll('.rule').forEach(function (el) {
      if (el.checked) list.push(el.dataset.rule);
    });
    return list;
  }

  function applyPreset(name) {
    var set = PRESETS[name] || [];
    document.querySelectorAll('.rule').forEach(function (el) {
      el.checked = set.indexOf(el.dataset.rule) !== -1;
    });
    process();
  }

  // ============================================================
  // Обработка
  // ============================================================
  function process() {
    var src = input.value;
    var active = activeRules();
    var t = src;

    ORDER.forEach(function (r) {
      if (active.indexOf(r) !== -1) t = RULES[r](t);
    });

    // финальная зачистка тройных переносов
    if (active.indexOf('empty') === -1 && active.indexOf('breaks') === -1) {
      t = t.replace(/\n{3,}/g, '\n\n');
    }

    output.value = t;

    statIn.textContent = fmtStat(src);
    statOut.textContent = fmtStat(t);

    // Итог
    if (src.length) {
      var diff = src.length - t.length;
      var pct = Math.round(diff / src.length * 100);
      if (diff > 0) {
        summary.innerHTML = t_tcl('removed')(diff.toLocaleString(t_tcl('locale')), pct);
        summary.style.display = 'flex';
      } else if (diff === 0) {
        summary.innerHTML = '<span class="tc-sum-text">' + t_tcl('alreadyClean') + '</span>';
        summary.style.display = 'flex';
      } else {
        summary.style.display = 'none';
      }
    } else {
      summary.style.display = 'none';
    }
  }

  function fmtStat(t) {
    var chars = t.length;
    var words = (t.match(/[\p{L}\p{N}]+/gu) || []).length;
    var lines = t ? t.split('\n').length : 0;
    return t_tcl('statLine')(chars.toLocaleString(t_tcl('locale')), words.toLocaleString(t_tcl('locale')), lines.toLocaleString(t_tcl('locale')));
  }

  // ============================================================
  // События
  // ============================================================
  input.addEventListener('input', process);
  document.querySelectorAll('.rule').forEach(function (el) {
    el.addEventListener('change', process);
  });
  document.querySelectorAll('[data-preset]').forEach(function (b) {
    b.addEventListener('click', function () { applyPreset(b.dataset.preset); });
  });

  document.getElementById('btn-clear-in').addEventListener('click', function () {
    input.value = '';
    process();
  });

  document.getElementById('btn-copy').addEventListener('click', function () {
    if (!output.value) { showToast(t_tcl('nothingToCopy')); return; }
    navigator.clipboard.writeText(output.value).then(function () {
      showToast(t_tcl('copied'));
    });
  });

  document.getElementById('btn-download').addEventListener('click', function () {
    if (!output.value) { showToast(t_tcl('nothingToDownload')); return; }
    var blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'cleaned.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  process();

})();
