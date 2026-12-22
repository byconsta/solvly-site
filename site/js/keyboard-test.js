// ============================================================
// Проверка клавиатуры.
//
// Раскладку строим по КОДАМ клавиш (event.code), а не по символам:
// code — это физическое положение клавиши, оно одинаково и в русской, и
// в английской раскладке. По event.key одна и та же клавиша давала бы то
// «ф», то «a», и подсветка ломалась бы при переключении языка.
//
// Отдельная забота — клавиши, которые браузер перехватывает раньше нас:
// Tab уводит фокус, F-ряд открывает меню браузера, Esc выходит из
// полноэкранного режима. Мы гасим действие по умолчанию для всего, кроме
// сочетаний с Ctrl/Alt/Cmd — иначе человек не сможет ни обновить страницу,
// ни закрыть вкладку, а это уже вредительство.
// ============================================================

(function () {
  'use strict';

  var L_KB = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_KB = {
    ru: {
      trap: 'Перехватывать служебные клавиши',
      reset: 'Сбросить',
      last: 'Последнее нажатие',
      pressAny: 'Нажмите любую клавишу',
      notInLayout: 'нет на схеме',
      held: 'удержание',
      spaceKey: 'пробел',
      keyCode: 'Код клавиши',
      character: 'Символ',
      modifiers: 'Модификаторы',
      none: 'нет',
      of: 'из',
      keysTested: 'клавиш проверено',
      pressesTotal: 'нажатий всего',
      remaining: 'осталось',
      notPressedYet: 'Ещё не нажимали:',
      allDone: 'Все клавиши на схеме отработали. Если какая-то из них печатает не тот символ — дело не в железе, а в раскладке.',
      hintOn: 'Служебные клавиши перехватываются: Tab не уводит фокус, F-ряд не открывает меню браузера. Сочетания с Ctrl, Alt и Cmd работают как обычно — иначе вы не смогли бы уйти со страницы.',
      hintOff: 'Перехват выключен: Tab, F-ряд и Esc сработают как обычно и могут не отметиться на схеме.',
    },
    en: {
      trap: 'Capture system keys',
      reset: 'Reset',
      last: 'Last key pressed',
      pressAny: 'Press any key',
      notInLayout: 'not in layout',
      held: 'held',
      spaceKey: 'space',
      keyCode: 'Key code',
      character: 'Character',
      modifiers: 'Modifiers',
      none: 'none',
      of: 'of',
      keysTested: 'keys tested',
      pressesTotal: 'total presses',
      remaining: 'left',
      notPressedYet: 'Not pressed yet:',
      allDone: "Every key on the layout has responded. If one of them types the wrong character, that's a layout setting, not a hardware fault.",
      hintOn: 'System keys are captured: Tab won\'t move focus away, the F-row won\'t open the browser menu. Combinations with Ctrl, Alt, and Cmd still work normally — otherwise you wouldn\'t be able to leave the page.',
      hintOff: "Capture is off: Tab, the F-row, and Esc will behave normally and may not register on the layout.",
    },
    es: {
      trap: 'Interceptar teclas del sistema',
      reset: 'Reiniciar',
      last: 'Última pulsación',
      pressAny: 'Pulsa cualquier tecla',
      notInLayout: 'no está en el esquema',
      held: 'mantenida',
      spaceKey: 'espacio',
      keyCode: 'Código de tecla',
      character: 'Carácter',
      modifiers: 'Modificadores',
      none: 'ninguno',
      of: 'de',
      keysTested: 'teclas probadas',
      pressesTotal: 'pulsaciones totales',
      remaining: 'restantes',
      notPressedYet: 'Aún sin pulsar:',
      allDone: 'Todas las teclas del esquema han respondido. Si alguna escribe un carácter distinto, no es el hardware — es la distribución del teclado.',
      hintOn: 'Las teclas del sistema se interceptan: Tab no mueve el foco, la fila F no abre el menú del navegador. Las combinaciones con Ctrl, Alt y Cmd siguen funcionando con normalidad — si no, no podrías salir de la página.',
      hintOff: 'La intercepción está desactivada: Tab, la fila F y Esc funcionarán con normalidad y puede que no se marquen en el esquema.',
    },
    uk: {
      trap: 'Перехоплювати службові клавіші',
      reset: 'Скинути',
      last: 'Останнє натискання',
      pressAny: 'Натисніть будь-яку клавішу',
      notInLayout: 'немає на схемі',
      held: 'утримання',
      spaceKey: 'пропуск',
      keyCode: 'Код клавіші',
      character: 'Символ',
      modifiers: 'Модифікатори',
      none: 'немає',
      of: 'з',
      keysTested: 'клавіш перевірено',
      pressesTotal: 'натискань усього',
      remaining: 'залишилось',
      notPressedYet: 'Ще не натискали:',
      allDone: 'Усі клавіші на схемі відпрацювали. Якщо якась із них друкує не той символ — справа не в залізі, а в розкладці.',
      hintOn: 'Службові клавіші перехоплюються: Tab не відводить фокус, F-ряд не відкриває меню браузера. Поєднання з Ctrl, Alt і Cmd працюють як зазвичай — інакше ви не змогли б піти зі сторінки.',
      hintOff: 'Перехоплення вимкнено: Tab, F-ряд і Esc спрацюють як зазвичай і можуть не позначитися на схемі.',
    },
  };
  function t_kb(key) {
    var dict = T_KB[L_KB] || T_KB.ru;
    var v = dict[key];
    return v !== undefined ? v : T_KB.ru[key];
  }

  // Раскладка: [code, подпись, ширина в условных единицах].
  // На ru-странице клавиши подписаны русской и латинской буквой сразу
  // («Й Q»), потому что схема одна и та же для обеих раскладок — это
  // полезно именно ru-пользователю, переключающему язык ввода. На en/es
  // страницах показывать русскую букву было бы не к месту, поэтому там
  // подпись только латинская — как физически напечатано на большинстве
  // клавиатур, которыми пользуются англо- и испаноязычные читатели.
  var ROWS_RU = [
    [
      ['Escape','Esc',1], ['F1','F1',1], ['F2','F2',1], ['F3','F3',1], ['F4','F4',1],
      ['F5','F5',1], ['F6','F6',1], ['F7','F7',1], ['F8','F8',1],
      ['F9','F9',1], ['F10','F10',1], ['F11','F11',1], ['F12','F12',1]
    ],
    [
      ['Backquote','ё `',1], ['Digit1','1',1], ['Digit2','2',1], ['Digit3','3',1],
      ['Digit4','4',1], ['Digit5','5',1], ['Digit6','6',1], ['Digit7','7',1],
      ['Digit8','8',1], ['Digit9','9',1], ['Digit0','0',1], ['Minus','-',1],
      ['Equal','=',1], ['Backspace','Backspace',2]
    ],
    [
      ['Tab','Tab',1.5], ['KeyQ','Й Q',1], ['KeyW','Ц W',1], ['KeyE','У E',1],
      ['KeyR','К R',1], ['KeyT','Е T',1], ['KeyY','Н Y',1], ['KeyU','Г U',1],
      ['KeyI','Ш I',1], ['KeyO','Щ O',1], ['KeyP','З P',1], ['BracketLeft','Х [',1],
      ['BracketRight','Ъ ]',1], ['Backslash','\\ Ё',1.5]
    ],
    [
      ['CapsLock','Caps',1.75], ['KeyA','Ф A',1], ['KeyS','Ы S',1], ['KeyD','В D',1],
      ['KeyF','А F',1], ['KeyG','П G',1], ['KeyH','Р H',1], ['KeyJ','О J',1],
      ['KeyK','Л K',1], ['KeyL','Д L',1], ['Semicolon','Ж ;',1], ['Quote','Э \'',1],
      ['Enter','Enter',2.25]
    ],
    [
      ['ShiftLeft','Shift',2.25], ['KeyZ','Я Z',1], ['KeyX','Ч X',1], ['KeyC','С C',1],
      ['KeyV','М V',1], ['KeyB','И B',1], ['KeyN','Т N',1], ['KeyM','Ь M',1],
      ['Comma','Б ,',1], ['Period','Ю .',1], ['Slash','. /',1], ['ShiftRight','Shift',2.75]
    ],
    [
      ['ControlLeft','Ctrl',1.25], ['MetaLeft','Win',1.25], ['AltLeft','Alt',1.25],
      ['Space','Пробел',6.25], ['AltRight','Alt',1.25], ['MetaRight','Win',1.25],
      ['ContextMenu','Menu',1.25], ['ControlRight','Ctrl',1.25]
    ]
  ];

  // Вариант для en/es: те же физические коды, только латинские подписи
  // и локализованное слово на клавише пробела.
  function buildOtherRows(spaceLabel) {
    return [
      [
        ['Escape','Esc',1], ['F1','F1',1], ['F2','F2',1], ['F3','F3',1], ['F4','F4',1],
        ['F5','F5',1], ['F6','F6',1], ['F7','F7',1], ['F8','F8',1],
        ['F9','F9',1], ['F10','F10',1], ['F11','F11',1], ['F12','F12',1]
      ],
      [
        ['Backquote','`',1], ['Digit1','1',1], ['Digit2','2',1], ['Digit3','3',1],
        ['Digit4','4',1], ['Digit5','5',1], ['Digit6','6',1], ['Digit7','7',1],
        ['Digit8','8',1], ['Digit9','9',1], ['Digit0','0',1], ['Minus','-',1],
        ['Equal','=',1], ['Backspace','Backspace',2]
      ],
      [
        ['Tab','Tab',1.5], ['KeyQ','Q',1], ['KeyW','W',1], ['KeyE','E',1],
        ['KeyR','R',1], ['KeyT','T',1], ['KeyY','Y',1], ['KeyU','U',1],
        ['KeyI','I',1], ['KeyO','O',1], ['KeyP','P',1], ['BracketLeft','[',1],
        ['BracketRight',']',1], ['Backslash','\\',1.5]
      ],
      [
        ['CapsLock','Caps',1.75], ['KeyA','A',1], ['KeyS','S',1], ['KeyD','D',1],
        ['KeyF','F',1], ['KeyG','G',1], ['KeyH','H',1], ['KeyJ','J',1],
        ['KeyK','K',1], ['KeyL','L',1], ['Semicolon',';',1], ['Quote','\'',1],
        ['Enter','Enter',2.25]
      ],
      [
        ['ShiftLeft','Shift',2.25], ['KeyZ','Z',1], ['KeyX','X',1], ['KeyC','C',1],
        ['KeyV','V',1], ['KeyB','B',1], ['KeyN','N',1], ['KeyM','M',1],
        ['Comma',',',1], ['Period','.',1], ['Slash','/',1], ['ShiftRight','Shift',2.75]
      ],
      [
        ['ControlLeft','Ctrl',1.25], ['MetaLeft','Win',1.25], ['AltLeft','Alt',1.25],
        ['Space',spaceLabel,6.25], ['AltRight','Alt',1.25], ['MetaRight','Win',1.25],
        ['ContextMenu','Menu',1.25], ['ControlRight','Ctrl',1.25]
      ]
    ];
  }

  // Українська розкладка: ті самі фізичні коди, інші підписи на кількох клавішах
  var UK_MAP = { Backquote: '\u2019 `', BracketRight: '\u0407 ]', Backslash: '\\ \u0490', KeyS: '\u0406 S', Quote: '\u0404 \'', Space: '\u041f\u0440\u043e\u043f\u0443\u0441\u043a' };
  var ROWS_UK = ROWS_RU.map(function (row) {
    return row.map(function (k) { return UK_MAP[k[0]] ? [k[0], UK_MAP[k[0]], k[2]] : k; });
  });

  var ROWS = L_KB === 'ru' ? ROWS_RU : (L_KB === 'uk' ? ROWS_UK : buildOtherRows(L_KB === 'es' ? 'Espacio' : 'Space'));

  var NAV = [
    [['PrintScreen','PrtSc',1], ['ScrollLock','ScrLk',1], ['Pause','Pause',1]],
    [['Insert','Ins',1], ['Home','Home',1], ['PageUp','PgUp',1]],
    [['Delete','Del',1], ['End','End',1], ['PageDown','PgDn',1]],
    [],
    [['','',1], ['ArrowUp','↑',1], ['','',1]],
    [['ArrowLeft','←',1], ['ArrowDown','↓',1], ['ArrowRight','→',1]]
  ];

  var NUMPAD = [
    [['NumLock','Num',1], ['NumpadDivide','/',1], ['NumpadMultiply','*',1], ['NumpadSubtract','-',1]],
    [['Numpad7','7',1], ['Numpad8','8',1], ['Numpad9','9',1], ['NumpadAdd','+',1]],
    [['Numpad4','4',1], ['Numpad5','5',1], ['Numpad6','6',1], ['','',1]],
    [['Numpad1','1',1], ['Numpad2','2',1], ['Numpad3','3',1], ['NumpadEnter','Ent',1]],
    [['Numpad0','0',2], ['NumpadDecimal','.',1], ['','',1]]
  ];

  var mainEl   = document.getElementById('kb-main');
  var navEl    = document.getElementById('kb-nav');
  var padEl    = document.getElementById('kb-numpad');
  var statsEl  = document.getElementById('kb-stats');
  var lastEl   = document.getElementById('kb-last');
  var listEl   = document.getElementById('kb-untested');
  var btnReset = document.getElementById('kb-reset');
  var chkTrap  = document.getElementById('kb-trap');
  var hintEl   = document.getElementById('kb-hint');
  var toast    = document.getElementById('toast');

  var pressed = {};      // code -> сколько раз нажата
  var total = 0;
  var keyEls = {};

  // ---------- построение ----------
  function build(container, rows, cls) {
    container.innerHTML = '';
    rows.forEach(function (row) {
      var r = document.createElement('div');
      r.className = 'kb-row';
      if (!row.length) { r.className += ' kb-gap'; container.appendChild(r); return; }
      row.forEach(function (k) {
        var code = k[0], label = k[1], w = k[2];
        var el = document.createElement('div');
        if (!code) { el.className = 'kb-key kb-blank'; el.style.flexGrow = w; r.appendChild(el); return; }
        el.className = 'kb-key' + (cls ? ' ' + cls : '');
        el.style.flexGrow = w;
        el.dataset.code = code;
        el.innerHTML = '<span>' + label + '</span>';
        keyEls[code] = keyEls[code] || [];
        keyEls[code].push(el);
        r.appendChild(el);
      });
      container.appendChild(r);
    });
  }

  // ---------- обработка нажатий ----------
  document.addEventListener('keydown', function (e) {
    // Сочетания с модификаторами не трогаем: иначе человек не сможет
    // обновить страницу, закрыть вкладку или скопировать текст.
    var isCombo = (e.ctrlKey || e.metaKey || e.altKey) && e.key.length === 1;
    if (chkTrap.checked && !isCombo) {
      e.preventDefault();
    }
    mark(e, true);
  });

  document.addEventListener('keyup', function (e) { mark(e, false); });

  // Если человек ушёл с вкладки с зажатой клавишей, keyup не придёт
  // и клавиша навсегда останется «залипшей» — снимаем подсветку сами.
  window.addEventListener('blur', function () {
    document.querySelectorAll('.kb-key.is-down').forEach(function (el) {
      el.classList.remove('is-down');
    });
  });

  function mark(e, down) {
    var code = e.code;
    if (!code) return;

    var els = keyEls[code];
    if (els) {
      els.forEach(function (el) {
        el.classList.toggle('is-down', down);
        if (down) el.classList.add('is-ok');
      });
    }

    if (down && !e.repeat) {
      pressed[code] = (pressed[code] || 0) + 1;
      total++;
      updateStats();
      updateLast(e, els ? null : t_kb('notInLayout'));
    } else if (down) {
      updateLast(e, t_kb('held'));
    }
  }

  function updateLast(e, note) {
    var key = e.key === ' ' ? t_kb('spaceKey') : e.key;
    lastEl.innerHTML =
      '<div class="kb-last-row"><span>' + t_kb('keyCode') + '</span><b>' + esc(e.code || '—') + '</b></div>' +
      '<div class="kb-last-row"><span>' + t_kb('character') + '</span><b>' + esc(key || '—') + '</b></div>' +
      '<div class="kb-last-row"><span>' + t_kb('modifiers') + '</span><b>' +
        ([e.ctrlKey && 'Ctrl', e.shiftKey && 'Shift', e.altKey && 'Alt', e.metaKey && 'Win/Cmd']
          .filter(Boolean).join(' + ') || t_kb('none')) + '</b></div>' +
      (note ? '<div class="kb-last-note">' + esc(note) + '</div>' : '');
  }

  function updateStats() {
    var known = Object.keys(keyEls).length;
    var done = Object.keys(pressed).filter(function (c) { return keyEls[c]; }).length;
    statsEl.innerHTML =
      '<div class="kb-stat"><b>' + done + ' ' + t_kb('of') + ' ' + known + '</b><span>' + t_kb('keysTested') + '</span></div>' +
      '<div class="kb-stat"><b>' + total + '</b><span>' + t_kb('pressesTotal') + '</span></div>' +
      '<div class="kb-stat"><b>' + (known - done) + '</b><span>' + t_kb('remaining') + '</span></div>';

    // список непроверенных — чтобы не искать глазами по схеме
    var left = Object.keys(keyEls).filter(function (c) { return !pressed[c]; });
    if (!left.length) {
      listEl.innerHTML = '<div class="kb-done">' + t_kb('allDone') + '</div>';
    } else if (left.length <= 24) {
      listEl.innerHTML = '<div class="kb-left-t">' + t_kb('notPressedYet') + '</div>' +
        '<div class="kb-left">' + left.map(function (c) {
          var lbl = keyEls[c][0].textContent;
          return '<span>' + esc(lbl) + '</span>';
        }).join('') + '</div>';
    } else {
      listEl.innerHTML = '';
    }
  }

  // ---------- сброс ----------
  btnReset.addEventListener('click', function () {
    pressed = {}; total = 0;
    Object.keys(keyEls).forEach(function (c) {
      keyEls[c].forEach(function (el) { el.classList.remove('is-ok', 'is-down'); });
    });
    lastEl.innerHTML = '<div class="kb-last-empty">' + t_kb('pressAny') + '</div>';
    updateStats();
  });

  chkTrap.addEventListener('change', function () {
    hintEl.textContent = chkTrap.checked ? t_kb('hintOn') : t_kb('hintOff');
  });

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  build(mainEl, ROWS, '');
  build(navEl, NAV, 'kb-small');
  build(padEl, NUMPAD, 'kb-small');
  updateStats();
  chkTrap.dispatchEvent(new Event('change'));
})();
