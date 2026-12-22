// ============================================================
// Уравнивание химических реакций.
//
// Задача сводится к линейной алгебре: строим матрицу «элементы × вещества»,
// где реагенты идут со знаком плюс, продукты — с минусом, и ищем ядро этой
// матрицы. Ненулевой вектор ядра и есть набор коэффициентов.
//
// Арифметика ТОЧНАЯ, на BigInt-дробях. С плавающей точкой коэффициенты
// сложных окислительно-восстановительных реакций (там встречаются числа
// в сотни) накапливают ошибку и округляются в мусор.
//
// Три исхода честно различаются: единственное решение, отсутствие решения
// (реакция не сходится по составу) и бесконечное множество решений —
// последнее бывает, когда уравнение распадается на независимые части.
// ============================================================

(function () {
  'use strict';

  var L_BL = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_BL = {
    ru: {
      errEmptyFormula: 'Пустая формула',
      errExtraDot: 'Лишняя точка в формуле',
      errAfterCoeffNoFormula: 'После коэффициента нет формулы',
      errUnknownChar: function (ch, str) { return 'Не понимаю «' + ch + '» в «' + str + '»'; },
      errExtraCloseBracket: function (str) { return 'Лишняя закрывающая скобка в «' + str + '»'; },
      errUnclosedBracket: function (str) { return 'Не закрыта скобка в «' + str + '»'; },
      errUnknownElement: function (sym) { return 'Неизвестный элемент «' + sym + '»'; },
      errZeroIndex: 'Индекс не может быть нулём',
      errTwoSides: 'Нужны две части, разделённые знаком = или →',
      errNoSpeciesOneSide: 'С одной из сторон нет веществ',
      errTooManySpecies: 'Слишком много веществ — до 24',
      errElementOneSide: function (e) { return 'Элемент ' + e + ' есть только с одной стороны — реакция невозможна'; },
      errCannotBalance: 'Уравнять нельзя: состав не сходится',
      errInfiniteSolutions: 'У этого уравнения бесконечно много решений — вероятно, оно распадается на несколько независимых реакций. Разделите их.',
      errNegativeOnly: 'Решение существует только с отрицательными коэффициентами — значит, реакция записана неверно',
      checkTitle: 'Проверка по элементам',
      copyEquation: 'Копировать уравнение',
      copied: 'Скопировано',
      copyFailed: 'Не удалось скопировать',
    },
    en: {
      errEmptyFormula: 'Empty formula',
      errExtraDot: 'Extra dot in the formula',
      errAfterCoeffNoFormula: 'No formula after the coefficient',
      errUnknownChar: function (ch, str) { return "Don't understand \"" + ch + '" in "' + str + '"'; },
      errExtraCloseBracket: function (str) { return 'Extra closing bracket in "' + str + '"'; },
      errUnclosedBracket: function (str) { return 'Unclosed bracket in "' + str + '"'; },
      errUnknownElement: function (sym) { return 'Unknown element "' + sym + '"'; },
      errZeroIndex: "A subscript can't be zero",
      errTwoSides: 'You need two sides separated by = or →',
      errNoSpeciesOneSide: 'One side has no substances',
      errTooManySpecies: 'Too many substances — 24 max',
      errElementOneSide: function (e) { return 'Element ' + e + ' appears on only one side — the reaction is impossible'; },
      errCannotBalance: "Can't balance: the composition doesn't add up",
      errInfiniteSolutions: 'This equation has infinitely many solutions — it likely splits into several independent reactions. Separate them.',
      errNegativeOnly: 'A solution exists only with negative coefficients — the reaction must be written incorrectly',
      checkTitle: 'Check by element',
      copyEquation: 'Copy equation',
      copied: 'Copied',
      copyFailed: "Couldn't copy",
    },
    es: {
      errEmptyFormula: 'Fórmula vacía',
      errExtraDot: 'Punto de más en la fórmula',
      errAfterCoeffNoFormula: 'No hay fórmula después del coeficiente',
      errUnknownChar: function (ch, str) { return 'No entiendo «' + ch + '» en «' + str + '»'; },
      errExtraCloseBracket: function (str) { return 'Paréntesis de cierre de más en «' + str + '»'; },
      errUnclosedBracket: function (str) { return 'Paréntesis sin cerrar en «' + str + '»'; },
      errUnknownElement: function (sym) { return 'Elemento desconocido «' + sym + '»'; },
      errZeroIndex: 'Un subíndice no puede ser cero',
      errTwoSides: 'Hacen falta dos partes separadas por = o →',
      errNoSpeciesOneSide: 'Uno de los lados no tiene sustancias',
      errTooManySpecies: 'Demasiadas sustancias — máximo 24',
      errElementOneSide: function (e) { return 'El elemento ' + e + ' solo aparece en un lado — la reacción es imposible'; },
      errCannotBalance: 'No se puede igualar: la composición no cuadra',
      errInfiniteSolutions: 'Esta ecuación tiene infinitas soluciones — probablemente se descompone en varias reacciones independientes. Sepáralas.',
      errNegativeOnly: 'La solución solo existe con coeficientes negativos — la reacción debe estar mal escrita',
      checkTitle: 'Comprobación por elemento',
      copyEquation: 'Copiar ecuación',
      copied: 'Copiado',
      copyFailed: 'No se pudo copiar',
    },
    uk: {
      errEmptyFormula: 'Порожня формула',
      errExtraDot: 'Зайва крапка у формулі',
      errAfterCoeffNoFormula: 'Після коефіцієнта немає формули',
      errUnknownChar: function (ch, str) { return 'Не розумію «' + ch + '» у «' + str + '»'; },
      errExtraCloseBracket: function (str) { return 'Зайва закривна дужка в «' + str + '»'; },
      errUnclosedBracket: function (str) { return 'Не закрито дужку в «' + str + '»'; },
      errUnknownElement: function (sym) { return 'Невідомий елемент «' + sym + '»'; },
      errZeroIndex: 'Індекс не може бути нулем',
      errTwoSides: 'Потрібні дві частини, розділені знаком = або →',
      errNoSpeciesOneSide: 'З одного з боків немає речовин',
      errTooManySpecies: 'Забагато речовин — до 24',
      errElementOneSide: function (e) { return 'Елемент ' + e + ' є лише з одного боку — реакція неможлива'; },
      errCannotBalance: 'Зрівняти не можна: склад не сходиться',
      errInfiniteSolutions: 'У цього рівняння безліч розв’язків — ймовірно, воно розпадається на кілька незалежних реакцій. Розділіть їх.',
      errNegativeOnly: 'Розв’язок існує лише з від’ємними коефіцієнтами — отже, реакцію записано неправильно',
      checkTitle: 'Перевірка за елементами',
      copyEquation: 'Копіювати рівняння',
      copied: 'Скопійовано',
      copyFailed: 'Не вдалося скопіювати',
    },
  };

  function t_bl(key) {
    var dict = T_BL[L_BL] || T_BL.ru;
    var v = dict[key];
    return v !== undefined ? v : T_BL.ru[key];
  }

  var MASS = {"H":1.008,"He":4.0026,"Li":6.94,"Be":9.0122,"B":10.81,"C":12.011,"N":14.007,"O":15.999,"F":18.9984,"Ne":20.1797,"Na":22.9898,"Mg":24.305,"Al":26.9815,"Si":28.085,"P":30.9738,"S":32.06,"Cl":35.45,"Ar":39.948,"K":39.0983,"Ca":40.078,"Sc":44.9559,"Ti":47.867,"V":50.9415,"Cr":51.9961,"Mn":54.938,"Fe":55.845,"Co":58.9332,"Ni":58.6934,"Cu":63.546,"Zn":65.38,"Ga":69.723,"Ge":72.63,"As":74.9216,"Se":78.971,"Br":79.904,"Kr":83.798,"Rb":85.4678,"Sr":87.62,"Y":88.9058,"Zr":91.224,"Nb":92.9064,"Mo":95.95,"Tc":97.9072,"Ru":101.07,"Rh":102.9055,"Pd":106.42,"Ag":107.8682,"Cd":112.414,"In":114.818,"Sn":118.71,"Sb":121.76,"Te":127.6,"I":126.9045,"Xe":131.293,"Cs":132.9055,"Ba":137.327,"La":138.9055,"Ce":140.116,"Pr":140.9077,"Nd":144.242,"Pm":144.9128,"Sm":150.36,"Eu":151.964,"Gd":157.25,"Tb":158.9254,"Dy":162.5,"Ho":164.9303,"Er":167.259,"Tm":168.9342,"Yb":173.045,"Lu":174.9668,"Hf":178.49,"Ta":180.9479,"W":183.84,"Re":186.207,"Os":190.23,"Ir":192.217,"Pt":195.084,"Au":196.9666,"Hg":200.592,"Tl":204.38,"Pb":207.2,"Bi":208.9804,"Po":209.0,"At":210.0,"Rn":222.0,"Fr":223.0,"Ra":226.0,"Ac":227.0,"Th":232.0377,"Pa":231.0359,"U":238.0289,"Np":237.0,"Pu":244.0,"Am":243.0,"Cm":247.0,"Bk":247.0,"Cf":251.0,"Es":252.0,"Fm":257.0,"Md":258.0,"No":259.0,"Lr":262.0,"Rf":267.0,"Db":268.0,"Sg":271.0,"Bh":274.0,"Hs":269.0,"Mt":276.0,"Ds":281.0,"Rg":281.0,"Cn":285.0,"Nh":286.0,"Fl":289.0,"Mc":288.0,"Lv":293.0,"Ts":294.0,"Og":294.0};

  var input   = document.getElementById('bl-input');
  var btnGo   = document.getElementById('bl-go');
  var resEl   = document.getElementById('bl-result');
  var errEl   = document.getElementById('bl-error');
  var examples = document.getElementById('bl-examples');
  var toast   = document.getElementById('toast');

  // ---------- точная арифметика ----------
  function gcd(a, b) {
    a = a < 0n ? -a : a; b = b < 0n ? -b : b;
    while (b) { var t = b; b = a % b; a = t; }
    return a;
  }
  function fr(n, d) {
    d = d === undefined ? 1n : d;
    if (d === 0n) throw new Error('division by zero');
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d) || 1n;
    return { n: n / g, d: d / g };
  }
  function sub(a, b) { return fr(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return fr(a.n * b.n, a.d * b.d); }
  function div(a, b) { return fr(a.n * b.d, a.d * b.n); }
  function isZero(a) { return a.n === 0n; }

  // ---------- разбор формулы вещества ----------
  function counts(src) {
    var s = String(src).trim()
      .replace(/\s+/g, '')
      .replace(/[·•∙*]/g, '.')
      .replace(/[₀-₉]/g, function (c) {
        return String.fromCharCode(c.charCodeAt(0) - 0x2080 + 48);
      });
    if (!s) throw new Error(t_bl('errEmptyFormula'));

    var total = {};
    s.split('.').forEach(function (part) {
      if (!part) throw new Error(t_bl('errExtraDot'));
      var mult = 1;
      var m = /^(\d+)/.exec(part);
      if (m) { mult = parseInt(m[1], 10); part = part.slice(m[1].length); }
      if (!part) throw new Error(t_bl('errAfterCoeffNoFormula'));
      var c = parseGroup(part);
      Object.keys(c).forEach(function (el) { total[el] = (total[el] || 0) + c[el] * mult; });
    });
    return total;
  }

  function parseGroup(str) {
    var pos = 0;
    var res = walk(null);
    if (pos < str.length) throw new Error(t_bl('errUnknownChar')(str[pos], str));
    return res;

    function walk(stop) {
      var acc = {};
      while (pos < str.length) {
        var ch = str[pos];
        if (ch === ')' || ch === ']' || ch === '}') {
          if (!stop) throw new Error(t_bl('errExtraCloseBracket')(str));
          return acc;
        }
        if (ch === '(' || ch === '[' || ch === '{') {
          var open = ch; pos++;
          var inner = walk(open);
          if (!str[pos]) throw new Error(t_bl('errUnclosedBracket')(str));
          pos++;
          var n = num();
          Object.keys(inner).forEach(function (k) { acc[k] = (acc[k] || 0) + inner[k] * n; });
          continue;
        }
        if (/[A-Z]/.test(ch)) {
          var sym = symbol();
          var cnt = num();
          acc[sym] = (acc[sym] || 0) + cnt;
          continue;
        }
        throw new Error(t_bl('errUnknownChar')(ch, str));
      }
      if (stop) throw new Error(t_bl('errUnclosedBracket')(str));
      return acc;
    }
    // «Co» — кобальт, «CO» — угарный газ: берём два знака, но откатываемся
    function symbol() {
      var two = str.substr(pos, 2);
      if (/^[A-Z][a-z]$/.test(two) && MASS[two] !== undefined) { pos += 2; return two; }
      var one = str[pos];
      if (MASS[one] === undefined) {
        throw new Error(t_bl('errUnknownElement')(/^[A-Z][a-z]$/.test(two) ? two : one));
      }
      pos += 1;
      return one;
    }
    function num() {
      var m = /^\d+/.exec(str.slice(pos));
      if (!m) return 1;
      pos += m[0].length;
      var n = parseInt(m[0], 10);
      if (n === 0) throw new Error(t_bl('errZeroIndex'));
      return n;
    }
  }

  // ---------- ядро матрицы ----------
  function nullSpace(M, cols) {
    var rows = M.length, piv = [], r = 0, c, i, j;
    for (c = 0; c < cols && r < rows; c++) {
      var p = -1;
      for (i = r; i < rows; i++) if (!isZero(M[i][c])) { p = i; break; }
      if (p < 0) continue;
      var t = M[r]; M[r] = M[p]; M[p] = t;
      var inv = M[r][c];
      for (j = 0; j < cols; j++) M[r][j] = div(M[r][j], inv);
      for (i = 0; i < rows; i++) {
        if (i === r || isZero(M[i][c])) continue;
        var f = M[i][c];
        for (j = 0; j < cols; j++) M[i][j] = sub(M[i][j], mul(f, M[r][j]));
      }
      piv.push(c); r++;
    }
    var free = [];
    for (c = 0; c < cols; c++) if (piv.indexOf(c) === -1) free.push(c);
    return free.map(function (f) {
      var v = [];
      for (var k = 0; k < cols; k++) v.push(fr(0n));
      v[f] = fr(1n);
      piv.forEach(function (pc, idx) { v[pc] = fr(-M[idx][f].n, M[idx][f].d); });
      return v;
    });
  }

  // дроби → наименьшие целые
  function toIntegers(vec) {
    var l = 1n;
    vec.forEach(function (x) { l = l * x.d / gcd(l, x.d); });
    var ints = vec.map(function (x) { return x.n * (l / x.d); });
    var g = 0n;
    ints.forEach(function (x) { g = gcd(g, x); });
    if (g > 1n) ints = ints.map(function (x) { return x / g; });
    if (ints.every(function (x) { return x <= 0n; })) ints = ints.map(function (x) { return -x; });
    return ints;
  }

  // ---------- уравнивание ----------
  function balance(eq) {
    var norm = String(eq).replace(/[→⟶=>]+/g, '=').replace(/\s+/g, ' ').trim();
    var sides = norm.split('=');
    if (sides.length !== 2) throw new Error(t_bl('errTwoSides'));

    var left = sides[0].split('+').map(function (s) { return s.trim(); }).filter(Boolean);
    var right = sides[1].split('+').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!left.length || !right.length) throw new Error(t_bl('errNoSpeciesOneSide'));

    var species = left.concat(right);
    if (species.length > 24) throw new Error(t_bl('errTooManySpecies'));

    var comp = species.map(counts);
    var els = [];
    comp.forEach(function (c) {
      Object.keys(c).forEach(function (e) { if (els.indexOf(e) === -1) els.push(e); });
    });

    // элемент, которого нет на одной из сторон, — верный признак опечатки
    els.forEach(function (e) {
      var inL = left.some(function (_, i) { return comp[i][e]; });
      var inR = right.some(function (_, i) { return comp[left.length + i][e]; });
      if (!inL || !inR) {
        throw new Error(t_bl('errElementOneSide')(e));
      }
    });

    var M = els.map(function (e) {
      return species.map(function (_, i) {
        var v = comp[i][e] || 0;
        return fr(BigInt(i < left.length ? v : -v));
      });
    });

    var ns = nullSpace(M, species.length);
    if (ns.length === 0) throw new Error(t_bl('errCannotBalance'));
    if (ns.length > 1) {
      throw new Error(t_bl('errInfiniteSolutions'));
    }

    var ints = toIntegers(ns[0]);
    if (ints.some(function (x) { return x <= 0n; })) {
      throw new Error(t_bl('errNegativeOnly'));
    }

    return { left: left, right: right, coef: ints.map(String), comp: comp, els: els };
  }

  // ---------- вывод ----------
  function run() {
    errEl.classList.remove('show');
    resEl.classList.remove('show');
    try {
      var r = balance(input.value);
      show(r);
    } catch (e) {
      errEl.textContent = e.message;
      errEl.classList.add('show');
    }
  }

  function show(r) {
    var side = function (names, offset) {
      return names.map(function (s, i) {
        var k = r.coef[offset + i];
        return '<span class="bl-term">' +
          (k !== '1' ? '<b class="bl-k">' + k + '</b>' : '') +
          '<span class="bl-f">' + fmtFormula(s) + '</span></span>';
      }).join('<span class="bl-plus">+</span>');
    };

    // проверка равенства по каждому элементу — показываем таблицей
    var check = r.els.map(function (e) {
      var l = 0, rr = 0;
      r.left.forEach(function (_, i) { l += (r.comp[i][e] || 0) * Number(r.coef[i]); });
      r.right.forEach(function (_, i) {
        rr += (r.comp[r.left.length + i][e] || 0) * Number(r.coef[r.left.length + i]);
      });
      return { el: e, l: l, r: rr, ok: l === rr };
    });

    resEl.innerHTML =
      '<div class="bl-eq">' + side(r.left, 0) +
        '<span class="bl-arrow">→</span>' + side(r.right, r.left.length) + '</div>' +
      '<div class="bl-check-title">' + t_bl('checkTitle') + '</div>' +
      '<div class="bl-check">' +
        check.map(function (c) {
          return '<div class="bl-chk' + (c.ok ? '' : ' is-bad') + '">' +
            '<b>' + c.el + '</b><span>' + c.l + ' = ' + c.r + '</span></div>';
        }).join('') +
      '</div>' +
      '<button class="bl-copy" type="button">' + t_bl('copyEquation') + '</button>';

    resEl.classList.add('show');
    resEl.querySelector('.bl-copy').addEventListener('click', function () {
      var txt = r.left.map(function (s, i) {
        return (r.coef[i] !== '1' ? r.coef[i] + ' ' : '') + s;
      }).join(' + ') + ' → ' + r.right.map(function (s, i) {
        var k = r.coef[r.left.length + i];
        return (k !== '1' ? k + ' ' : '') + s;
      }).join(' + ');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { showToast(t_bl('copied')); },
                                                function () { showToast(t_bl('copyFailed')); });
      }
    });
  }

  // индексы делаем подстрочными — так формула читается как в учебнике
  function fmtFormula(s) {
    return escapeHtml(s).replace(/(\d+)/g, '<sub>$1</sub>');
  }

  examples.addEventListener('click', function (e) {
    var b = e.target.closest('.bl-ex');
    if (!b) return;
    input.value = b.dataset.eq;
    run();
  });

  btnGo.addEventListener('click', run);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  input.value = 'KMnO4 + HCl = KCl + MnCl2 + H2O + Cl2';
  run();
})();
