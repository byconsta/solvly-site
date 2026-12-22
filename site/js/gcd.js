(function () {
  'use strict';
  var LG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var E = { ru: ['Введите от 2 до 20 натуральных чисел (до 15 знаков)', 'простое'], en: ['Enter 2 to 20 positive integers (up to 15 digits)', 'prime'], es: ['Introduce de 2 a 20 enteros positivos (hasta 15 cifras)', 'primo'], uk: ['Введіть від 2 до 20 натуральних чисел (до 15 знаків)', 'просте'] }[LG] || ['', ''];
  var $ = function (i) { return document.getElementById(i); };
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function factor(n) {   // n: BigInt
    var f = [], p = 2n;
    while (p * p <= n && p < 40000000n) { var c = 0; while (n % p === 0n) { n /= p; c++; } if (c) f.push([p, c]); p += p === 2n ? 1n : 2n; }
    if (n > 1n) f.push([n, 1]); return f;
  }
  function fmt(n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function run() {
    var raw = $('gc-in').value.split(/[\s,;]+/).filter(Boolean), err = $('gc-err'), out = $('gc-fac');
    err.textContent = ''; out.innerHTML = '';
    var ok = raw.length >= 2 && raw.length <= 20 && raw.every(function (s) { return /^\d{1,15}$/.test(s) && BigInt(s) > 0n; });
    if (!ok) { $('gc-gcd').textContent = '—'; $('gc-lcm').textContent = '—'; if ($('gc-in').value.trim()) err.textContent = E[0]; return; }
    var nums = raw.map(function (s) { return BigInt(s); }), g = nums[0], l = nums[0];
    for (var i = 1; i < nums.length; i++) { g = gcd(g, nums[i]); l = l / gcd(l, nums[i]) * nums[i]; }
    $('gc-gcd').textContent = fmt(g); $('gc-lcm').textContent = fmt(l);
    nums.forEach(function (n) {
      var f = factor(n), li = document.createElement('li');
      var txt = f.map(function (p) { return p[0] + (p[1] > 1 ? '<sup>' + p[1] + '</sup>' : ''); }).join(' × ');
      li.innerHTML = '<b>' + fmt(n) + '</b> = ' + (n === 1n ? '1' : txt) + (f.length === 1 && f[0][1] === 1 ? ' <small>(' + E[1] + ')</small>' : '');
      out.appendChild(li);
    });
  }
  $('gc-in').addEventListener('input', run); run();
})();
