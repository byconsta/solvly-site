// ============================================================
// Передача файла напрямую между браузерами (WebRTC).
//
// Через сервер идёт только знакомство: браузеры обмениваются описанием
// соединения и адресами, это несколько килобайт. Сам файл передаётся
// напрямую и на сервере не оседает даже временно.
//
// Ключевые решения:
//
//  1. ФАЙЛ РЕЖЕТСЯ НА КУСКИ по 16 КБ. Канал WebRTC не рассчитан на передачу
//     гигабайта одним куском — он просто оборвётся. Плюс куски позволяют
//     показывать прогресс и продолжать с места обрыва.
//
//  2. КОНТРОЛЬ ЗАПОЛНЕНИЯ БУФЕРА. Если слать без остановки, память вкладки
//     переполнится и браузер убьёт страницу. Поэтому при заполнении буфера
//     отправка ставится на паузу и продолжается по сигналу.
//
//  3. ВОЗОБНОВЛЕНИЕ. Получатель подтверждает каждый кусок, отправитель
//     помнит последний подтверждённый. При обрыве связи соединение
//     устанавливается заново и передача продолжается с этого места —
//     но только пока ОБЕ вкладки открыты: файл живёт в памяти вкладки.
// ============================================================

const T_SH = {
  ru: {
    noRtc: 'Браузер не поддерживает прямые соединения. Попробуйте Chrome, Firefox, Edge или Safari посвежее.',
    preparing: 'Готовим соединение…',
    startFail: function (m) { return 'Не удалось начать: ' + m; },
    waitingRecv: 'Ждём получателя. Передайте ему код или ссылку.',
    connected: 'Соединение установлено',
    connFailed: 'Не удалось соединиться напрямую. Обычно мешает корпоративная сеть или строгий мобильный оператор — попробуйте другую сеть или Wi-Fi.',
    reconnecting: 'Связь прервалась, пробуем восстановить… Не закрывайте вкладку.',
    channelClosed: 'Соединение закрыто',
    enterCode: 'Введите код из шести цифр',
    searchingSender: 'Ищем отправителя…',
    connError: function (m) { return 'Ошибка соединения: ' + m; },
    codeExpired: 'Код устарел или отправитель закрыл вкладку. Попросите новый код.',
    receiving: function (name) { return 'Получаем «' + name + '»…'; },
    transferBroke: function (m) { return 'Передача прервалась: ' + m; },
    receivedCount: function (n) { return 'Принято файлов: ' + n; },
    fileReceived: 'Файл получен. Соединение открыто — можно принять ещё один.',
    fileSent: 'Файл передан. Соединение открыто — можно отправить ещё один.',
    connClosedRetry: 'Соединение уже закрыто. Обновите страницу и начните заново.',
    codeCopied: 'Код скопирован',
    linkCopied: 'Ссылка скопирована',
    copyFail: 'Не удалось скопировать',
    done: 'Готово',
    download: 'Скачать',
    sentLabel: 'Отправлено',
    recvLabel: 'Получено',
    ofLabel: ' из ',
    perSec: '/с',
    beforeUnload: 'Передача не закончена. Если закрыть вкладку, файл придётся отправлять заново.',
    sizeB: ' Б',
    sizeKB: ' КБ',
    sizeMB: ' МБ',
    sizeGB: ' ГБ',
    serverUnavailable: 'Сервер недоступен',
  },
  en: {
    noRtc: 'Your browser doesn\'t support direct connections. Try a recent version of Chrome, Firefox, Edge, or Safari.',
    preparing: 'Setting up the connection…',
    startFail: function (m) { return 'Couldn\'t start: ' + m; },
    waitingRecv: 'Waiting for the recipient. Send them the code or the link.',
    connected: 'Connected',
    connFailed: 'Couldn\'t connect directly. This is usually blocked by a corporate network or a strict mobile carrier — try a different network or Wi-Fi.',
    reconnecting: 'Connection lost, trying to reconnect… Don\'t close the tab.',
    channelClosed: 'Connection closed',
    enterCode: 'Enter the six-digit code',
    searchingSender: 'Looking for the sender…',
    connError: function (m) { return 'Connection error: ' + m; },
    codeExpired: 'The code has expired, or the sender closed the tab. Ask for a new code.',
    receiving: function (name) { return 'Receiving "' + name + '"…'; },
    transferBroke: function (m) { return 'Transfer interrupted: ' + m; },
    receivedCount: function (n) { return 'Files received: ' + n; },
    fileReceived: 'File received. The connection is still open — you can receive another one.',
    fileSent: 'File sent. The connection is still open — you can send another one.',
    connClosedRetry: 'The connection is already closed. Reload the page and start over.',
    codeCopied: 'Code copied',
    linkCopied: 'Link copied',
    copyFail: 'Couldn\'t copy',
    done: 'Done',
    download: 'Download',
    sentLabel: 'Sent',
    recvLabel: 'Received',
    ofLabel: ' of ',
    perSec: '/s',
    beforeUnload: 'The transfer isn\'t finished. If you close the tab, you\'ll have to send the file again.',
    sizeB: ' B',
    sizeKB: ' KB',
    sizeMB: ' MB',
    sizeGB: ' GB',
    serverUnavailable: 'Server unavailable',
  },
  es: {
    noRtc: 'Tu navegador no admite conexiones directas. Prueba con una versión reciente de Chrome, Firefox, Edge o Safari.',
    preparing: 'Preparando la conexión…',
    startFail: function (m) { return 'No se pudo iniciar: ' + m; },
    waitingRecv: 'Esperando al destinatario. Envíale el código o el enlace.',
    connected: 'Conexión establecida',
    connFailed: 'No se pudo conectar directamente. Suele deberse a una red corporativa o a un operador móvil restrictivo — prueba con otra red o con Wi-Fi.',
    reconnecting: 'La conexión se interrumpió, intentando reconectar… No cierres la pestaña.',
    channelClosed: 'Conexión cerrada',
    enterCode: 'Introduce el código de seis dígitos',
    searchingSender: 'Buscando al remitente…',
    connError: function (m) { return 'Error de conexión: ' + m; },
    codeExpired: 'El código caducó o el remitente cerró la pestaña. Pide un código nuevo.',
    receiving: function (name) { return 'Recibiendo «' + name + '»…'; },
    transferBroke: function (m) { return 'La transferencia se interrumpió: ' + m; },
    receivedCount: function (n) { return 'Archivos recibidos: ' + n; },
    fileReceived: 'Archivo recibido. La conexión sigue abierta — puedes recibir otro.',
    fileSent: 'Archivo enviado. La conexión sigue abierta — puedes enviar otro.',
    connClosedRetry: 'La conexión ya está cerrada. Recarga la página y empieza de nuevo.',
    codeCopied: 'Código copiado',
    linkCopied: 'Enlace copiado',
    copyFail: 'No se pudo copiar',
    done: 'Listo',
    download: 'Descargar',
    sentLabel: 'Enviado',
    recvLabel: 'Recibido',
    ofLabel: ' de ',
    perSec: '/s',
    beforeUnload: 'La transferencia no ha terminado. Si cierras la pestaña, tendrás que enviar el archivo de nuevo.',
    sizeB: ' B',
    sizeKB: ' KB',
    sizeMB: ' MB',
    sizeGB: ' GB',
    serverUnavailable: 'Servidor no disponible',
  },
    uk: {
    noRtc: 'Браузер не підтримує прямі з’єднання. Спробуйте Chrome, Firefox, Edge або Safari новішої версії.',
    preparing: 'Готуємо з’єднання…',
    startFail: function (m) { return 'Не вдалося почати: ' + m; },
    waitingRecv: 'Чекаємо отримувача. Передайте йому код або посилання.',
    connected: 'З’єднання встановлено',
    connFailed: 'Не вдалося з’єднатися напряму. Зазвичай заважає корпоративна мережа або суворий мобільний оператор — спробуйте іншу мережу чи Wi-Fi.',
    reconnecting: 'Зв’язок перервався, пробуємо відновити… Не закривайте вкладку.',
    channelClosed: 'З’єднання закрито',
    enterCode: 'Введіть код із шести цифр',
    searchingSender: 'Шукаємо відправника…',
    connError: function (m) { return 'Помилка з’єднання: ' + m; },
    codeExpired: 'Код застарів або відправник закрив вкладку. Попросіть новий код.',
    receiving: function (name) { return 'Отримуємо «' + name + '»…'; },
    transferBroke: function (m) { return 'Передавання перервалося: ' + m; },
    receivedCount: function (n) { return 'Прийнято файлів: ' + n; },
    fileReceived: 'Файл отримано. З’єднання відкрите — можна прийняти ще один.',
    fileSent: 'Файл передано. З’єднання відкрите — можна надіслати ще один.',
    connClosedRetry: 'З’єднання вже закрито. Оновіть сторінку й почніть заново.',
    codeCopied: 'Код скопійовано',
    linkCopied: 'Посилання скопійовано',
    copyFail: 'Не вдалося скопіювати',
    done: 'Готово',
    download: 'Завантажити',
    sentLabel: 'Надіслано',
    recvLabel: 'Отримано',
    ofLabel: ' з ',
    perSec: '/с',
    beforeUnload: 'Передавання не завершено. Якщо закрити вкладку, файл доведеться надсилати заново.',
    sizeB: ' Б',
    sizeKB: ' КБ',
    sizeMB: ' МБ',
    sizeGB: ' ГБ',
    serverUnavailable: 'Сервер недоступний',
  },
};
const L_SH = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_sh(key) {
  var entry = (T_SH[L_SH] && T_SH[L_SH][key] !== undefined) ? T_SH[L_SH][key] : T_SH.ru[key];
  if (typeof entry === 'function') {
    var args = Array.prototype.slice.call(arguments, 1);
    return entry.apply(null, args);
  }
  return entry;
}

(function () {
  'use strict';

  var CHUNK = 16 * 1024;
  var BUFFER_HIGH = 1024 * 1024;      // порог, после которого делаем паузу
  var BUFFER_LOW = 256 * 1024;        // порог, после которого продолжаем

  var ICE = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  var startEl   = document.getElementById('sh-start');
  var btnSend   = document.getElementById('sh-mode-send');
  var btnRecv   = document.getElementById('sh-mode-recv');
  var sendPane  = document.getElementById('sh-send');
  var recvPane  = document.getElementById('sh-recv');
  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var fileBox   = document.getElementById('sh-filebox');
  var fileName  = document.getElementById('sh-filename');
  var fileMeta  = document.getElementById('sh-filemeta');
  var codeBox   = document.getElementById('sh-codebox');
  var codeEl    = document.getElementById('sh-code');
  var linkEl    = document.getElementById('sh-link');
  var qrEl      = document.getElementById('sh-qr');
  var inputCode = document.getElementById('sh-input-code');
  var btnJoin   = document.getElementById('sh-join');
  var statusEl  = document.getElementById('sh-status');
  var progWrap  = document.getElementById('sh-progress');
  var progBar   = document.getElementById('sh-bar');
  var progText  = document.getElementById('sh-progtext');
  var resultEl  = document.getElementById('sh-result');
  var toast     = document.getElementById('toast');

  var pc = null, channel = null, room = null, role = 'a';
  var file = null;
  var polling = false, closed = false, sendDone = false;
  var sentOffset = 0, ackedOffset = 0;
  var recvChunks = [], recvSize = 0, recvMeta = null;
  var startTime = 0;

  // ---------- проверка поддержки ----------
  if (!window.RTCPeerConnection) {
    startEl.innerHTML = '<div class="sh-msg is-bad show">' + t_sh('noRtc') + '</div>';
    return;
  }

  // ---------- выбор роли ----------
  btnSend.addEventListener('click', function () { setMode('send'); });
  btnRecv.addEventListener('click', function () { setMode('recv'); });

  function setMode(m) {
    btnSend.classList.toggle('is-on', m === 'send');
    btnRecv.classList.toggle('is-on', m === 'recv');
    sendPane.classList.toggle('show', m === 'send');
    recvPane.classList.toggle('show', m === 'recv');
  }

  // Пришедшему по ссылке отправка не нужна вовсе: он получает файл.
  // Убираем выбор режима и ставим приём первым, чтобы не путать.
  function receiveOnly() {
    var modes = document.querySelector('.sh-modes');
    if (modes) modes.style.display = 'none';
    if (recvPane && recvPane.parentNode) {
      recvPane.parentNode.insertBefore(recvPane, recvPane.parentNode.firstChild);
    }
    var back = document.getElementById('sh-back');
    if (back) back.classList.add('show');
  }

  // если пришли по ссылке с кодом — сразу режим получения
  var fromLink = (location.hash || '').replace('#', '').replace(/[^0-9]/g, '');
  if (fromLink.length === 6) {
    setMode('recv');
    receiveOnly();
    inputCode.value = fromLink;
    setTimeout(function () { join(); }, 400);
  }

  // ---------- выбор файла ----------
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    pickFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', function () { pickFile(fileInput.files[0]); fileInput.value = ''; });

  function pickFile(f) {
    if (!f) return;
    file = f;
    fileName.textContent = f.name;
    fileMeta.textContent = fmtSize(f.size);
    fileBox.classList.add('show');
    dropzone.style.display = 'none';
    createRoom();
  }

  document.getElementById('sh-newfile').addEventListener('click', function () {
    location.reload();      // проще и надёжнее, чем разбирать половину состояния
  });

  // Второй и последующие файлы идут по тому же соединению — новый код не нужен
  var againInput = document.getElementById('sh-again-input');
  if (againInput) {
    againInput.addEventListener('change', function () {
      var f = againInput.files[0];
      againInput.value = '';
      if (!f) return;
      if (!channel || channel.readyState !== 'open') {
        status(t_sh('connClosedRetry'), 'bad');
        return;
      }
      file = f;
      fileName.textContent = f.name;
      fileMeta.textContent = fmtSize(f.size);
      sentOffset = 0;
      ackedOffset = 0;
      sendDone = false;
      document.getElementById('sh-again').classList.remove('show');
      startSending();
    });
  }

  // ---------- создание комнаты ----------
  function createRoom() {
    role = 'a';
    status(t_sh('preparing'));
    api('create')
      .then(function (d) {
        room = d.room;
        showCode(room);
        return setupSender();
      })
      ['catch'](function (e) { status(t_sh('startFail', e.message), 'bad'); });
  }

  function showCode(code) {
    codeEl.textContent = code.replace(/(\d{3})(\d{3})/, '$1 $2');
    var url = location.origin + location.pathname + '#' + code;
    linkEl.value = url;
    codeBox.classList.add('show');
    drawQr(url);
  }

  // ---------- отправитель ----------
  function setupSender() {
    pc = new RTCPeerConnection(ICE);
    channel = pc.createDataChannel('file', { ordered: true });
    channel.binaryType = 'arraybuffer';
    wireChannel();
    wirePc();

    return pc.createOffer()
      .then(function (o) { return pc.setLocalDescription(o); })
      .then(function () { return waitIce(); })
      .then(function () {
        return api('send', JSON.stringify({ type: 'offer', sdp: pc.localDescription }));
      })
      .then(function () {
        status(t_sh('waitingRecv'));
        startPolling();
      });
  }

  // ---------- получатель ----------
  btnJoin.addEventListener('click', join);
  inputCode.addEventListener('keydown', function (e) { if (e.key === 'Enter') join(); });

  function join() {
    var code = inputCode.value.replace(/[^0-9]/g, '');
    if (code.length !== 6) { status(t_sh('enterCode'), 'bad'); return; }
    role = 'b';
    room = code;
    btnJoin.disabled = true;
    status(t_sh('searchingSender'));

    api('join')
      .then(function () {
        pc = new RTCPeerConnection(ICE);
        pc.ondatachannel = function (e) {
          channel = e.channel;
          channel.binaryType = 'arraybuffer';
          wireChannel();
        };
        wirePc();
        startPolling();
      })
      ['catch'](function (e) {
        btnJoin.disabled = false;
        status(e.message, 'bad');
      });
  }

  // ---------- общее для соединения ----------
  function wirePc() {
    pc.onicecandidate = function (e) {
      if (e.candidate) {
        api('send', JSON.stringify({ type: 'ice', candidate: e.candidate })).catch(function () {});
      }
    };
    pc.onconnectionstatechange = function () {
      var s = pc.connectionState;
      if (s === 'connected') {
        status(t_sh('connected'), 'ok');
      } else if (s === 'failed') {
        // Самая частая причина — строгая сеть, которая не пропускает прямые
        // соединения. Честно говорим об этом, а не пишем «ошибка».
        status(t_sh('connFailed'), 'bad');
      } else if (s === 'disconnected') {
        status(t_sh('reconnecting'), 'warn');
      }
    };
  }

  function wireChannel() {
    channel.onopen = function () {
      status(t_sh('connected'), 'ok');
      if (role === 'a' && file) startSending();
    };
    channel.onclose = function () {
      if (!closed) status(t_sh('channelClosed'), 'warn');
    };
    channel.onmessage = onMessage;
  }

  // ---------- отправка ----------
  function startSending() {
    channel.send(JSON.stringify({ t: 'meta', name: file.name, size: file.size, mime: file.type }));
    startTime = Date.now();
    sentOffset = ackedOffset;
    progWrap.classList.add('show');
    pump();
  }

  function pump() {
    if (!channel || channel.readyState !== 'open') return;

    while (sentOffset < file.size) {
      // Не заливаем канал: при переполнении буфера браузер убивает вкладку.
      // Ставим паузу и продолжаем по сигналу onbufferedamountlow.
      if (channel.bufferedAmount > BUFFER_HIGH) {
        channel.bufferedAmountLowThreshold = BUFFER_LOW;
        channel.onbufferedamountlow = function () {
          channel.onbufferedamountlow = null;
          pump();
        };
        return;
      }
      var end = Math.min(sentOffset + CHUNK, file.size);
      var slice = file.slice(sentOffset, end);
      var offset = sentOffset;
      sentOffset = end;
      readAndSend(slice, offset);
      return;                      // чтение асинхронное — продолжим в колбэке
    }
  }

  function readAndSend(slice, offset) {
    var fr = new FileReader();
    fr.onload = function () {
      if (!channel || channel.readyState !== 'open') return;
      try {
        // в начало куска кладём его позицию — так получатель соберёт файл
        // правильно даже если что-то придёт не по порядку
        var head = new ArrayBuffer(8);
        new DataView(head).setFloat64(0, offset);
        var body = new Uint8Array(fr.result);
        var packet = new Uint8Array(8 + body.length);
        packet.set(new Uint8Array(head), 0);
        packet.set(body, 8);
        channel.send(packet.buffer);
        showProgress(offset + body.length, file.size, t_sh('sentLabel'));
        pump();
      } catch (e) {
        status(t_sh('transferBroke', e.message), 'bad');
      }
    };
    fr.readAsArrayBuffer(slice);
  }

  // ---------- приём ----------
  function onMessage(e) {
    if (typeof e.data === 'string') {
      var m;
      try { m = JSON.parse(e.data); } catch (err) { return; }

      if (m.t === 'meta') {
        recvMeta = m;
        recvChunks = [];
        recvSize = 0;
        startTime = Date.now();
        progWrap.classList.add('show');
        status(t_sh('receiving', m.name));
      } else if (m.t === 'ack') {
        ackedOffset = m.offset;      // отправитель помнит, докуда дошло
      } else if (m.t === 'done') {
        finishReceive();
      }
      return;
    }

    // двоичный кусок: первые 8 байт — позиция
    var buf = new Uint8Array(e.data);
    var offset = new DataView(e.data).getFloat64(0);
    var body = buf.subarray(8);
    recvChunks.push({ offset: offset, data: body });
    recvSize += body.length;

    // подтверждаем — на этом держится возобновление после обрыва
    if (channel && channel.readyState === 'open') {
      channel.send(JSON.stringify({ t: 'ack', offset: offset + body.length }));
    }

    if (recvMeta) {
      showProgress(recvSize, recvMeta.size, t_sh('recvLabel'));
      if (recvSize >= recvMeta.size) finishReceive();
    }
  }

  function finishReceive() {
    if (!recvMeta || !recvChunks.length) return;
    // собираем по позициям: порядок прихода мог отличаться от порядка в файле
    recvChunks.sort(function (a, b) { return a.offset - b.offset; });
    var parts = recvChunks.map(function (c) { return c.data; });
    var blob = new Blob(parts, { type: recvMeta.mime || 'application/octet-stream' });

    var url = URL.createObjectURL(blob);
    // Добавляем к списку, а не заменяем: файлов может прийти несколько,
    // и предыдущие ссылки должны остаться рабочими.
    // Компактной строкой, а не карточкой на пол-экрана: файлов может быть
    // много, и список должен листаться, а не растягиваться.
    var item = document.createElement('div');
    item.className = 'sh-item';
    item.innerHTML =
      '<span class="sh-item-i">✅</span>' +
      '<span class="sh-item-n"></span>' +
      '<span class="sh-item-s"></span>' +
      '<a class="sh-item-b" download="">' + t_sh('download') + '</a>';
    item.querySelector('.sh-item-n').textContent = recvMeta.name;
    item.querySelector('.sh-item-n').title = recvMeta.name;
    item.querySelector('.sh-item-s').textContent = fmtSize(blob.size);
    var a = item.querySelector('.sh-item-b');
    a.href = url;
    a.download = recvMeta.name;
    resultEl.appendChild(item);

    // заголовок со счётчиком — чтобы было видно, сколько всего пришло
    var head = document.getElementById('sh-reshead');
    if (head) {
      var n = resultEl.querySelectorAll('.sh-item').length;
      head.textContent = t_sh('receivedCount', n);
      head.classList.add('show');
    }
    resultEl.classList.add('show');
    progWrap.classList.remove('show');
    status(t_sh('done'), 'ok');

    recvChunks = [];
    recvMeta = null;
    recvSize = 0;
    // Соединение оставляем живым: канал между браузерами уже установлен,
    // и отправитель может послать следующий файл без нового кода.
    status(t_sh('fileReceived'), 'ok');
    stopSignalling();
  }

  // отправитель узнаёт о завершении по счётчику подтверждений
  setInterval(function () {
    if (role === 'a' && file && ackedOffset >= file.size && !sendDone) {
      sendDone = true;
      if (channel && channel.readyState === 'open') channel.send(JSON.stringify({ t: 'done' }));
      progWrap.classList.remove('show');
      status(t_sh('fileSent'), 'ok');
      showAgain();
      stopSignalling();
    }
  }, 700);

  // Кнопка «отправить ещё»: канал уже есть, нужен только новый файл.
  function showAgain() {
    var box = document.getElementById('sh-again');
    if (box) box.classList.add('show');
  }

  // Сигнальный сервер нужен только для знакомства. Как только браузеры
  // соединились, опрос прекращаем и комнату убираем — но сам канал живёт.
  function stopSignalling() {
    polling = false;
    if (room) { api('close').catch(function () {}); room = null; }
  }

  // ---------- сигнальный обмен ----------
  function startPolling() {
    if (polling) return;
    polling = true;
    loop();
  }

  function loop() {
    if (closed) return;
    api('poll')
      .then(function (d) {
        if (d.gone) {
          polling = false;
          // Это нормально после установления связи: комната нужна только для
          // знакомства. Тревожим человека, лишь если соединиться так и не вышло.
          if (!channel || channel.readyState !== 'open') {
            status(t_sh('codeExpired'), 'warn');
          }
          return;
        }
        (d.msgs || []).forEach(handleSignal);
        loop();
      })
      ['catch'](function () {
        // сеть моргнула — пробуем снова, но не чаще раза в две секунды
        setTimeout(loop, 2000);
      });
  }

  function handleSignal(raw) {
    var m;
    try { m = JSON.parse(raw); } catch (e) { return; }

    if (m.type === 'offer' && role === 'b') {
      pc.setRemoteDescription(new RTCSessionDescription(m.sdp))
        .then(function () { return pc.createAnswer(); })
        .then(function (a) { return pc.setLocalDescription(a); })
        .then(function () { return waitIce(); })
        .then(function () {
          return api('send', JSON.stringify({ type: 'answer', sdp: pc.localDescription }));
        })
        ['catch'](function (e) { status(t_sh('connError', e.message), 'bad'); });
    } else if (m.type === 'answer' && role === 'a') {
      pc.setRemoteDescription(new RTCSessionDescription(m.sdp))['catch'](function () {});
    } else if (m.type === 'ice') {
      pc.addIceCandidate(new RTCIceCandidate(m.candidate))['catch'](function () {});
    }
  }

  // Ждём, пока браузер соберёт адреса. Без ограничения по времени это может
  // тянуться десятки секунд — прерываем через 3 секунды, обычно хватает.
  function waitIce() {
    return new Promise(function (res) {
      if (pc.iceGatheringState === 'complete') { res(); return; }
      var done = false;
      var finish = function () { if (!done) { done = true; res(); } };
      pc.addEventListener('icegatheringstatechange', function () {
        if (pc.iceGatheringState === 'complete') finish();
      });
      setTimeout(finish, 3000);
    });
  }

  function api(action, body) {
    var url = 'share.php?a=' + action + '&role=' + role + (room ? '&room=' + room : '');
    var opts = body ? { method: 'POST', body: body } : {};
    return fetch(url, opts).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok || d.error) throw new Error(d.error || t_sh('serverUnavailable'));
        return d;
      });
    });
  }

  function closeRoom() {
    closed = true;
    polling = false;
    if (room) api('close').catch(function () {});
  }

  window.addEventListener('beforeunload', function (e) {
    if (file && !closed && sentOffset > 0 && sentOffset < file.size) {
      e.preventDefault();
      e.returnValue = t_sh('beforeUnload');
      return e.returnValue;
    }
  });

  // ---------- интерфейс ----------
  document.getElementById('sh-copycode').addEventListener('click', function () {
    copy(codeEl.textContent.replace(/\s/g, ''), t_sh('codeCopied'));
  });
  document.getElementById('sh-copylink').addEventListener('click', function () {
    copy(linkEl.value, t_sh('linkCopied'));
  });

  function copy(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(msg); },
                                               function () { showToast(t_sh('copyFail')); });
    }
  }

  function showProgress(done, total, label) {
    var pct = total ? Math.min(100, Math.round(done / total * 100)) : 0;
    progBar.style.width = pct + '%';
    var sec = (Date.now() - startTime) / 1000;
    var speed = sec > 0.5 ? done / sec : 0;
    progText.textContent = label + ' ' + fmtSize(done) + t_sh('ofLabel') + fmtSize(total) +
      ' · ' + pct + '%' + (speed ? ' · ' + fmtSize(speed) + t_sh('perSec') : '');
  }

  function status(text, kind) {
    statusEl.textContent = text;
    statusEl.className = 'sh-msg show' + (kind ? ' is-' + kind : '');
  }

  function fmtSize(b) {
    if (b < 1024) return Math.round(b) + t_sh('sizeB');
    if (b < 1048576) return (b / 1024).toFixed(0) + t_sh('sizeKB');
    if (b < 1073741824) return (b / 1048576).toFixed(1) + t_sh('sizeMB');
    return (b / 1073741824).toFixed(2) + t_sh('sizeGB');
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  // ---------- QR-код ----------
  // Рисуем через уже используемую на сайте библиотеку, если она подгружена
  function drawQr(text) {
    qrEl.innerHTML = '';
    if (typeof QRCode === 'undefined') { qrEl.style.display = 'none'; return; }
    try {
      new QRCode(qrEl, { text: text, width: 148, height: 148, correctLevel: QRCode.CorrectLevel.M });
    } catch (e) { qrEl.style.display = 'none'; }
  }

  // Режим по умолчанию ставим только если человек пришёл без кода. Раньше
  // этот вызов стоял безусловно в конце файла и перекрывал переключение на
  // приём: пришедший по ссылке видел форму отправки.
  if (fromLink.length !== 6) setMode('send');
})();
