// ============================================================
// Перевод текста. Два движка, оба бесплатные:
//
// 1) Translator API — встроенная модель браузера (Chrome 138+, Edge 148+,
//    только десктоп). Работает на устройстве: текст никуда не уходит,
//    лимитов нет. Модель языка скачивается один раз, показываем прогресс.
// 2) MyMemory — открытый API без ключа и с CORS. Анонимно 5000 символов
//    в сутки НА IP пользователя, то есть квота у каждого своя (если вшить
//    свой email, все посетители делили бы один общий лимит — так хуже).
//    Жёсткое ограничение: 500 БАЙТ на запрос. Кириллица в UTF-8 занимает
//    2 байта на букву, поэтому режем текст по границам предложений
//    с подсчётом именно байтов, а не символов.
// ============================================================

var T_TR = {
  ru: {
    downloading: function (pct) { return 'Браузер скачивает языковой пакет… ' + pct + '%'; },
    translatingChunk: function (i, total) { return 'Переводим… фрагмент ' + i + ' из ' + total; },
    limitExhausted: 'Дневной бесплатный лимит переводчика исчерпан — он обновится завтра',
    serviceRefused: function (msg) { return 'Сервис перевода отказал: ' + msg; },
    emptyResponse: 'Пустой ответ от сервиса перевода',
    enterText: 'Введите текст',
    maxChars: function (max) { return 'Максимум ' + max + ' символов за раз'; },
    langsMatch: 'Языки совпадают',
    translating: 'Переводим…',
    checkingBrowser: 'Проверяем переводчик браузера…',
    onDevice: 'на устройстве',
    onDeviceTitle: 'Встроенный переводчик браузера: текст не покидает компьютер, лимитов нет',
    myMemoryTitle: 'Открытый сервис MyMemory: бесплатно, без ключа, около 5000 символов в сутки',
    done: function (n) { return 'Готово · ' + n + ' симв.'; },
    translateFailed: 'Не удалось перевести',
    translateBtn: '→ Перевести',
    copied: 'Перевод скопирован',
    copyFailed: 'Не удалось скопировать',
    engine: function (name) { return 'Движок: ' + name; },
    builtinHint: 'Браузер умеет переводить на устройстве — текст никуда не отправится',
    langs: [
      ['ru', 'Русский'], ['en', 'Английский'], ['de', 'Немецкий'], ['fr', 'Французский'],
      ['es', 'Испанский'], ['it', 'Итальянский'], ['pt', 'Португальский'], ['pl', 'Польский'],
      ['uk', 'Украинский'], ['be', 'Белорусский'], ['kk', 'Казахский'], ['tr', 'Турецкий'],
      ['zh', 'Китайский'], ['ja', 'Японский'], ['ko', 'Корейский'], ['ar', 'Арабский'],
      ['he', 'Иврит'], ['hi', 'Хинди'], ['nl', 'Нидерландский'], ['sv', 'Шведский'],
      ['fi', 'Финский'], ['cs', 'Чешский'], ['el', 'Греческий'], ['sr', 'Сербский'],
      ['bg', 'Болгарский'], ['ro', 'Румынский'], ['hu', 'Венгерский'], ['vi', 'Вьетнамский'],
      ['th', 'Тайский'], ['id', 'Индонезийский'], ['fa', 'Персидский'], ['az', 'Азербайджанский'],
      ['hy', 'Армянский'], ['ka', 'Грузинский'], ['uz', 'Узбекский'], ['ky', 'Киргизский']
    ],
  },
  en: {
    downloading: function (pct) { return 'Browser is downloading the language pack… ' + pct + '%'; },
    translatingChunk: function (i, total) { return 'Translating… chunk ' + i + ' of ' + total; },
    limitExhausted: 'The free translator\'s daily limit is used up — it resets tomorrow',
    serviceRefused: function (msg) { return 'Translation service refused: ' + msg; },
    emptyResponse: 'Empty response from the translation service',
    enterText: 'Enter some text',
    maxChars: function (max) { return 'Maximum ' + max + ' characters at a time'; },
    langsMatch: 'Languages are the same',
    translating: 'Translating…',
    checkingBrowser: 'Checking the browser translator…',
    onDevice: 'on-device',
    onDeviceTitle: 'Built-in browser translator: text never leaves your computer, no limits',
    myMemoryTitle: 'Open MyMemory service: free, no key needed, about 5000 characters a day',
    done: function (n) { return 'Done · ' + n + ' chars.'; },
    translateFailed: 'Could not translate',
    translateBtn: '→ Translate',
    copied: 'Translation copied',
    copyFailed: 'Could not copy',
    engine: function (name) { return 'Engine: ' + name; },
    builtinHint: 'Your browser can translate on-device — text will never be sent anywhere',
    langs: [
      ['ru', 'Russian'], ['en', 'English'], ['de', 'German'], ['fr', 'French'],
      ['es', 'Spanish'], ['it', 'Italian'], ['pt', 'Portuguese'], ['pl', 'Polish'],
      ['uk', 'Ukrainian'], ['be', 'Belarusian'], ['kk', 'Kazakh'], ['tr', 'Turkish'],
      ['zh', 'Chinese'], ['ja', 'Japanese'], ['ko', 'Korean'], ['ar', 'Arabic'],
      ['he', 'Hebrew'], ['hi', 'Hindi'], ['nl', 'Dutch'], ['sv', 'Swedish'],
      ['fi', 'Finnish'], ['cs', 'Czech'], ['el', 'Greek'], ['sr', 'Serbian'],
      ['bg', 'Bulgarian'], ['ro', 'Romanian'], ['hu', 'Hungarian'], ['vi', 'Vietnamese'],
      ['th', 'Thai'], ['id', 'Indonesian'], ['fa', 'Persian'], ['az', 'Azerbaijani'],
      ['hy', 'Armenian'], ['ka', 'Georgian'], ['uz', 'Uzbek'], ['ky', 'Kyrgyz']
    ],
  },
  es: {
    downloading: function (pct) { return 'El navegador está descargando el paquete de idioma… ' + pct + '%'; },
    translatingChunk: function (i, total) { return 'Traduciendo… fragmento ' + i + ' de ' + total; },
    limitExhausted: 'Se agotó el límite diario gratuito del traductor — se restablece mañana',
    serviceRefused: function (msg) { return 'El servicio de traducción rechazó la solicitud: ' + msg; },
    emptyResponse: 'Respuesta vacía del servicio de traducción',
    enterText: 'Introduce un texto',
    maxChars: function (max) { return 'Máximo ' + max + ' caracteres por vez'; },
    langsMatch: 'Los idiomas coinciden',
    translating: 'Traduciendo…',
    checkingBrowser: 'Comprobando el traductor del navegador…',
    onDevice: 'en el dispositivo',
    onDeviceTitle: 'Traductor integrado del navegador: el texto no sale de tu equipo, sin límites',
    myMemoryTitle: 'Servicio abierto MyMemory: gratis, sin clave, unos 5000 caracteres al día',
    done: function (n) { return 'Listo · ' + n + ' caract.'; },
    translateFailed: 'No se pudo traducir',
    translateBtn: '→ Traducir',
    copied: 'Traducción copiada',
    copyFailed: 'No se pudo copiar',
    engine: function (name) { return 'Motor: ' + name; },
    builtinHint: 'Tu navegador puede traducir en el dispositivo — el texto no se enviará a ningún sitio',
    langs: [
      ['ru', 'Ruso'], ['en', 'Inglés'], ['de', 'Alemán'], ['fr', 'Francés'],
      ['es', 'Español'], ['it', 'Italiano'], ['pt', 'Portugués'], ['pl', 'Polaco'],
      ['uk', 'Ucraniano'], ['be', 'Bielorruso'], ['kk', 'Kazajo'], ['tr', 'Turco'],
      ['zh', 'Chino'], ['ja', 'Japonés'], ['ko', 'Coreano'], ['ar', 'Árabe'],
      ['he', 'Hebreo'], ['hi', 'Hindi'], ['nl', 'Neerlandés'], ['sv', 'Sueco'],
      ['fi', 'Finlandés'], ['cs', 'Checo'], ['el', 'Griego'], ['sr', 'Serbio'],
      ['bg', 'Búlgaro'], ['ro', 'Rumano'], ['hu', 'Húngaro'], ['vi', 'Vietnamita'],
      ['th', 'Tailandés'], ['id', 'Indonesio'], ['fa', 'Persa'], ['az', 'Azerbaiyano'],
      ['hy', 'Armenio'], ['ka', 'Georgiano'], ['uz', 'Uzbeko'], ['ky', 'Kirguís']
    ],
  },
    uk: {
    downloading: function (pct) { return 'Браузер завантажує мовний пакет… ' + pct + '%'; },
    translatingChunk: function (i, total) { return 'Перекладаємо… фрагмент ' + i + ' з ' + total; },
    limitExhausted: 'Добовий безкоштовний ліміт перекладача вичерпано — він оновиться завтра',
    serviceRefused: function (msg) { return 'Сервіс перекладу відмовив: ' + msg; },
    emptyResponse: 'Порожня відповідь від сервісу перекладу',
    enterText: 'Введіть текст',
    maxChars: function (max) { return 'Максимум ' + max + ' символів за раз'; },
    langsMatch: 'Мови збігаються',
    translating: 'Перекладаємо…',
    checkingBrowser: 'Перевіряємо перекладач браузера…',
    onDevice: 'на пристрої',
    onDeviceTitle: 'Вбудований перекладач браузера: текст не залишає комп’ютер, лімітів немає',
    myMemoryTitle: 'Відкритий сервіс MyMemory: безкоштовно, без ключа, близько 5000 символів на добу',
    done: function (n) { return 'Готово · ' + n + ' симв.'; },
    translateFailed: 'Не вдалося перекласти',
    translateBtn: '→ Перекласти',
    copied: 'Переклад скопійовано',
    copyFailed: 'Не вдалося скопіювати',
    engine: function (name) { return 'Рушій: ' + name; },
    builtinHint: 'Браузер уміє перекладати на пристрої — текст нікуди не надсилається',
    langs: [
      ['ru', 'Російська'], ['en', 'Англійська'], ['de', 'Німецька'], ['fr', 'Французька'],
      ['es', 'Іспанська'], ['it', 'Італійська'], ['pt', 'Португальська'], ['pl', 'Польська'],
      ['uk', 'Українська'], ['be', 'Білоруська'], ['kk', 'Казахська'], ['tr', 'Турецька'],
      ['zh', 'Китайська'], ['ja', 'Японська'], ['ko', 'Корейська'], ['ar', 'Арабська'],
      ['he', 'Іврит'], ['hi', 'Гінді'], ['nl', 'Нідерландська'], ['sv', 'Шведська'],
      ['fi', 'Фінська'], ['cs', 'Чеська'], ['el', 'Грецька'], ['sr', 'Сербська'],
      ['bg', 'Болгарська'], ['ro', 'Румунська'], ['hu', 'Угорська'], ['vi', 'В’єтнамська'],
      ['th', 'Тайська'], ['id', 'Індонезійська'], ['fa', 'Перська'], ['az', 'Азербайджанська'],
      ['hy', 'Вірменська'], ['ka', 'Грузинська'], ['uz', 'Узбецька'], ['ky', 'Киргизька']
    ],
  },
};
var L_TR = (typeof SOLVLY_LANG !== 'undefined' && T_TR[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_tr(key) {
  var v = T_TR[L_TR][key];
  return v !== undefined ? v : T_TR.ru[key];
}

(function () {
  'use strict';

  var LANGS = t_tr('langs');

  var srcSel   = document.getElementById('sel-src');
  var dstSel   = document.getElementById('sel-dst');
  var srcArea  = document.getElementById('txt-src');
  var dstArea  = document.getElementById('txt-dst');
  var btnGo    = document.getElementById('btn-go');
  var btnSwap  = document.getElementById('btn-swap');
  var btnCopy  = document.getElementById('btn-copy');
  var btnClear = document.getElementById('btn-clear');
  var counter  = document.getElementById('counter');
  var engineEl = document.getElementById('engine');
  var statusEl = document.getElementById('status');
  var toast    = document.getElementById('toast');

  var MAX_CHARS = 20000;
  var CHUNK_BYTES = 480;         // с запасом к лимиту MyMemory в 500 байт
  var enc = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  var busy = false;

  // ---------- список языков ----------
  LANGS.forEach(function (l) {
    var a = document.createElement('option');
    a.value = l[0]; a.textContent = l[1];
    srcSel.appendChild(a);
    var b = document.createElement('option');
    b.value = l[0]; b.textContent = l[1];
    dstSel.appendChild(b);
  });
  var _isUk = (typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk'); // SOLVLY_LANG === 'uk' ? 'en'
  srcSel.value = 'en';
  dstSel.value = _isUk ? 'uk' : 'ru';

  // ---------- определение языка ----------
  function guessLang(text) {
    var s = text.slice(0, 400);
    if (/[\u0400-\u04FF]/.test(s)) {
      if (/[іїєґ]/i.test(s)) return 'uk';
      if (/[ўі]/i.test(s)) return 'be';
      return 'ru';
    }
    if (/[\u4E00-\u9FFF]/.test(s)) return 'zh';
    if (/[\u3040-\u30FF]/.test(s)) return 'ja';
    if (/[\uAC00-\uD7AF]/.test(s)) return 'ko';
    if (/[\u0600-\u06FF]/.test(s)) return 'ar';
    if (/[\u0590-\u05FF]/.test(s)) return 'he';
    if (/[\u0900-\u097F]/.test(s)) return 'hi';
    if (/[\u10A0-\u10FF]/.test(s)) return 'ka';
    if (/[\u0530-\u058F]/.test(s)) return 'hy';
    if (/[\u0E00-\u0E7F]/.test(s)) return 'th';
    return 'en';
  }

  // ---------- нарезка по байтам ----------
  function byteLen(s) {
    if (enc) return enc.encode(s).length;
    return unescape(encodeURIComponent(s)).length;
  }

  // Деление на предложения без lookbehind: конструкция (?<=...) роняет
  // разбор всего файла на Safari до 16.4, а это не тот размен.
  function splitSentences(s) {
    var out = [], start = 0;
    for (var i = 0; i < s.length; i++) {
      if ('.!?…'.indexOf(s[i]) === -1) continue;
      var j = i + 1;
      while (j < s.length && '"»)\''.indexOf(s[j]) !== -1) j++;
      if (j < s.length && !/\s/.test(s[j])) continue;
      while (j < s.length && /\s/.test(s[j])) j++;
      out.push(s.slice(start, j));
      start = j;
      i = j - 1;
    }
    if (start < s.length) out.push(s.slice(start));
    return out;
  }

  function chunk(text, limit) {
    var out = [];
    var parts = text.split(/(\n+)/);
    var buf = '';

    function flush() { if (buf) { out.push(buf); buf = ''; } }

    parts.forEach(function (part) {
      if (!part) return;
      if (byteLen(buf + part) <= limit) { buf += part; return; }
      flush();
      if (byteLen(part) <= limit) { buf = part; return; }

      splitSentences(part).forEach(function (sn) {
        if (byteLen(buf + sn) <= limit) { buf += sn; return; }
        flush();
        if (byteLen(sn) <= limit) { buf = sn; return; }

        sn.split(/(\s+)/).forEach(function (w) {
          if (byteLen(buf + w) <= limit) { buf += w; return; }
          flush();
          if (byteLen(w) <= limit) { buf = w; return; }
          // слово длиннее лимита — режем по СИМВОЛАМ Юникода, а не по
          // элементам строки: иначе эмодзи разваливается на половинки
          // суррогатной пары и превращается в мусор
          var cur = '';
          Array.from(w).forEach(function (ch) {
            if (byteLen(cur + ch) > limit) { out.push(cur); cur = ''; }
            cur += ch;
          });
          buf = cur;
        });
      });
    });
    flush();
    return out.filter(function (c) { return c.length; });
  }

  // ---------- движок 1: встроенный переводчик ----------
  function builtinAvailable(src, dst) {
    if (typeof self === 'undefined' || !('Translator' in self)) return Promise.resolve(false);
    return self.Translator.availability({ sourceLanguage: src, targetLanguage: dst })
      .then(function (a) { return a && a !== 'unavailable'; })
      .catch(function () { return false; });
  }

  function translateBuiltin(text, src, dst) {
    return self.Translator.create({
      sourceLanguage: src,
      targetLanguage: dst,
      monitor: function (m) {
        m.addEventListener('downloadprogress', function (e) {
          var pct = Math.round((e.loaded || 0) * 100);
          setStatus(t_tr('downloading')(pct));
        });
      }
    }).then(function (tr) {
      return tr.translate(text).then(function (res) {
        if (tr.destroy) tr.destroy();
        return res;
      });
    });
  }

  // ---------- движок 2: MyMemory ----------
  function translateMyMemory(text, src, dst) {
    var chunks = chunk(text, CHUNK_BYTES);
    var result = [];
    var i = 0;

    function next() {
      if (i >= chunks.length) return Promise.resolve(result.join(''));
      setStatus(t_tr('translatingChunk')(i + 1, chunks.length));
      var q = chunks[i];
      var url = 'https://api.mymemory.translated.net/get?q=' +
        encodeURIComponent(q) + '&langpair=' + src + '|' + dst;

      return fetch(url).then(function (r) { return r.json(); }).then(function (d) {
        var status = d.responseStatus;
        var txt = d.responseData && d.responseData.translatedText;
        if (status === 403 || status === 429 ||
            (typeof txt === 'string' && /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(txt))) {
          throw new Error(/LIMIT/i.test(txt || '')
            ? t_tr('limitExhausted')
            : t_tr('serviceRefused')(txt || status));
        }
        if (!txt) throw new Error(t_tr('emptyResponse'));
        result.push(txt);
        i++;
        // не долбим сервис очередью
        return new Promise(function (r2) { setTimeout(r2, 250); }).then(next);
      });
    }
    return next();
  }

  // ---------- запуск ----------
  btnGo.addEventListener('click', run);

  function run() {
    if (busy) return;
    var text = srcArea.value.trim();
    if (!text) { showToast(t_tr('enterText')); return; }
    if (text.length > MAX_CHARS) { showToast(t_tr('maxChars')(MAX_CHARS)); return; }

    var src = srcSel.value === 'auto' ? guessLang(text) : srcSel.value;
    var dst = dstSel.value;
    if (src === dst) { showToast(t_tr('langsMatch')); return; }

    busy = true;
    btnGo.disabled = true;
    btnGo.textContent = t_tr('translating');
    dstArea.value = '';
    setStatus(t_tr('checkingBrowser'));

    builtinAvailable(src, dst).then(function (ok) {
      if (ok) {
        setEngine(t_tr('onDevice'), t_tr('onDeviceTitle'));
        return translateBuiltin(text, src, dst);
      }
      setEngine('MyMemory', t_tr('myMemoryTitle'));
      return translateMyMemory(text, src, dst);
    }).then(function (out) {
      dstArea.value = out;
      setStatus(t_tr('done')(out.length));
    }).catch(function (e) {
      setStatus('');
      showToast(e && e.message ? e.message : t_tr('translateFailed'));
    }).then(function () {
      busy = false;
      btnGo.disabled = false;
      btnGo.textContent = t_tr('translateBtn');
    });
  }

  // ---------- вспомогательное ----------
  btnSwap.addEventListener('click', function () {
    if (srcSel.value === 'auto') srcSel.value = guessLang(srcArea.value || '');
    var a = srcSel.value;
    srcSel.value = dstSel.value;
    dstSel.value = a;
    var t = srcArea.value;
    srcArea.value = dstArea.value;
    dstArea.value = t;
    updateCounter();
  });

  btnCopy.addEventListener('click', function () {
    if (!dstArea.value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(dstArea.value).then(
        function () { showToast(t_tr('copied')); },
        function () { fallbackCopy(dstArea.value); });
    } else fallbackCopy(dstArea.value);
  });

  function fallbackCopy(text) {
    dstArea.select();
    try { document.execCommand('copy'); showToast(t_tr('copied')); }
    catch (e) { showToast(t_tr('copyFailed')); }
  }

  btnClear.addEventListener('click', function () {
    srcArea.value = ''; dstArea.value = '';
    setStatus(''); updateCounter(); srcArea.focus();
  });

  srcArea.addEventListener('input', updateCounter);

  function updateCounter() {
    var n = srcArea.value.length;
    counter.textContent = n + ' / ' + MAX_CHARS;
    counter.classList.toggle('is-over', n > MAX_CHARS);
  }

  // Ctrl/Cmd + Enter — перевести
  srcArea.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
  });

  function setStatus(s) { statusEl.textContent = s; }
  function setEngine(name, title) {
    engineEl.textContent = t_tr('engine')(name);
    engineEl.title = title;
    engineEl.classList.add('show');
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3500);
  }

  // подсказка о встроенном движке заранее
  if (typeof self !== 'undefined' && 'Translator' in self) {
    setStatus(t_tr('builtinHint'));
  }

  updateCounter();
})();
