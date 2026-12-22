// ============================================================
// Молярная масса и состав вещества.
//
// Разбор формулы — рекурсивный спуск: скобки любой вложенности, квадратные
// скобки комплексов (K4[Fe(CN)6]), кристаллогидраты через точку или ·
// (CuSO4·5H2O), коэффициент перед формулой (2H2O).
//
// Символ элемента распознаётся жадно, но с откатом: «Co» — это кобальт,
// а «CO» — угарный газ, разница только в регистре второй буквы. Наивный
// разбор здесь ошибается чаще всего.
//
// Массы элементов — те же, что в таблице Менделеева: значения ИЮПАК,
// сверенные с эталонными.
// ============================================================

(function () {
  'use strict';

  var L_MM = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var MASS = {"H":1.008,"He":4.0026,"Li":6.94,"Be":9.0122,"B":10.81,"C":12.011,"N":14.007,"O":15.999,"F":18.9984,"Ne":20.1797,"Na":22.9898,"Mg":24.305,"Al":26.9815,"Si":28.085,"P":30.9738,"S":32.06,"Cl":35.45,"Ar":39.948,"K":39.0983,"Ca":40.078,"Sc":44.9559,"Ti":47.867,"V":50.9415,"Cr":51.9961,"Mn":54.938,"Fe":55.845,"Co":58.9332,"Ni":58.6934,"Cu":63.546,"Zn":65.38,"Ga":69.723,"Ge":72.63,"As":74.9216,"Se":78.971,"Br":79.904,"Kr":83.798,"Rb":85.4678,"Sr":87.62,"Y":88.9058,"Zr":91.224,"Nb":92.9064,"Mo":95.95,"Tc":97.9072,"Ru":101.07,"Rh":102.9055,"Pd":106.42,"Ag":107.8682,"Cd":112.414,"In":114.818,"Sn":118.71,"Sb":121.76,"Te":127.6,"I":126.9045,"Xe":131.293,"Cs":132.9055,"Ba":137.327,"La":138.9055,"Ce":140.116,"Pr":140.9077,"Nd":144.242,"Pm":144.9128,"Sm":150.36,"Eu":151.964,"Gd":157.25,"Tb":158.9254,"Dy":162.5,"Ho":164.9303,"Er":167.259,"Tm":168.9342,"Yb":173.045,"Lu":174.9668,"Hf":178.49,"Ta":180.9479,"W":183.84,"Re":186.207,"Os":190.23,"Ir":192.217,"Pt":195.084,"Au":196.9666,"Hg":200.592,"Tl":204.38,"Pb":207.2,"Bi":208.9804,"Po":209.0,"At":210.0,"Rn":222.0,"Fr":223.0,"Ra":226.0,"Ac":227.0,"Th":232.0377,"Pa":231.0359,"U":238.0289,"Np":237.0,"Pu":244.0,"Am":243.0,"Cm":247.0,"Bk":247.0,"Cf":251.0,"Es":252.0,"Fm":257.0,"Md":258.0,"No":259.0,"Lr":262.0,"Rf":267.0,"Db":268.0,"Sg":271.0,"Bh":274.0,"Hs":269.0,"Mt":276.0,"Ds":281.0,"Rg":281.0,"Cn":285.0,"Nh":286.0,"Fl":289.0,"Mc":288.0,"Lv":293.0,"Ts":294.0,"Og":294.0};

  var NAMES_BY_LANG = {
    ru: {"H":"Водород","He":"Гелий","Li":"Литий","Be":"Бериллий","B":"Бор","C":"Углерод","N":"Азот","O":"Кислород","F":"Фтор","Ne":"Неон","Na":"Натрий","Mg":"Магний","Al":"Алюминий","Si":"Кремний","P":"Фосфор","S":"Сера","Cl":"Хлор","Ar":"Аргон","K":"Калий","Ca":"Кальций","Sc":"Скандий","Ti":"Титан","V":"Ванадий","Cr":"Хром","Mn":"Марганец","Fe":"Железо","Co":"Кобальт","Ni":"Никель","Cu":"Медь","Zn":"Цинк","Ga":"Галлий","Ge":"Германий","As":"Мышьяк","Se":"Селен","Br":"Бром","Kr":"Криптон","Rb":"Рубидий","Sr":"Стронций","Y":"Иттрий","Zr":"Цирконий","Nb":"Ниобий","Mo":"Молибден","Tc":"Технеций","Ru":"Рутений","Rh":"Родий","Pd":"Палладий","Ag":"Серебро","Cd":"Кадмий","In":"Индий","Sn":"Олово","Sb":"Сурьма","Te":"Теллур","I":"Иод","Xe":"Ксенон","Cs":"Цезий","Ba":"Барий","La":"Лантан","Ce":"Церий","Pr":"Празеодим","Nd":"Неодим","Pm":"Прометий","Sm":"Самарий","Eu":"Европий","Gd":"Гадолиний","Tb":"Тербий","Dy":"Диспрозий","Ho":"Гольмий","Er":"Эрбий","Tm":"Тулий","Yb":"Иттербий","Lu":"Лютеций","Hf":"Гафний","Ta":"Тантал","W":"Вольфрам","Re":"Рений","Os":"Осмий","Ir":"Иридий","Pt":"Платина","Au":"Золото","Hg":"Ртуть","Tl":"Таллий","Pb":"Свинец","Bi":"Висмут","Po":"Полоний","At":"Астат","Rn":"Радон","Fr":"Франций","Ra":"Радий","Ac":"Актиний","Th":"Торий","Pa":"Протактиний","U":"Уран","Np":"Нептуний","Pu":"Плутоний","Am":"Америций","Cm":"Кюрий","Bk":"Берклий","Cf":"Калифорний","Es":"Эйнштейний","Fm":"Фермий","Md":"Менделевий","No":"Нобелий","Lr":"Лоуренсий","Rf":"Резерфордий","Db":"Дубний","Sg":"Сиборгий","Bh":"Борий","Hs":"Хассий","Mt":"Мейтнерий","Ds":"Дармштадтий","Rg":"Рентгений","Cn":"Коперниций","Nh":"Нихоний","Fl":"Флеровий","Mc":"Московий","Lv":"Ливерморий","Ts":"Теннессин","Og":"Оганесон"},
    en: {"H":"Hydrogen","He":"Helium","Li":"Lithium","Be":"Beryllium","B":"Boron","C":"Carbon","N":"Nitrogen","O":"Oxygen","F":"Fluorine","Ne":"Neon","Na":"Sodium","Mg":"Magnesium","Al":"Aluminium","Si":"Silicon","P":"Phosphorus","S":"Sulfur","Cl":"Chlorine","Ar":"Argon","K":"Potassium","Ca":"Calcium","Sc":"Scandium","Ti":"Titanium","V":"Vanadium","Cr":"Chromium","Mn":"Manganese","Fe":"Iron","Co":"Cobalt","Ni":"Nickel","Cu":"Copper","Zn":"Zinc","Ga":"Gallium","Ge":"Germanium","As":"Arsenic","Se":"Selenium","Br":"Bromine","Kr":"Krypton","Rb":"Rubidium","Sr":"Strontium","Y":"Yttrium","Zr":"Zirconium","Nb":"Niobium","Mo":"Molybdenum","Tc":"Technetium","Ru":"Ruthenium","Rh":"Rhodium","Pd":"Palladium","Ag":"Silver","Cd":"Cadmium","In":"Indium","Sn":"Tin","Sb":"Antimony","Te":"Tellurium","I":"Iodine","Xe":"Xenon","Cs":"Caesium","Ba":"Barium","La":"Lanthanum","Ce":"Cerium","Pr":"Praseodymium","Nd":"Neodymium","Pm":"Promethium","Sm":"Samarium","Eu":"Europium","Gd":"Gadolinium","Tb":"Terbium","Dy":"Dysprosium","Ho":"Holmium","Er":"Erbium","Tm":"Thulium","Yb":"Ytterbium","Lu":"Lutetium","Hf":"Hafnium","Ta":"Tantalum","W":"Tungsten","Re":"Rhenium","Os":"Osmium","Ir":"Iridium","Pt":"Platinum","Au":"Gold","Hg":"Mercury","Tl":"Thallium","Pb":"Lead","Bi":"Bismuth","Po":"Polonium","At":"Astatine","Rn":"Radon","Fr":"Francium","Ra":"Radium","Ac":"Actinium","Th":"Thorium","Pa":"Protactinium","U":"Uranium","Np":"Neptunium","Pu":"Plutonium","Am":"Americium","Cm":"Curium","Bk":"Berkelium","Cf":"Californium","Es":"Einsteinium","Fm":"Fermium","Md":"Mendelevium","No":"Nobelium","Lr":"Lawrencium","Rf":"Rutherfordium","Db":"Dubnium","Sg":"Seaborgium","Bh":"Bohrium","Hs":"Hassium","Mt":"Meitnerium","Ds":"Darmstadtium","Rg":"Roentgenium","Cn":"Copernicium","Nh":"Nihonium","Fl":"Flerovium","Mc":"Moscovium","Lv":"Livermorium","Ts":"Tennessine","Og":"Oganesson"},
    es: {"H":"Hidrógeno","He":"Helio","Li":"Litio","Be":"Berilio","B":"Boro","C":"Carbono","N":"Nitrógeno","O":"Oxígeno","F":"Flúor","Ne":"Neón","Na":"Sodio","Mg":"Magnesio","Al":"Aluminio","Si":"Silicio","P":"Fósforo","S":"Azufre","Cl":"Cloro","Ar":"Argón","K":"Potasio","Ca":"Calcio","Sc":"Escandio","Ti":"Titanio","V":"Vanadio","Cr":"Cromo","Mn":"Manganeso","Fe":"Hierro","Co":"Cobalto","Ni":"Níquel","Cu":"Cobre","Zn":"Zinc","Ga":"Galio","Ge":"Germanio","As":"Arsénico","Se":"Selenio","Br":"Bromo","Kr":"Kriptón","Rb":"Rubidio","Sr":"Estroncio","Y":"Itrio","Zr":"Zirconio","Nb":"Niobio","Mo":"Molibdeno","Tc":"Tecnecio","Ru":"Rutenio","Rh":"Rodio","Pd":"Paladio","Ag":"Plata","Cd":"Cadmio","In":"Indio","Sn":"Estaño","Sb":"Antimonio","Te":"Telurio","I":"Yodo","Xe":"Xenón","Cs":"Cesio","Ba":"Bario","La":"Lantano","Ce":"Cerio","Pr":"Praseodimio","Nd":"Neodimio","Pm":"Prometio","Sm":"Samario","Eu":"Europio","Gd":"Gadolinio","Tb":"Terbio","Dy":"Disprosio","Ho":"Holmio","Er":"Erbio","Tm":"Tulio","Yb":"Iterbio","Lu":"Lutecio","Hf":"Hafnio","Ta":"Tántalo","W":"Wolframio","Re":"Renio","Os":"Osmio","Ir":"Iridio","Pt":"Platino","Au":"Oro","Hg":"Mercurio","Tl":"Talio","Pb":"Plomo","Bi":"Bismuto","Po":"Polonio","At":"Astato","Rn":"Radón","Fr":"Francio","Ra":"Radio","Ac":"Actinio","Th":"Torio","Pa":"Protactinio","U":"Uranio","Np":"Neptunio","Pu":"Plutonio","Am":"Americio","Cm":"Curio","Bk":"Berkelio","Cf":"Californio","Es":"Einstenio","Fm":"Fermio","Md":"Mendelevio","No":"Nobelio","Lr":"Lawrencio","Rf":"Rutherfordio","Db":"Dubnio","Sg":"Seaborgio","Bh":"Bohrio","Hs":"Hasio","Mt":"Meitnerio","Ds":"Darmstadtio","Rg":"Roentgenio","Cn":"Copernicio","Nh":"Nihonio","Fl":"Flerovio","Mc":"Moscovio","Lv":"Livermorio","Ts":"Teneso","Og":"Oganesón"},
    uk: {"H":"Водень","He":"Гелій","Li":"Літій","Be":"Берилій","B":"Бор","C":"Вуглець","N":"Азот","O":"Кисень","F":"Фтор","Ne":"Неон","Na":"Натрій","Mg":"Магній","Al":"Алюміній","Si":"Кремній","P":"Фосфор","S":"Сірка","Cl":"Хлор","Ar":"Аргон","K":"Калій","Ca":"Кальцій","Sc":"Скандій","Ti":"Титан","V":"Ванадій","Cr":"Хром","Mn":"Марганець","Fe":"Залізо","Co":"Кобальт","Ni":"Нікель","Cu":"Мідь","Zn":"Цинк","Ga":"Галій","Ge":"Германій","As":"Арсен","Se":"Селен","Br":"Бром","Kr":"Криптон","Rb":"Рубідій","Sr":"Стронцій","Y":"Ітрій","Zr":"Цирконій","Nb":"Ніобій","Mo":"Молібден","Tc":"Технецій","Ru":"Рутеній","Rh":"Родій","Pd":"Паладій","Ag":"Срібло","Cd":"Кадмій","In":"Індій","Sn":"Олово","Sb":"Стибій","Te":"Телур","I":"Йод","Xe":"Ксенон","Cs":"Цезій","Ba":"Барій","La":"Лантан","Ce":"Церій","Pr":"Празеодим","Nd":"Неодим","Pm":"Прометій","Sm":"Самарій","Eu":"Європій","Gd":"Гадоліній","Tb":"Тербій","Dy":"Диспрозій","Ho":"Гольмій","Er":"Ербій","Tm":"Тулій","Yb":"Ітербій","Lu":"Лютецій","Hf":"Гафній","Ta":"Тантал","W":"Вольфрам","Re":"Реній","Os":"Осмій","Ir":"Іридій","Pt":"Платина","Au":"Золото","Hg":"Ртуть","Tl":"Талій","Pb":"Свинець","Bi":"Бісмут","Po":"Полоній","At":"Астат","Rn":"Радон","Fr":"Францій","Ra":"Радій","Ac":"Актиній","Th":"Торій","Pa":"Протактиній","U":"Уран","Np":"Нептуній","Pu":"Плутоній","Am":"Америцій","Cm":"Кюрій","Bk":"Берклій","Cf":"Каліфорній","Es":"Ейнштейній","Fm":"Фермій","Md":"Менделевій","No":"Нобелій","Lr":"Лоуренсій","Rf":"Резерфордій","Db":"Дубній","Sg":"Сиборгій","Bh":"Борій","Hs":"Гасій","Mt":"Мейтнерій","Ds":"Дармштадтій","Rg":"Рентгеній","Cn":"Коперницій","Nh":"Ніхоній","Fl":"Флеровій","Mc":"Московій","Lv":"Ліверморій","Ts":"Теннессин","Og":"Оганесон"},
  };
  var NAMES = NAMES_BY_LANG[L_MM] || NAMES_BY_LANG.ru;

  var T_MM = {
    ru: {
      errEnterFormula: 'Введите формулу',
      errExtraDot: 'Лишняя точка в формуле',
      errAfterCoeffNoFormula: 'После коэффициента нет формулы',
      errUnknownChar: function (ch, pos) { return 'Не понимаю символ «' + ch + '» в позиции ' + pos; },
      errExtraCloseBracket: 'Лишняя закрывающая скобка',
      errUnclosedBracket: function (open) { return 'Не закрыта скобка ' + open; },
      errUnknownElement: function (sym) { return 'Неизвестный элемент «' + sym + '»'; },
      errNumberNoElement: function (pos) { return 'Число без элемента в позиции ' + pos; },
      errZeroIndex: 'Индекс не может быть нулём',
      errNoElements: 'В формуле нет элементов',
      unit: 'г/моль',
      elementsCount: function (n) { return 'элементов: ' + n; },
      atomsCount: function (n) { return 'атомов в формуле: ' + n; },
      copyResult: 'Копировать результат',
      copied: 'Скопировано',
      copyFailed: 'Не удалось скопировать',
      decSep: ',',
    },
    en: {
      errEnterFormula: 'Enter a formula',
      errExtraDot: 'Extra dot in the formula',
      errAfterCoeffNoFormula: 'No formula after the coefficient',
      errUnknownChar: function (ch, pos) { return "Don't understand \"" + ch + '" at position ' + pos; },
      errExtraCloseBracket: 'Extra closing bracket',
      errUnclosedBracket: function (open) { return 'Unclosed bracket ' + open; },
      errUnknownElement: function (sym) { return 'Unknown element "' + sym + '"'; },
      errNumberNoElement: function (pos) { return 'Number with no element at position ' + pos; },
      errZeroIndex: "A subscript can't be zero",
      errNoElements: 'The formula has no elements',
      unit: 'g/mol',
      elementsCount: function (n) { return 'elements: ' + n; },
      atomsCount: function (n) { return 'atoms in formula: ' + n; },
      copyResult: 'Copy result',
      copied: 'Copied',
      copyFailed: "Couldn't copy",
      decSep: '.',
    },
    es: {
      errEnterFormula: 'Introduce una fórmula',
      errExtraDot: 'Punto de más en la fórmula',
      errAfterCoeffNoFormula: 'No hay fórmula después del coeficiente',
      errUnknownChar: function (ch, pos) { return 'No entiendo el símbolo «' + ch + '» en la posición ' + pos; },
      errExtraCloseBracket: 'Paréntesis de cierre de más',
      errUnclosedBracket: function (open) { return 'Paréntesis sin cerrar ' + open; },
      errUnknownElement: function (sym) { return 'Elemento desconocido «' + sym + '»'; },
      errNumberNoElement: function (pos) { return 'Número sin elemento en la posición ' + pos; },
      errZeroIndex: 'Un subíndice no puede ser cero',
      errNoElements: 'La fórmula no tiene elementos',
      unit: 'g/mol',
      elementsCount: function (n) { return 'elementos: ' + n; },
      atomsCount: function (n) { return 'átomos en la fórmula: ' + n; },
      copyResult: 'Copiar resultado',
      copied: 'Copiado',
      copyFailed: 'No se pudo copiar',
      decSep: ',',
    },
    uk: {
      errEnterFormula: 'Введіть формулу',
      errExtraDot: 'Зайва крапка у формулі',
      errAfterCoeffNoFormula: 'Після коефіцієнта немає формули',
      errUnknownChar: function (ch, pos) { return 'Не розумію символ «' + ch + '» у позиції ' + pos; },
      errExtraCloseBracket: 'Зайва закривна дужка',
      errUnclosedBracket: function (open) { return 'Не закрито дужку ' + open; },
      errUnknownElement: function (sym) { return 'Невідомий елемент «' + sym + '»'; },
      errNumberNoElement: function (pos) { return 'Число без елемента в позиції ' + pos; },
      errZeroIndex: 'Індекс не може бути нулем',
      errNoElements: 'У формулі немає елементів',
      unit: 'г/моль',
      elementsCount: function (n) { return 'елементів: ' + n; },
      atomsCount: function (n) { return 'атомів у формулі: ' + n; },
      copyResult: 'Копіювати результат',
      copied: 'Скопійовано',
      copyFailed: 'Не вдалося скопіювати',
      decSep: ',',
    },
  };

  function t_mm(key) {
    var dict = T_MM[L_MM] || T_MM.ru;
    var v = dict[key];
    return v !== undefined ? v : T_MM.ru[key];
  }

  var input   = document.getElementById('mm-input');
  var btnCalc = document.getElementById('mm-calc');
  var resEl   = document.getElementById('mm-result');
  var errEl   = document.getElementById('mm-error');
  var examples = document.getElementById('mm-examples');
  var convEl  = document.getElementById('mm-convert');
  var toast   = document.getElementById('toast');

  var current = null;   // последний удачный разбор

  // ---------- разбор формулы ----------
  function parse(src) {
    var s = String(src)
      .replace(/\s+/g, '')
      .replace(/[·•∙*]/g, '.')          // разные варианты точки гидрата
      .replace(/[₀-₉]/g, function (c) {   // подстрочные цифры
        return String.fromCharCode(c.charCodeAt(0) - 0x2080 + 48);
      });
    if (!s) throw new Error(t_mm('errEnterFormula'));

    // кристаллогидрат: части через точку складываются
    var parts = s.split('.');
    var total = {};
    parts.forEach(function (p) {
      if (!p) throw new Error(t_mm('errExtraDot'));
      var mult = 1;
      var m = /^(\d+)/.exec(p);
      if (m) { mult = parseInt(m[1], 10); p = p.slice(m[1].length); }
      if (!p) throw new Error(t_mm('errAfterCoeffNoFormula'));
      var counts = parseGroup(p);
      Object.keys(counts).forEach(function (el) {
        total[el] = (total[el] || 0) + counts[el] * mult;
      });
    });
    return total;
  }

  function parseGroup(str) {
    var pos = 0;
    var counts = walk();
    if (pos < str.length) {
      throw new Error(t_mm('errUnknownChar')(str[pos], pos + 1));
    }
    return counts;

    function walk(stopper) {
      var acc = {};
      while (pos < str.length) {
        var ch = str[pos];

        if (ch === ')' || ch === ']' || ch === '}') {
          if (!stopper) throw new Error(t_mm('errExtraCloseBracket'));
          return acc;
        }

        if (ch === '(' || ch === '[' || ch === '{') {
          var open = ch;
          pos++;
          var inner = walk(open);
          var close = str[pos];
          if (!close || !matches(open, close)) throw new Error(t_mm('errUnclosedBracket')(open));
          pos++;
          var n = readNumber();
          merge(acc, inner, n);
          continue;
        }

        if (/[A-Z]/.test(ch)) {
          var sym = readSymbol();
          var cnt = readNumber();
          acc[sym] = (acc[sym] || 0) + cnt;
          continue;
        }

        if (/\d/.test(ch)) throw new Error(t_mm('errNumberNoElement')(pos + 1));
        throw new Error(t_mm('errUnknownChar')(ch, pos + 1));
      }
      if (stopper) throw new Error(t_mm('errUnclosedBracket')(stopper));
      return acc;
    }

    // Жадно берём двухбуквенный символ, но откатываемся, если такого элемента
    // нет: иначе «CO» (угарный газ) прочиталось бы как кобальт «Co»... а вот
    // «Nb» распознать без этого шага вообще нельзя.
    function readSymbol() {
      var two = str.substr(pos, 2);
      if (two.length === 2 && /^[A-Z][a-z]$/.test(two) && MASS[two] !== undefined) {
        pos += 2;
        return two;
      }
      var one = str[pos];
      if (MASS[one] === undefined) {
        var guess = /^[A-Z][a-z]$/.test(two) ? two : one;
        throw new Error(t_mm('errUnknownElement')(guess));
      }
      pos += 1;
      return one;
    }

    function readNumber() {
      var m = /^\d+/.exec(str.slice(pos));
      if (!m) return 1;
      pos += m[0].length;
      var n = parseInt(m[0], 10);
      if (n === 0) throw new Error(t_mm('errZeroIndex'));
      return n;
    }

    function matches(o, c) {
      return (o === '(' && c === ')') || (o === '[' && c === ']') || (o === '{' && c === '}');
    }

    function merge(target, src, mult) {
      Object.keys(src).forEach(function (k) {
        target[k] = (target[k] || 0) + src[k] * mult;
      });
    }
  }

  // ---------- расчёт ----------
  function compute(counts) {
    var rows = Object.keys(counts).map(function (el) {
      var m = MASS[el] * counts[el];
      return { el: el, name: NAMES[el] || el, n: counts[el], mass: m };
    });
    var total = rows.reduce(function (s, r) { return s + r.mass; }, 0);
    rows.forEach(function (r) { r.pct = total ? r.mass / total * 100 : 0; });
    // тяжёлые элементы сверху — так состав читается быстрее
    rows.sort(function (a, b) { return b.pct - a.pct; });
    return { rows: rows, total: total, atoms: rows.reduce(function (s, r) { return s + r.n; }, 0) };
  }

  // ---------- вывод ----------
  function run() {
    var raw = input.value.trim();
    errEl.classList.remove('show');
    try {
      var counts = parse(raw);
      if (!Object.keys(counts).length) throw new Error(t_mm('errNoElements'));
      current = compute(counts);
      current.formula = raw;
      show(current);
    } catch (e) {
      resEl.classList.remove('show');
      convEl.classList.remove('show');
      errEl.textContent = e.message;
      errEl.classList.add('show');
    }
  }

  function show(r) {
    resEl.innerHTML =
      '<div class="mm-total">' +
        '<div class="mm-total-num">' + fmt(r.total, 4) + ' <span>' + t_mm('unit') + '</span></div>' +
        '<div class="mm-total-sub">' + escapeHtml(r.formula) + ' · ' + t_mm('elementsCount')(r.rows.length) +
          ' · ' + t_mm('atomsCount')(r.atoms) + '</div>' +
      '</div>' +
      '<div class="mm-rows">' +
        r.rows.map(function (x) {
          return '<div class="mm-row">' +
            '<div class="mm-el">' + x.el + '</div>' +
            '<div class="mm-info">' +
              '<div class="mm-name">' + x.name + ' <span>× ' + x.n + '</span></div>' +
              '<div class="mm-bar"><span style="width:' + x.pct.toFixed(2) + '%"></span></div>' +
            '</div>' +
            '<div class="mm-nums">' +
              '<b>' + x.pct.toFixed(2) + ' %</b>' +
              '<span>' + fmt(x.mass, 3) + ' ' + t_mm('unit') + '</span>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<button class="mm-copy" type="button">' + t_mm('copyResult') + '</button>';

    resEl.classList.add('show');
    resEl.querySelector('.mm-copy').addEventListener('click', function () {
      var t = r.formula + ' — ' + fmt(r.total, 4) + ' ' + t_mm('unit') + '\n' +
        r.rows.map(function (x) {
          return x.name + ' (' + x.el + ') × ' + x.n + ': ' + x.pct.toFixed(2) + ' %, ' + fmt(x.mass, 3) + ' ' + t_mm('unit');
        }).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { showToast(t_mm('copied')); },
                                              function () { showToast(t_mm('copyFailed')); });
      }
    });

    convEl.classList.add('show');
    recalcConv('g');
  }

  // ---------- граммы ↔ моли ----------
  var gEl = document.getElementById('mm-g');
  var nEl = document.getElementById('mm-n');

  gEl.addEventListener('input', function () { recalcConv('g'); });
  nEl.addEventListener('input', function () { recalcConv('n'); });

  function recalcConv(from) {
    if (!current || !current.total) return;
    if (from === 'g') {
      var g = num(gEl.value);
      nEl.value = g === null ? '' : trim(g / current.total);
    } else {
      var n = num(nEl.value);
      gEl.value = n === null ? '' : trim(n * current.total);
    }
  }

  function num(v) {
    var s = String(v).trim().replace(',', '.');
    if (s === '') return null;
    var n = Number(s);
    return isFinite(n) ? n : null;
  }
  function trim(v) {
    if (v === 0) return '0';
    var a = Math.abs(v);
    if (a < 1e-4 || a >= 1e7) return v.toExponential(4);
    return String(parseFloat(v.toPrecision(6)));
  }

  // ---------- примеры ----------
  examples.addEventListener('click', function (e) {
    var b = e.target.closest('.mm-ex');
    if (!b) return;
    input.value = b.dataset.f;
    run();
    input.focus();
  });

  btnCalc.addEventListener('click', run);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });

  // ---------- утилиты ----------
  function fmt(v, digits) {
    return String(parseFloat(v.toFixed(digits))).replace('.', t_mm('decSep'));
  }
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

  input.value = 'CuSO4·5H2O';
  run();
})();
