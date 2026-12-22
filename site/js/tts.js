(function () {
  'use strict';
  var LG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var M = { ru: ['Ваш браузер не поддерживает синтез речи.', 'Голоса не найдены', 'Нет текста'], en: ['Your browser does not support speech synthesis.', 'No voices found', 'No text'], es: ['Tu navegador no admite la síntesis de voz.', 'No se encontraron voces', 'Sin texto'], uk: ['Ваш браузер не підтримує синтез мовлення.', 'Голосів не знайдено', 'Немає тексту'] }[LG] || ['', '', ''];
  var $ = function (i) { return document.getElementById(i); };
  var msg = $('tts-msg');
  var ss = window.speechSynthesis;
  if (!ss || typeof SpeechSynthesisUtterance === 'undefined') { msg.textContent = M[0]; ['tts-play', 'tts-pause', 'tts-stop'].forEach(function (i) { $(i).disabled = true; }); return; }
  var sel = $('tts-voice'), voices = [];
  function load() {
    voices = ss.getVoices() || [];
    if (!voices.length) { sel.innerHTML = '<option value="">' + M[1] + '</option>'; return; }
    var cur = sel.value, order = voices.slice().sort(function (a, b) {
      var pa = a.lang.toLowerCase().indexOf(LG) === 0 ? 0 : 1, pb = b.lang.toLowerCase().indexOf(LG) === 0 ? 0 : 1;
      return pa - pb || a.name.localeCompare(b.name);
    });
    sel.innerHTML = '';
    order.forEach(function (v) { var o = document.createElement('option'); o.value = voices.indexOf(v); o.textContent = v.name + ' (' + v.lang + ')'; sel.appendChild(o); });
    if (cur && sel.querySelector('option[value="' + cur + '"]')) sel.value = cur;
  }
  load();
  if (ss.addEventListener) ss.addEventListener('voiceschanged', load); else ss.onvoiceschanged = load;
  $('tts-rate').addEventListener('input', function () { $('tts-rv').textContent = Number(this.value).toFixed(1) + '×'; });
  $('tts-pitch').addEventListener('input', function () { $('tts-pv').textContent = Number(this.value).toFixed(1); });
  function chunks(t) {   // длинный текст читаем кусками: Chrome обрывает >~15 секунд
    var parts = t.match(/[^.!?…\n]+[.!?…]*\s*|\n+/g) || [t], out = [], cur = '';
    parts.forEach(function (p) { if ((cur + p).length > 200 && cur) { out.push(cur); cur = p; } else cur += p; });
    if (cur.trim()) out.push(cur); return out.filter(function (s) { return s.trim(); });
  }
  var token = 0;
  $('tts-play').addEventListener('click', function () {
    var text = $('tts-text').value.trim(); msg.textContent = '';
    if (ss.paused) { ss.resume(); return; }
    ss.cancel(); token++;
    if (!text) { msg.textContent = M[2]; return; }
    var my = token, list = chunks(text), v = voices[parseInt(sel.value, 10)];
    list.forEach(function (c) {
      var u = new SpeechSynthesisUtterance(c);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = { ru: 'ru-RU', en: 'en-US', es: 'es-ES', uk: 'uk-UA' }[LG];
      u.rate = parseFloat($('tts-rate').value); u.pitch = parseFloat($('tts-pitch').value);
      u.onerror = function (e) { if (my === token && e.error && e.error !== 'canceled' && e.error !== 'interrupted') msg.textContent = e.error; };
      ss.speak(u);
    });
  });
  $('tts-pause').addEventListener('click', function () { if (ss.speaking && !ss.paused) ss.pause(); else if (ss.paused) ss.resume(); });
  $('tts-stop').addEventListener('click', function () { token++; ss.cancel(); });
  window.addEventListener('pagehide', function () { ss.cancel(); });
})();
