// ============================================================
// Запись экрана. getDisplayMedia + MediaRecorder, всё локально:
// видео пишется в память браузера и сохраняется на диск, на сервер
// ничего не уходит — иначе запись экрана была бы небезопасной затеей.
//
// Тонкости, ради которых половина кода:
//  - звук системы отдаёт не каждый браузер и не для каждого источника
//    (Chrome — вкладка и весь экран, Firefox — почти никогда). Микрофон
//    подмешиваем через AudioContext, чтобы получилась одна дорожка.
//  - пользователь может остановить запись синей плашкой самого браузера,
//    а не нашей кнопкой: слушаем событие ended у видеодорожки.
//  - контейнер выбираем по факту поддержки: Safari умеет mp4, остальные webm.
// ============================================================

(function () {
  'use strict';

  var T_SR = {
    ru: {
      iosUnsupported: 'На iPhone и iPad браузеры не умеют записывать экран — воспользуйтесь встроенной записью iOS (Пункт управления).',
      browserUnsupported: 'Этот браузер не поддерживает запись экрана. Откройте страницу в Chrome, Edge, Firefox или Safari на компьютере.',
      notSupported: ' — не поддерживается',
      firefoxHint: 'В Firefox звук системы обычно недоступен — записан будет только микрофон.',
      micUnavailable: 'Микрофон недоступен — пишем без него',
      startFail: (msg) => `Не удалось начать запись: ${msg || 'неизвестная ошибка'}`,
      noVideoSupport: 'Браузер не поддерживает запись видео',
      pauseLabel: '❚❚ Пауза',
      resumeLabel: '▶ Продолжить',
      emptyRecording: 'Запись пуста',
      mp4Unavailable: 'MP4 в этом браузере недоступен — запишем в WebM',
      fileBase: 'запись',
      kbUnit: 'КБ', mbUnit: 'МБ', gbUnit: 'ГБ',
    },
    en: {
      iosUnsupported: 'Browsers on iPhone and iPad can\'t record the screen — use the built-in iOS screen recording (Control Center) instead.',
      browserUnsupported: 'This browser does not support screen recording. Open the page in Chrome, Edge, Firefox or Safari on a computer.',
      notSupported: ' — not supported',
      firefoxHint: 'In Firefox, system audio is usually unavailable — only the microphone will be recorded.',
      micUnavailable: 'The microphone is unavailable — recording without it',
      startFail: (msg) => `Could not start recording: ${msg || 'unknown error'}`,
      noVideoSupport: 'This browser does not support video recording',
      pauseLabel: '❚❚ Pause',
      resumeLabel: '▶ Resume',
      emptyRecording: 'The recording is empty',
      mp4Unavailable: 'MP4 is not available in this browser — recording in WebM instead',
      fileBase: 'recording',
      kbUnit: 'KB', mbUnit: 'MB', gbUnit: 'GB',
    },
    es: {
      iosUnsupported: 'En iPhone y iPad los navegadores no pueden grabar la pantalla — usa la grabación de pantalla integrada de iOS (Centro de Control).',
      browserUnsupported: 'Este navegador no admite la grabación de pantalla. Abre la página en Chrome, Edge, Firefox o Safari en un ordenador.',
      notSupported: ' — no compatible',
      firefoxHint: 'En Firefox el sonido del sistema normalmente no está disponible — solo se grabará el micrófono.',
      micUnavailable: 'El micrófono no está disponible — grabando sin él',
      startFail: (msg) => `No se pudo iniciar la grabación: ${msg || 'error desconocido'}`,
      noVideoSupport: 'Este navegador no admite la grabación de video',
      pauseLabel: '❚❚ Pausa',
      resumeLabel: '▶ Continuar',
      emptyRecording: 'La grabación está vacía',
      mp4Unavailable: 'MP4 no está disponible en este navegador — grabaremos en WebM',
      fileBase: 'grabación',
      kbUnit: 'KB', mbUnit: 'MB', gbUnit: 'GB',
    },
    uk: {
      iosUnsupported: 'На iPhone та iPad браузери не вміють записувати екран — скористайтеся вбудованим записом iOS (Пункт керування).',
      browserUnsupported: 'Цей браузер не підтримує запис екрана. Відкрийте сторінку в Chrome, Edge, Firefox або Safari на комп’ютері.',
      notSupported: ' — не підтримується',
      firefoxHint: 'У Firefox звук системи зазвичай недоступний — записано буде лише мікрофон.',
      micUnavailable: 'Мікрофон недоступний — пишемо без нього',
      startFail: (msg) => `Не вдалося почати запис: ${msg || 'невідома помилка'}`,
      noVideoSupport: 'Браузер не підтримує запис відео',
      pauseLabel: '❚❚ Пауза',
      resumeLabel: '▶ Продовжити',
      emptyRecording: 'Запис порожній',
      mp4Unavailable: 'MP4 у цьому браузері недоступний — запишемо в WebM',
      fileBase: 'запис',
      kbUnit: 'КБ', mbUnit: 'МБ', gbUnit: 'ГБ',
    },
  };
  var L_SR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  function t_sr(key) {
    var dict = T_SR[L_SR] || T_SR.ru;
    return dict[key] !== undefined ? dict[key] : T_SR.ru[key];
  }

  var elStart   = document.getElementById('btn-start');
  var elStop    = document.getElementById('btn-stop');
  var elPause   = document.getElementById('btn-pause');
  var elTimer   = document.getElementById('timer');
  var elDot     = document.getElementById('rec-dot');
  var elPanel   = document.getElementById('panel');
  var elResult  = document.getElementById('result');
  var elVideo   = document.getElementById('preview');
  var elDl      = document.getElementById('btn-download');
  var elAgain   = document.getElementById('btn-again');
  var elMeta    = document.getElementById('result-meta');
  var elMic     = document.getElementById('chk-mic');
  var elSys     = document.getElementById('chk-sys');
  var elCount   = document.getElementById('chk-count');
  var elQuality = document.getElementById('sel-quality');
  var elFps     = document.getElementById('sel-fps');
  var elFormat  = document.getElementById('sel-format');
  var elSupport = document.getElementById('support');
  var elHintSys = document.getElementById('hint-sys');
  var elBig     = document.getElementById('countdown');
  var toast     = document.getElementById('toast');

  var QUALITY = { low: 1500000, mid: 4000000, high: 8000000 };

  var recorder = null;
  var chunks = [];
  var displayStream = null;
  var micStream = null;
  var audioCtx = null;
  var mixedStream = null;
  var startedAt = 0;
  var pausedTotal = 0;
  var pausedAt = 0;
  var tick = null;
  var lastBlob = null;

  // ---------- поддержка ----------
  var canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia &&
                     typeof MediaRecorder !== 'undefined');

  function pickMime() {
    var want = elFormat.value;
    var list = want === 'mp4'
      ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4']
      : ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    for (var i = 0; i < list.length; i++) {
      if (MediaRecorder.isTypeSupported(list[i])) return list[i];
    }
    // запрошенный контейнер не поддержан — берём любой доступный
    var all = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm',
               'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4'];
    for (var j = 0; j < all.length; j++) {
      if (MediaRecorder.isTypeSupported(all[j])) return all[j];
    }
    return '';
  }

  function initSupport() {
    if (!canRecord) {
      elSupport.className = 'sr-support is-bad';
      elSupport.textContent = /iPhone|iPad|iPod/.test(navigator.userAgent)
        ? t_sr('iosUnsupported')
        : t_sr('browserUnsupported');
      elStart.disabled = true;
      return;
    }
    // какие контейнеры реально доступны
    var opts = elFormat.options;
    for (var i = 0; i < opts.length; i++) {
      var ok = opts[i].value === 'mp4'
        ? MediaRecorder.isTypeSupported('video/mp4')
        : MediaRecorder.isTypeSupported('video/webm');
      opts[i].disabled = !ok;
      if (!ok) opts[i].textContent += t_sr('notSupported');
      if (ok && !elFormat.value) elFormat.value = opts[i].value;
    }
    if (elFormat.selectedOptions[0] && elFormat.selectedOptions[0].disabled) {
      for (var j = 0; j < opts.length; j++) if (!opts[j].disabled) { elFormat.value = opts[j].value; break; }
    }
    if (/Firefox/.test(navigator.userAgent)) {
      elHintSys.textContent = t_sr('firefoxHint');
    }
  }

  // ---------- старт ----------
  elStart.addEventListener('click', function () {
    if (elCount.checked) countdown(3).then(begin);
    else begin();
  });

  function countdown(n) {
    return new Promise(function (resolve) {
      elBig.classList.add('show');
      (function step() {
        elBig.textContent = n;
        if (n === 0) { elBig.classList.remove('show'); resolve(); return; }
        n--;
        setTimeout(step, 1000);
      })();
    });
  }

  function begin() {
    var fps = parseInt(elFps.value, 10) || 30;
    var videoOpts = { frameRate: { ideal: fps } };

    navigator.mediaDevices.getDisplayMedia({
      video: videoOpts,
      audio: elSys.checked      // системный звук: браузер может проигнорировать
    }).then(function (ds) {
      displayStream = ds;
      if (!elMic.checked) return null;
      return navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      }).catch(function () {
        showToast(t_sr('micUnavailable'));
        return null;
      });
    }).then(function (ms) {
      micStream = ms;
      mixedStream = buildStream(displayStream, micStream);
      startRecorder(mixedStream);
    }).catch(function (e) {
      if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return;   // просто отменили выбор
      showToast(t_sr('startFail')(e && e.message));
    });
  }

  // микрофон + звук системы сводим в одну дорожку
  function buildStream(ds, ms) {
    var videoTrack = ds.getVideoTracks()[0];
    var sysAudio = ds.getAudioTracks();
    var micAudio = ms ? ms.getAudioTracks() : [];

    var out = new MediaStream([videoTrack]);

    if (sysAudio.length && micAudio.length) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var dest = audioCtx.createMediaStreamDestination();
      audioCtx.createMediaStreamSource(new MediaStream([sysAudio[0]])).connect(dest);
      audioCtx.createMediaStreamSource(new MediaStream([micAudio[0]])).connect(dest);
      dest.stream.getAudioTracks().forEach(function (t) { out.addTrack(t); });
    } else if (sysAudio.length) {
      out.addTrack(sysAudio[0]);
    } else if (micAudio.length) {
      out.addTrack(micAudio[0]);
    }

    // остановка через плашку браузера «Прекратить доступ»
    videoTrack.addEventListener('ended', function () { stop(); });
    return out;
  }

  function startRecorder(stream) {
    var mime = pickMime();
    if (!mime) { showToast(t_sr('noVideoSupport')); return; }

    chunks = [];
    var opts = { mimeType: mime, videoBitsPerSecond: QUALITY[elQuality.value] || QUALITY.mid };
    try { recorder = new MediaRecorder(stream, opts); }
    catch (e) { recorder = new MediaRecorder(stream); }

    recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = finish;
    recorder.start(1000);       // отдавать данные раз в секунду, чтобы не терять всё при сбое

    startedAt = Date.now();
    pausedTotal = 0; pausedAt = 0;
    elPanel.classList.add('is-recording');
    elResult.classList.remove('show');
    elStart.disabled = true;
    elStop.disabled = false;
    elPause.disabled = false;
    elPause.textContent = t_sr('pauseLabel');
    tick = setInterval(updateTimer, 200);
    updateTimer();
  }

  // ---------- пауза / стоп ----------
  elPause.addEventListener('click', function () {
    if (!recorder) return;
    if (recorder.state === 'recording') {
      recorder.pause();
      pausedAt = Date.now();
      elPause.textContent = t_sr('resumeLabel');
      elPanel.classList.add('is-paused');
    } else if (recorder.state === 'paused') {
      recorder.resume();
      pausedTotal += Date.now() - pausedAt;
      pausedAt = 0;
      elPause.textContent = t_sr('pauseLabel');
      elPanel.classList.remove('is-paused');
    }
  });

  elStop.addEventListener('click', stop);

  function stop() {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    cleanupTracks();
  }

  function cleanupTracks() {
    [displayStream, micStream].forEach(function (s) {
      if (s) s.getTracks().forEach(function (t) { t.stop(); });
    });
    displayStream = null; micStream = null;
    if (audioCtx) { audioCtx.close().catch(function () {}); audioCtx = null; }
  }

  function finish() {
    clearInterval(tick);
    elPanel.classList.remove('is-recording', 'is-paused');
    elStart.disabled = false;
    elStop.disabled = true;
    elPause.disabled = true;

    if (!chunks.length) { showToast(t_sr('emptyRecording')); return; }
    var type = (recorder && recorder.mimeType) || 'video/webm';
    lastBlob = new Blob(chunks, { type: type.split(';')[0] });
    chunks = [];

    var url = URL.createObjectURL(lastBlob);
    elVideo.src = url;
    elResult.classList.add('show');

    var secs = Math.max(0, Math.round((Date.now() - startedAt - pausedTotal) / 1000));
    elMeta.textContent = fmtTime(secs) + ' · ' + fmtSize(lastBlob.size) + ' · ' +
      (lastBlob.type.indexOf('mp4') > -1 ? 'MP4' : 'WebM');
    elResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  elDl.addEventListener('click', function () {
    if (!lastBlob) return;
    var ext = lastBlob.type.indexOf('mp4') > -1 ? 'mp4' : 'webm';
    var d = new Date();
    var name = t_sr('fileBase') + '-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
               '-' + pad(d.getHours()) + pad(d.getMinutes()) + '.' + ext;
    var a = document.createElement('a');
    a.href = URL.createObjectURL(lastBlob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });

  elAgain.addEventListener('click', function () {
    elResult.classList.remove('show');
    elVideo.pause();
    elVideo.removeAttribute('src');
    elVideo.load();
    elTimer.textContent = '00:00';
  });

  // ---------- таймер ----------
  function updateTimer() {
    var ms = Date.now() - startedAt - pausedTotal - (pausedAt ? Date.now() - pausedAt : 0);
    elTimer.textContent = fmtTime(Math.floor(ms / 1000));
  }

  function fmtTime(s) {
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return (h ? pad(h) + ':' : '') + pad(m) + ':' + pad(sec);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtSize(b) {
    if (b < 1024 * 1024) return (b / 1024).toFixed(0) + ' ' + t_sr('kbUnit');
    if (b < 1024 * 1024 * 1024) return (b / 1024 / 1024).toFixed(1) + ' ' + t_sr('mbUnit');
    return (b / 1024 / 1024 / 1024).toFixed(2) + ' ' + t_sr('gbUnit');
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3500);
  }

  // предупреждаем, если уходят со страницы во время записи
  window.addEventListener('beforeunload', function (e) {
    if (recorder && recorder.state !== 'inactive') {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  elFormat.addEventListener('change', function () {
    var m = pickMime();
    if (m && elFormat.value === 'mp4' && m.indexOf('mp4') === -1) {
      showToast(t_sr('mp4Unavailable'));
    }
  });

  initSupport();
})();
