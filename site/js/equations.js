// ============================================================
// Уравнения и системы.
//
// Два решателя:
//  1. Квадратное уравнение — с дискриминантом, разложением на множители,
//     вершиной параболы и комплексными корнями, когда D < 0. Показываем ход
//     решения, а не только ответ: инструментом пользуются, чтобы понять,
//     где ошибся, а не чтобы списать число.
//  2. Система линейных уравнений — метод Гаусса на ТОЧНЫХ дробях (BigInt).
//     Обычный калькулятор выдал бы 0.3333333333, здесь получится ⅓.
//     Заодно точная арифметика не путает вырожденную систему с почти
//     вырожденной, а это самая частая ошибка численных методов.
// ============================================================

(function () {
  'use strict';

  var toast = document.getElementById('toast');

  var L_EQ = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_EQ = {
    ru: {
      errCoeffNotNumber: 'Коэффициенты должны быть числами',
      infiniteSolutionsAllZero: 'При a = b = c = 0 уравнение верно при любом x — корней бесконечно много.',
      noSolutionsCEq: function (c) { return 'При a = 0 и b = 0 уравнение превращается в ' + c + ' = 0 — решений нет.'; },
      linearNote: function (b, c) { return 'Коэффициент a равен нулю, поэтому уравнение не квадратное, а линейное: ' + b + 'x + ' + c + ' = 0'; },
      discriminantTitle: 'Дискриминант',
      discriminantBody: function (b, a, c, D) { return 'D = b² − 4ac = ' + b + '² − 4·' + a + '·' + c + ' = <b>' + D + '</b>'; },
      twoRootsTitle: 'Два разных корня',
      twoRootsBody: 'D &gt; 0, поэтому x = (−b ± √D) / 2a',
      factorTitle: 'Разложение на множители',
      vietaTitle: 'Теорема Виета',
      vietaBody: function (sum, prod) { return 'x₁ + x₂ = ' + sum + ' = −b/a &nbsp; x₁·x₂ = ' + prod + ' = c/a'; },
      oneRootTitle: 'Один корень (двукратный)',
      oneRootBody: 'D = 0, поэтому x = −b / 2a',
      noRealRootsTitle: 'Действительных корней нет',
      noRealRootsBody: 'D &lt; 0 — парабола не пересекает ось X. Комплексные корни существуют:',
      vertexTitle: 'Вершина параболы',
      vertexBody: function (vx, vy, dir) { return '(' + vx + '; ' + vy + '), ветви направлены ' + dir; },
      up: 'вверх',
      down: 'вниз',
      errNotNumber: 'Все коэффициенты должны быть числами. Можно вводить дроби вида 3/4.',
      noSolutions: 'Решений нет.',
      noSolutionsBody: function (line) { return 'После преобразований получилась строка вида 0 = ' + line + ' — условия противоречат друг другу. Геометрически это параллельные прямые или плоскости.'; },
      infiniteSolutions: 'Решений бесконечно много.',
      infiniteSolutionsBody: function (rank, n) { return 'Уравнений, независимых друг от друга, оказалось ' + rank + ' при ' + n + ' неизвестных: часть уравнений повторяет другие. Одна из переменных остаётся свободной.'; },
      checkTitle: 'Проверка подстановкой',
      eqLine: function (i, sum, rhs, mark) { return 'Уравнение ' + i + ': ' + sum + ' = ' + rhs + ' ' + mark; },
      checkFailed: 'Проверка не сошлась — сообщите нам, это ошибка инструмента.',
      coeffLabel: 'коэффициент',
      freeLabel: 'свободный член',
      decSep: ',',
    },
    en: {
      errCoeffNotNumber: 'Coefficients must be numbers',
      infiniteSolutionsAllZero: 'With a = b = c = 0 the equation holds for any x — infinitely many roots.',
      noSolutionsCEq: function (c) { return 'With a = 0 and b = 0 the equation becomes ' + c + ' = 0 — no solutions.'; },
      linearNote: function (b, c) { return 'Coefficient a is zero, so this isn’t a quadratic equation but a linear one: ' + b + 'x + ' + c + ' = 0'; },
      discriminantTitle: 'Discriminant',
      discriminantBody: function (b, a, c, D) { return 'D = b² − 4ac = ' + b + '² − 4·' + a + '·' + c + ' = <b>' + D + '</b>'; },
      twoRootsTitle: 'Two distinct roots',
      twoRootsBody: 'D &gt; 0, so x = (−b ± √D) / 2a',
      factorTitle: 'Factored form',
      vietaTitle: 'Vieta’s formulas',
      vietaBody: function (sum, prod) { return 'x₁ + x₂ = ' + sum + ' = −b/a &nbsp; x₁·x₂ = ' + prod + ' = c/a'; },
      oneRootTitle: 'One root (double)',
      oneRootBody: 'D = 0, so x = −b / 2a',
      noRealRootsTitle: 'No real roots',
      noRealRootsBody: 'D &lt; 0 — the parabola never crosses the X axis. Complex roots exist:',
      vertexTitle: 'Vertex of the parabola',
      vertexBody: function (vx, vy, dir) { return '(' + vx + '; ' + vy + '), the branches point ' + dir; },
      up: 'upward',
      down: 'downward',
      errNotNumber: 'All coefficients must be numbers. You can enter fractions like 3/4.',
      noSolutions: 'No solutions.',
      noSolutionsBody: function (line) { return 'After row reduction we got a row of the form 0 = ' + line + ' — the conditions contradict each other. Geometrically, these are parallel lines or planes.'; },
      infiniteSolutions: 'Infinitely many solutions.',
      infiniteSolutionsBody: function (rank, n) { return 'Only ' + rank + ' of the equations turned out to be independent, for ' + n + ' unknowns: some equations repeat others. One variable stays free.'; },
      checkTitle: 'Check by substitution',
      eqLine: function (i, sum, rhs, mark) { return 'Equation ' + i + ': ' + sum + ' = ' + rhs + ' ' + mark; },
      checkFailed: 'The check didn’t match — please let us know, that’s a bug in the tool.',
      coeffLabel: 'coefficient',
      freeLabel: 'constant term',
      decSep: '.',
    },
    es: {
      errCoeffNotNumber: 'Los coeficientes deben ser números',
      infiniteSolutionsAllZero: 'Con a = b = c = 0 la ecuación se cumple para cualquier x — infinitas raíces.',
      noSolutionsCEq: function (c) { return 'Con a = 0 y b = 0 la ecuación se convierte en ' + c + ' = 0 — no hay solución.'; },
      linearNote: function (b, c) { return 'El coeficiente a es cero, así que esta no es una ecuación cuadrática sino lineal: ' + b + 'x + ' + c + ' = 0'; },
      discriminantTitle: 'Discriminante',
      discriminantBody: function (b, a, c, D) { return 'D = b² − 4ac = ' + b + '² − 4·' + a + '·' + c + ' = <b>' + D + '</b>'; },
      twoRootsTitle: 'Dos raíces distintas',
      twoRootsBody: 'D &gt; 0, así que x = (−b ± √D) / 2a',
      factorTitle: 'Forma factorizada',
      vietaTitle: 'Fórmulas de Vieta',
      vietaBody: function (sum, prod) { return 'x₁ + x₂ = ' + sum + ' = −b/a &nbsp; x₁·x₂ = ' + prod + ' = c/a'; },
      oneRootTitle: 'Una raíz (doble)',
      oneRootBody: 'D = 0, así que x = −b / 2a',
      noRealRootsTitle: 'No hay raíces reales',
      noRealRootsBody: 'D &lt; 0 — la parábola no cruza el eje X. Existen raíces complejas:',
      vertexTitle: 'Vértice de la parábola',
      vertexBody: function (vx, vy, dir) { return '(' + vx + '; ' + vy + '), las ramas apuntan hacia ' + dir; },
      up: 'arriba',
      down: 'abajo',
      errNotNumber: 'Todos los coeficientes deben ser números. Puedes introducir fracciones como 3/4.',
      noSolutions: 'No hay solución.',
      noSolutionsBody: function (line) { return 'Tras la reducción apareció una fila de la forma 0 = ' + line + ' — las condiciones se contradicen entre sí. Geométricamente son rectas o planos paralelos.'; },
      infiniteSolutions: 'Infinitas soluciones.',
      infiniteSolutionsBody: function (rank, n) { return 'Solo ' + rank + ' de las ecuaciones resultaron independientes, para ' + n + ' incógnitas: algunas ecuaciones repiten otras. Una variable queda libre.'; },
      checkTitle: 'Comprobación por sustitución',
      eqLine: function (i, sum, rhs, mark) { return 'Ecuación ' + i + ': ' + sum + ' = ' + rhs + ' ' + mark; },
      checkFailed: 'La comprobación no coincidió — avísanos, es un error de la herramienta.',
      coeffLabel: 'coeficiente',
      freeLabel: 'término independiente',
      decSep: ',',
    },
    uk: {
      errCoeffNotNumber: 'Коефіцієнти мають бути числами',
      infiniteSolutionsAllZero: 'За a = b = c = 0 рівняння правильне за будь-якого x — коренів безліч.',
      noSolutionsCEq: function (c) { return 'За a = 0 і b = 0 рівняння перетворюється на ' + c + ' = 0 — розв’язків немає.'; },
      linearNote: function (b, c) { return 'Коефіцієнт a дорівнює нулю, тому рівняння не квадратне, а лінійне: ' + b + 'x + ' + c + ' = 0'; },
      discriminantTitle: 'Дискримінант',
      discriminantBody: function (b, a, c, D) { return 'D = b² − 4ac = ' + b + '² − 4·' + a + '·' + c + ' = <b>' + D + '</b>'; },
      twoRootsTitle: 'Два різні корені',
      twoRootsBody: 'D &gt; 0, тому x = (−b ± √D) / 2a',
      factorTitle: 'Розклад на множники',
      vietaTitle: 'Теорема Вієта',
      vietaBody: function (sum, prod) { return 'x₁ + x₂ = ' + sum + ' = −b/a &nbsp; x₁·x₂ = ' + prod + ' = c/a'; },
      oneRootTitle: 'Один корінь (двократний)',
      oneRootBody: 'D = 0, тому x = −b / 2a',
      noRealRootsTitle: 'Дійсних коренів немає',
      noRealRootsBody: 'D &lt; 0 — парабола не перетинає вісь X. Комплексні корені існують:',
      vertexTitle: 'Вершина параболи',
      vertexBody: function (vx, vy, dir) { return '(' + vx + '; ' + vy + '), гілки спрямовані ' + dir; },
      up: 'вгору',
      down: 'вниз',
      errNotNumber: 'Усі коефіцієнти мають бути числами. Можна вводити дроби виду 3/4.',
      noSolutions: 'Розв’язків немає.',
      noSolutionsBody: function (line) { return 'Після перетворень вийшов рядок виду 0 = ' + line + ' — умови суперечать одна одній. Геометрично це паралельні прямі або площини.'; },
      infiniteSolutions: 'Розв’язків безліч.',
      infiniteSolutionsBody: function (rank, n) { return 'Рівнянь, незалежних одне від одного, виявилося ' + rank + ' за ' + n + ' невідомих: частина рівнянь повторює інші. Одна зі змінних лишається вільною.'; },
      checkTitle: 'Перевірка підстановкою',
      eqLine: function (i, sum, rhs, mark) { return 'Рівняння ' + i + ': ' + sum + ' = ' + rhs + ' ' + mark; },
      checkFailed: 'Перевірка не зійшлася — повідомте нам, це помилка інструмента.',
      coeffLabel: 'коефіцієнт',
      freeLabel: 'вільний член',
      decSep: ',',
    },
  };

  function t_eq(key) {
    var dict = T_EQ[L_EQ] || T_EQ.ru;
    var v = dict[key];
    return v !== undefined ? v : T_EQ.ru[key];
  }

  // ============================================================
  // Точные дроби
  // ============================================================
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
  function fsub(a, b) { return fr(a.n * b.d - b.n * a.d, a.d * b.d); }
  function fmul(a, b) { return fr(a.n * b.n, a.d * b.d); }
  function fdiv(a, b) { return fr(a.n * b.d, a.d * b.n); }
  function fzero(a) { return a.n === 0n; }

  // десятичное «1.25» → точная дробь 5/4, чтобы не терять точность на входе
  function toFr(str) {
    var s = String(str).trim().replace(',', '.');
    if (!s) throw new Error('empty');
    var m = /^(-?)(\d*)(?:\.(\d+))?$/.exec(s);
    var slash = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s);
    if (slash) return fr(BigInt(slash[1]), BigInt(slash[2]));
    if (!m || (!m[2] && !m[3])) throw new Error('not a number: ' + s);
    var sign = m[1] === '-' ? -1n : 1n;
    var whole = m[2] || '0';
    var frac = m[3] || '';
    var num = BigInt(whole + frac);
    var den = 10n ** BigInt(frac.length);
    return fr(sign * num, den);
  }

  function frText(f) {
    if (f.d === 1n) return String(f.n);
    return f.n + '/' + f.d;
  }
  function frNum(f) { return Number(f.n) / Number(f.d); }

  // ============================================================
  // Квадратное уравнение
  // ============================================================
  var qa = document.getElementById('q-a');
  var qb = document.getElementById('q-b');
  var qc = document.getElementById('q-c');
  var qRes = document.getElementById('q-result');

  [qa, qb, qc].forEach(function (el) {
    el.addEventListener('input', solveQuad);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') solveQuad(); });
  });
  document.getElementById('q-solve').addEventListener('click', solveQuad);

  document.querySelectorAll('.q-ex').forEach(function (b) {
    b.addEventListener('click', function () {
      qa.value = b.dataset.a; qb.value = b.dataset.b; qc.value = b.dataset.c;
      solveQuad();
    });
  });

  function solveQuad() {
    var a, b, c;
    try {
      a = num(qa.value); b = num(qb.value); c = num(qc.value);
    } catch (e) {
      qRes.innerHTML = '<div class="mt-warn">' + t_eq('errCoeffNotNumber') + '</div>';
      return;
    }

    if (a === 0) {
      // это уже не квадратное — решаем как линейное, а не выдаём ошибку
      if (b === 0) {
        qRes.innerHTML = '<div class="mt-warn">' +
          (c === 0 ? t_eq('infiniteSolutionsAllZero')
                   : t_eq('noSolutionsCEq')(fmtNum(c))) +
          '</div>';
        return;
      }
      var xl = -c / b;
      qRes.innerHTML =
        '<div class="mt-note">' + t_eq('linearNote')(fmtNum(b), fmtNum(c)) + '</div>' +
        '<div class="mt-roots"><div class="mt-root"><span>x</span><b>' + fmtNum(xl) + '</b></div></div>';
      return;
    }

    var D = b * b - 4 * a * c;
    var html = '<div class="mt-eq">' + polyText(a, b, c) + ' = 0</div>';
    html += step(t_eq('discriminantTitle'), t_eq('discriminantBody')(fmtNum(b), fmtNum(a), fmtNum(c), fmtNum(D)));

    if (D > 0) {
      var x1 = (-b + Math.sqrt(D)) / (2 * a);
      var x2 = (-b - Math.sqrt(D)) / (2 * a);
      html += step(t_eq('twoRootsTitle'), t_eq('twoRootsBody'));
      html += '<div class="mt-roots">' +
        '<div class="mt-root"><span>x₁</span><b>' + fmtNum(x1) + '</b></div>' +
        '<div class="mt-root"><span>x₂</span><b>' + fmtNum(x2) + '</b></div></div>';
      html += step(t_eq('factorTitle'),
        fmtNum(a) + '(x − ' + fmtNum(x1) + ')(x − ' + fmtNum(x2) + ')');
      html += step(t_eq('vietaTitle'), t_eq('vietaBody')(fmtNum(x1 + x2), fmtNum(x1 * x2)));
    } else if (D === 0) {
      var x0 = -b / (2 * a);
      html += step(t_eq('oneRootTitle'), t_eq('oneRootBody'));
      html += '<div class="mt-roots"><div class="mt-root"><span>x</span><b>' + fmtNum(x0) + '</b></div></div>';
      html += step(t_eq('factorTitle'), fmtNum(a) + '(x − ' + fmtNum(x0) + ')²');
    } else {
      var re = -b / (2 * a);
      var im = Math.sqrt(-D) / (2 * a);
      html += step(t_eq('noRealRootsTitle'), t_eq('noRealRootsBody'));
      html += '<div class="mt-roots">' +
        '<div class="mt-root"><span>x₁</span><b>' + fmtNum(re) + ' + ' + fmtNum(Math.abs(im)) + 'i</b></div>' +
        '<div class="mt-root"><span>x₂</span><b>' + fmtNum(re) + ' − ' + fmtNum(Math.abs(im)) + 'i</b></div></div>';
    }

    var vx = -b / (2 * a);
    var vy = a * vx * vx + b * vx + c;
    html += step(t_eq('vertexTitle'), t_eq('vertexBody')(fmtNum(vx), fmtNum(vy), a > 0 ? t_eq('up') : t_eq('down')));

    qRes.innerHTML = html;
  }

  function step(title, body) {
    return '<div class="mt-step"><div class="mt-step-t">' + title + '</div>' +
      '<div class="mt-step-b">' + body + '</div></div>';
  }

  function polyText(a, b, c) {
    var s = fmtNum(a) === '1' ? 'x²' : fmtNum(a) === '-1' ? '−x²' : fmtNum(a) + 'x²';
    if (b) s += (b > 0 ? ' + ' : ' − ') + (Math.abs(b) === 1 ? '' : fmtNum(Math.abs(b))) + 'x';
    if (c) s += (c > 0 ? ' + ' : ' − ') + fmtNum(Math.abs(c));
    return s;
  }

  function num(v) {
    var s = String(v).trim().replace(',', '.');
    if (s === '') return 0;
    var n = Number(s);
    if (!isFinite(n)) throw new Error('not a number');
    return n;
  }

  function fmtNum(v) {
    if (!isFinite(v)) return '—';
    if (Math.abs(v) < 1e-12) return '0';
    var r = parseFloat(v.toPrecision(12));
    var s = String(r);
    if (Math.abs(r) >= 1e10 || (Math.abs(r) < 1e-4 && r !== 0)) s = r.toExponential(4);
    return s.replace('-', '−').replace('.', t_eq('decSep'));
  }

  // ============================================================
  // Система линейных уравнений
  // ============================================================
  var sizeSel = document.getElementById('s-size');
  var gridEl  = document.getElementById('s-grid');
  var sRes    = document.getElementById('s-result');
  var VARS = ['x', 'y', 'z', 'w'];

  sizeSel.addEventListener('change', buildGrid);
  document.getElementById('s-solve').addEventListener('click', solveSystem);
  document.getElementById('s-clear').addEventListener('click', function () {
    gridEl.querySelectorAll('input').forEach(function (i) { i.value = ''; });
    sRes.innerHTML = '';
  });

  document.querySelectorAll('.s-ex').forEach(function (b) {
    b.addEventListener('click', function () {
      var rows = JSON.parse(b.dataset.m);
      sizeSel.value = String(rows.length);
      buildGrid();
      var inputs = gridEl.querySelectorAll('input');
      var k = 0;
      rows.forEach(function (row) { row.forEach(function (v) { inputs[k++].value = v; }); });
      solveSystem();
    });
  });

  function buildGrid() {
    var n = parseInt(sizeSel.value, 10);
    var html = '';
    for (var i = 0; i < n; i++) {
      html += '<div class="s-row">';
      for (var j = 0; j < n; j++) {
        html += '<input type="text" inputmode="decimal" placeholder="0" aria-label="' + t_eq('coeffLabel') + '">' +
          '<span class="s-var">' + VARS[j] + '</span>' +
          (j < n - 1 ? '<span class="s-op">+</span>' : '<span class="s-op">=</span>');
      }
      html += '<input type="text" inputmode="decimal" placeholder="0" aria-label="' + t_eq('freeLabel') + '">';
      html += '</div>';
    }
    gridEl.innerHTML = html;
    gridEl.querySelectorAll('input').forEach(function (i) {
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') solveSystem(); });
    });
    sRes.innerHTML = '';
  }

  function solveSystem() {
    var n = parseInt(sizeSel.value, 10);
    var inputs = gridEl.querySelectorAll('input');
    var M = [];
    try {
      var k = 0;
      for (var i = 0; i < n; i++) {
        var row = [];
        for (var j = 0; j <= n; j++) {
          var v = inputs[k++].value.trim();
          row.push(v === '' ? fr(0n) : toFr(v));
        }
        M.push(row);
      }
    } catch (e) {
      sRes.innerHTML = '<div class="mt-warn">' + t_eq('errNotNumber') + '</div>';
      return;
    }

    // прямой и обратный ход Гаусса
    var rank = 0, piv = [];
    for (var c = 0; c < n && rank < n; c++) {
      var p = -1;
      for (var r = rank; r < n; r++) if (!fzero(M[r][c])) { p = r; break; }
      if (p < 0) continue;
      var t = M[rank]; M[rank] = M[p]; M[p] = t;
      var inv = M[rank][c];
      for (var j2 = 0; j2 <= n; j2++) M[rank][j2] = fdiv(M[rank][j2], inv);
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === rank || fzero(M[r2][c])) continue;
        var f = M[r2][c];
        for (var j3 = 0; j3 <= n; j3++) M[r2][j3] = fsub(M[r2][j3], fmul(f, M[rank][j3]));
      }
      piv.push(c); rank++;
    }

    // строка вида 0 = ненулевое означает противоречие
    for (var r3 = rank; r3 < n; r3++) {
      if (!fzero(M[r3][n])) {
        sRes.innerHTML = '<div class="mt-warn"><b>' + t_eq('noSolutions') + '</b> ' +
          t_eq('noSolutionsBody')(frText(M[r3][n])) + '</div>';
        return;
      }
    }

    if (rank < n) {
      sRes.innerHTML = '<div class="mt-warn"><b>' + t_eq('infiniteSolutions') + '</b> ' +
        t_eq('infiniteSolutionsBody')(rank, n) + '</div>';
      return;
    }

    var vals = [];
    for (var i2 = 0; i2 < n; i2++) vals[piv[i2]] = M[i2][n];

    var html = '<div class="mt-roots">' + vals.map(function (v, idx) {
      var exact = frText(v);
      var dec = frNum(v);
      var showDec = v.d !== 1n;
      return '<div class="mt-root"><span>' + VARS[idx] + '</span><b>' +
        exact.replace('-', '−') + '</b>' +
        (showDec ? '<i>≈ ' + fmtNum(dec) + '</i>' : '') + '</div>';
    }).join('') + '</div>';

    // подстановка обратно — доказательство, а не обещание
    html += '<div class="mt-step"><div class="mt-step-t">' + t_eq('checkTitle') + '</div><div class="mt-step-b">';
    var kk = 0;
    var origInputs = gridEl.querySelectorAll('input');
    var ok = true;
    var lines = [];
    for (var i3 = 0; i3 < n; i3++) {
      var sum = fr(0n);
      for (var j4 = 0; j4 < n; j4++) {
        var cf = origInputs[kk++].value.trim();
        var cfv = cf === '' ? fr(0n) : toFr(cf);
        sum = fsub(sum, fmul(cfv, { n: -vals[j4].n, d: vals[j4].d }));
      }
      var rhs = origInputs[kk++].value.trim();
      var rhsv = rhs === '' ? fr(0n) : toFr(rhs);
      var same = sum.n === rhsv.n && sum.d === rhsv.d;
      if (!same) ok = false;
      lines.push(t_eq('eqLine')(i3 + 1, frText(sum), frText(rhsv), same ? '✓' : '✗'));
    }
    html += lines.join('<br>') + '</div></div>';
    if (!ok) html += '<div class="mt-warn">' + t_eq('checkFailed') + '</div>';

    sRes.innerHTML = html;
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }

  buildGrid();
  qa.value = '1'; qb.value = '-5'; qc.value = '6';
  solveQuad();
})();
