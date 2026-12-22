(function () {
  'use strict';
  var LG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var LOC = { ru: 'ru-RU', en: 'en-US', es: 'es-ES', uk: 'uk-UA' }[LG] || 'ru-RU';
  var $ = function (i) { return document.getElementById(i); };
  function calc() {
    var age = parseFloat($('ca-age').value), h = parseFloat($('ca-h').value), w = parseFloat(($('ca-w').value || '').replace(',', '.')), k = parseFloat($('ca-act').value);
    var ids = ['ca-bmr', 'ca-tdee', 'ca-lose', 'ca-gain'];
    if (!(age > 0 && h > 0 && w > 0)) { ids.forEach(function (i) { $(i).textContent = '—'; }); return; }
    var bmr = 10 * w + 6.25 * h - 5 * age + ($('ca-sex').value === 'm' ? 5 : -161);
    if (bmr < 0) bmr = 0;
    var t = bmr * k, f = function (n) { return Math.round(n).toLocaleString(LOC); };
    $('ca-bmr').textContent = f(bmr); $('ca-tdee').textContent = f(t); $('ca-lose').textContent = f(t * 0.85); $('ca-gain').textContent = f(t * 1.15);
  }
  ['ca-sex', 'ca-age', 'ca-h', 'ca-w', 'ca-act'].forEach(function (i) { $(i).addEventListener('input', calc); $(i).addEventListener('change', calc); });
  calc();
})();
