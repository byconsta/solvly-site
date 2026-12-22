(function () {
  'use strict';
  var L_PC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var T_PC = {
    ru: { loc: 'ru-RU', up: 'Рост на', down: 'Снижение на', same: 'Без изменений', zero: 'Деление на ноль', plus: 'Число + процент', minus: 'Число − процент' },
    en: { loc: 'en-US', up: 'Increase of', down: 'Decrease of', same: 'No change', zero: 'Division by zero', plus: 'Number + percent', minus: 'Number − percent' },
    es: { loc: 'es-ES', up: 'Aumento del', down: 'Disminución del', same: 'Sin cambios', zero: 'División entre cero', plus: 'Número + porcentaje', minus: 'Número − porcentaje' },
    uk: { loc: 'uk-UA', up: 'Зростання на', down: 'Зниження на', same: 'Без змін', zero: 'Ділення на нуль', plus: 'Число + відсоток', minus: 'Число − відсоток' }
  };
  var T = T_PC[L_PC] || T_PC.ru;

  function num(id) {
    var el = document.getElementById(id);
    var s = (el.value || '').replace(/\s/g, '').replace(',', '.');
    if (s === '' || s === '-' || s === '.') return null;
    var v = Number(s);
    return isFinite(v) ? v : null;
  }
  function fmt(v) {
    var r = Math.round(v * 1e6) / 1e6;
    return r.toLocaleString(T.loc, { maximumFractionDigits: 6 });
  }
  function set(id, html) { document.getElementById(id).innerHTML = html; }
  function dash(id) { set(id, '—'); }
  function err(id) { set(id, '<span class="pc-err">' + T.zero + '</span>'); }

  function calcA() { var x = num('a-x'), y = num('a-y'); if (x === null || y === null) return dash('r-a'); set('r-a', fmt(y * x / 100)); }
  function calcB() { var x = num('b-x'), y = num('b-y'); if (x === null || y === null) return dash('r-b'); if (y === 0) return err('r-b'); set('r-b', fmt(x / y * 100) + ' %'); }
  function calcC() {
    var x = num('c-x'), y = num('c-y'); if (x === null || y === null) return dash('r-c'); if (x === 0) return err('r-c');
    var p = (y - x) / Math.abs(x) * 100;
    if (p === 0) return set('r-c', T.same);
    set('r-c', '<span class="' + (p > 0 ? 'pc-up' : 'pc-down') + '">' + (p > 0 ? T.up : T.down) + ' ' + fmt(Math.abs(p)) + ' %</span>');
  }
  function calcD() {
    var x = num('d-x'), p = num('d-y'); if (x === null || p === null) return dash('r-d');
    set('r-d', '<small>' + T.plus + '</small>' + fmt(x * (1 + p / 100)) + '<small>' + T.minus + '</small>' + fmt(x * (1 - p / 100)));
  }
  function calcE() { var x = num('e-x'), p = num('e-y'); if (x === null || p === null) return dash('r-e'); if (p === 0) return err('r-e'); set('r-e', fmt(x / p * 100)); }

  var map = { a: calcA, b: calcB, c: calcC, d: calcD, e: calcE };
  Object.keys(map).forEach(function (k) {
    ['-x', '-y'].forEach(function (s) {
      var el = document.getElementById(k + s);
      if (el) el.addEventListener('input', map[k]);
    });
  });
})();
