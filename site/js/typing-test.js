// ============================================================
// Тренажёр печати: скорость и точность.
//
// Считаем ЗНАКИ в минуту — так принято в русскоязычных тестах печати
// (в англоязычных считают слова, деля знаки на пять). Для справки в итогах
// показываем и слова: пригодится, если человек сравнивает с зарубежным тестом.
//
// Две метрики, а не одна:
//  - валовая скорость: всё напечатанное;
//  - чистая скорость: за вычетом ошибок — она и есть настоящая.
// Показывать только первую нечестно: можно колотить наугад и «разогнаться».
//
// Отсчёт стартует с ПЕРВОГО нажатия, а не с открытия страницы: иначе
// результат зависит от того, как долго человек читал текст перед началом.
//
// ЛОКАЛИЗАЦИЯ ЕДИНИЦ. На русских страницах основная метрика — знаки в
// минуту (общепринятая мера для русскоязычных тестов), слова в минуту
// показаны как справочная. На en/es страницах наоборот: слова в минуту —
// основная метрика (так меряют скорость в англоязычном и испаноязычном
// мире), знаки в минуту — справочная. Это не косметика: показывать
// «знаков в минуту» на английской странице как основную метрику было бы
// нерелевантно для читателя, который сравнивает свой результат с другими
// англоязычными тестами (обычно 40 wpm, а не 200 cpm).
// ============================================================

(function () {
  'use strict';

  var L_TT = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_TT = {
    ru: {
      hintLimited: function (s) { return 'Начните печатать — отсчёт пойдёт с первого символа. Времени: ' + s + ' с.'; },
      hintUnlimited: 'Начните печатать — отсчёт пойдёт с первого символа. Текст без ограничения по времени.',
      mainUnit: 'знаков в минуту',
      mainSub: 'чистая скорость',
      accLabel: 'точность',
      noErrors: 'без ошибок',
      errorsN: function (n) { return 'ошибок: ' + n; },
      timeLeft: 'осталось',
      timeElapsed: 'прошло',
      seconds: ' с',
      charsLabel: 'символов',
      resMainUnit: 'знаков в минуту',
      resAccuracy: 'Точность',
      resErrorsMade: 'Ошибок допущено',
      resGross: 'Валовая скорость',
      resGrossUnit: ' зн/мин',
      resSecondaryLabel: 'В словах в минуту',
      resSecondaryUnit: ' wpm',
      resSecondaryNote: '— как считают в англоязычных тестах',
      resCorrect: 'Верных символов',
      resTime: 'Время',
      again: 'Ещё раз',
      levels: ['начальный уровень', 'уверенный новичок', 'средний уровень', 'выше среднего', 'хороший уровень', 'профессиональная скорость'],
      adviceLowAcc: 'Точность ниже девяноста процентов — сейчас важнее не скорость. Печатайте медленнее, но без ошибок: каждое исправление отнимает больше времени, чем аккуратный набор.',
      adviceHighAcc: 'Точность отличная — можно прибавлять темп. Попробуйте не смотреть на клавиши: сначала станет медленнее, зато потом руки запомнят расположение сами.',
      adviceFast: 'Отличный результат — это заметно выше среднего. Для сравнения: обычная офисная скорость около 200 знаков в минуту.',
      adviceSteady: 'Ровный результат. Регулярность важнее длительности: пять минут каждый день дают больше, чем час раз в неделю.',
    },
    en: {
      hintLimited: function (s) { return "Start typing — the timer begins on your first character. Time: " + s + 's.'; },
      hintUnlimited: 'Start typing — the timer begins on your first character. No time limit.',
      mainUnit: 'words per minute',
      mainSub: 'net speed',
      accLabel: 'accuracy',
      noErrors: 'no errors',
      errorsN: function (n) { return 'errors: ' + n; },
      timeLeft: 'left',
      timeElapsed: 'elapsed',
      seconds: 's',
      charsLabel: 'characters',
      resMainUnit: 'words per minute',
      resAccuracy: 'Accuracy',
      resErrorsMade: 'Errors made',
      resGross: 'Gross speed',
      resGrossUnit: ' wpm',
      resSecondaryLabel: 'In characters per minute',
      resSecondaryUnit: ' cpm',
      resSecondaryNote: '— as measured in Russian-language tests',
      resCorrect: 'Correct characters',
      resTime: 'Time',
      again: 'Try again',
      levels: ['beginner level', 'confident beginner', 'average level', 'above average', 'good level', 'professional speed'],
      adviceLowAcc: "Accuracy is below ninety percent — speed isn't the priority right now. Type slower but without mistakes: every correction costs more time than careful, accurate typing.",
      adviceHighAcc: "Your accuracy is excellent — you can pick up the pace. Try not looking at the keys: it'll feel slower at first, but your hands will learn the layout on their own.",
      adviceFast: 'Great result — that\'s noticeably above average. For comparison: typical office speed is around 40 words per minute.',
      adviceSteady: 'A steady result. Consistency matters more than duration: five minutes every day beats an hour once a week.',
    },
    es: {
      hintLimited: function (s) { return 'Empieza a escribir — el cronómetro arranca con el primer carácter. Tiempo: ' + s + ' s.'; },
      hintUnlimited: 'Empieza a escribir — el cronómetro arranca con el primer carácter. Texto sin límite de tiempo.',
      mainUnit: 'palabras por minuto',
      mainSub: 'velocidad neta',
      accLabel: 'precisión',
      noErrors: 'sin errores',
      errorsN: function (n) { return 'errores: ' + n; },
      timeLeft: 'restante',
      timeElapsed: 'transcurrido',
      seconds: ' s',
      charsLabel: 'caracteres',
      resMainUnit: 'palabras por minuto',
      resAccuracy: 'Precisión',
      resErrorsMade: 'Errores cometidos',
      resGross: 'Velocidad bruta',
      resGrossUnit: ' ppm',
      resSecondaryLabel: 'En caracteres por minuto',
      resSecondaryUnit: ' cpm',
      resSecondaryNote: '— como se mide en los test en ruso',
      resCorrect: 'Caracteres correctos',
      resTime: 'Tiempo',
      again: 'De nuevo',
      levels: ['nivel inicial', 'principiante seguro', 'nivel medio', 'por encima de la media', 'buen nivel', 'velocidad profesional'],
      adviceLowAcc: 'La precisión está por debajo del noventa por ciento — ahora importa más eso que la velocidad. Escribe más despacio pero sin errores: cada corrección cuesta más tiempo que escribir con cuidado desde el principio.',
      adviceHighAcc: 'Tu precisión es excelente — puedes subir el ritmo. Intenta no mirar el teclado: al principio irás más lento, pero luego las manos recordarán la posición solas.',
      adviceFast: 'Excelente resultado — está claramente por encima de la media. Para comparar: la velocidad habitual de oficina ronda las 40 palabras por minuto.',
      adviceSteady: 'Resultado constante. La regularidad importa más que la duración: cinco minutos al día dan más que una hora a la semana.',
    },
    uk: {
      hintLimited: function (s) { return 'Почніть друкувати — відлік піде з першого символу. Часу: ' + s + ' с.'; },
      hintUnlimited: 'Почніть друкувати — відлік піде з першого символу. Текст без обмеження за часом.',
      mainUnit: 'знаків за хвилину',
      mainSub: 'чиста швидкість',
      accLabel: 'точність',
      noErrors: 'без помилок',
      errorsN: function (n) { return 'помилок: ' + n; },
      timeLeft: 'залишилось',
      timeElapsed: 'минуло',
      seconds: ' с',
      charsLabel: 'символів',
      resMainUnit: 'знаків за хвилину',
      resAccuracy: 'Точність',
      resErrorsMade: 'Допущено помилок',
      resGross: 'Валова швидкість',
      resGrossUnit: ' зн/хв',
      resSecondaryLabel: 'У словах за хвилину',
      resSecondaryUnit: ' wpm',
      resSecondaryNote: '— як рахують в англомовних тестах',
      resCorrect: 'Вірних символів',
      resTime: 'Час',
      again: 'Ще раз',
      levels: ['початковий рівень', 'упевнений новачок', 'середній рівень', 'вище середнього', 'добрий рівень', 'професійна швидкість'],
      adviceLowAcc: 'Точність нижча за дев’яносто відсотків — зараз важливіша не швидкість. Друкуйте повільніше, але без помилок: кожне виправлення забирає більше часу, ніж акуратний набір.',
      adviceHighAcc: 'Точність відмінна — можна додавати темп. Спробуйте не дивитися на клавіші: спочатку стане повільніше, зате потім руки запам’ятають розташування самі.',
      adviceFast: 'Відмінний результат — це помітно вище середнього. Для порівняння: звичайна офісна швидкість близько 200 знаків за хвилину.',
      adviceSteady: 'Рівний результат. Регулярність важливіша за тривалість: п’ять хвилин щодня дають більше, ніж година раз на тиждень.',
    },
  };
  function t_tt(key) {
    var dict = T_TT[L_TT] || T_TT.ru;
    var v = dict[key];
    return v !== undefined ? v : T_TT.ru[key];
  }

  var TEXTS = {
    uk: [
      'Добра звичка приходить не одразу, але лишається надовго. Почніть з малого: кілька хвилин на день дають більше, ніж рідкісні довгі заняття.',
      'Ранок видався тихим. Сніг лежав рівним шаром, і у дворі було чути, як рипить чиєсь кроки десь за рогом.',
      'Швидкість друку зростає не від поспіху, а від звички не дивитися на клавіші. Спочатку буде повільніше, зате потім руки запам’ятають рухи самі.',
      'Будь-яке велике завдання розбивається на маленькі. Якщо незрозуміло, з чого почати, почніть із того, що забере п’ять хвилин.',
      'Книжка лежала на столі третій тиждень. Він відкривав її щовечора, читав півсторінки й знову відкладав, обіцяючи собі повернутися завтра.',
      'Вода в річці була прозорою до самого дна. Було видно кожен камінь, а дрібні рибки стояли в тіні під мостом, майже не рухаючись.',
      'Правильна постава важливіша за швидкість. Тримайте спину прямо, лікті близько до тіла, а зап’ястя не кладіть на стіл — так руки втомлюються значно менше.',
      'Він вийшов із дому рано, коли місто ще спало. Вулиці були порожні, лише двірник мів тротуар, а десь далеко гудів перший трамвай.'
    ],
    ru: [
      'Хорошая привычка приходит не сразу, но остаётся надолго. Начните с малого: несколько минут в день дают больше, чем редкие долгие занятия.',
      'Утро выдалось тихим. Снег лежал ровным слоем, и во дворе было слышно, как скрипят чужие шаги где-то за поворотом.',
      'Скорость печати растёт не от спешки, а от привычки не смотреть на клавиши. Сначала будет медленнее, зато потом руки запомнят движения сами.',
      'Любая большая задача разбивается на маленькие. Если непонятно, с чего начать, начните с того, что займёт пять минут.',
      'Книга лежала на столе третью неделю. Он открывал её каждый вечер, читал полстраницы и снова откладывал, обещая себе вернуться завтра.',
      'Вода в реке была прозрачной до самого дна. Видно было каждый камень, и мелкие рыбы стояли в тени под мостом, почти не двигаясь.',
      'Правильная осанка важнее скорости. Держите спину прямо, локти близко к телу, а запястья не кладите на стол — так руки устают гораздо меньше.',
      'Он вышел из дома рано, когда город ещё спал. Улицы были пустыми, только дворник мёл тротуар да где-то далеко гудел первый трамвай.'
    ],
    en: [
      'The quick brown fox jumps over the lazy dog while the morning light spreads slowly across the empty street below.',
      'Typing well is less about speed and more about rhythm. Keep your hands steady and let the words come one after another.',
      'She opened the window and listened. Somewhere far away a train was passing, and the sound faded into the quiet evening air.',
      'Small habits build large results. Practice a little every day and the progress will show up before you expect it to.',
      'The old library smelled of paper and dust. Rows of books stood in silence, waiting for someone to take them off the shelf.'
    ],
    es: [
      'Una buena costumbre no llega de golpe, pero se queda para siempre. Empieza con poco: unos minutos al día dan más que sesiones largas y esporádicas.',
      'La mañana amaneció tranquila. La nieve cubría el suelo de manera uniforme, y en el patio se oían pasos ajenos crujiendo a lo lejos, cerca de la esquina.',
      'La velocidad al escribir no crece por la prisa, sino por el hábito de no mirar el teclado. Al principio será más lento, pero luego las manos recordarán los movimientos solas.',
      'Cualquier tarea grande se puede dividir en otras más pequeñas. Si no sabes por dónde empezar, empieza por lo que te lleve solo cinco minutos.',
      'El libro llevaba tres semanas sobre la mesa. Cada noche lo abría, leía media página y volvía a dejarlo, prometiéndose volver al día siguiente.'
    ],
    code: [
      'function sum(a, b) { return a + b; }',
      'const items = list.filter(x => x.active).map(x => x.id);',
      'if (!data || data.length === 0) { throw new Error("empty"); }',
      'for (let i = 0; i < arr.length; i++) { total += arr[i].price; }',
      'export default async function load(url) { return fetch(url); }'
    ]
  };

  var NUMBERS_BY_LANG = {
    uk: [
      '4102 8375 1946 2058 7314 6829 3170 5493 8261 0947',
      '12,5 + 47,8 = 60,3, а 199 / 4 = 49,75 із залишком 3',
      '+380 (44) 123-45-67, індекс 01001, рахунок UA213223130000026007233566001'
    ],
    ru: [
      '4102 8375 1946 2058 7314 6829 3170 5493 8261 0947',
      '12.5 + 47.8 = 60.3, а 199 / 4 = 49.75 при остатке 3',
      '+7 (495) 123-45-67, индекс 101000, счёт 40817810099910004312'
    ],
    en: [
      '4102 8375 1946 2058 7314 6829 3170 5493 8261 0947',
      '12.5 + 47.8 = 60.3, and 199 / 4 = 49.75 remainder 3',
      '+1 (212) 555-0147, ZIP 10001, account 0123456789012345'
    ],
    es: [
      '4102 8375 1946 2058 7314 6829 3170 5493 8261 0947',
      '12,5 + 47,8 = 60,3, y 199 / 4 = 49,75 con resto 3',
      '+34 912 345 678, código postal 28013, cuenta ES9121000418450200051332'
    ]
  };

  var textEl    = document.getElementById('tt-text');
  var inputEl   = document.getElementById('tt-input');
  var statsEl   = document.getElementById('tt-stats');
  var resultEl  = document.getElementById('tt-result');
  var selLang   = document.getElementById('tt-lang');
  var selTime   = document.getElementById('tt-time');
  var btnRestart = document.getElementById('tt-restart');
  var hintEl    = document.getElementById('tt-hint');
  var toast     = document.getElementById('toast');

  var target = '';
  var started = 0;
  var finished = false;
  var timer = null;
  var limit = 60;
  var errorsTotal = 0;     // сколько раз ошибся за заход, даже если исправил
  var wrongNow = 0;

  // ---------- подготовка ----------
  function pick() {
    var val = selLang.value;
    if (val === 'numbers') {
      var npool = NUMBERS_BY_LANG[L_TT] || NUMBERS_BY_LANG.ru;
      return npool[Math.floor(Math.random() * npool.length)];
    }
    var pool = TEXTS[val] || TEXTS[L_TT] || TEXTS.ru;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function reset() {
    clearInterval(timer);
    timer = null;
    started = 0;
    finished = false;
    errorsTotal = 0;
    wrongNow = 0;
    limit = parseInt(selTime.value, 10) || 0;
    target = pick();
    inputEl.value = '';
    inputEl.disabled = false;
    resultEl.classList.remove('show');
    render();
    updateStats();
    hintEl.textContent = limit ? t_tt('hintLimited')(limit) : t_tt('hintUnlimited');
    inputEl.focus();
  }

  // ---------- отрисовка текста ----------
  function render() {
    var typed = inputEl.value;
    var html = '';
    wrongNow = 0;

    for (var i = 0; i < target.length; i++) {
      var ch = target[i];
      var cls = '';
      if (i < typed.length) {
        if (typed[i] === ch) cls = 'ok';
        else { cls = 'bad'; wrongNow++; }
      } else if (i === typed.length) {
        cls = 'cur';
      }
      var vis = ch === ' ' ? '&nbsp;' : esc(ch);
      html += '<span class="' + cls + '">' + vis + '</span>';
    }
    textEl.innerHTML = html;

    // подкручиваем прокрутку к текущему символу, чтобы не терять место
    var cur = textEl.querySelector('.cur');
    if (cur && cur.offsetTop > textEl.clientHeight * 0.6) {
      textEl.scrollTop = cur.offsetTop - textEl.clientHeight * 0.5;
    }
  }

  // ---------- ввод ----------
  inputEl.addEventListener('input', function () {
    if (finished) return;

    if (!started) {
      started = Date.now();
      timer = setInterval(tick, 200);
    }

    var typed = inputEl.value;
    // не даём печатать дальше конца текста
    if (typed.length > target.length) {
      inputEl.value = typed.slice(0, target.length);
    }

    render();
    updateStats();

    if (inputEl.value.length >= target.length) finish();
  });

  // считаем ошибки по факту нажатия: если человек ошибся и стёр,
  // это всё равно была ошибка — точность должна её учитывать
  inputEl.addEventListener('keydown', function (e) {
    if (finished || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length !== 1) return;
    var pos = inputEl.selectionStart;
    if (pos < target.length && e.key !== target[pos]) errorsTotal++;
  });

  function tick() {
    if (!started || finished) return;
    if (limit && (Date.now() - started) / 1000 >= limit) { finish(); return; }
    updateStats();
  }

  // ---------- метрики ----------
  function stats() {
    var typed = inputEl.value;
    var secs = started ? (Date.now() - started) / 1000 : 0;
    var mins = secs / 60;

    var correct = 0;
    for (var i = 0; i < typed.length; i++) if (typed[i] === target[i]) correct++;

    // знаки в минуту; слова — те же знаки, делённые на пять
    var gross = mins > 0 ? typed.length / mins : 0;
    var net = mins > 0 ? correct / mins : 0;
    var attempts = typed.length + errorsTotal;
    var acc = attempts > 0 ? (typed.length - wrongNow) / attempts * 100 : 100;

    return {
      secs: secs, typed: typed.length, correct: correct,
      gross: Math.round(gross), net: Math.max(0, Math.round(net)),
      grossWpm: Math.max(0, Math.round(gross / 5)),
      wpm: Math.max(0, Math.round(net / 5)),
      acc: Math.max(0, Math.min(100, Math.round(acc))),
      errors: errorsTotal
    };
  }

  // главная метрика в живых цифрах: cpm на ru-странице, wpm на en/es
  function mainMetric(s) { return (L_TT === 'ru' || L_TT === 'uk') ? s.net : s.wpm; }
  function mainMetricGross(s) { return (L_TT === 'ru' || L_TT === 'uk') ? s.gross : s.grossWpm; }
  function secondaryMetric(s) { return (L_TT === 'ru' || L_TT === 'uk') ? s.wpm : s.net; }

  function updateStats() {
    var s = stats();
    var left = limit ? Math.max(0, limit - s.secs) : s.secs;
    statsEl.innerHTML =
      stat(mainMetric(s), t_tt('mainUnit'), t_tt('mainSub')) +
      stat(s.acc + ' %', t_tt('accLabel'), s.errors ? t_tt('errorsN')(s.errors) : t_tt('noErrors')) +
      stat(Math.round(left) + t_tt('seconds'), limit ? t_tt('timeLeft') : t_tt('timeElapsed'), '') +
      stat(s.typed + ' / ' + target.length, t_tt('charsLabel'), '');
  }

  function stat(v, label, note) {
    return '<div class="tt-stat"><b>' + v + '</b><span>' + label + '</span>' +
      (note ? '<i>' + note + '</i>' : '') + '</div>';
  }

  // ---------- финал ----------
  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(timer);
    inputEl.disabled = true;

    var s = stats();
    resultEl.innerHTML =
      '<div class="tt-res-main">' +
        '<div class="tt-res-num">' + mainMetric(s) + '</div>' +
        '<div class="tt-res-lbl">' + t_tt('resMainUnit') + '<br><span>' + level(mainMetric(s)) + '</span></div>' +
      '</div>' +
      '<div class="tt-res-rows">' +
        resRow(t_tt('resAccuracy'), s.acc + ' %') +
        resRow(t_tt('resErrorsMade'), String(s.errors)) +
        resRow(t_tt('resGross'), mainMetricGross(s) + t_tt('resGrossUnit')) +
        resRow(t_tt('resSecondaryLabel'), secondaryMetric(s) + t_tt('resSecondaryUnit') + ' <span class="tt-dim">' + t_tt('resSecondaryNote') + '</span>') +
        resRow(t_tt('resCorrect'), s.correct + ' ' + (((L_TT === 'ru' || L_TT === 'uk') ? 'из' : (L_TT === 'uk' ? 'з' : (L_TT === 'es' ? 'de' : 'of')))) + ' ' + s.typed) +
        resRow(t_tt('resTime'), Math.round(s.secs) + t_tt('seconds')) +
      '</div>' +
      '<div class="tt-res-note">' + advice(s) + '</div>' +
      '<button class="btn-action tt-again" type="button">' + t_tt('again') + '</button>';

    resultEl.classList.add('show');
    resultEl.querySelector('.tt-again').addEventListener('click', reset);
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function resRow(k, v) {
    return '<div class="tt-res-row"><span>' + k + '</span><b>' + v + '</b></div>';
  }

  // пороги уровня заданы в единицах ГЛАВНОЙ метрики (cpm на ru, wpm на en/es);
  // n < 100 cpm / n < 20 wpm — начальный уровень, и т.д.
  function level(n) {
    var t = (L_TT === 'ru' || L_TT === 'uk') ? [100, 150, 200, 300, 400] : [20, 30, 40, 60, 80];
    var lv = t_tt('levels');
    if (n < t[0]) return lv[0];
    if (n < t[1]) return lv[1];
    if (n < t[2]) return lv[2];
    if (n < t[3]) return lv[3];
    if (n < t[4]) return lv[4];
    return lv[5];
  }

  // Совет по слабому месту, а не общая похвала: точность важнее скорости,
  // потому что исправление ошибки стоит дороже, чем медленный набор.
  function advice(s) {
    var fastThreshold = (L_TT === 'ru' || L_TT === 'uk') ? 300 : 60;
    var okThreshold = (L_TT === 'ru' || L_TT === 'uk') ? 200 : 40;
    var main = mainMetric(s);
    if (s.acc < 90) return t_tt('adviceLowAcc');
    if (s.acc >= 97 && main < okThreshold) return t_tt('adviceHighAcc');
    if (main >= fastThreshold) return t_tt('adviceFast');
    return t_tt('adviceSteady');
  }

  // ---------- события ----------
  selLang.addEventListener('change', reset);
  selTime.addEventListener('change', reset);
  btnRestart.addEventListener('click', reset);
  textEl.addEventListener('click', function () { if (!finished) inputEl.focus(); });

  // Tab не должен уводить фокус из поля посреди набора
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') e.preventDefault();
  });

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  reset();
})();
