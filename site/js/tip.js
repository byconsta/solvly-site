(function () {
  'use strict';
  var LG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var CFG = { ru: ['ru-RU', 'RUB'], en: ['en-US', 'USD'], es: ['es-ES', 'EUR'], uk: ['uk-UA', 'UAH'] }[LG] || ['ru-RU', 'RUB'];
  var $ = function (i) { return document.getElementById(i); };
  function money(v) { try { return new Intl.NumberFormat(CFG[0], { style: 'currency', currency: CFG[1] }).format(v); } catch (e) { return v.toFixed(2); } }
  function calc() {
    var bill = parseFloat(($('tp-bill').value || '').replace(/\s/g, '').replace(',', '.')), pct = parseFloat($('tp-pct').value), n = parseInt($('tp-ppl').value, 10);
    var ids = ['tp-tip', 'tp-total', 'tp-per'];
    document.querySelectorAll('.tp-chip').forEach(function (c) { c.classList.toggle('active', parseFloat(c.dataset.p) === pct); });
    if (!(bill >= 0) || !(pct >= 0) || !(n >= 1)) { ids.forEach(function (i) { $(i).textContent = '—'; }); return; }
    var tip = bill * pct / 100, total = bill + tip, per = total / n;
    if ($('tp-round').checked) { per = Math.ceil(per - 1e-9); total = per * n; tip = total - bill; }
    $('tp-tip').textContent = money(tip); $('tp-total').textContent = money(total); $('tp-per').textContent = money(per);
  }
  document.querySelectorAll('.tp-chip').forEach(function (c) { c.addEventListener('click', function () { $('tp-pct').value = c.dataset.p; calc(); }); });
  ['tp-bill', 'tp-pct', 'tp-ppl', 'tp-round'].forEach(function (i) { $(i).addEventListener('input', calc); $(i).addEventListener('change', calc); });
  calc();
})();
