(function () {
  'use strict';
  var L_CI = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var CFG = { ru: ['ru-RU', 'RUB'], en: ['en-US', 'USD'], es: ['es-ES', 'EUR'], uk: ['uk-UA', 'UAH'] }[L_CI] || ['ru-RU', 'RUB'];
  var $ = function (id) { return document.getElementById(id); };
  function money(v) {
    try { return new Intl.NumberFormat(CFG[0], { style: 'currency', currency: CFG[1], maximumFractionDigits: 0 }).format(v); }
    catch (e) { return Math.round(v).toLocaleString(CFG[0]); }
  }
  function num(id) {
    var s = ($(id).value || '').replace(/\s/g, '').replace(',', '.');
    var v = Number(s); return s === '' || !isFinite(v) ? null : v;
  }
  function calc() {
    var P = num('ci-init'), M = num('ci-monthly'), r = num('ci-rate'), yrs = parseInt($('ci-years').value, 10), n = parseInt($('ci-freq').value, 10);
    var rows = $('ci-rows');
    if (P === null) P = 0; if (M === null) M = 0;
    if (r === null || isNaN(yrs) || yrs < 1 || P < 0 || M < 0 || r < 0) {
      ['ci-final', 'ci-inv', 'ci-int'].forEach(function (i) { $(i).textContent = '—'; });
      rows.innerHTML = ''; $('ci-bar-inv').style.width = '0'; $('ci-bar-int').style.width = '0'; return;
    }
    yrs = Math.min(yrs, 60);
    var mr = Math.pow(1 + r / 100 / n, n / 12) - 1;   // эквивалентная месячная ставка
    var bal = P, inv = P, html = '';
    for (var y = 1; y <= yrs; y++) {
      for (var m = 0; m < 12; m++) { bal = bal * (1 + mr) + M; inv += M; }
      html += '<tr><td>' + y + '</td><td>' + money(inv) + '</td><td>' + money(bal - inv) + '</td><td>' + money(bal) + '</td></tr>';
    }
    var intr = bal - inv;
    $('ci-final').textContent = money(bal); $('ci-inv').textContent = money(inv); $('ci-int').textContent = money(intr);
    var pi = bal > 0 ? inv / bal * 100 : 0;
    $('ci-bar-inv').style.width = pi.toFixed(2) + '%'; $('ci-bar-int').style.width = (100 - pi).toFixed(2) + '%';
    rows.innerHTML = html;
  }
  ['ci-init', 'ci-monthly', 'ci-rate', 'ci-years', 'ci-freq'].forEach(function (id) { $(id).addEventListener('input', calc); $(id).addEventListener('change', calc); });
  calc();
})();
