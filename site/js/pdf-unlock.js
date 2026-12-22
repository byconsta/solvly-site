(function () {
  'use strict';

  var PDFLib = window.PDFLib;

  var T_PU = {
    ru: {
      needPdf: 'Нужен файл формата PDF',
      encryptedStatus: (pages) => '🔐 <strong>Документ зашифрован</strong><br>' +
        'Файл открылся без пароля — похоже, стоят только ограничения владельца ' +
        '(запрет печати, копирования или правки). Их можно снять сразу. ' +
        'Страниц: ' + pages,
      btnRemoveRestrictions: 'Снять ограничения и скачать',
      cleanStatus: (pages) => '✅ <strong>Защиты не обнаружено</strong><br>' +
        'В этом файле нет ни пароля, ни ограничений. Пересобрать его можно, но смысла мало. ' +
        'Страниц: ' + pages,
      btnRebuild: 'Пересобрать и скачать',
      needPassStatus: '🔒 <strong>Требуется пароль</strong><br>' +
        'Документ защищён паролем на открытие. Введите пароль, который вы знаете, — ' +
        'подбор паролей инструмент не выполняет.',
      btnRemovePassword: 'Снять пароль и скачать',
      readFailed: 'Не удалось прочитать файл. Возможно, он повреждён',
      show: 'Показать',
      hide: 'Скрыть',
      processing: 'Обрабатываю…',
      done: 'Готово',
      success: 'Защита снята — файл скачан. Теперь документ можно печатать, копировать и редактировать.',
      badPassword: 'Неверный пароль — проверьте раскладку и регистр',
      unsupportedEncryption: 'Этот вариант шифрования не поддерживается в браузере. Такие файлы снять не получится',
      unlockFailed: (msg) => 'Не удалось снять защиту: ' + (msg || 'неизвестная ошибка'),
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
    en: {
      needPdf: 'A PDF file is required',
      encryptedStatus: (pages) => '🔐 <strong>The document is encrypted</strong><br>' +
        'The file opened without a password — it looks like only owner restrictions are in place ' +
        '(no printing, copying or editing). Those can be removed right away. ' +
        'Pages: ' + pages,
      btnRemoveRestrictions: 'Remove restrictions and download',
      cleanStatus: (pages) => '✅ <strong>No protection found</strong><br>' +
        "This file has neither a password nor restrictions. It can be rebuilt, but there's little point. " +
        'Pages: ' + pages,
      btnRebuild: 'Rebuild and download',
      needPassStatus: '🔒 <strong>A password is required</strong><br>' +
        "The document is protected with an opening password. Enter the password you know — " +
        "the tool doesn't try to guess passwords.",
      btnRemovePassword: 'Remove password and download',
      readFailed: 'Could not read the file. It may be corrupted',
      show: 'Show',
      hide: 'Hide',
      processing: 'Processing…',
      done: 'Done',
      success: 'Protection removed — the file was downloaded. The document can now be printed, copied and edited.',
      badPassword: 'Wrong password — check your keyboard layout and case',
      unsupportedEncryption: "This encryption variant isn't supported in the browser. Such files can't be unlocked here",
      unlockFailed: (msg) => 'Could not remove the protection: ' + (msg || 'unknown error'),
      b: 'B', kb: 'KB', mb: 'MB',
    },
    es: {
      needPdf: 'Se necesita un archivo PDF',
      encryptedStatus: (pages) => '🔐 <strong>El documento está cifrado</strong><br>' +
        'El archivo se abrió sin contraseña — parece que solo hay restricciones del propietario ' +
        '(sin impresión, copia o edición). Se pueden quitar de inmediato. ' +
        'Páginas: ' + pages,
      btnRemoveRestrictions: 'Quitar restricciones y descargar',
      cleanStatus: (pages) => '✅ <strong>No se encontró protección</strong><br>' +
        'Este archivo no tiene ni contraseña ni restricciones. Se puede regenerar, pero tiene poco sentido. ' +
        'Páginas: ' + pages,
      btnRebuild: 'Regenerar y descargar',
      needPassStatus: '🔒 <strong>Se requiere una contraseña</strong><br>' +
        'El documento está protegido con una contraseña de apertura. Introduce la contraseña que conoces — ' +
        'la herramienta no intenta adivinar contraseñas.',
      btnRemovePassword: 'Quitar contraseña y descargar',
      readFailed: 'No se pudo leer el archivo. Puede que esté dañado',
      show: 'Mostrar',
      hide: 'Ocultar',
      processing: 'Procesando…',
      done: 'Listo',
      success: 'Protección quitada — el archivo se descargó. Ahora el documento se puede imprimir, copiar y editar.',
      badPassword: 'Contraseña incorrecta — revisa el teclado y las mayúsculas',
      unsupportedEncryption: 'Este tipo de cifrado no es compatible con el navegador. Estos archivos no se pueden desbloquear aquí',
      unlockFailed: (msg) => 'No se pudo quitar la protección: ' + (msg || 'error desconocido'),
      b: 'B', kb: 'KB', mb: 'MB',
    },
    uk: {
      needPdf: 'Потрібен файл формату PDF',
      encryptedStatus: (pages) => '🔐 <strong>Документ зашифровано</strong><br>' +
        'Файл відкрився без пароля — схоже, стоять лише обмеження власника ' +
        '(заборона друку, копіювання чи правки). Їх можна зняти одразу. ' +
        'Сторінок: ' + pages,
      btnRemoveRestrictions: 'Зняти обмеження й завантажити',
      cleanStatus: (pages) => '✅ <strong>Захисту не виявлено</strong><br>' +
        'У цьому файлі немає ні пароля, ні обмежень. Перезібрати його можна, але сенсу мало. ' +
        'Сторінок: ' + pages,
      btnRebuild: 'Перезібрати й завантажити',
      needPassStatus: '🔒 <strong>Потрібен пароль</strong><br>' +
        'Документ захищено паролем на відкриття. Введіть пароль, який ви знаєте, — ' +
        'підбір паролів інструмент не виконує.',
      btnRemovePassword: 'Зняти пароль і завантажити',
      readFailed: 'Не вдалося прочитати файл. Можливо, він пошкоджений',
      show: 'Показати',
      hide: 'Сховати',
      processing: 'Обробляю…',
      done: 'Готово',
      success: 'Захист знято — файл завантажено. Тепер документ можна друкувати, копіювати й редагувати.',
      badPassword: 'Неправильний пароль — перевірте розкладку й регістр',
      unsupportedEncryption: 'Цей варіант шифрування не підтримується в браузері. Такі файли зняти не вдасться',
      unlockFailed: (msg) => 'Не вдалося зняти захист: ' + (msg || 'невідома помилка'),
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
  };
  var L_PU = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  function t_pu(key) {
    var args = Array.prototype.slice.call(arguments, 1);
    var dict = T_PU[L_PU] || T_PU.ru;
    var v = dict[key] !== undefined ? dict[key] : T_PU.ru[key];
    return typeof v === 'function' ? v.apply(null, args) : v;
  }

  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var panel     = document.getElementById('panel');
  var notice    = document.getElementById('notice');
  var fileMeta  = document.getElementById('file-meta');
  var statusEl  = document.getElementById('status');
  var passBox   = document.getElementById('pass-box');
  var passInput = document.getElementById('pass-input');
  var toast     = document.getElementById('toast');

  var srcBytes = null;
  var fileName = '';
  var isEncrypted = false;

  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  function showNotice(msg, type) {
    notice.textContent = (type === 'ok' ? '✅ ' : '⚠️ ') + msg;
    notice.className = 'pdfu-notice' + (type === 'ok' ? ' pdfu-notice--ok' : '');
    notice.style.display = 'block';
  }
  function hideNotice() { notice.style.display = 'none'; }

  function fmtSize(b) {
    if (b < 1024) return b + ' ' + t_pu('b');
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_pu('kb');
    return (b / 1024 / 1024).toFixed(2) + ' ' + t_pu('mb');
  }

  function setStatus(html, kind) {
    statusEl.innerHTML = html;
    statusEl.className = 'pdfu-status pdfu-status--' + kind;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Грубая проверка: есть ли в файле словарь шифрования
  function looksEncrypted(buf) {
    var bytes = new Uint8Array(buf);
    // ищем "/Encrypt" в первых и последних блоках (trailer обычно в конце)
    var needle = [0x2F, 0x45, 0x6E, 0x63, 0x72, 0x79, 0x70, 0x74]; // /Encrypt
    function find(from, to) {
      for (var i = from; i < to - needle.length; i++) {
        var ok = true;
        for (var j = 0; j < needle.length; j++) {
          if (bytes[i + j] !== needle[j]) { ok = false; break; }
        }
        if (ok) return true;
      }
      return false;
    }
    var tailStart = Math.max(0, bytes.length - 4096);
    return find(0, Math.min(bytes.length, 4096)) || find(tailStart, bytes.length);
  }

  // ---- Загрузка ----
  function handleFile(file) {
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      showNotice(t_pu('needPdf'));
      return;
    }
    hideNotice();
    fileName = file.name.replace(/\.pdf$/i, '');

    file.arrayBuffer().then(function (buf) {
      srcBytes = buf;
      isEncrypted = looksEncrypted(buf);

      fileMeta.innerHTML = '<strong>' + escapeHtml(file.name) + '</strong> · ' + fmtSize(file.size);
      panel.style.display = 'block';
      passInput.value = '';

      // Пробуем открыть без пароля
      return PDFLib.PDFDocument.load(buf, { ignoreEncryption: true })
        .then(function (doc) {
          var pages = doc.getPageCount();
          if (isEncrypted) {
            setStatus(t_pu('encryptedStatus', pages), 'warn');
            passBox.style.display = 'block';
            document.getElementById('btn-unlock').textContent = t_pu('btnRemoveRestrictions');
          } else {
            setStatus(t_pu('cleanStatus', pages), 'ok');
            passBox.style.display = 'none';
            document.getElementById('btn-unlock').textContent = t_pu('btnRebuild');
          }
        })
        .catch(function () {
          // Не открылся — нужен пароль на открытие
          setStatus(t_pu('needPassStatus'), 'lock');
          passBox.style.display = 'block';
          document.getElementById('btn-unlock').textContent = t_pu('btnRemovePassword');
        });
    }).catch(function (e) {
      console.error(e);
      showNotice(t_pu('readFailed'));
    });
  }

  fileInput.addEventListener('change', function () {
    if (fileInput.files[0]) handleFile(fileInput.files[0]);
  });
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });

  // Показать/скрыть пароль
  document.getElementById('btn-toggle-pass').addEventListener('click', function () {
    var show = passInput.type === 'password';
    passInput.type = show ? 'text' : 'password';
    this.textContent = show ? t_pu('hide') : t_pu('show');
  });

  // ---- Снятие защиты ----
  document.getElementById('btn-unlock').addEventListener('click', function () {
    if (!srcBytes) return;
    hideNotice();
    showToast(t_pu('processing'));

    var pass = passInput.value;

    // Пытаемся загрузить: с паролем, если введён
    var opts = { ignoreEncryption: true };
    if (pass) opts.password = pass;

    PDFLib.PDFDocument.load(srcBytes, opts)
      .then(function (src) {
        // Пересобираем документ заново — новый файл без шифрования и ограничений
        return PDFLib.PDFDocument.create().then(function (out) {
          return out.copyPages(src, src.getPageIndices()).then(function (pages) {
            pages.forEach(function (p) { out.addPage(p); });

            // Переносим метаданные, если есть
            try {
              if (src.getTitle())    out.setTitle(src.getTitle());
              if (src.getAuthor())   out.setAuthor(src.getAuthor());
              if (src.getSubject())  out.setSubject(src.getSubject());
              if (src.getKeywords()) out.setKeywords([src.getKeywords()]);
            } catch (e) { /* метаданных может не быть — не критично */ }

            return out.save();
          });
        });
      })
      .then(function (bytes) {
        var blob = new Blob([bytes], { type: 'application/pdf' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName + '_unlocked.pdf';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showNotice(t_pu('success'), 'ok');
        showToast(t_pu('done'));
      })
      .catch(function (e) {
        console.error(e);
        var msg = e.message || '';
        if (/password/i.test(msg)) {
          showNotice(t_pu('badPassword'));
        } else if (/encrypt|decrypt|unsupported/i.test(msg)) {
          showNotice(t_pu('unsupportedEncryption'));
        } else {
          showNotice(t_pu('unlockFailed', msg));
        }
      });
  });

  document.getElementById('btn-clear').addEventListener('click', function () {
    srcBytes = null;
    fileInput.value = '';
    passInput.value = '';
    panel.style.display = 'none';
    hideNotice();
  });

})();
