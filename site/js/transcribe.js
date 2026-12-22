// ============================================================
// Транскрибация: речь из аудио и видео в текст.
//
// Модель Whisper работает прямо в браузере (transformers.js + ONNX Runtime),
// запись никуда не отправляется. Расплата за это — модель нужно скачать
// один раз, и распознавание идёт заметно медленнее, чем на сервере.
// Об этом говорим прямо, а не мелким шрифтом.
//
// Что здесь сделано осознанно:
//  - модель крутится в ВОРКЕРЕ, иначе вкладка замирает на всё время работы;
//  - звук декодируется сразу в 16 кГц моно — именно этого ждёт модель,
//    а пересэмплирование средствами AudioContext быстрее и точнее ручного;
//  - из видео звук достаётся тем же декодером, ffmpeg не нужен;
//  - результат отдаётся и текстом, и субтитрами SRT с таймкодами.
// ============================================================

(function () {
  'use strict';

  var T_TR = {
    ru: {
      modelTiny: 'быстрая, но ошибается чаще',
      modelBase: 'разумный баланс',
      modelSmall: 'точнее всех, но заметно дольше',
      modelSizeTiny: '~40 МБ', modelSizeBase: '~75 МБ', modelSizeSmall: '~250 МБ',
      modelNote: (size, note) => `${size} скачать один раз · ${note}`,
      gpuOk: '<b>Ускорение видеокартой доступно</b> — распознавание пойдёт быстро.',
      gpuWarn: '<b>Видеокарта недоступна</b> — считать будет процессор, это в несколько раз медленнее. В Chrome или Edge на компьютере получится заметно быстрее.',
      fileProtocolWarn: '<b>Страница открыта как файл с диска</b> — в этом режиме браузер запрещает распознавание речи из соображений безопасности. Откройте инструмент на сайте solvly.xyz или запустите локальный сервер, например командой <code>python3 -m http.server</code> в папке сайта.',
      tooBig: 'Файл больше 300 МБ — браузер такой не потянет',
      readingAudio: (size) => `${size} · читаем звук…`,
      audioMeta: (size, dur, est) => `${size} · ${dur} звучания · ${est}`,
      readFail: 'Не удалось прочитать звук',
      readFailToast: 'В этом файле нет звуковой дорожки либо формат не поддерживается браузером',
      estimate: (t) => `распознавание займёт примерно ${t}`,
      preparingModel: 'Готовим модель…',
      fileProtocolFail: 'Распознавание не работает, когда страница открыта файлом с диска. Откройте её на сайте solvly.xyz или через локальный сервер.',
      workerStartFail: (msg) => `Браузер не дал запустить фоновый процесс: ${msg || 'ошибка'}`,
      workerRunFail: (msg) => `Не удалось запустить распознавание: ${msg || 'ошибка фонового процесса'}`,
      downloadingModel: (pct, loaded, total) => `Скачиваем модель… ${pct}% (${loaded} из ${total})`,
      switchedToCpu: '<b>Считал процессор</b> — видеокарта не поддержала модель. Это медленнее, но результат тот же.',
      errOom: 'Не хватило памяти. Возьмите модель полегче или разбейте запись на части покороче.',
      errNetwork: 'Не удалось скачать модель — проверьте соединение. Модель загружается с внешнего сервера один раз.',
      errDevice: 'Ни видеокарта, ни процессор не смогли запустить модель. Попробуйте модель «Лёгкая» или другой браузер — надёжнее всего Chrome на компьютере.',
      errGeneric: (msg) => `Распознавание не удалось: ${msg}`,
      noSpeech: 'Речь не распознана. Возможно, в записи только музыка или тишина.',
      warnTitle: '<b>Похоже, распознавание сбилось.</b> ',
      warnWrongLang: 'В тексте много символов чужих языков. Проверьте, что выбран язык записи, и попробуйте модель поточнее. ',
      warnLoop: 'Один и тот же фрагмент повторяется — модель зациклилась на неразборчивом участке. ',
      warnHelp: 'Помогает: выбрать модель «Точная», убрать из записи музыку и длинную тишину, проверить, что речь слышна отчётливо.',
      copied: 'Текст скопирован',
      copyFail: 'Не удалось скопировать',
      noTimestamps: 'Таймкодов нет — субтитры собрать не из чего',
      defaultBase: 'запись',
      unitSec: 'с', unitMin: 'мин', unitHour: 'ч',
      kbUnit: 'КБ', mbUnit: 'МБ',
    },
    en: {
      modelTiny: 'fast, but makes more mistakes',
      modelBase: 'a reasonable balance',
      modelSmall: 'most accurate, but noticeably slower',
      modelSizeTiny: '~40 MB', modelSizeBase: '~75 MB', modelSizeSmall: '~250 MB',
      modelNote: (size, note) => `${size} to download once · ${note}`,
      gpuOk: '<b>GPU acceleration available</b> — recognition will run fast.',
      gpuWarn: '<b>No GPU available</b> — the CPU will do the work, which is several times slower. Chrome or Edge on a computer will be noticeably faster.',
      fileProtocolWarn: '<b>The page was opened as a local file</b> — in this mode the browser blocks speech recognition for security reasons. Open the tool at solvly.xyz, or run a local server, for example with <code>python3 -m http.server</code> in the site folder.',
      tooBig: 'The file is larger than 300 MB — your browser can\'t handle that',
      readingAudio: (size) => `${size} · reading audio…`,
      audioMeta: (size, dur, est) => `${size} · ${dur} long · ${est}`,
      readFail: 'Could not read the audio',
      readFailToast: 'This file has no audio track, or the format is not supported by your browser',
      estimate: (t) => `recognition will take about ${t}`,
      preparingModel: 'Preparing the model…',
      fileProtocolFail: 'Recognition does not work when the page is opened as a local file. Open it at solvly.xyz or through a local server.',
      workerStartFail: (msg) => `The browser would not start a background process: ${msg || 'error'}`,
      workerRunFail: (msg) => `Could not start recognition: ${msg || 'background process error'}`,
      downloadingModel: (pct, loaded, total) => `Downloading model… ${pct}% (${loaded} of ${total})`,
      switchedToCpu: '<b>The CPU did the work</b> — the GPU did not support the model. This is slower, but the result is the same.',
      errOom: 'Ran out of memory. Try a lighter model or split the recording into shorter parts.',
      errNetwork: 'Could not download the model — check your connection. The model is downloaded from an external server once.',
      errDevice: 'Neither the GPU nor the CPU could run the model. Try the "Light" model or another browser — Chrome on a computer is the most reliable.',
      errGeneric: (msg) => `Recognition failed: ${msg}`,
      noSpeech: 'No speech was recognized. The recording may contain only music or silence.',
      warnTitle: '<b>It looks like the recognition went off track.</b> ',
      warnWrongLang: 'The text contains a lot of characters from other languages. Check that the recording language is set correctly, and try a more accurate model. ',
      warnLoop: 'The same fragment keeps repeating — the model got stuck on an unclear passage. ',
      warnHelp: 'This helps: choose the "Accurate" model, remove music and long silences from the recording, and make sure the speech is clearly audible.',
      copied: 'Text copied',
      copyFail: 'Could not copy',
      noTimestamps: 'No timestamps — there is nothing to build subtitles from',
      defaultBase: 'recording',
      unitSec: 's', unitMin: 'min', unitHour: 'h',
      kbUnit: 'KB', mbUnit: 'MB',
    },
    es: {
      modelTiny: 'rápido, pero se equivoca más',
      modelBase: 'un equilibrio razonable',
      modelSmall: 'el más preciso, pero notablemente más lento',
      modelSizeTiny: '~40 MB', modelSizeBase: '~75 MB', modelSizeSmall: '~250 MB',
      modelNote: (size, note) => `${size} para descargar una vez · ${note}`,
      gpuOk: '<b>Aceleración por GPU disponible</b> — el reconocimiento irá rápido.',
      gpuWarn: '<b>No hay GPU disponible</b> — trabajará la CPU, lo cual es varias veces más lento. En Chrome o Edge en un ordenador será notablemente más rápido.',
      fileProtocolWarn: '<b>La página se abrió como un archivo local</b> — en este modo el navegador bloquea el reconocimiento de voz por seguridad. Abre la herramienta en solvly.xyz o ejecuta un servidor local, por ejemplo con <code>python3 -m http.server</code> en la carpeta del sitio.',
      tooBig: 'El archivo pesa más de 300 MB — tu navegador no podrá con eso',
      readingAudio: (size) => `${size} · leyendo audio…`,
      audioMeta: (size, dur, est) => `${size} · ${dur} de duración · ${est}`,
      readFail: 'No se pudo leer el audio',
      readFailToast: 'Este archivo no tiene pista de audio, o el formato no es compatible con tu navegador',
      estimate: (t) => `el reconocimiento tardará aproximadamente ${t}`,
      preparingModel: 'Preparando el modelo…',
      fileProtocolFail: 'El reconocimiento no funciona cuando la página se abre como un archivo local. Ábrela en solvly.xyz o mediante un servidor local.',
      workerStartFail: (msg) => `El navegador no permitió iniciar un proceso en segundo plano: ${msg || 'error'}`,
      workerRunFail: (msg) => `No se pudo iniciar el reconocimiento: ${msg || 'error del proceso en segundo plano'}`,
      downloadingModel: (pct, loaded, total) => `Descargando modelo… ${pct}% (${loaded} de ${total})`,
      switchedToCpu: '<b>Trabajó la CPU</b> — la GPU no fue compatible con el modelo. Es más lento, pero el resultado es el mismo.',
      errOom: 'No hubo suficiente memoria. Prueba un modelo más ligero o divide la grabación en partes más cortas.',
      errNetwork: 'No se pudo descargar el modelo — revisa tu conexión. El modelo se descarga de un servidor externo una sola vez.',
      errDevice: 'Ni la GPU ni la CPU pudieron ejecutar el modelo. Prueba el modelo "Ligero" u otro navegador — Chrome en un ordenador es el más fiable.',
      errGeneric: (msg) => `El reconocimiento falló: ${msg}`,
      noSpeech: 'No se reconoció ningún habla. Puede que la grabación solo tenga música o silencio.',
      warnTitle: '<b>Parece que el reconocimiento se desvió.</b> ',
      warnWrongLang: 'El texto tiene muchos caracteres de otros idiomas. Comprueba que el idioma de la grabación sea el correcto y prueba un modelo más preciso. ',
      warnLoop: 'El mismo fragmento se repite — el modelo se quedó atascado en un pasaje poco claro. ',
      warnHelp: 'Ayuda: elegir el modelo "Preciso", quitar la música y los silencios largos de la grabación, y asegurarte de que el habla se escuche con claridad.',
      copied: 'Texto copiado',
      copyFail: 'No se pudo copiar',
      noTimestamps: 'No hay marcas de tiempo — no hay nada con qué generar subtítulos',
      defaultBase: 'grabación',
      unitSec: 's', unitMin: 'min', unitHour: 'h',
      kbUnit: 'KB', mbUnit: 'MB',
    },
    uk: {
      modelTiny: 'швидка, але помиляється частіше',
      modelBase: 'розумний баланс',
      modelSmall: 'точніша за всіх, але помітно довше',
      modelSizeTiny: '~40 МБ', modelSizeBase: '~75 МБ', modelSizeSmall: '~250 МБ',
      modelNote: (size, note) => `${size} завантажити один раз · ${note}`,
      gpuOk: '<b>Прискорення відеокартою доступне</b> — розпізнавання піде швидко.',
      gpuWarn: '<b>Відеокарта недоступна</b> — рахуватиме процесор, це в кілька разів повільніше. У Chrome або Edge на комп’ютері вийде помітно швидше.',
      fileProtocolWarn: '<b>Сторінку відкрито як файл із диска</b> — у цьому режимі браузер забороняє розпізнавання мовлення з міркувань безпеки. Відкрийте інструмент на сайті solvly.xyz або запустіть локальний сервер, наприклад командою <code>python3 -m http.server</code> у теці сайту.',
      tooBig: 'Файл більший за 300 МБ — браузер такого не потягне',
      readingAudio: (size) => `${size} · читаємо звук…`,
      audioMeta: (size, dur, est) => `${size} · ${dur} звучання · ${est}`,
      readFail: 'Не вдалося прочитати звук',
      readFailToast: 'У цьому файлі немає звукової доріжки або формат не підтримується браузером',
      estimate: (t) => `розпізнавання займе приблизно ${t}`,
      preparingModel: 'Готуємо модель…',
      fileProtocolFail: 'Розпізнавання не працює, коли сторінку відкрито файлом із диска. Відкрийте її на сайті solvly.xyz або через локальний сервер.',
      workerStartFail: (msg) => `Браузер не дав запустити фоновий процес: ${msg || 'помилка'}`,
      workerRunFail: (msg) => `Не вдалося запустити розпізнавання: ${msg || 'помилка фонового процесу'}`,
      downloadingModel: (pct, loaded, total) => `Завантажуємо модель… ${pct}% (${loaded} з ${total})`,
      switchedToCpu: '<b>Рахував процесор</b> — відеокарта не підтримала модель. Це повільніше, але результат той самий.',
      errOom: 'Не вистачило пам’яті. Візьміть легшу модель або розбийте запис на коротші частини.',
      errNetwork: 'Не вдалося завантажити модель — перевірте з’єднання. Модель завантажується із зовнішнього сервера один раз.',
      errDevice: 'Ні відеокарта, ні процесор не змогли запустити модель. Спробуйте модель «Легка» або інший браузер — найнадійніше Chrome на комп’ютері.',
      errGeneric: (msg) => `Розпізнавання не вдалося: ${msg}`,
      noSpeech: 'Мовлення не розпізнано. Можливо, у записі лише музика або тиша.',
      warnTitle: '<b>Схоже, розпізнавання збилося.</b> ',
      warnWrongLang: 'У тексті багато символів чужих мов. Перевірте, що вибрано мову запису, і спробуйте точнішу модель. ',
      warnLoop: 'Один і той самий фрагмент повторюється — модель зациклилася на нерозбірливій ділянці. ',
      warnHelp: 'Допомагає: вибрати модель «Точна», прибрати із запису музику й довгу тишу, перевірити, що мовлення чути виразно.',
      copied: 'Текст скопійовано',
      copyFail: 'Не вдалося скопіювати',
      noTimestamps: 'Таймкодів немає — субтитри зібрати нема з чого',
      defaultBase: 'запис',
      unitSec: 'с', unitMin: 'хв', unitHour: 'год',
      kbUnit: 'КБ', mbUnit: 'МБ',
    },
  };
  var L_TR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  function t_tr(key) {
    var dict = T_TR[L_TR] || T_TR.ru;
    return dict[key] !== undefined ? dict[key] : T_TR.ru[key];
  }

  var MODELS = {
    tiny:  { id: 'onnx-community/whisper-tiny',  size: t_tr('modelSizeTiny'),  note: t_tr('modelTiny') },
    base:  { id: 'onnx-community/whisper-base',  size: t_tr('modelSizeBase'),  note: t_tr('modelBase') },
    small: { id: 'onnx-community/whisper-small', size: t_tr('modelSizeSmall'), note: t_tr('modelSmall') }
  };

  var dropzone   = document.getElementById('dropzone');
  var fileInput  = document.getElementById('file-input');
  var stage      = document.getElementById('tr-stage');
  var fileName   = document.getElementById('tr-filename');
  var fileMeta   = document.getElementById('tr-filemeta');
  var selModel   = document.getElementById('tr-model');
  var selLang    = document.getElementById('tr-lang');
  var modelNote  = document.getElementById('tr-modelnote');
  var btnRun     = document.getElementById('tr-run');
  var btnNew     = document.getElementById('tr-new');
  var progWrap   = document.getElementById('tr-progress');
  var progBar    = document.getElementById('tr-bar');
  var progText   = document.getElementById('tr-progtext');
  var resultWrap = document.getElementById('tr-result');
  var textEl     = document.getElementById('tr-text');
  var chunksEl   = document.getElementById('tr-chunks');
  var deviceNote = document.getElementById('tr-device');
  var toast      = document.getElementById('toast');

  var MAX_SIZE = 300 * 1024 * 1024;
  var file = null;
  var audio = null;            // Float32Array 16 кГц
  var duration = 0;
  var worker = null;
  var device = 'wasm';
  var lastResult = null;

  // ---------- поддержка ----------
  // Воркеры запрещены на file:// — каждый локальный файл браузер считает
  // отдельным источником. Проверять это надо ДО работы, иначе человек
  // выберет файл, нажмёт кнопку и упрётся в необъяснимую ошибку.
  var isFile = location.protocol === 'file:';

  (function checkDevice() {
    if (navigator.gpu) {
      device = 'webgpu';
      deviceNote.innerHTML = t_tr('gpuOk');
      deviceNote.className = 'tr-device is-ok';
    } else {
      device = 'wasm';
      deviceNote.innerHTML = t_tr('gpuWarn');
      deviceNote.className = 'tr-device is-warn';
    }

    if (isFile) {
      deviceNote.innerHTML = t_tr('fileProtocolWarn');
      deviceNote.className = 'tr-device is-warn';
    }
  })();

  // ---------- загрузка файла ----------
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    load(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', function () { load(fileInput.files[0]); fileInput.value = ''; });
  btnNew.addEventListener('click', function () { fileInput.click(); });

  function load(f) {
    if (!f) return;
    if (f.size > MAX_SIZE) { showToast(t_tr('tooBig')); return; }
    file = f;
    audio = null;
    stage.classList.add('show');
    dropzone.style.display = 'none';
    resultWrap.classList.remove('show');
    fileName.textContent = f.name;
    fileMeta.textContent = t_tr('readingAudio')(fmtSize(f.size));
    btnRun.disabled = true;

    decode(f).then(function (data) {
      audio = data.samples;
      duration = data.duration;
      fileMeta.textContent = t_tr('audioMeta')(fmtSize(f.size), fmtTime(duration), estimate(duration));
      btnRun.disabled = false;
    }).catch(function (e) {
      fileMeta.textContent = t_tr('readFail');
      showToast(e.message || t_tr('readFailToast'));
    });
  }

  // Декодируем сразу в 16 кГц моно: именно такой звук ждёт модель.
  // Пересчёт частоты делает сам браузер, вручную это вышло бы и медленнее,
  // и хуже по качеству.
  function decode(f) {
    return f.arrayBuffer().then(function (buf) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      var probe = new Ctx();
      return probe.decodeAudioData(buf.slice(0)).then(function (decoded) {
        probe.close();
        var frames = Math.ceil(decoded.duration * 16000);
        var OffCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        var off = new OffCtx(1, frames, 16000);
        var src = off.createBufferSource();
        src.buffer = decoded;
        src.connect(off.destination);
        src.start();
        return off.startRendering().then(function (rendered) {
          return { samples: rendered.getChannelData(0), duration: decoded.duration };
        });
      });
    });
  }

  // ---------- настройки ----------
  function updateNote() {
    var m = MODELS[selModel.value];
    modelNote.textContent = t_tr('modelNote')(m.size, m.note);
  }
  selModel.addEventListener('change', updateNote);
  updateNote();

  function estimate(sec) {
    // грубая оценка: на видеокарте примерно в 5 раз быстрее реального времени,
    // на процессоре примерно вдвое медленнее
    var k = device === 'webgpu' ? 0.2 : 2;
    var mult = selModel.value === 'small' ? 2.5 : selModel.value === 'tiny' ? 0.6 : 1;
    var est = sec * k * mult;
    return t_tr('estimate')(fmtTime(est));
  }

  // ---------- запуск ----------
  btnRun.addEventListener('click', function () {
    if (!audio) return;
    btnRun.disabled = true;
    resultWrap.classList.remove('show');
    progWrap.classList.add('show');
    setProgress(0, t_tr('preparingModel'));

    if (!worker) {
      try {
        worker = new Worker('js/transcribe-worker.js', { type: 'module' });
      } catch (e) {
        // SecurityError вылетает синхронно и раньше onerror: без перехвата
        // интерфейс навсегда застревал бы на «Готовим модель…»
        worker = null;
        fail(isFile ? t_tr('fileProtocolFail') : t_tr('workerStartFail')(e.message));
        return;
      }
      worker.onmessage = onWorker;
      worker.onerror = function (e) {
        worker = null;
        fail(t_tr('workerRunFail')(e.message));
      };
    }

    worker.postMessage({
      type: 'run',
      audio: audio,
      model: MODELS[selModel.value].id,
      device: device,
      language: selLang.value,
      lang: L_TR
    });
  });

  var fileProgress = {};

  function onWorker(e) {
    var m = e.data;

    if (m.type === 'status') {
      setProgress(null, m.text);
    } else if (m.type === 'progress') {
      fileProgress[m.file] = { loaded: m.loaded, total: m.total };
      var loaded = 0, total = 0;
      Object.keys(fileProgress).forEach(function (k) {
        loaded += fileProgress[k].loaded; total += fileProgress[k].total;
      });
      var pct = total ? Math.round(loaded / total * 100) : 0;
      setProgress(pct, t_tr('downloadingModel')(pct, fmtSize(loaded), fmtSize(total)));
    } else if (m.type === 'done') {
      progWrap.classList.remove('show');
      btnRun.disabled = false;
      // если пришлось откатиться на процессор — скажем об этом,
      // иначе непонятно, почему вышло так долго
      if (m.device && m.device !== device) {
        device = m.device;
        deviceNote.innerHTML = t_tr('switchedToCpu');
        deviceNote.className = 'tr-device is-warn';
      }
      show(m.result);
    } else if (m.type === 'error') {
      fail(explain(m.message));
    }
  }

  function explain(msg) {
    var s = (msg || '').toLowerCase();
    if (/out of memory|allocation|oom/.test(s)) {
      return t_tr('errOom');
    }
    if (/failed to fetch|network|load model/.test(s)) {
      return t_tr('errNetwork');
    }
    if (/webgpu|device|shader|adapter/.test(s)) {
      return t_tr('errDevice');
    }
    return t_tr('errGeneric')(msg);
  }

  function fail(text) {
    progWrap.classList.remove('show');
    btnRun.disabled = false;
    showToast(text);
  }

  function setProgress(pct, text) {
    if (pct !== null) progBar.style.width = pct + '%';
    progText.textContent = text;
  }

  // ---------- результат ----------
  function show(res) {
    lastResult = res;
    var text = (res.text || '').trim();
    if (!text) {
      showToast(t_tr('noSpeech'));
      return;
    }

    textEl.value = text;
    var chunks = res.chunks || [];

    // Модель иногда «залипает» и повторяет один фрагмент десятки раз либо
    // выдаёт буквы чужих алфавитов. Молча показать такое — значит оставить
    // человека в недоумении, поэтому предупреждаем и подсказываем выход.
    warnIfGarbage(text, chunks);

    chunksEl.innerHTML = chunks.length
      ? chunks.map(function (c) {
          var t = c.timestamp && c.timestamp[0] != null ? fmtStamp(c.timestamp[0]) : '';
          return '<div class="tr-chunk"><span>' + t + '</span>' + escapeHtml((c.text || '').trim()) + '</div>';
        }).join('')
      : '';

    resultWrap.classList.add('show');
    resultWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function warnIfGarbage(text, chunks) {
    var box = document.getElementById('tr-warn');
    box.className = 'tr-warn';
    var lang = selLang.value;

    // буквы, которых в выбранном языке быть не должно
    var foreign = (text.match(/[\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0600-\u06FF]/g) || []).length;
    // повторы одной и той же фразы — верный признак зацикливания
    var loop = false;
    if (chunks.length > 3) {
      var seen = {};
      chunks.forEach(function (c) {
        var k = (c.text || '').trim();
        if (k.length > 12) seen[k] = (seen[k] || 0) + 1;
      });
      loop = Object.keys(seen).some(function (k) { return seen[k] >= 3; });
    }
    var cyr = (text.match(/[а-яё]/gi) || []).length;
    var wrongLang = (lang === 'ru' || lang === 'uk') && text.length > 60 && cyr / text.length < 0.2;

    if (!foreign && !loop && !wrongLang) return;

    box.className = 'tr-warn show';
    box.innerHTML = t_tr('warnTitle') +
      (wrongLang || foreign ? t_tr('warnWrongLang') : t_tr('warnLoop')) +
      t_tr('warnHelp');
  }

  document.getElementById('tr-copy').addEventListener('click', function () {
    if (!textEl.value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textEl.value).then(
        function () { showToast(t_tr('copied')); },
        function () { showToast(t_tr('copyFail')); });
    }
  });

  document.getElementById('tr-txt').addEventListener('click', function () {
    save(textEl.value, base() + '.txt', 'text/plain');
  });

  document.getElementById('tr-srt').addEventListener('click', function () {
    if (!lastResult || !lastResult.chunks || !lastResult.chunks.length) {
      showToast(t_tr('noTimestamps'));
      return;
    }
    save(toSrt(lastResult.chunks), base() + '.srt', 'text/plain');
  });

  // Формат SRT: номер, строка времени с запятой перед миллисекундами,
  // текст, пустая строка. Плееры придирчивы к пробелам и разделителям.
  function toSrt(chunks) {
    var out = [];
    var n = 1;
    chunks.forEach(function (c, i) {
      var t = c.timestamp || [];
      var from = t[0];
      var to = t[1];
      if (from == null) return;
      if (to == null) {
        var next = chunks[i + 1];
        to = next && next.timestamp ? next.timestamp[0] : from + 3;
      }
      var txt = (c.text || '').trim();
      if (!txt) return;
      out.push(String(n++));
      out.push(srtTime(from) + ' --> ' + srtTime(to));
      out.push(txt);
      out.push('');
    });
    return out.join('\n');
  }

  function srtTime(sec) {
    var ms = Math.max(0, Math.round(sec * 1000));
    var h = Math.floor(ms / 3600000);
    var m = Math.floor(ms % 3600000 / 60000);
    var s = Math.floor(ms % 60000 / 1000);
    var r = ms % 1000;
    return pad(h) + ':' + pad(m) + ':' + pad(s) + ',' + String(r).padStart(3, '0');
  }

  function save(text, name, type) {
    var blob = new Blob([text], { type: type + ';charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }

  function base() { return (file ? file.name.replace(/\.[^.]+$/, '') : t_tr('defaultBase')); }

  // ---------- утилиты ----------
  function pad(n) { return String(n).padStart(2, '0'); }
  function fmtStamp(sec) {
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return pad(m) + ':' + pad(s);
  }
  function fmtTime(sec) {
    if (!isFinite(sec)) return '—';
    if (sec < 60) return Math.round(sec) + ' ' + t_tr('unitSec');
    var m = Math.floor(sec / 60), s = Math.round(sec % 60);
    if (m < 60) return m + ' ' + t_tr('unitMin') + (s ? ' ' + s + ' ' + t_tr('unitSec') : '');
    return Math.floor(m / 60) + ' ' + t_tr('unitHour') + ' ' + (m % 60) + ' ' + t_tr('unitMin');
  }
  function fmtSize(b) {
    if (b < 1024 * 1024) return (b / 1024).toFixed(0) + ' ' + t_tr('kbUnit');
    return (b / 1024 / 1024).toFixed(1) + ' ' + t_tr('mbUnit');
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 4500);
  }
})();
