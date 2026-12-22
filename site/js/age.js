(function () {
  'use strict';
  var LG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var LOC = { ru: 'ru-RU', en: 'en-US', es: 'es-ES', uk: 'uk-UA' }[LG] || 'ru-RU';
  var $ = function (i) { return document.getElementById(i); };
  function plural(n, f) {   // f: [one, few, many] для ru/uk; [one, other] для en/es
    if (LG === 'ru' || LG === 'uk') { var a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? f[2] : b > 1 && b < 5 ? f[1] : b === 1 ? f[0] : f[2]; }
    return n === 1 ? f[0] : f[1];
  }
  var W = {
    ru: { y: ['год', 'года', 'лет'], m: ['месяц', 'месяца', 'месяцев'], d: ['день', 'дня', 'дней'], today: 'Сегодня! 🎉' },
    uk: { y: ['рік', 'роки', 'років'], m: ['місяць', 'місяці', 'місяців'], d: ['день', 'дні', 'днів'], today: 'Сьогодні! 🎉' },
    en: { y: ['year', 'years'], m: ['month', 'months'], d: ['day', 'days'], today: 'Today! 🎉' },
    es: { y: ['año', 'años'], m: ['mes', 'meses'], d: ['día', 'días'], today: '¡Hoy! 🎉' }
  }[LG];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parse(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function nf(n) { return n.toLocaleString(LOC); }
  var on = $('ag-on'); on.value = iso(new Date());
  function calc() {
    var b = parse($('ag-birth').value), t = parse(on.value);
    var ids = ['ag-ymd', 'ag-days', 'ag-weeks', 'ag-months', 'ag-next', 'ag-wd'];
    if (!b || !t || t < b) { ids.forEach(function (i) { $(i).textContent = '—'; }); return; }
    var y = t.getFullYear() - b.getFullYear(), m = t.getMonth() - b.getMonth(), d = t.getDate() - b.getDate();
    if (d < 0) { m--; d += new Date(t.getFullYear(), t.getMonth(), 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    $('ag-ymd').textContent = y + ' ' + plural(y, W.y) + ' ' + m + ' ' + plural(m, W.m) + ' ' + d + ' ' + plural(d, W.d);
    var days = Math.round((t - b) / 864e5);
    $('ag-days').textContent = nf(days); $('ag-weeks').textContent = nf(Math.floor(days / 7)); $('ag-months').textContent = nf(y * 12 + m);
    var nb = new Date(t.getFullYear(), b.getMonth(), b.getDate());
    if (b.getMonth() === 1 && b.getDate() === 29 && nb.getMonth() !== 1) nb = new Date(t.getFullYear(), 2, 1);
    if (nb < t) { nb = new Date(t.getFullYear() + 1, b.getMonth(), b.getDate()); if (b.getMonth() === 1 && b.getDate() === 29 && nb.getMonth() !== 1) nb = new Date(t.getFullYear() + 1, 2, 1); }
    var left = Math.round((nb - t) / 864e5);
    $('ag-next').textContent = left === 0 ? W.today : left + ' ' + plural(left, W.d);
    $('ag-wd').textContent = b.toLocaleDateString(LOC, { weekday: 'long' });
  }
  $('ag-birth').addEventListener('input', calc); on.addEventListener('input', calc); calc();
})();
