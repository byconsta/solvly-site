(function () {
  'use strict';
  var LG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var TX = { ru: ['Воспроизвести', 'Стоп', 'Код скопирован'], en: ['Play', 'Stop', 'Code copied'], es: ['Reproducir', 'Detener', 'Código copiado'], uk: ['Відтворити', 'Стоп', 'Код скопійовано'] }[LG] || ['Play', 'Stop', 'Copied'];
  var LAT = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', ':': '---...', ';': '-.-.-.', '-': '-....-', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '"': '.-..-.', "'": '.----.', '=': '-...-', '+': '.-.-.', '@': '.--.-.' };
  var CYR = { 'А': '.-', 'Б': '-...', 'В': '.--', 'Г': '--.', 'Д': '-..', 'Е': '.', 'Ё': '.', 'Ж': '...-', 'З': '--..', 'И': '..', 'Й': '.---', 'К': '-.-', 'Л': '.-..', 'М': '--', 'Н': '-.', 'О': '---', 'П': '.--.', 'Р': '.-.', 'С': '...', 'Т': '-', 'У': '..-', 'Ф': '..-.', 'Х': '....', 'Ц': '-.-.', 'Ч': '---.', 'Ш': '----', 'Щ': '--.-', 'Ъ': '-..-', 'Ы': '-.--', 'Ь': '-..-', 'Э': '..-..', 'Ю': '..--', 'Я': '.-.-', 'І': '..', 'Ї': '.---.', 'Є': '..-..', 'Ґ': '--.' };
  function inv(o, skip) { var r = {}; Object.keys(o).forEach(function (k) { if (!skip || skip.indexOf(k) < 0) r[o[k]] = k; }); return r; }
  var DLAT = inv(LAT), DCYR = inv(CYR, ['Ё', 'Ь', 'І', 'Є', 'Ґ']);
  var $ = function (i) { return document.getElementById(i); };
  var tx = $('mo-text'), cd = $('mo-code'), al = $('mo-alpha');
  function encode(s) {
    return s.toUpperCase().split(/\s+/).filter(Boolean).map(function (w) {
      return Array.from(w).map(function (ch) { return LAT[ch] || CYR[ch] || ''; }).filter(Boolean).join(' ');
    }).filter(Boolean).join(' / ');
  }
  function decode(s) {
    var D = al.value === 'cyr' ? DCYR : DLAT;
    s = s.replace(/[·•]/g, '.').replace(/[−–—_]/g, '-');
    return s.split(/\s*\/\s*|\s{3,}|\n/).map(function (w) {
      return w.trim().split(/\s+/).filter(Boolean).map(function (c) { return D[c] || '?'; }).join('');
    }).join(' ').trim();
  }
  tx.addEventListener('input', function () { cd.value = encode(tx.value); });
  cd.addEventListener('input', function () { tx.value = decode(cd.value); });
  al.addEventListener('change', function () { if (cd.value.trim()) tx.value = decode(cd.value); });
  cd.value = encode(tx.value);

  var ctx = null, playing = false, timers = [], osc = null;
  var btn = $('mo-play');
  function stop() { playing = false; timers.forEach(clearTimeout); timers = []; try { if (osc) osc.stop(); } catch (e) {} osc = null; btn.textContent = TX[0]; }
  btn.addEventListener('click', function () {
    if (playing) { stop(); return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = ctx || new AC(); if (ctx.resume) ctx.resume();
    var code = cd.value.replace(/[·•]/g, '.').replace(/[−–—_]/g, '-'), u = 0.08, t = ctx.currentTime + 0.05, total = 0;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
    osc = ctx.createOscillator(); osc.frequency.value = 650; osc.connect(g); osc.start();
    Array.from(code).forEach(function (ch) {
      if (ch === '.' || ch === '-') { var d = (ch === '.' ? 1 : 3) * u; g.gain.setValueAtTime(0.25, t); g.gain.setValueAtTime(0, t + d); t += d + u; total += d + u; }
      else if (ch === ' ') { t += 2 * u; total += 2 * u; }
      else if (ch === '/') { t += 4 * u; total += 4 * u; }
    });
    osc.stop(t + 0.05); playing = true; btn.textContent = TX[1];
    timers.push(setTimeout(stop, (total + 0.3) * 1000));
  });
  $('mo-copy').addEventListener('click', function () {
    var v = cd.value, t = $('toast');
    var done = function () { if (t) { t.textContent = TX[2]; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 1800); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, done); else { cd.select(); try { document.execCommand('copy'); } catch (e) {} done(); }
  });
})();
