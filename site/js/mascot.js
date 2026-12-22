/*
 * Mascot — талисман, который следит за курсором и реагирует на клик.
 *
 * Это порт на чистый JS (без React/npm) компонента page-mascot
 * https://github.com/nilbuild/page-mascot
 * MIT License, (c) Kamran Ahmed. Логика (секторы, мёртвая зона, реакции,
 * "головокружение" после частых кликов) сохранена как в оригинале.
 *
 * Спрайты: два файла-сетки 3x3 (directions + reactions), см. инструкцию.
 *
 * Использование (автоматически):
 *   <div data-mascot
 *        data-directions="/img/mascots/crt-directions.webp"
 *        data-reactions="/img/mascots/crt-reactions.webp"
 *        data-size="120"></div>
 *
 * Или из JS:
 *   SolvlyMascot.mount(document.getElementById('box'), { directions: '...', reactions: '...', size: 120 });
 */
(function () {
  'use strict';

  var DIRECTIONS = ['up-left', 'up', 'up-right', 'left', 'center', 'right', 'down-left', 'down', 'down-right'];
  var REACTIONS = ['blink', 'heart', 'sparkle', 'surprised', 'wink', 'bashful', 'sleepy', 'dizzy', 'delighted'];
  // По часовой стрелке, начиная справа (atan2, ось Y вниз).
  var CLOCKWISE = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];
  var SECTOR = (Math.PI * 2) / CLOCKWISE.length;
  var HYSTERESIS = 0.12;
  var DEAD_ZONE = 70;
  var PAYOFFS = ['heart', 'sparkle', 'delighted'];
  var BOOP_PAYOFF = 120;
  var BOOP_END = 560;
  var SQUASH_MS = 420;
  var DIZZY_AFTER = 4;
  var DIZZY_WINDOW = 1600;
  var DIZZY_END = 1100;
  var SQUASH = [
    { transform: 'scale(1, 1)', easing: 'ease-in' },
    { transform: 'scale(1.10, 0.86)', offset: 0.18, easing: 'ease-out' },
    { transform: 'scale(0.95, 1.08)', offset: 0.45, easing: 'ease-in-out' },
    { transform: 'scale(1.03, 0.97)', offset: 0.72, easing: 'ease-in-out' },
    { transform: 'scale(1, 1)' }
  ];

  var LABELS = {
    ru: 'Погладить талисман',
    en: 'Boop the mascot',
    es: 'Toca a la mascota',
    uk: 'Погладити талісман'
  };

  function lang() {
    return (typeof SOLVLY_LANG !== 'undefined' && LABELS[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  }

  function cellPos(index) {
    return (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%';
  }

  function wrap(angle) {
    return Math.atan2(Math.sin(angle), Math.cos(angle));
  }

  function layer(url) {
    var s = document.createElement('span');
    var st = s.style;
    st.position = 'absolute';
    st.top = st.right = st.bottom = st.left = '0';
    st.backgroundSize = '300% 300%';
    st.backgroundRepeat = 'no-repeat';
    st.backgroundImage = 'url("' + url + '")';
    return s;
  }

  function mount(host, opts) {
    if (!host || !opts || !opts.directions || !opts.reactions) return null;
    var size = opts.size || 140;

    var button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', opts.label || LABELS[lang()]);
    var bs = button.style;
    bs.position = 'relative';
    bs.display = 'block';
    bs.flexShrink = '0';
    bs.width = size + 'px';
    bs.height = size + 'px';
    bs.padding = '0';
    bs.border = '0';
    bs.background = 'transparent';
    bs.webkitAppearance = 'none';
    bs.appearance = 'none';
    bs.cursor = 'pointer';
    bs.userSelect = 'none';
    bs.webkitTapHighlightColor = 'transparent';

    var squash = document.createElement('span');
    squash.style.position = 'relative';
    squash.style.display = 'block';
    squash.style.width = '100%';
    squash.style.height = '100%';
    squash.style.transformOrigin = '50% 78%';

    var dirLayer = layer(opts.directions);
    var reactLayer = layer(opts.reactions);
    dirLayer.style.backgroundPosition = cellPos(DIRECTIONS.indexOf('center'));
    reactLayer.style.backgroundPosition = cellPos(0);
    reactLayer.style.opacity = '0';

    squash.appendChild(dirLayer);
    squash.appendChild(reactLayer);
    button.appendChild(squash);
    host.appendChild(button);

    // Прогрев спрайтов, чтобы первая реакция не мигала.
    new Image().src = opts.directions;
    new Image().src = opts.reactions;

    var direction = 'center';
    var reaction = null;
    var timers = [];
    var boops = { count: 0, at: 0 };

    function render() {
      dirLayer.style.backgroundPosition = cellPos(DIRECTIONS.indexOf(direction));
      reactLayer.style.backgroundPosition = cellPos(REACTIONS.indexOf(reaction || 'blink'));
      dirLayer.style.opacity = reaction ? '0' : '1';
      reactLayer.style.opacity = reaction ? '1' : '0';
    }

    function setDirection(d) {
      if (d === direction) return;
      direction = d;
      render();
    }

    function setReaction(r) {
      reaction = r;
      render();
    }

    // Слежение за курсором — только там, где есть мышь/тачпад.
    var tracking = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var sector = -1;
    var pointer = null;

    function aim() {
      if (!pointer || !document.body.contains(button)) return;
      var box = button.getBoundingClientRect();
      var dx = pointer.x - (box.left + box.width / 2);
      var dy = pointer.y - (box.top + box.height / 2);
      if (Math.sqrt(dx * dx + dy * dy) < DEAD_ZONE) {
        sector = -1;
        setDirection('center');
        return;
      }
      var angle = Math.atan2(dy, dx);
      if (sector !== -1 && Math.abs(wrap(angle - sector * SECTOR)) < SECTOR / 2 + HYSTERESIS) {
        return;
      }
      sector = (Math.round(angle / SECTOR) + CLOCKWISE.length) % CLOCKWISE.length;
      setDirection(CLOCKWISE[sector]);
    }

    function onMove(e) {
      pointer = { x: e.clientX, y: e.clientY };
      aim();
    }

    if (tracking) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', aim, { passive: true });
    }

    function clearTimers() {
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      timers = [];
    }

    function later(ms, next) {
      timers.push(setTimeout(function () { setReaction(next); }, ms));
    }

    function boop() {
      clearTimers();
      var now = Date.now();
      boops.count = (now - boops.at < DIZZY_WINDOW) ? boops.count + 1 : 1;
      boops.at = now;

      if (boops.count >= DIZZY_AFTER) {
        boops.count = 0;
        setReaction('dizzy');
        later(DIZZY_END, null);
      } else {
        setReaction('blink');
        later(BOOP_PAYOFF, PAYOFFS[(boops.count - 1) % PAYOFFS.length]);
        later(BOOP_END, null);
      }

      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (squash.animate) squash.animate(SQUASH, { duration: SQUASH_MS, easing: 'linear' });
    }

    button.addEventListener('click', boop);

    return {
      destroy: function () {
        clearTimers();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('scroll', aim);
        button.removeEventListener('click', boop);
        if (button.parentNode) button.parentNode.removeChild(button);
      }
    };
  }

  // Монтируем только если оба спрайта реально загрузились — иначе на странице
  // осталась бы пустая кликабельная область (например, пока файлы не залиты).
  function mountWhenReady(host, opts) {
    var left = 2, failed = false;
    function done() {
      if (failed || --left) return;
      mount(host, opts);
    }
    function fail() {
      failed = true;
      if (host.parentNode && host.hasAttribute('data-mascot-corner')) host.parentNode.removeChild(host);
    }
    [opts.directions, opts.reactions].forEach(function (url) {
      var img = new Image();
      img.onload = done;
      img.onerror = fail;
      img.src = url;
    });
  }

  function autoMount() {
    var nodes = document.querySelectorAll('[data-mascot]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute('data-mascot-ready')) continue;
      el.setAttribute('data-mascot-ready', '1');
      var directions = el.getAttribute('data-directions');
      var reactions = el.getAttribute('data-reactions');
      if (!directions || !reactions) continue;
      mountWhenReady(el, {
        directions: directions,
        reactions: reactions,
        size: parseInt(el.getAttribute('data-size'), 10) || 140,
        label: el.getAttribute('data-label') || null
      });
    }
  }

  // Талисман в правом нижнем углу страницы (position: fixed).
  var CORNER_CSS =
    '.sv-mascot-corner{position:fixed;right:10px;bottom:10px;z-index:8000;' +
    'pointer-events:none;line-height:0}' +
    '.sv-mascot-corner button{pointer-events:auto}' +
    '@media print{.sv-mascot-corner{display:none}}';

  function corner(opts) {
    if (document.querySelector('.sv-mascot-corner')) return;
    if (!document.getElementById('sv-mascot-css')) {
      var st = document.createElement('style');
      st.id = 'sv-mascot-css';
      st.textContent = CORNER_CSS;
      document.head.appendChild(st);
    }
    var host = document.createElement('div');
    host.className = 'sv-mascot-corner';
    host.setAttribute('data-mascot-corner', '1');
    document.body.appendChild(host);
    // Меньше на телефонах, чтобы не перекрывать контент.
    var size = opts.size || 96;
    if (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) {
      size = Math.round(size * 0.7);
    }
    mountWhenReady(host, { directions: opts.directions, reactions: opts.reactions, size: size, label: opts.label });
  }

  window.SolvlyMascot = { mount: mount, autoMount: autoMount, corner: corner };

  // Режим «угол»: <script src="/js/mascot.js" data-corner="1"> (так его
  // подключает components.js на всех страницах). Спрайты можно переопределить
  // через data-directions / data-reactions / data-size на самом теге script.
  var self = document.currentScript;
  function init() {
    autoMount();
    if (self && self.getAttribute('data-corner')) {
      corner({
        directions: self.getAttribute('data-directions') || '/img/mascots/crt-directions.webp',
        reactions: self.getAttribute('data-reactions') || '/img/mascots/crt-reactions.webp',
        size: parseInt(self.getAttribute('data-size'), 10) || 96
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
