(function () {
  'use strict';
  var L_RP = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var T_RP = {
    ru: { loc: 'ru-RU', badRange: 'Минимум не может быть больше максимума', tooMany: 'Без повторов нельзя получить больше чисел, чем в диапазоне', badNum: 'Введите целые числа', empty: 'Добавьте хотя бы один вариант', heads: 'Орёл', tails: 'Решка', copied: 'Скопировано', big: 'Слишком большой диапазон' },
    en: { loc: 'en-US', badRange: 'The minimum cannot be greater than the maximum', tooMany: 'Without repeats you cannot get more numbers than the range holds', badNum: 'Enter whole numbers', empty: 'Add at least one option', heads: 'Heads', tails: 'Tails', copied: 'Copied', big: 'The range is too large' },
    es: { loc: 'es-ES', badRange: 'El mínimo no puede ser mayor que el máximo', tooMany: 'Sin repetir no puedes obtener más números de los que caben en el rango', badNum: 'Introduce números enteros', empty: 'Añade al menos una opción', heads: 'Cara', tails: 'Cruz', copied: 'Copiado', big: 'El rango es demasiado grande' },
    uk: { loc: 'uk-UA', badRange: 'Мінімум не може бути більшим за максимум', tooMany: 'Без повторів не можна отримати більше чисел, ніж у діапазоні', badNum: 'Введіть цілі числа', empty: 'Додайте хоча б один варіант', heads: 'Орел', tails: 'Решка', copied: 'Скопійовано', big: 'Надто великий діапазон' }
  };
  var T = T_RP[L_RP] || T_RP.ru;
  var $ = function (id) { return document.getElementById(id); };

  // Равномерное целое в [0, n) без перекоса (rejection sampling), n <= 2^32
  function randInt(n) {
    var c = window.crypto || window.msCrypto, buf = new Uint32Array(1);
    var lim = Math.floor(4294967296 / n) * n;
    do { c.getRandomValues(buf); } while (buf[0] >= lim);
    return buf[0] % n;
  }
  // Диапазоны шире 2^32 — собираем из двух частей
  function randBig(n) {
    if (n <= 4294967296) return randInt(n);
    var hi = Math.ceil(n / 4294967296), lim = hi * 4294967296, v;
    do { v = randInt(hi) * 4294967296 + randInt(4294967296); } while (v >= n);
    return v;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = randInt(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function toast(msg) {
    var t = $('toast'); if (!t) return; t.textContent = msg; t.classList.add('show');
    setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function copy(text) {
    var done = function () { toast(T.copied); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
  }

  document.querySelectorAll('.rp-tab').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.rp-tab').forEach(function (x) { x.classList.toggle('active', x === b); });
      document.querySelectorAll('.rp-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab); });
    });
  });

  // ---- числа ----
  var lastNums = '';
  $('n-go').addEventListener('click', function () {
    var res = $('n-res'), lo = parseInt($('n-min').value, 10), hi = parseInt($('n-max').value, 10), cnt = parseInt($('n-count').value, 10);
    res.classList.remove('rp-single'); $('n-copy').hidden = true;
    function err(m) { res.innerHTML = '<span class="rp-err">' + m + '</span>'; }
    if (isNaN(lo) || isNaN(hi) || isNaN(cnt) || cnt < 1) return err(T.badNum);
    if (lo > hi) return err(T.badRange);
    cnt = Math.min(cnt, 1000);
    var span = hi - lo + 1, uniq = $('n-uniq').checked, out = [];
    if (!isFinite(span) || span > 9007199254740991) return err(T.big);
    if (uniq && cnt > span) return err(T.tooMany);
    if (uniq) {
      if (span <= 100000) { var pool = []; for (var i = lo; i <= hi; i++) pool.push(i); shuffle(pool); out = pool.slice(0, cnt); }
      else { var seen = {}; while (out.length < cnt) { var v = lo + randBig(span); if (!seen[v]) { seen[v] = 1; out.push(v); } } }
    } else { for (var k = 0; k < cnt; k++) out.push(lo + randBig(span)); }
    res.classList.toggle('rp-single', out.length === 1);
    res.innerHTML = out.map(function (n) { return '<span class="rp-chip">' + n.toLocaleString(T.loc, { useGrouping: false }) + '</span>'; }).join('');
    lastNums = out.join(', '); $('n-copy').hidden = false;
  });
  $('n-copy').addEventListener('click', function () { copy(lastNums); });

  // ---- список ----
  var lastList = '';
  function items() { return $('l-in').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }
  function showList(arr) {
    $('l-res').innerHTML = arr.map(function (s) { var li = document.createElement('li'); li.textContent = s; return li.outerHTML; }).join('');
    lastList = arr.join('\n'); $('l-copy').hidden = !arr.length;
  }
  $('l-go').addEventListener('click', function () {
    var a = items(); if (!a.length) { $('l-res').innerHTML = '<span class="rp-err">' + T.empty + '</span>'; $('l-copy').hidden = true; return; }
    var n = Math.max(1, parseInt($('l-n').value, 10) || 1), out = [];
    if ($('l-norep').checked) out = shuffle(a.slice()).slice(0, n);
    else for (var i = 0; i < Math.min(n, 1000); i++) out.push(a[randInt(a.length)]);
    showList(out);
  });
  $('l-shuffle').addEventListener('click', function () {
    var a = items(); if (!a.length) { $('l-res').innerHTML = '<span class="rp-err">' + T.empty + '</span>'; $('l-copy').hidden = true; return; }
    showList(shuffle(a));
  });
  $('l-copy').addEventListener('click', function () { copy(lastList); });

  // ---- монетка ----
  var cs = { h: 0, t: 0 };
  function flip() {
    var heads = randInt(2) === 0, coin = $('c-coin');
    coin.classList.remove('flip'); void coin.offsetWidth; coin.classList.add('flip');
    setTimeout(function () {
      $('c-face').textContent = heads ? T.heads : T.tails;
      if (heads) cs.h++; else cs.t++;
      $('c-h').textContent = cs.h; $('c-t').textContent = cs.t; $('c-all').textContent = cs.h + cs.t;
    }, 350);
  }
  $('c-go').addEventListener('click', flip);
  $('c-coin').addEventListener('click', flip);
  $('c-rst').addEventListener('click', function () { cs = { h: 0, t: 0 }; $('c-h').textContent = 0; $('c-t').textContent = 0; $('c-all').textContent = 0; $('c-face').textContent = '?'; });
})();
