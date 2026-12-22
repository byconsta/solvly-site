// ============================================================
// Шифрование текста и файлов паролем (AES-256-GCM).
//
// Всё делает встроенная в браузер криптография (Web Crypto API) — своих
// реализаций шифров здесь нет и быть не должно: самодельная криптография
// ломается на мелочах, которые невозможно заметить при проверке.
//
// Что важно в устройстве:
//
//  1. GCM, а не CBC. GCM проверяет целостность: если файл повредили или
//     подменили хоть один байт, расшифровка честно провалится, а не выдаст
//     мусор, который человек примет за данные.
//
//  2. Пароль превращается в ключ через PBKDF2 с 310 000 повторов и случайной
//     солью. Без этого короткий пароль подбирается перебором за минуты.
//     Соль своя для каждого шифрования — иначе одинаковые пароли дают
//     одинаковые ключи, и вскрыв один файл, вскрывают все.
//
//  3. Вектор инициализации (IV) случайный на каждое шифрование. Повторное
//     использование IV в GCM разрушает всю защиту — это самая известная
//     ошибка при работе с этим режимом.
//
// Формат файла: магическая подпись, версия, соль, IV, шифротекст. Подпись
// нужна, чтобы отличить наш файл от чужого и не пытаться расшифровать
// случайный мусор.
// ============================================================

const T_ENC = {
  ru: {
    noCrypto: 'Браузер не поддерживает нужную криптографию. Чаще всего причина в том, что страница открыта по незащищённому соединению или как файл с диска — Web Crypto работает только на сайтах с https.',
    weak: 'Слабый пароль — его подберут. Возьмите длиннее 12 символов.',
    mid: 'Средний. Добавьте длины или разных символов.',
    good: 'Хороший пароль.',
    tooShort: 'Файл слишком короткий — похоже, он не зашифрован этим инструментом.',
    notOurs: 'Это не зашифрованный нами файл. Расшифровать можно только то, что зашифровано здесь.',
    wrongVersion: function (v) { return 'Файл создан другой версией инструмента (версия ' + v + ').'; },
    enterText: 'Введите текст',
    enterPass: 'Введите пароль',
    passMismatch: 'Пароли не совпадают',
    encrypted: 'Зашифровано. Сохраните пароль — без него текст не восстановить.',
    encryptFail: function (m) { return 'Не удалось зашифровать: ' + m; },
    pasteEncrypted: 'Вставьте зашифрованный текст',
    decrypted: 'Расшифровано.',
    decryptFailText: 'Расшифровать не удалось. Неверный пароль — либо текст повреждён или скопирован не полностью.',
    copied: 'Скопировано',
    copyFail: 'Не удалось скопировать',
    fileTooBig: 'Файл больше 100 МБ — браузер не потянет',
    fileEncrypted: 'Файл зашифрован и скачан. Имя исходного файла в него не записывается — сохраните его сами, если понадобится.',
    fileEncryptFail: function (m) { return 'Не удалось зашифровать: ' + m; },
    fileDecrypted: 'Файл расшифрован и скачан.',
    fileDecryptFail: 'Расшифровать не удалось. Неверный пароль — либо файл повреждён.',
    decryptedPrefix: 'расшифровано-',
    sizeB: ' Б',
    sizeKB: ' КБ',
    sizeMB: ' МБ',
    notBase64: 'Это не похоже на зашифрованный текст — проверьте, что скопировали его целиком.',
  },
  en: {
    noCrypto: 'Your browser doesn\'t support the required cryptography. This usually happens when the page is opened over an unsecured connection or as a local file — Web Crypto only works on https sites.',
    weak: 'Weak password — it can be cracked. Use more than 12 characters.',
    mid: 'Medium. Add more length or a wider mix of characters.',
    good: 'Strong password.',
    tooShort: 'The file is too short — it doesn\'t look like it was encrypted with this tool.',
    notOurs: 'This isn\'t a file encrypted by this tool. Only files encrypted here can be decrypted here.',
    wrongVersion: function (v) { return 'The file was created by a different version of this tool (version ' + v + ').'; },
    enterText: 'Enter some text',
    enterPass: 'Enter a password',
    passMismatch: 'Passwords don\'t match',
    encrypted: 'Encrypted. Save the password — without it the text can\'t be recovered.',
    encryptFail: function (m) { return 'Encryption failed: ' + m; },
    pasteEncrypted: 'Paste the encrypted text',
    decrypted: 'Decrypted.',
    decryptFailText: 'Decryption failed. Either the password is wrong, or the text is corrupted or wasn\'t copied in full.',
    copied: 'Copied',
    copyFail: 'Couldn\'t copy',
    fileTooBig: 'File is larger than 100 MB — the browser can\'t handle it',
    fileEncrypted: 'File encrypted and downloaded. The original filename isn\'t stored in it — save it yourself if you\'ll need it.',
    fileEncryptFail: function (m) { return 'Encryption failed: ' + m; },
    fileDecrypted: 'File decrypted and downloaded.',
    fileDecryptFail: 'Decryption failed. Either the password is wrong, or the file is corrupted.',
    decryptedPrefix: 'decrypted-',
    sizeB: ' B',
    sizeKB: ' KB',
    sizeMB: ' MB',
    notBase64: 'This doesn\'t look like encrypted text — check that you copied it in full.',
  },
  es: {
    noCrypto: 'Tu navegador no admite la criptografía necesaria. Suele deberse a que la página está abierta por una conexión no segura o como archivo local — Web Crypto solo funciona en sitios con https.',
    weak: 'Contraseña débil — se puede descifrar por fuerza bruta. Usa más de 12 caracteres.',
    mid: 'Media. Añade más longitud o una mayor variedad de caracteres.',
    good: 'Buena contraseña.',
    tooShort: 'El archivo es demasiado corto — no parece haber sido cifrado con esta herramienta.',
    notOurs: 'Este no es un archivo cifrado por esta herramienta. Solo se puede descifrar lo que se cifró aquí.',
    wrongVersion: function (v) { return 'El archivo fue creado con otra versión de la herramienta (versión ' + v + ').'; },
    enterText: 'Introduce un texto',
    enterPass: 'Introduce una contraseña',
    passMismatch: 'Las contraseñas no coinciden',
    encrypted: 'Cifrado. Guarda la contraseña — sin ella el texto no se puede recuperar.',
    encryptFail: function (m) { return 'No se pudo cifrar: ' + m; },
    pasteEncrypted: 'Pega el texto cifrado',
    decrypted: 'Descifrado.',
    decryptFailText: 'No se pudo descifrar. La contraseña es incorrecta, o el texto está dañado o no se copió por completo.',
    copied: 'Copiado',
    copyFail: 'No se pudo copiar',
    fileTooBig: 'El archivo pesa más de 100 MB — el navegador no podrá procesarlo',
    fileEncrypted: 'Archivo cifrado y descargado. El nombre del archivo original no se guarda dentro — consérvalo tú si lo vas a necesitar.',
    fileEncryptFail: function (m) { return 'No se pudo cifrar: ' + m; },
    fileDecrypted: 'Archivo descifrado y descargado.',
    fileDecryptFail: 'No se pudo descifrar. La contraseña es incorrecta, o el archivo está dañado.',
    decryptedPrefix: 'descifrado-',
    sizeB: ' B',
    sizeKB: ' KB',
    sizeMB: ' MB',
    notBase64: 'Esto no parece texto cifrado — comprueba que lo copiaste completo.',
  },
    uk: {
    noCrypto: 'Браузер не підтримує потрібну криптографію. Найчастіше причина в тому, що сторінку відкрито через незахищене з’єднання або як файл із диска — Web Crypto працює лише на сайтах із https.',
    weak: 'Слабкий пароль — його підберуть. Візьміть довший за 12 символів.',
    mid: 'Середній. Додайте довжини або різних символів.',
    good: 'Гарний пароль.',
    tooShort: 'Файл закороткий — схоже, його не зашифровано цим інструментом.',
    notOurs: 'Це не зашифрований нами файл. Розшифрувати можна лише те, що зашифровано тут.',
    wrongVersion: function (v) { return 'Файл створено іншою версією інструмента (версія ' + v + ').'; },
    enterText: 'Введіть текст',
    enterPass: 'Введіть пароль',
    passMismatch: 'Паролі не збігаються',
    encrypted: 'Зашифровано. Збережіть пароль — без нього текст не відновити.',
    encryptFail: function (m) { return 'Не вдалося зашифрувати: ' + m; },
    pasteEncrypted: 'Вставте зашифрований текст',
    decrypted: 'Розшифровано.',
    decryptFailText: 'Розшифрувати не вдалося. Хибний пароль — або текст пошкоджено чи скопійовано не повністю.',
    copied: 'Скопійовано',
    copyFail: 'Не вдалося скопіювати',
    fileTooBig: 'Файл більший за 100 МБ — браузер не потягне',
    fileEncrypted: 'Файл зашифровано й завантажено. Ім’я вихідного файлу до нього не записується — збережіть його самі, якщо знадобиться.',
    fileEncryptFail: function (m) { return 'Не вдалося зашифрувати: ' + m; },
    fileDecrypted: 'Файл розшифровано й завантажено.',
    fileDecryptFail: 'Розшифрувати не вдалося. Хибний пароль — або файл пошкоджено.',
    decryptedPrefix: 'розшифровано-',
    sizeB: ' Б',
    sizeKB: ' КБ',
    sizeMB: ' МБ',
    notBase64: 'Це не схоже на зашифрований текст — перевірте, що скопіювали його цілком.',
  },
};
const L_ENC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_enc(key) {
  var entry = (T_ENC[L_ENC] && T_ENC[L_ENC][key] !== undefined) ? T_ENC[L_ENC][key] : T_ENC.ru[key];
  if (typeof entry === 'function') {
    var args = Array.prototype.slice.call(arguments, 1);
    return entry.apply(null, args);
  }
  return entry;
}

(function () {
  'use strict';

  var MAGIC = [0x53, 0x56, 0x4C, 0x59];   // "SVLY"
  var VERSION = 1;
  var ITERATIONS = 310000;                 // рекомендация OWASP для PBKDF2-SHA256
  var SALT_LEN = 16;
  var IV_LEN = 12;                         // 96 бит — стандарт для GCM
  var MAX_FILE = 100 * 1024 * 1024;

  var tabs      = document.getElementById('cr-tabs');
  var panes     = document.querySelectorAll('.cr-pane');
  var inText    = document.getElementById('cr-in');
  var outText   = document.getElementById('cr-out');
  var passEl    = document.getElementById('cr-pass');
  var passEl2   = document.getElementById('cr-pass2');
  var showPass  = document.getElementById('cr-showpass');
  var strengthEl = document.getElementById('cr-strength');
  var btnEnc    = document.getElementById('cr-encrypt');
  var btnDec    = document.getElementById('cr-decrypt');
  var btnCopy   = document.getElementById('cr-copy');
  var btnSwap   = document.getElementById('cr-swap');
  var msgEl     = document.getElementById('cr-msg');
  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var fileBox   = document.getElementById('cr-filebox');
  var fileName  = document.getElementById('cr-filename');
  var fileMeta  = document.getElementById('cr-filemeta');
  var btnFileEnc = document.getElementById('cr-fenc');
  var btnFileDec = document.getElementById('cr-fdec');
  var fileMsg   = document.getElementById('cr-fmsg');
  var toast     = document.getElementById('toast');

  var currentFile = null;

  // ---------- поддержка ----------
  var ok = window.crypto && window.crypto.subtle;
  if (!ok) {
    document.querySelectorAll('.cr-pane').forEach(function (p) {
      p.innerHTML = '<div class="cr-msg is-bad show">' + t_enc('noCrypto') + '</div>';
    });
    return;
  }

  // ---------- вкладки ----------
  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('.cr-tab');
    if (!b) return;
    tabs.querySelectorAll('.cr-tab').forEach(function (x) { x.classList.toggle('is-on', x === b); });
    panes.forEach(function (p) { p.classList.toggle('show', p.dataset.pane === b.dataset.tab); });
  });

  // ---------- пароль ----------
  showPass.addEventListener('change', function () {
    var t = showPass.checked ? 'text' : 'password';
    passEl.type = t;
    passEl2.type = t;
  });

  passEl.addEventListener('input', checkPass);

  function checkPass() {
    var p = passEl.value;
    if (!p) { strengthEl.className = 'cr-strength'; strengthEl.textContent = ''; return; }
    var score = 0;
    if (p.length >= 8) score++;
    if (p.length >= 12) score++;
    if (p.length >= 16) score++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[^\w\s]/.test(p)) score++;

    var level, text;
    if (score <= 2) { level = 'bad'; text = t_enc('weak'); }
    else if (score <= 4) { level = 'mid'; text = t_enc('mid'); }
    else { level = 'ok'; text = t_enc('good'); }

    strengthEl.className = 'cr-strength show is-' + level;
    strengthEl.textContent = text;
  }

  // ---------- ключ ----------
  function deriveKey(password, salt) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) {
        return crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt: salt, iterations: ITERATIONS, hash: 'SHA-256' },
          base,
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt']
        );
      });
  }

  // ---------- сборка и разбор контейнера ----------
  function pack(salt, iv, cipher) {
    var out = new Uint8Array(MAGIC.length + 1 + SALT_LEN + IV_LEN + cipher.byteLength);
    var p = 0;
    out.set(MAGIC, p); p += MAGIC.length;
    out[p++] = VERSION;
    out.set(salt, p); p += SALT_LEN;
    out.set(iv, p); p += IV_LEN;
    out.set(new Uint8Array(cipher), p);
    return out;
  }

  function unpack(bytes) {
    var min = MAGIC.length + 1 + SALT_LEN + IV_LEN;
    if (bytes.length <= min) throw new Error(t_enc('tooShort'));
    for (var i = 0; i < MAGIC.length; i++) {
      if (bytes[i] !== MAGIC[i]) {
        throw new Error(t_enc('notOurs'));
      }
    }
    var p = MAGIC.length;
    var ver = bytes[p++];
    if (ver !== VERSION) throw new Error(t_enc('wrongVersion', ver));
    var salt = bytes.slice(p, p + SALT_LEN); p += SALT_LEN;
    var iv = bytes.slice(p, p + IV_LEN); p += IV_LEN;
    return { salt: salt, iv: iv, data: bytes.slice(p) };
  }

  // ---------- текст ----------
  btnEnc.addEventListener('click', function () {
    var text = inText.value;
    if (!text) { showMsg(msgEl, t_enc('enterText'), 'bad'); return; }
    if (!passOk()) return;

    busy(btnEnc, true);
    var salt = crypto.getRandomValues(new Uint8Array(SALT_LEN));
    var iv = crypto.getRandomValues(new Uint8Array(IV_LEN));

    deriveKey(passEl.value, salt)
      .then(function (key) {
        return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(text));
      })
      .then(function (cipher) {
        outText.value = toBase64(pack(salt, iv, cipher));
        showMsg(msgEl, t_enc('encrypted'), 'ok');
      })
      ['catch'](function (e) { showMsg(msgEl, t_enc('encryptFail', e.message), 'bad'); })
      .then(function () { busy(btnEnc, false); });
  });

  btnDec.addEventListener('click', function () {
    var text = inText.value.trim();
    if (!text) { showMsg(msgEl, t_enc('pasteEncrypted'), 'bad'); return; }
    if (!passEl.value) { showMsg(msgEl, t_enc('enterPass'), 'bad'); return; }

    busy(btnDec, true);
    var parsed;
    try {
      parsed = unpack(fromBase64(text));
    } catch (e) {
      showMsg(msgEl, e.message, 'bad');
      busy(btnDec, false);
      return;
    }

    deriveKey(passEl.value, parsed.salt)
      .then(function (key) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: parsed.iv }, key, parsed.data);
      })
      .then(function (plain) {
        outText.value = new TextDecoder().decode(plain);
        showMsg(msgEl, t_enc('decrypted'), 'ok');
      })
      ['catch'](function () {
        // GCM не различает «неверный пароль» и «повреждённые данные» —
        // и это правильно: подсказка помогала бы подбирать пароль
        showMsg(msgEl, t_enc('decryptFailText'), 'bad');
      })
      .then(function () { busy(btnDec, false); });
  });

  btnCopy.addEventListener('click', function () {
    if (!outText.value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(outText.value).then(
        function () { showToast(t_enc('copied')); },
        function () { showToast(t_enc('copyFail')); });
    }
  });

  btnSwap.addEventListener('click', function () {
    if (!outText.value) return;
    inText.value = outText.value;
    outText.value = '';
    msgEl.className = 'cr-msg';
  });

  function passOk() {
    if (!passEl.value) { showMsg(msgEl, t_enc('enterPass'), 'bad'); return false; }
    if (passEl2.value && passEl.value !== passEl2.value) {
      showMsg(msgEl, t_enc('passMismatch'), 'bad');
      return false;
    }
    return true;
  }

  // ---------- файлы ----------
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    setFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', function () { setFile(fileInput.files[0]); fileInput.value = ''; });

  function setFile(f) {
    if (!f) return;
    if (f.size > MAX_FILE) { showToast(t_enc('fileTooBig')); return; }
    currentFile = f;
    fileName.textContent = f.name;
    fileMeta.textContent = fmtSize(f.size);
    fileBox.classList.add('show');
    dropzone.style.display = 'none';
    fileMsg.className = 'cr-msg';
    // расширение подсказывает, что человек собирается делать
    var enc = /\.svly$/i.test(f.name);
    btnFileDec.classList.toggle('cr-btn-main', enc);
    btnFileEnc.classList.toggle('cr-btn-main', !enc);
  }

  document.getElementById('cr-fnew').addEventListener('click', function () {
    currentFile = null;
    fileBox.classList.remove('show');
    dropzone.style.display = '';
  });

  btnFileEnc.addEventListener('click', function () {
    if (!currentFile) return;
    if (!passOk2()) return;
    busy(btnFileEnc, true);
    var salt = crypto.getRandomValues(new Uint8Array(SALT_LEN));
    var iv = crypto.getRandomValues(new Uint8Array(IV_LEN));

    currentFile.arrayBuffer()
      .then(function (buf) {
        return deriveKey(passEl.value, salt).then(function (key) {
          return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, buf);
        });
      })
      .then(function (cipher) {
        save(pack(salt, iv, cipher), currentFile.name + '.svly');
        showMsg(fileMsg, t_enc('fileEncrypted'), 'ok');
      })
      ['catch'](function (e) { showMsg(fileMsg, t_enc('fileEncryptFail', e.message), 'bad'); })
      .then(function () { busy(btnFileEnc, false); });
  });

  btnFileDec.addEventListener('click', function () {
    if (!currentFile) return;
    if (!passEl.value) { showMsg(fileMsg, t_enc('enterPass'), 'bad'); return; }
    busy(btnFileDec, true);

    currentFile.arrayBuffer()
      .then(function (buf) {
        var parsed = unpack(new Uint8Array(buf));
        return deriveKey(passEl.value, parsed.salt).then(function (key) {
          return crypto.subtle.decrypt({ name: 'AES-GCM', iv: parsed.iv }, key, parsed.data);
        });
      })
      .then(function (plain) {
        var name = currentFile.name.replace(/\.svly$/i, '');
        if (name === currentFile.name) name = t_enc('decryptedPrefix') + name;
        save(new Uint8Array(plain), name);
        showMsg(fileMsg, t_enc('fileDecrypted'), 'ok');
      })
      ['catch'](function (e) {
        var m = e && e.message && /файл|версия|короткий/i.test(e.message)
          ? e.message
          : t_enc('fileDecryptFail');
        showMsg(fileMsg, m, 'bad');
      })
      .then(function () { busy(btnFileDec, false); });
  });

  function passOk2() {
    if (!passEl.value) { showMsg(fileMsg, t_enc('enterPass'), 'bad'); return false; }
    if (passEl2.value && passEl.value !== passEl2.value) {
      showMsg(fileMsg, t_enc('passMismatch'), 'bad');
      return false;
    }
    return true;
  }

  // ---------- утилиты ----------
  function toBase64(bytes) {
    var s = '';
    var chunk = 0x8000;                    // посимвольно — переполнение стека на больших массивах
    for (var i = 0; i < bytes.length; i += chunk) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(s);
  }

  function fromBase64(str) {
    var clean = str.replace(/\s+/g, '');
    var bin;
    try { bin = atob(clean); }
    catch (e) { throw new Error(t_enc('notBase64')); }
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function save(bytes, name) {
    var blob = new Blob([bytes], { type: 'application/octet-stream' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }

  function busy(btn, on) {
    btn.disabled = on;
    btn.classList.toggle('is-busy', on);
  }

  function showMsg(el, text, kind) {
    el.textContent = text;
    el.className = 'cr-msg show is-' + kind;
  }

  function fmtSize(b) {
    if (b < 1024) return b + t_enc('sizeB');
    if (b < 1048576) return (b / 1024).toFixed(0) + t_enc('sizeKB');
    return (b / 1048576).toFixed(1) + t_enc('sizeMB');
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }
})();
