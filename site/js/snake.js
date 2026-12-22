// ============================================================
// Змейка.
//
// Логика отделена от отрисовки: змейка живёт в сетке клеток и двигается
// по тикам, а canvas рисует состояние по кадрам. Так скорость игры не
// зависит от частоты обновления монитора — иначе на экране 144 Гц змейка
// летела бы вдвое быстрее, чем на 60 Гц.
//
// Повороты копятся в ОЧЕРЕДЬ. Если менять направление сразу по нажатию,
// быстрая связка «вверх, вправо» на одном тике съедается: второе нажатие
// затирает первое, и змейка едет не туда. Очередь разбирается по одному
// повороту за тик.
//
// Разворот на 180° запрещён: иначе змейка мгновенно въезжает сама в себя,
// и человек проигрывает от случайного нажатия.
// ============================================================

(function () {
  'use strict';

  var L_SN = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var T_SN = {
    ru: {
      introTitle: 'Змейка',
      introText: 'Стрелки или WASD — движение. Пробел — пауза.',
      introBtn: 'Начать',
      gameOverTitle: 'Игра окончена',
      wallHit: 'Врезались в стену',
      selfHit: 'Врезались в себя',
      scoreLabel: '. Счёт: ',
      bestSuffix: ' — это ваш рекорд!',
      restartBtn: 'Ещё раз',
      winTitle: 'Победа!',
      winText: 'Змейка заполнила всё поле. Такое мало кому удаётся.',
      pauseTitle: 'Пауза',
      pauseText: 'Пробел — продолжить.',
      pauseBtn: 'Продолжить',
    },
    en: {
      introTitle: 'Snake',
      introText: 'Arrow keys or WASD to move. Space to pause.',
      introBtn: 'Start',
      gameOverTitle: 'Game over',
      wallHit: 'You hit the wall',
      selfHit: 'You hit yourself',
      scoreLabel: '. Score: ',
      bestSuffix: " — that's your best!",
      restartBtn: 'Try again',
      winTitle: 'You win!',
      winText: "The snake filled the entire board. Hardly anyone pulls that off.",
      pauseTitle: 'Paused',
      pauseText: 'Space to resume.',
      pauseBtn: 'Resume',
    },
    es: {
      introTitle: 'Snake',
      introText: 'Flechas o WASD para moverte. Espacio para pausar.',
      introBtn: 'Empezar',
      gameOverTitle: 'Fin de la partida',
      wallHit: 'Has chocado con la pared',
      selfHit: 'Has chocado contigo mismo',
      scoreLabel: '. Puntos: ',
      bestSuffix: ' — ¡es tu mejor marca!',
      restartBtn: 'De nuevo',
      winTitle: '¡Victoria!',
      winText: 'La serpiente ha llenado todo el tablero. Muy pocos lo consiguen.',
      pauseTitle: 'Pausa',
      pauseText: 'Espacio para continuar.',
      pauseBtn: 'Continuar',
    },
    uk: {
      introTitle: 'Змійка',
      introText: 'Стрілки або WASD — рух. Пропуск — пауза.',
      introBtn: 'Почати',
      gameOverTitle: 'Гру закінчено',
      wallHit: 'Врізалися в стіну',
      selfHit: 'Врізалися в себе',
      scoreLabel: '. Рахунок: ',
      bestSuffix: ' — це ваш рекорд!',
      restartBtn: 'Ще раз',
      winTitle: 'Перемога!',
      winText: 'Змійка заповнила все поле. Таке мало кому вдається.',
      pauseTitle: 'Пауза',
      pauseText: 'Пропуск — продовжити.',
      pauseBtn: 'Продовжити',
    },
  };
  function t_sn(key) {
    var dict = T_SN[L_SN] || T_SN.ru;
    var v = dict[key];
    return v !== undefined ? v : T_SN.ru[key];
  }

  // ---------- настройки ----------
  var COLS = 20;
  var ROWS = 20;

  var SPEEDS = {
    easy: 160,
    normal: 110,
    hard: 75
  };

  // ---------- DOM ----------
  var canvas = document.getElementById('sn-canvas');
  var ctx = canvas.getContext('2d');

  var scoreEl = document.getElementById('sn-score');
  var bestEl = document.getElementById('sn-best');
  var overlay = document.getElementById('sn-overlay');
  var selSpeed = document.getElementById('sn-speed');
  var chkWalls = document.getElementById('sn-walls');
  var padEl = document.getElementById('sn-pad');

  // ---------- состояние ----------
  var snake;
  var dir;
  var queue;
  var food;
  var score;
  var best;
  var alive;
  var started;
  var paused;
  var tickMs;
  var acc;
  var last;
  var raf;

  // ============================================================
  // РЕКОРД
  // ============================================================

  function loadBest() {
    try {
      return parseInt(
        localStorage.getItem('solvly_snake_best') || '0',
        10
      ) || 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest(value) {
    try {
      localStorage.setItem('solvly_snake_best', String(value));
    } catch (e) {}
  }

  best = loadBest();
  bestEl.textContent = best;

  // ============================================================
  // СОСТОЯНИЕ ИГРЫ
  // ============================================================

  function reset() {
    snake = [
      { x: 9, y: 10 },
      { x: 8, y: 10 },
      { x: 7, y: 10 }
    ];

    dir = {
      x: 1,
      y: 0
    };

    queue = [];

    score = 0;
    alive = true;
    started = false;
    paused = false;

    tickMs = SPEEDS[selSpeed.value] || SPEEDS.normal;

    acc = 0;
    last = 0;

    scoreEl.textContent = '0';

    placeFood();

    showOverlay(
      t_sn('introTitle'),
      t_sn('introText'),
      t_sn('introBtn')
    );

    // Теперь snake уже существует, поэтому draw() безопасен.
    draw();
  }

  // ============================================================
  // ЕДА
  // ============================================================

  function placeFood() {
    var free = [];

    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        var occupied = snake.some(function (s) {
          return s.x === x && s.y === y;
        });

        if (!occupied) {
          free.push({
            x: x,
            y: y
          });
        }
      }
    }

    // Всё поле занято — победа.
    if (!free.length) {
      food = null;
      win();
      return;
    }

    food = free[Math.floor(Math.random() * free.length)];
  }

  // ============================================================
  // ХОД
  // ============================================================

  function step() {

    // Разбираем очередь поворотов по одному за тик.
    while (queue.length) {
      var d = queue.shift();

      // Запрещаем разворот на 180°.
      if (d.x === -dir.x && d.y === -dir.y) {
        continue;
      }

      // Не обрабатываем повторное направление.
      if (d.x === dir.x && d.y === dir.y) {
        continue;
      }

      dir = d;
      break;
    }

    var head = {
      x: snake[0].x + dir.x,
      y: snake[0].y + dir.y
    };

    // ---------- стены ----------
    if (chkWalls.checked) {

      // Сквозь стены.
      head.x = (head.x + COLS) % COLS;
      head.y = (head.y + ROWS) % ROWS;

    } else if (
      head.x < 0 ||
      head.y < 0 ||
      head.x >= COLS ||
      head.y >= ROWS
    ) {

      die(t_sn('wallHit'));
      return;
    }

    // ---------- столкновение с собой ----------
    // Хвост уйдёт на этом же ходу, поэтому его клетка
    // считается свободной.
    var body = snake.slice(0, snake.length - 1);

    if (
      body.some(function (s) {
        return s.x === head.x && s.y === head.y;
      })
    ) {
      die(t_sn('selfHit'));
      return;
    }

    // Добавляем новую голову.
    snake.unshift(head);

    // ---------- еда ----------
    if (
      food &&
      head.x === food.x &&
      head.y === food.y
    ) {
      score++;

      scoreEl.textContent = score;

      placeFood();

      // Каждые 5 очков немного ускоряем игру.
      if (score % 5 === 0) {
        tickMs = Math.max(55, tickMs - 6);
      }

    } else {
      // Если еду не съели — убираем хвост.
      snake.pop();
    }
  }

  // ============================================================
  // ПРОИГРЫШ
  // ============================================================

  function die(reason) {
    alive = false;

    if (score > best) {
      best = score;
      saveBest(best);
      bestEl.textContent = best;
    }

    showOverlay(
      t_sn('gameOverTitle'),
      reason +
        t_sn('scoreLabel') +
        score +
        (score >= best && score > 0
          ? t_sn('bestSuffix')
          : ''),
      t_sn('restartBtn')
    );
  }

  // ============================================================
  // ПОБЕДА
  // ============================================================

  function win() {
    alive = false;

    if (score > best) {
      best = score;
      saveBest(best);
      bestEl.textContent = best;
    }

    showOverlay(
      t_sn('winTitle'),
      t_sn('winText'),
      t_sn('restartBtn')
    );
  }

  // ============================================================
  // ИГРОВОЙ ЦИКЛ
  // ============================================================

  function loop(ts) {
    raf = requestAnimationFrame(loop);

    if (!started || !alive || paused) {
      last = ts;
      return;
    }

    if (!last) {
      last = ts;
    }

    acc += ts - last;
    last = ts;

    // Игра идёт по времени, а не по количеству кадров.
    while (acc >= tickMs) {
      acc -= tickMs;

      if (alive) {
        step();
      }
    }

    draw();
  }

  // ============================================================
  // ОТРИСОВКА
  // ============================================================

  function draw() {

    // Защита на случай вызова draw() до reset().
    if (!snake) {
      return;
    }

    var dpr = window.devicePixelRatio || 1;

    var size = canvas.width / dpr;
    var cell = size / COLS;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    // ---------- фон ----------
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, size, size);

    // ---------- сетка ----------
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 1;

    for (var i = 1; i < COLS; i++) {
      ctx.beginPath();

      ctx.moveTo(i * cell, 0);
      ctx.lineTo(i * cell, size);

      ctx.moveTo(0, i * cell);
      ctx.lineTo(size, i * cell);

      ctx.stroke();
    }

    // ---------- еда ----------
    if (food) {
      ctx.fillStyle = '#EF4444';

      roundRect(
        food.x * cell + cell * 0.18,
        food.y * cell + cell * 0.18,
        cell * 0.64,
        cell * 0.64,
        cell * 0.22
      );

      ctx.fill();
    }

    // ---------- змейка ----------
    // Голова темнее, хвост светлее.
    snake.forEach(function (s, i) {

      var t = i / Math.max(1, snake.length - 1);

      ctx.fillStyle =
        i === 0
          ? '#1D4ED8'
          : mix('#2563EB', '#93C5FD', t);

      roundRect(
        s.x * cell + 1.5,
        s.y * cell + 1.5,
        cell - 3,
        cell - 3,
        cell * 0.24
      );

      ctx.fill();
    });

    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ============================================================
  // СКРУГЛЕНИЕ ПРЯМОУГОЛЬНИКА
  // ============================================================

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();

    ctx.moveTo(x + r, y);

    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);

    ctx.closePath();
  }

  // ============================================================
  // СМЕШИВАНИЕ ЦВЕТОВ
  // ============================================================

  function mix(a, b, t) {
    var pa = [
      parseInt(a.substr(1, 2), 16),
      parseInt(a.substr(3, 2), 16),
      parseInt(a.substr(5, 2), 16)
    ];

    var pb = [
      parseInt(b.substr(1, 2), 16),
      parseInt(b.substr(3, 2), 16),
      parseInt(b.substr(5, 2), 16)
    ];

    return 'rgb(' +
      pa.map(function (v, i) {
        return Math.round(v + (pb[i] - v) * t);
      }).join(',') +
      ')';
  }

  // ============================================================
  // RESIZE
  // ============================================================

  function resize() {
    var parent = canvas.parentElement;

    if (!parent) {
      return;
    }

    var box = Math.min(parent.clientWidth, 460);

    var dpr = window.devicePixelRatio || 1;

    canvas.style.width = box + 'px';
    canvas.style.height = box + 'px';

    canvas.width = Math.round(box * dpr);
    canvas.height = Math.round(box * dpr);

    draw();
  }

  window.addEventListener('resize', resize);

  // ============================================================
  // УПРАВЛЕНИЕ КЛАВИАТУРОЙ
  // ============================================================

  var KEYS = {
    ArrowUp: { x: 0, y: -1 },
    KeyW: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    KeyS: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    KeyA: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    KeyD: { x: 1, y: 0 }
  };

  document.addEventListener('keydown', function (e) {

    // ---------- пробел ----------
    if (e.code === 'Space') {
      e.preventDefault();

      if (!started) {
        start();
        return;
      }

      togglePause();
      return;
    }

    // ---------- направление ----------
    var d = KEYS[e.code];

    if (!d) {
      return;
    }

    e.preventDefault();

    if (!started) {
      start();
    }

    if (queue.length < 3) {
      queue.push(d);
    }
  });

  // ============================================================
  // СВАЙПЫ
  // ============================================================

  var touchStart = null;

  canvas.addEventListener('touchstart', function (e) {
    var t = e.touches[0];

    touchStart = {
      x: t.clientX,
      y: t.clientY
    };

    if (!started) {
      start();
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', function (e) {

    if (!touchStart) {
      return;
    }

    var t = e.touches[0];

    var dx = t.clientX - touchStart.x;
    var dy = t.clientY - touchStart.y;

    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) {
      return;
    }

    e.preventDefault();

    var d;

    if (Math.abs(dx) > Math.abs(dy)) {
      d = { x: dx > 0 ? 1 : -1, y: 0 };
    } else {
      d = { x: 0, y: dy > 0 ? 1 : -1 };
    }

    if (queue.length < 3) {
      queue.push(d);
    }

    touchStart = {
      x: t.clientX,
      y: t.clientY
    };
  }, { passive: false });

  // ============================================================
  // ЭКРАННЫЕ КНОПКИ
  // ============================================================

  padEl.addEventListener('click', function (e) {

    var button = e.target.closest('.sn-dir');

    if (!button) {
      return;
    }

    var map = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 }
    };

    var d = map[button.dataset.d];

    if (!d) {
      return;
    }

    if (!started) {
      start();
    }

    if (queue.length < 3) {
      queue.push(d);
    }
  });

  // ============================================================
  // СТАРТ
  // ============================================================

  function start() {

    // Если игра закончилась — начинаем новую.
    if (!alive) {
      reset();
    }

    started = true;
    paused = false;

    last = 0;
    acc = 0;

    hideOverlay();
  }

  // ============================================================
  // ПАУЗА
  // ============================================================

  function togglePause() {

    if (!started || !alive) {
      return;
    }

    paused = !paused;

    if (paused) {
      showOverlay(t_sn('pauseTitle'), t_sn('pauseText'), t_sn('pauseBtn'));
    } else {
      hideOverlay();
    }
  }

  // ============================================================
  // OVERLAY
  // ============================================================

  function showOverlay(title, text, btn) {

    overlay.innerHTML =
      '<div class="sn-ov-box">' +
        '<div class="sn-ov-t">' + title + '</div>' +
        '<div class="sn-ov-x">' + text + '</div>' +
        '<button class="btn-action sn-ov-b" type="button">' + btn + '</button>' +
      '</div>';

    overlay.classList.add('show');

    overlay
      .querySelector('.sn-ov-b')
      .addEventListener('click', function () {

        if (!alive) {
          reset();
        }

        start();
      });
  }

  function hideOverlay() {
    overlay.classList.remove('show');
  }

  // ============================================================
  // НАСТРОЙКИ
  // ============================================================

  selSpeed.addEventListener('change', function () {
    reset();
  });

  chkWalls.addEventListener('change', function () {
    reset();
  });

  document
    .getElementById('sn-restart')
    .addEventListener('click', function () {
      reset();
      start();
    });

  // ============================================================
  // ИНИЦИАЛИЗАЦИЯ
  //
  // Порядок важен: сначала reset() — там создаётся snake,
  // и только потом resize(), который вызывает draw().
  // Обратный порядок приводил к обращению к snake до её создания,
  // из-за чего игра не запускалась.
  // ============================================================

  reset();
  resize();

  raf = requestAnimationFrame(loop);

})();
