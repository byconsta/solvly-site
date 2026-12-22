(function () {
  'use strict';
  var LG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var E = {
    ru: { range: 'Допустимый диапазон: 1–3999', bad: 'Некорректная римская запись' },
    en: { range: 'Allowed range: 1–3999', bad: 'Invalid Roman numeral' },
    es: { range: 'Rango permitido: 1–3999', bad: 'Número romano no válido' },
    uk: { range: 'Допустимий діапазон: 1–3999', bad: 'Некоректний римський запис' }
  }[LG] || { range: '1–3999', bad: '?' };
  var MAP = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  function toRoman(n) { var s = ''; MAP.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } }); return s; }
  function fromRoman(s) {
    if (!/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s) || !s) return null;
    var n = 0, i = 0; MAP.forEach(function (p) { while (s.substr(i, p[1].length) === p[1]) { n += p[0]; i += p[1].length; } }); return n;
  }
  var a = document.getElementById('rm-num'), r = document.getElementById('rm-rom'), err = document.getElementById('rm-err');
  a.addEventListener('input', function () {
    var v = a.value.replace(/\s/g, ''); err.textContent = '';
    if (v === '') { r.value = ''; return; }
    var n = /^\d+$/.test(v) ? parseInt(v, 10) : NaN;
    if (isNaN(n) || n < 1 || n > 3999) { r.value = ''; err.textContent = E.range; return; }
    r.value = toRoman(n);
  });
  r.addEventListener('input', function () {
    var v = r.value.replace(/\s/g, '').toUpperCase(); err.textContent = '';
    if (v === '') { a.value = ''; return; }
    var n = fromRoman(v);
    if (n === null) { a.value = ''; err.textContent = E.bad; return; }
    a.value = n;
  });
})();
