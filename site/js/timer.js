(function () {
  'use strict';
  var L_TM = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var T_TM = {
    ru: { done: 'Время вышло!', work: 'Работа', short: 'Короткий перерыв', long: 'Длинный перерыв', pmDone: 'Помодоро завершён — пора отдохнуть', brkDone: 'Перерыв окончен — за работу', title: 'Solvly' },
    en: { done: "Time's up!", work: 'Focus', short: 'Short break', long: 'Long break', pmDone: 'Pomodoro complete — time to rest', brkDone: 'Break is over — back to work', title: 'Solvly' },
    es: { done: '¡Se acabó el tiempo!', work: 'Concentración', short: 'Descanso corto', long: 'Descanso largo', pmDone: 'Pomodoro completado: hora de descansar', brkDone: 'Fin del descanso: a trabajar', title: 'Solvly' },
    uk: { done: 'Час вийшов!', work: 'Робота', short: 'Коротка перерва', long: 'Довга перерва', pmDone: 'Помодоро завершено — час відпочити', brkDone: 'Перерву закінчено — до роботи', title: 'Solvly' }
  };
  var T = T_TM[L_TM] || T_TM.ru;
  var START = { ru: 'Старт', en: 'Start', es: 'Iniciar', uk: 'Старт' }[L_TM] || 'Старт';
  var PAUSE = { ru: 'Пауза', en: 'Pause', es: 'Pausa', uk: 'Пауза' }[L_TM] || 'Пауза';
  var RESUME = { ru: 'Продолжить', en: 'Resume', es: 'Reanudar', uk: 'Продовжити' }[L_TM] || 'Продолжить';
  var baseTitle = document.title;
  var $ = function (id) { return document.getElementById(id); };
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
  function hms(ms, forceH) {
    var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return (h || forceH ? pad(h) + ':' : '') + pad(m) + ':' + pad(sec);
  }
  function numVal(id, def, min, max) {
    var v = parseInt($(id).value, 10);
    if (isNaN(v)) v = def;
    return Math.min(max, Math.max(min, v));
  }

  // ---- sound ----
  var actx = null;
  function beep() {
    if (!$('tm-sound').checked) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      for (var i = 0; i < 3; i++) {
        var o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + i * 0.35;
        o.type = 'sine'; o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + 0.3);
      }
    } catch (e) { /* звук недоступен */ }
  }
  // «разбудить» аудио по первому клику, чтобы сигнал мог сработать позже
  document.addEventListener('click', function () {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {}
  }, { once: true });

  // ---- tabs ----
  document.querySelectorAll('.tm-tab').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.tm-tab').forEach(function (x) { x.classList.toggle('active', x === b); });
      document.querySelectorAll('.tm-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab); });
      updateTitle();
    });
  });

  // ---- timer ----
  var tm = { running: false, end: 0, left: 0, total: 0 };
  function timerSetFromInputs() {
    var s = numVal('tm-h', 0, 0, 99) * 3600 + numVal('tm-m', 0, 0, 999) * 60 + numVal('tm-s', 0, 0, 59);
    tm.total = tm.left = s * 1000;
    $('tm-display').textContent = hms(tm.left, true);
  }
  function timerRender() { $('tm-display').textContent = hms(tm.running ? tm.end - Date.now() : tm.left, true); }
  function timerStart() {
    if (tm.running) { tm.left = Math.max(0, tm.end - Date.now()); tm.running = false; $('tm-start').textContent = RESUME; return; }
    if (tm.left <= 0) timerSetFromInputs();
    if (tm.left <= 0) return;
    $('tm-msg').textContent = ''; $('tm-display').classList.remove('tm-done');
    tm.end = Date.now() + tm.left; tm.running = true; $('tm-start').textContent = PAUSE;
  }
  function timerReset() {
    tm.running = false; $('tm-start').textContent = START; $('tm-msg').textContent = ''; $('tm-display').classList.remove('tm-done');
    timerSetFromInputs(); updateTitle();
  }
  ['tm-h', 'tm-m', 'tm-s'].forEach(function (id) { $(id).addEventListener('input', function () { if (!tm.running) { tm.left = 0; timerSetFromInputs(); $('tm-start').textContent = START; } }); });
  document.querySelectorAll('.tm-preset').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = +b.dataset.sec; tm.running = false;
      $('tm-h').value = Math.floor(s / 3600); $('tm-m').value = Math.floor((s % 3600) / 60); $('tm-s').value = s % 60;
      $('tm-start').textContent = START; $('tm-msg').textContent = ''; $('tm-display').classList.remove('tm-done');
      timerSetFromInputs(); timerStart();
    });
  });
  $('tm-start').addEventListener('click', timerStart);
  $('tm-reset').addEventListener('click', timerReset);
  timerSetFromInputs();

  // ---- stopwatch ----
  var sw = { running: false, t0: 0, acc: 0, lastLap: 0, laps: 0 };
  function swElapsed() { return sw.acc + (sw.running ? Date.now() - sw.t0 : 0); }
  function swFmt(ms) {
    var cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return pad(h) + ':' + pad(m) + ':' + pad(s % 60) + '.' + pad(cs);
  }
  function swStart() {
    if (sw.running) { sw.acc += Date.now() - sw.t0; sw.running = false; $('sw-start').textContent = RESUME; $('sw-lap').disabled = true; return; }
    sw.t0 = Date.now(); sw.running = true; $('sw-start').textContent = PAUSE; $('sw-lap').disabled = false;
  }
  function swLap() {
    var t = swElapsed(); sw.laps++;
    var li = document.createElement('li');
    li.innerHTML = '<span>' + sw.laps + '</span><span>' + swFmt(t - sw.lastLap) + '</span><span>' + swFmt(t) + '</span>';
    sw.lastLap = t; var ol = $('sw-laps'); ol.insertBefore(li, ol.firstChild);
  }
  function swReset() {
    sw = { running: false, t0: 0, acc: 0, lastLap: 0, laps: 0 };
    $('sw-start').textContent = START; $('sw-lap').disabled = true; $('sw-laps').innerHTML = ''; $('sw-display').textContent = swFmt(0);
  }
  $('sw-start').addEventListener('click', swStart);
  $('sw-lap').addEventListener('click', swLap);
  $('sw-reset').addEventListener('click', swReset);

  // ---- pomodoro ----
  var pm = { running: false, end: 0, left: 0, phase: 'work', count: 0 };
  function pmDur(phase) {
    var min = phase === 'work' ? numVal('pm-w', 25, 1, 120) : phase === 'short' ? numVal('pm-s', 5, 1, 60) : numVal('pm-l', 15, 1, 90);
    return min * 60000;
  }
  function pmRenderPhase() {
    var el = $('pm-phase'); el.textContent = T[pm.phase]; el.classList.toggle('tm-break', pm.phase !== 'work');
  }
  function pmSet(phase) {
    pm.phase = phase; pm.left = pmDur(phase); pm.running = false; $('pm-start').textContent = START;
    pmRenderPhase(); $('pm-display').textContent = hms(pm.left);
  }
  function pmStart() {
    if (pm.running) { pm.left = Math.max(0, pm.end - Date.now()); pm.running = false; $('pm-start').textContent = RESUME; return; }
    pm.end = Date.now() + pm.left; pm.running = true; $('pm-start').textContent = PAUSE;
  }
  function pmNext(finished) {
    var every = numVal('pm-n', 4, 2, 10);
    if (pm.phase === 'work') { if (finished) { pm.count++; $('pm-count').textContent = pm.count; } pmSet(pm.count > 0 && pm.count % every === 0 && finished ? 'long' : 'short'); }
    else pmSet('work');
  }
  $('pm-start').addEventListener('click', pmStart);
  $('pm-skip').addEventListener('click', function () { pmNext(false); });
  $('pm-reset').addEventListener('click', function () { pm.count = 0; $('pm-count').textContent = 0; pmSet('work'); updateTitle(); });
  ['pm-w', 'pm-s', 'pm-l'].forEach(function (id) { $(id).addEventListener('input', function () { if (!pm.running) pmSet(pm.phase); }); });
  pmSet('work');

  // ---- общий тикер ----
  function activeTab() { var t = document.querySelector('.tm-tab.active'); return t ? t.dataset.tab : 'timer'; }
  function updateTitle() {
    var tab = activeTab(), txt = '';
    if (tm.running) txt = '⏱ ' + hms(tm.end - Date.now(), true);
    else if (pm.running) txt = '🍅 ' + hms(pm.end - Date.now());
    else if (sw.running) txt = '⏱ ' + swFmt(swElapsed()).slice(0, 8);
    document.title = txt ? txt + ' — ' + baseTitle : baseTitle;
  }
  setInterval(function () {
    var now = Date.now();
    if (tm.running) {
      if (tm.end - now <= 0) {
        tm.running = false; tm.left = 0; $('tm-display').textContent = hms(0, true); $('tm-display').classList.add('tm-done');
        $('tm-msg').textContent = T.done; $('tm-start').textContent = START; beep(); document.title = '⏰ ' + T.done + ' — ' + baseTitle;
      } else timerRender();
    }
    if (sw.running) $('sw-display').textContent = swFmt(swElapsed());
    if (pm.running) {
      if (pm.end - now <= 0) {
        var wasWork = pm.phase === 'work'; pm.running = false; beep(); pmNext(true);
        document.title = '⏰ ' + (wasWork ? T.pmDone : T.brkDone) + ' — ' + baseTitle;
      } else $('pm-display').textContent = hms(pm.end - now);
    }
    if (tm.running || pm.running || sw.running) updateTitle();
    else if (document.title.indexOf('⏱') === 0 || document.title.indexOf('🍅') === 0) document.title = baseTitle;
  }, 100);
})();
