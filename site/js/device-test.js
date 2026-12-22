// ============================================================
// Тест камеры и микрофона — всё в браузере, ничего на сервер
// ============================================================
(function () {
  'use strict';

  var L_DT = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_DT = {
    ru: {
      needHttps: '⚠️ Доступ к камере и микрофону работает только на защищённых страницах (https). Откройте эту страницу по адресу с https://',
      notSupported: '⚠️ Ваш браузер не поддерживает доступ к камере и микрофону. Попробуйте актуальную версию Chrome, Firefox, Safari или Edge.',
      errDenied: 'Доступ запрещён. Разрешите доступ в адресной строке (значок камеры/замка) и повторите.',
      errNotFound: 'Устройство не найдено. Проверьте подключение камеры или микрофона.',
      errBusy: 'Устройство занято другой программой (Zoom, Skype, OBS…). Закройте её и повторите.',
      errGeneric: msg => 'Не удалось получить доступ: ' + msg,
      unknownError: 'неизвестная ошибка',
      camFallback: n => 'Камера ' + n,
      micFallback: n => 'Микрофон ' + n,
      camIdle: 'Не запущена',
      camRequesting: 'Запрос доступа…',
      camWorking: 'Работает',
      camError: 'Ошибка',
      micIdle: 'Не запущен',
      micRequesting: 'Запрос доступа…',
      micWorking: 'Работает',
      micError: 'Ошибка',
      frameNotReady: 'Кадр ещё не готов, попробуйте ещё раз',
      micHintDefault: 'Скажите что-нибудь — полоса должна двигаться.',
      micHintOk: '✓ Микрофон улавливает звук',
    },
    en: {
      needHttps: '⚠️ Camera and microphone access only works on secure pages (https). Open this page at an https:// address.',
      notSupported: '⚠️ Your browser doesn\'t support camera and microphone access. Try a recent version of Chrome, Firefox, Safari or Edge.',
      errDenied: 'Access denied. Allow access from the address bar (camera/lock icon) and try again.',
      errNotFound: 'Device not found. Check that your camera or microphone is connected.',
      errBusy: 'The device is in use by another app (Zoom, Skype, OBS…). Close it and try again.',
      errGeneric: msg => "Couldn't get access: " + msg,
      unknownError: 'unknown error',
      camFallback: n => 'Camera ' + n,
      micFallback: n => 'Microphone ' + n,
      camIdle: 'Not started',
      camRequesting: 'Requesting access…',
      camWorking: 'Working',
      camError: 'Error',
      micIdle: 'Not started',
      micRequesting: 'Requesting access…',
      micWorking: 'Working',
      micError: 'Error',
      frameNotReady: "Frame isn't ready yet, try again",
      micHintDefault: 'Say something — the bar should move.',
      micHintOk: '✓ Microphone is picking up sound',
    },
    es: {
      needHttps: '⚠️ El acceso a la cámara y al micrófono solo funciona en páginas seguras (https). Abre esta página con una dirección https://',
      notSupported: '⚠️ Tu navegador no admite el acceso a la cámara y al micrófono. Prueba una versión reciente de Chrome, Firefox, Safari o Edge.',
      errDenied: 'Acceso denegado. Permite el acceso desde la barra de direcciones (icono de cámara/candado) y vuelve a intentarlo.',
      errNotFound: 'No se encontró el dispositivo. Comprueba que la cámara o el micrófono estén conectados.',
      errBusy: 'El dispositivo está siendo usado por otra aplicación (Zoom, Skype, OBS…). Ciérrala e inténtalo de nuevo.',
      errGeneric: msg => 'No se pudo obtener acceso: ' + msg,
      unknownError: 'error desconocido',
      camFallback: n => 'Cámara ' + n,
      micFallback: n => 'Micrófono ' + n,
      camIdle: 'No iniciada',
      camRequesting: 'Solicitando acceso…',
      camWorking: 'Funcionando',
      camError: 'Error',
      micIdle: 'No iniciado',
      micRequesting: 'Solicitando acceso…',
      micWorking: 'Funcionando',
      micError: 'Error',
      frameNotReady: 'El fotograma aún no está listo, inténtalo de nuevo',
      micHintDefault: 'Di algo — la barra debería moverse.',
      micHintOk: '✓ El micrófono está captando sonido',
    },
    uk: {
      needHttps: '⚠️ Доступ до камери та мікрофона працює лише на захищених сторінках (https). Відкрийте цю сторінку за адресою з https://',
      notSupported: '⚠️ Ваш браузер не підтримує доступ до камери та мікрофона. Спробуйте актуальну версію Chrome, Firefox, Safari або Edge.',
      errDenied: 'Доступ заборонено. Дозвольте доступ в адресному рядку (значок камери/замка) і повторіть.',
      errNotFound: 'Пристрій не знайдено. Перевірте підключення камери або мікрофона.',
      errBusy: 'Пристрій зайнятий іншою програмою (Zoom, Skype, OBS…). Закрийте її й повторіть.',
      errGeneric: msg => 'Не вдалося отримати доступ: ' + msg,
      unknownError: 'невідома помилка',
      camFallback: n => 'Камера ' + n,
      micFallback: n => 'Мікрофон ' + n,
      camIdle: 'Не запущено',
      camRequesting: 'Запит доступу…',
      camWorking: 'Працює',
      camError: 'Помилка',
      micIdle: 'Не запущено',
      micRequesting: 'Запит доступу…',
      micWorking: 'Працює',
      micError: 'Помилка',
      frameNotReady: 'Кадр ще не готовий, спробуйте ще раз',
      micHintDefault: 'Скажіть щось — смуга має рухатися.',
      micHintOk: '✓ Мікрофон вловлює звук',
    },
  };
  function t_dt(key) {
    var dict = T_DT[L_DT] || T_DT.ru;
    var v = dict[key];
    return v !== undefined ? v : T_DT.ru[key];
  }

  // --- Проверка поддержки / secure context ---
  var supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  var secure = window.isSecureContext ||
               location.protocol === 'https:' ||
               location.hostname === 'localhost' ||
               location.hostname === '127.0.0.1';

  if (!supported || !secure) {
    var box = document.getElementById('dt-unsupported');
    if (box) {
      box.hidden = false;
      if (!secure) {
        box.innerHTML = t_dt('needHttps');
      } else {
        box.innerHTML = t_dt('notSupported');
      }
    }
    // Блокируем кнопки старта
    ['cam-start', 'mic-start'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) { b.disabled = true; }
    });
    return;
  }

  // --- Утилиты ---
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  // Понятный текст по типу ошибки getUserMedia
  function humanError(err) {
    var name = err && err.name ? err.name : '';
    switch (name) {
      case 'NotAllowedError':
      case 'SecurityError':
        return t_dt('errDenied');
      case 'NotFoundError':
      case 'OverconstrainedError':
        return t_dt('errNotFound');
      case 'NotReadableError':
      case 'AbortError':
        return t_dt('errBusy');
      default:
        return t_dt('errGeneric')(err && err.message ? err.message : name || t_dt('unknownError'));
    }
  }

  function setStatus(el, state, text) {
    el.setAttribute('data-state', state);
    el.textContent = text;
  }

  // Заполнить <select> устройствами нужного типа
  function fillDevices(select, kind, currentId) {
    return navigator.mediaDevices.enumerateDevices().then(function (devices) {
      var list = devices.filter(function (d) { return d.kind === kind; });
      select.innerHTML = '';
      list.forEach(function (d, i) {
        var opt = document.createElement('option');
        opt.value = d.deviceId;
        var fallback = (kind === 'videoinput' ? t_dt('camFallback') : t_dt('micFallback'))(i + 1);
        opt.textContent = d.label || fallback;
        if (d.deviceId === currentId) opt.selected = true;
        select.appendChild(opt);
      });
      return list.length;
    });
  }

  // ============================================================
  // КАМЕРА
  // ============================================================
  (function camera() {
    var video       = document.getElementById('cam-video');
    var placeholder = document.getElementById('cam-placeholder');
    var status      = document.getElementById('cam-status');
    var startBtn    = document.getElementById('cam-start');
    var stopBtn     = document.getElementById('cam-stop');
    var shotBtn     = document.getElementById('cam-shot');
    var deviceRow   = document.getElementById('cam-device-row');
    var select      = document.getElementById('cam-select');
    var meta        = document.getElementById('cam-meta');
    var canvas      = document.getElementById('cam-canvas');
    var shotRow     = document.getElementById('cam-shot-row');
    var shotImg     = document.getElementById('cam-shot-img');
    var shotDl      = document.getElementById('cam-shot-dl');

    var stream = null;

    function stop() {
      if (stream) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        stream = null;
      }
      video.srcObject = null;
      placeholder.hidden = false;
      setStatus(status, 'idle', t_dt('camIdle'));
      startBtn.hidden = false;
      stopBtn.hidden = true;
      shotBtn.hidden = true;
      meta.hidden = true;
    }

    function showMeta() {
      var track = stream && stream.getVideoTracks()[0];
      if (!track) return;
      var s = track.getSettings ? track.getSettings() : {};
      var parts = [];
      if (s.width && s.height) parts.push(s.width + '×' + s.height);
      if (s.frameRate) parts.push(Math.round(s.frameRate) + ' fps');
      if (track.label) parts.push(track.label);
      meta.textContent = parts.join(' · ');
      meta.hidden = parts.length === 0;
    }

    function start(deviceId) {
      var constraints = {
        video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' },
        audio: false
      };
      setStatus(status, 'wait', t_dt('camRequesting'));
      startBtn.disabled = true;

      navigator.mediaDevices.getUserMedia(constraints).then(function (s) {
        stream = s;
        video.srcObject = s;
        placeholder.hidden = true;
        setStatus(status, 'ok', t_dt('camWorking'));
        startBtn.hidden = true;
        stopBtn.hidden = false;
        shotBtn.hidden = false;

        // Список устройств доступен с метками только после разрешения
        fillDevices(select, 'videoinput', s.getVideoTracks()[0].getSettings().deviceId)
          .then(function (n) { deviceRow.hidden = n <= 1; });

        showMeta();
      }).catch(function (err) {
        setStatus(status, 'err', t_dt('camError'));
        toast(humanError(err));
      }).then(function () {
        startBtn.disabled = false;
      });
    }

    function snapshot() {
      if (!stream) return;
      var w = video.videoWidth, h = video.videoHeight;
      if (!w || !h) { toast(t_dt('frameNotReady')); return; }
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(video, 0, 0, w, h);
      var url = canvas.toDataURL('image/png');
      shotImg.src = url;
      shotDl.href = url;
      shotRow.hidden = false;
    }

    startBtn.addEventListener('click', function () { start(null); });
    stopBtn.addEventListener('click', stop);
    shotBtn.addEventListener('click', snapshot);
    select.addEventListener('change', function () {
      stop();
      start(select.value);
    });

    // Остановить трек при уходе со страницы
    window.addEventListener('pagehide', stop);
  })();

  // ============================================================
  // МИКРОФОН
  // ============================================================
  (function microphone() {
    var status    = document.getElementById('mic-status');
    var startBtn  = document.getElementById('mic-start');
    var stopBtn   = document.getElementById('mic-stop');
    var fill      = document.getElementById('mic-meter-fill');
    var peakEl    = document.getElementById('mic-meter-peak');
    var hint      = document.getElementById('mic-hint');
    var deviceRow = document.getElementById('mic-device-row');
    var select    = document.getElementById('mic-select');
    var echoWrap  = document.getElementById('mic-echo-wrap');
    var echoChk   = document.getElementById('mic-echo');
    var echoWarn  = document.getElementById('mic-echo-warn');

    var stream = null, audioCtx = null, analyser = null, source = null,
        rafId = null, data = null, echoNode = null;
    var peak = 0, peakDrop = 0, sawSound = false;

    function stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (source) { try { source.disconnect(); } catch (e) {} source = null; }
      if (echoNode) { try { echoNode.disconnect(); } catch (e) {} echoNode = null; }
      if (audioCtx) { audioCtx.close(); audioCtx = null; }
      if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
      analyser = null;
      fill.style.width = '0%';
      peakEl.style.left = '0%';
      peak = 0;
      sawSound = false;
      setStatus(status, 'idle', t_dt('micIdle'));
      startBtn.hidden = false;
      stopBtn.hidden = true;
      echoWrap.hidden = true;
      echoWarn.hidden = true;
      echoChk.checked = false;
      hint.textContent = t_dt('micHintDefault');
      hint.classList.remove('ok');
    }

    function loop() {
      analyser.getByteTimeDomainData(data);
      // RMS вокруг центра 128
      var sum = 0;
      for (var i = 0; i < data.length; i++) {
        var v = (data[i] - 128) / 128;
        sum += v * v;
      }
      var rms = Math.sqrt(sum / data.length);       // 0..~1
      var level = Math.min(1, rms * 3.2);            // немного усилим для наглядности
      var pct = Math.round(level * 100);
      fill.style.width = pct + '%';

      // Пиковый маркер с медленным спадом
      if (level > peak) { peak = level; peakDrop = 0; }
      else { peakDrop += 0.006; peak = Math.max(0, peak - peakDrop); }
      peakEl.style.left = Math.round(peak * 100) + '%';

      if (pct > 6 && !sawSound) {
        sawSound = true;
        hint.textContent = t_dt('micHintOk');
        hint.classList.add('ok');
      }

      rafId = requestAnimationFrame(loop);
    }

    function start(deviceId) {
      var constraints = {
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
        video: false
      };
      setStatus(status, 'wait', t_dt('micRequesting'));
      startBtn.disabled = true;

      navigator.mediaDevices.getUserMedia(constraints).then(function (s) {
        stream = s;
        var Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();
        source = audioCtx.createMediaStreamSource(s);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;
        data = new Uint8Array(analyser.fftSize);
        source.connect(analyser);

        setStatus(status, 'ok', t_dt('micWorking'));
        startBtn.hidden = true;
        stopBtn.hidden = false;
        echoWrap.hidden = false;

        fillDevices(select, 'audioinput', s.getAudioTracks()[0].getSettings().deviceId)
          .then(function (n) { deviceRow.hidden = n <= 1; });

        loop();
      }).catch(function (err) {
        setStatus(status, 'err', t_dt('micError'));
        toast(humanError(err));
      }).then(function () {
        startBtn.disabled = false;
      });
    }

    // «Слышать себя» — подключаем source к выходу
    echoChk.addEventListener('change', function () {
      if (!audioCtx || !source) return;
      if (echoChk.checked) {
        echoNode = audioCtx.destination;
        source.connect(echoNode);
        echoWarn.hidden = false;
      } else {
        try { source.disconnect(audioCtx.destination); } catch (e) {}
        echoNode = null;
        echoWarn.hidden = true;
      }
    });

    startBtn.addEventListener('click', function () { start(null); });
    stopBtn.addEventListener('click', stop);
    select.addEventListener('change', function () {
      var wasEcho = echoChk.checked;
      stop();
      start(select.value);
      if (wasEcho) {
        // восстановим после переинициализации
        setTimeout(function () {
          if (audioCtx && source) { echoChk.checked = true; echoChk.dispatchEvent(new Event('change')); }
        }, 400);
      }
    });

    window.addEventListener('pagehide', stop);
  })();

})();
