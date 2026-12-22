(function () {
  'use strict';

  var T_B64 = {
    ru: {
      unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ',
      copied: 'Скопировано!',
      copyFailed: 'Не удалось скопировать',
      notImage: 'Это не изображение',
      readError: 'Ошибка чтения файла',
      fileWord: 'изображение',
      fileMeta: function (name, size, b64len) { return 'Файл: ' + fmtSize(size) + ' · Base64: ' + fmtSize(b64len) + ' (+' + Math.round((b64len / size - 1) * 100) + '%)'; },
      dataUriCopied: 'data URI скопирован',
      base64Copied: 'Base64 скопирован',
      cssCopied: 'CSS скопирован',
      htmlCopied: 'HTML скопирован',
      pasteBase64: 'Вставьте строку Base64',
      badBase64: 'Похоже, это не корректная строка Base64',
      decodeFail: 'Не удалось декодировать: строка не является изображением или формат не поддерживается браузером'
    },
    en: {
      unitB: 'B', unitKB: 'KB', unitMB: 'MB',
      copied: 'Copied!',
      copyFailed: 'Could not copy',
      notImage: 'This is not an image',
      readError: 'Error reading the file',
      fileWord: 'image',
      fileMeta: function (name, size, b64len) { return 'File: ' + fmtSize(size) + ' · Base64: ' + fmtSize(b64len) + ' (+' + Math.round((b64len / size - 1) * 100) + '%)'; },
      dataUriCopied: 'Data URI copied',
      base64Copied: 'Base64 copied',
      cssCopied: 'CSS copied',
      htmlCopied: 'HTML copied',
      pasteBase64: 'Paste a Base64 string',
      badBase64: "That doesn't look like a valid Base64 string",
      decodeFail: "Could not decode: the string isn't an image or the format isn't supported by the browser"
    },
    es: {
      unitB: 'B', unitKB: 'KB', unitMB: 'MB',
      copied: '¡Copiado!',
      copyFailed: 'No se pudo copiar',
      notImage: 'Esto no es una imagen',
      readError: 'Error al leer el archivo',
      fileWord: 'imagen',
      fileMeta: function (name, size, b64len) { return 'Archivo: ' + fmtSize(size) + ' · Base64: ' + fmtSize(b64len) + ' (+' + Math.round((b64len / size - 1) * 100) + '%)'; },
      dataUriCopied: 'Data URI copiado',
      base64Copied: 'Base64 copiado',
      cssCopied: 'CSS copiado',
      htmlCopied: 'HTML copiado',
      pasteBase64: 'Pega una cadena Base64',
      badBase64: 'Esto no parece una cadena Base64 válida',
      decodeFail: 'No se pudo decodificar: la cadena no es una imagen o el formato no es compatible con el navegador'
    },
    uk: {
      unitB: 'Б', unitKB: 'КБ', unitMB: 'МБ',
      copied: 'Скопійовано!',
      copyFailed: 'Не вдалося скопіювати',
      notImage: 'Це не зображення',
      readError: 'Помилка читання файлу',
      fileWord: 'зображення',
      fileMeta: function (name, size, b64len) { return 'Файл: ' + fmtSize(size) + ' · Base64: ' + fmtSize(b64len) + ' (+' + Math.round((b64len / size - 1) * 100) + '%)'; },
      dataUriCopied: 'data URI скопійовано',
      base64Copied: 'Base64 скопійовано',
      cssCopied: 'CSS скопійовано',
      htmlCopied: 'HTML скопійовано',
      pasteBase64: 'Вставте рядок Base64',
      badBase64: 'Схоже, це некоректний рядок Base64',
      decodeFail: 'Не вдалося декодувати: рядок не є зображенням або формат не підтримується браузером'
    }
  };
  var L_B64 = (typeof SOLVLY_LANG !== 'undefined' && T_B64[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_b64(key) {
    var v = T_B64[L_B64][key];
    return v !== undefined ? v : T_B64.ru[key];
  }

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  function fmtSize(bytes) {
    if (bytes < 1024) return bytes + ' ' + t_b64('unitB');
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ' + t_b64('unitKB');
    return (bytes / 1024 / 1024).toFixed(2) + ' ' + t_b64('unitMB');
  }

  function copy(text, okMsg) {
    navigator.clipboard.writeText(text).then(function () {
      showToast(okMsg || t_b64('copied'));
    }).catch(function () {
      showToast(t_b64('copyFailed'));
    });
  }

  // ===== Переключение режимов =====
  var modeEncode = document.getElementById('mode-encode');
  var modeDecode = document.getElementById('mode-decode');
  document.querySelectorAll('.vat-mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.vat-mode-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      var enc = tab.dataset.mode === 'encode';
      modeEncode.style.display = enc ? 'block' : 'none';
      modeDecode.style.display = enc ? 'none' : 'block';
    });
  });

  // ============================================================
  // КОДИРОВАНИЕ: картинка → Base64
  // ============================================================
  var dropzone   = document.getElementById('dropzone');
  var fileInput  = document.getElementById('file-input');
  var encResult  = document.getElementById('enc-result');
  var encPreview = document.getElementById('enc-preview');
  var encMeta    = document.getElementById('enc-meta');
  var encOutput  = document.getElementById('enc-output');
  var encSize    = document.getElementById('enc-size');
  var encClear   = document.getElementById('enc-clear');

  var currentDataUri = '';
  var currentMime = '';

  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast(t_b64('notImage'));
      return;
    }
    var reader = new FileReader();
    reader.onload = function (e) {
      currentDataUri = e.target.result;      // data:image/...;base64,....
      currentMime = file.type;
      encPreview.src = currentDataUri;
      encOutput.value = currentDataUri;

      var b64 = currentDataUri.split(',')[1] || '';
      encSize.textContent = t_b64('fileMeta')(file.name, file.size, b64.length);

      encMeta.innerHTML = '<strong>' + (file.name || t_b64('fileWord')) + '</strong><br>' +
        currentMime + ' · ' + fmtSize(file.size);

      encResult.style.display = 'block';
    };
    reader.onerror = function () { showToast(t_b64('readError')); };
    reader.readAsDataURL(file);
  }

  fileInput.addEventListener('change', function () {
    if (fileInput.files[0]) handleFile(fileInput.files[0]);
  });

  // drag & drop
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });

  // вставка из буфера (Ctrl+V) — работает в режиме кодирования
  document.addEventListener('paste', function (e) {
    if (modeEncode.style.display === 'none') return;
    var items = (e.clipboardData || {}).items || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') === 0) {
        handleFile(items[i].getAsFile());
        e.preventDefault();
        return;
      }
    }
  });

  // копирование в разных форматах
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!currentDataUri) return;
      var raw = currentDataUri.split(',')[1] || '';
      switch (btn.dataset.copy) {
        case 'datauri': copy(currentDataUri, t_b64('dataUriCopied')); break;
        case 'raw':     copy(raw, t_b64('base64Copied')); break;
        case 'css':     copy('background-image: url("' + currentDataUri + '");', t_b64('cssCopied')); break;
        case 'img':     copy('<img src="' + currentDataUri + '" alt="">', t_b64('htmlCopied')); break;
      }
    });
  });

  encClear.addEventListener('click', function () {
    currentDataUri = ''; currentMime = '';
    encOutput.value = '';
    encPreview.src = '';
    fileInput.value = '';
    encResult.style.display = 'none';
  });

  // ============================================================
  // ДЕКОДИРОВАНИЕ: Base64 → картинка
  // ============================================================
  var decInput    = document.getElementById('dec-input');
  var decBtn      = document.getElementById('dec-btn');
  var decClear    = document.getElementById('dec-clear');
  var decError    = document.getElementById('dec-error');
  var decResult   = document.getElementById('dec-result');
  var decPreview  = document.getElementById('dec-preview');
  var decMeta     = document.getElementById('dec-meta');
  var decDownload = document.getElementById('dec-download');

  var EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/bmp': 'bmp' };

  function showError(msg) {
    decError.textContent = '⚠️ ' + msg;
    decError.style.display = 'block';
    decResult.style.display = 'none';
  }

  function decode() {
    var val = decInput.value.trim();
    if (!val) { showError(t_b64('pasteBase64')); return; }

    var dataUri, mime;

    if (val.indexOf('data:') === 0) {
      // полный data URI
      dataUri = val;
      var m = val.match(/^data:([^;,]+)/);
      mime = m ? m[1] : 'image/png';
    } else {
      // голый base64 — пробуем определить формат по сигнатуре
      var cleaned = val.replace(/\s+/g, '');
      // грубая валидация символов base64
      if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
        showError(t_b64('badBase64'));
        return;
      }
      mime = sniffMime(cleaned);
      dataUri = 'data:' + mime + ';base64,' + cleaned;
    }

    // проверяем, что картинка реально грузится
    var probe = new Image();
    probe.onload = function () {
      decError.style.display = 'none';
      decPreview.src = dataUri;

      var b64 = dataUri.split(',')[1] || '';
      var bytes = Math.floor(b64.replace(/=+$/, '').length * 3 / 4);
      decMeta.innerHTML = '<strong>' + mime + '</strong><br>' +
        probe.naturalWidth + '×' + probe.naturalHeight + ' px · ' + fmtSize(bytes);

      var ext = EXT[mime] || 'png';
      decDownload.href = dataUri;
      decDownload.download = 'image.' + ext;

      decResult.style.display = 'block';
    };
    probe.onerror = function () {
      showError(t_b64('decodeFail'));
    };
    probe.src = dataUri;
  }

  // Определение формата по первым байтам base64 (сигнатуры)
  function sniffMime(b64) {
    var head = b64.slice(0, 16);
    if (head.indexOf('iVBORw0KGgo') === 0) return 'image/png';
    if (head.indexOf('/9j/') === 0)         return 'image/jpeg';
    if (head.indexOf('R0lGOD') === 0)       return 'image/gif';
    if (head.indexOf('UklGR') === 0)        return 'image/webp';
    if (head.indexOf('PHN2Zy') === 0 || head.indexOf('PD94bWw') === 0) return 'image/svg+xml';
    if (head.indexOf('Qk') === 0)           return 'image/bmp';
    return 'image/png'; // дефолт
  }

  decBtn.addEventListener('click', decode);
  decClear.addEventListener('click', function () {
    decInput.value = '';
    decError.style.display = 'none';
    decResult.style.display = 'none';
    decPreview.src = '';
  });

})();
