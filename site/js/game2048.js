// ============================================================
// 2048.
//
// Правило слияния: за один ход каждая плитка участвует в сложении не больше
// раза. Поэтому «2 2 4» даёт «4 4», а не «8». Иначе игра становится заметно
// легче и перестаёт быть той самой 2048.
//
// КАК СДЕЛАНА АНИМАЦИЯ. Плитки — постоянные объекты со своим номером, они
// живут между ходами и переезжают на новое место переходом координат.
// Первая версия перерисовывала их заново каждый ход: старые узлы удалялись,
// новые создавались, и браузеру было нечего анимировать — всё поле моргало,
// а движения не было видно вовсе.
//
// Геометрия считается в одной системе: поле делится на 4 колонки с зазором
// GAP, и та же формула используется и для клеток фона, и для плиток. Иначе
// плитки не совпадают с фоновой сеткой — что и было, пока фон рисовался
// через grid с одним зазором, а плитки процентами с другим.
// ============================================================

(function () {
  'use strict';

  var L_G = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var T_G = {
    ru: {
      winTitle: '2048!',
      winText: 'Вы собрали заветную плитку. Можно остановиться — или продолжить и посмотреть, докуда дойдёте.',
      winBtn: 'Продолжить',
      overTitle: 'Ходов больше нет',
      overScore: 'Счёт: ',
      overBest: ' — это ваш рекорд!',
      overBtn: 'Заново',
    },
    en: {
      winTitle: '2048!',
      winText: "You've reached the tile you were after. You can stop here — or keep going and see how far you get.",
      winBtn: 'Keep going',
      overTitle: 'No moves left',
      overScore: 'Score: ',
      overBest: ' — that\'s your best!',
      overBtn: 'Try again',
    },
    es: {
      winTitle: '2048!',
      winText: 'Has conseguido la ficha que buscabas. Puedes parar aquí — o seguir jugando y ver hasta dónde llegas.',
      winBtn: 'Continuar',
      overTitle: 'No quedan movimientos',
      overScore: 'Puntos: ',
      overBest: ' — ¡es tu mejor marca!',
      overBtn: 'De nuevo',
    },
    uk: {
      winTitle: '2048!',
      winText: 'Ви зібрали омріяну плитку. Можна зупинитися — або продовжити й подивитися, докіль дійдете.',
      winBtn: 'Продовжити',
      overTitle: 'Ходів більше немає',
      overScore: 'Рахунок: ',
      overBest: ' — це ваш рекорд!',
      overBtn: 'Заново',
    },
  };
  function t_g(key) {
    var dict = T_G[L_G] || T_G.ru;
    var v = dict[key];
    return v !== undefined ? v : T_G.ru[key];
  }

  var N = 4;
  var GAP = 2.2;            // зазор между клетками, % от ширины поля

  var boardEl = document.getElementById('g-board');

  // Слой клеток и слой плиток создаются, если их нет в разметке. Это спасает
  // от рассинхрона версий: при старом HTML на сайте скрипт не падал бы молча,
  // оставляя поле без сетки, а достроил бы недостающее сам.
  var cellsEl = document.getElementById('g-cells') || makeLayer('g-cells');
  var tilesEl = document.getElementById('g-tiles') || makeLayer('g-tiles');

  function makeLayer(id) {
    var el = document.createElement('div');
    el.id = id;
    el.className = id;
    if (boardEl) boardEl.appendChild(el);
    return el;
  }
  var scoreEl = document.getElementById('g-score');
  var bestEl  = document.getElementById('g-best');
  var addEl   = document.getElementById('g-add');
  var overlay = document.getElementById('g-overlay');
  var btnNew  = document.getElementById('g-new');
  var padEl   = document.getElementById('g-pad');

  // grid хранит ССЫЛКИ на плитки, а не числа: так плитку можно проследить
  // от старой позиции к новой и показать её переезд
  var grid, score, best, over, won, uid;

  best = loadBest();
  bestEl.textContent = best;

  // ---------- геометрия ----------
  // Размер клетки: всё поле минус зазоры, делённое на число колонок.
  function cellSize() { return (100 - GAP * (N + 1)) / N; }
  function pos(i) { return GAP + i * (cellSize() + GAP); }

  function buildCells() {
    var size = cellSize();
    var html = '';
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        html += '<div class="g-cell" style="left:' + pos(x) + '%;top:' + pos(y) +
                '%;width:' + size + '%;height:' + size + '%"></div>';
      }
    }
    cellsEl.innerHTML = html;
  }

  // ---------- состояние ----------
  function reset() {
    grid = [];
    for (var y = 0; y < N; y++) grid.push([null, null, null, null]);
    score = 0;
    over = false;
    won = false;
    uid = 1;
    tilesEl.innerHTML = '';
    scoreEl.textContent = '0';
    hideOverlay();
    addRandom();
    addRandom();
  }

  function addRandom() {
    var free = [];
    for (var y = 0; y < N; y++)
      for (var x = 0; x < N; x++)
        if (!grid[y][x]) free.push({ x: x, y: y });
    if (!free.length) return;
    var c = free[Math.floor(Math.random() * free.length)];
    // четвёрка выпадает в одном случае из десяти — как в оригинале
    var v = Math.random() < 0.9 ? 2 : 4;
    var t = { id: uid++, v: v, x: c.x, y: c.y, el: null };
    grid[c.y][c.x] = t;
    createEl(t, true);
  }

  // ---------- узлы плиток ----------
  function createEl(t, isNew) {
    var size = cellSize();
    var el = document.createElement('div');
    el.className = 'g-tile g-v' + (t.v > 2048 ? 'big' : t.v) +
                   (String(t.v).length > 3 ? ' g-long' : '') +
                   (isNew ? ' g-new' : '');
    el.textContent = t.v;
    el.style.width = size + '%';
    el.style.height = size + '%';
    el.style.left = pos(t.x) + '%';
    el.style.top = pos(t.y) + '%';
    t.el = el;
    tilesEl.appendChild(el);
  }

  // Двигаем существующий узел — браузер сам анимирует переход координат
  function moveEl(t) {
    if (!t.el) return;
    t.el.style.left = pos(t.x) + '%';
    t.el.style.top = pos(t.y) + '%';
  }

  function updateValue(t) {
    if (!t.el) return;
    t.el.textContent = t.v;
    t.el.className = 'g-tile g-v' + (t.v > 2048 ? 'big' : t.v) +
                     (String(t.v).length > 3 ? ' g-long' : '') + ' g-merged';
  }

  // ---------- ход ----------
  var VEC = {
    left:  { dx: -1, dy: 0 },
    right: { dx: 1,  dy: 0 },
    up:    { dx: 0,  dy: -1 },
    down:  { dx: 0,  dy: 1 }
  };

  function move(dirName) {
    if (over) return;
    var v = VEC[dirName];
    if (!v) return;

    // порядок обхода: начинаем с той стороны, куда двигаемся,
    // иначе плитки перепрыгивают друг через друга
    var xs = [], ys = [];
    for (var i = 0; i < N; i++) { xs.push(i); ys.push(i); }
    if (v.dx > 0) xs.reverse();
    if (v.dy > 0) ys.reverse();

    var moved = false, gained = 0;
    var merged = {};            // id плиток, уже слитых на этом ходу

    for (var yi = 0; yi < N; yi++) {
      for (var xi = 0; xi < N; xi++) {
        var x = xs[xi], y = ys[yi];
        var t = grid[y][x];
        if (!t) continue;

        var nx = x, ny = y;
        // едем до упора
        while (true) {
          var tx = nx + v.dx, ty = ny + v.dy;
          if (tx < 0 || ty < 0 || tx >= N || ty >= N) break;
          var target = grid[ty][tx];
          if (!target) { nx = tx; ny = ty; continue; }
          // слияние: одинаковые и ни одна ещё не сливалась на этом ходу
          if (target.v === t.v && !merged[target.id] && !merged[t.id]) {
            grid[y][x] = null;
            grid[ty][tx] = target;
            target.v *= 2;
            merged[target.id] = true;
            gained += target.v;
            moved = true;
            // плитка доезжает до места слияния и исчезает под новой
            t.x = tx; t.y = ty;
            moveEl(t);
            absorb(t, target);
            t = null;
          }
          break;
        }

        if (!t) continue;
        if (nx !== x || ny !== y) {
          grid[y][x] = null;
          grid[ny][nx] = t;
          t.x = nx; t.y = ny;
          moveEl(t);
          moved = true;
        }
      }
    }

    if (!moved) return;          // ход, который ничего не меняет, не считается

    if (gained) {
      score += gained;
      scoreEl.textContent = score;
      flashAdd(gained);
      if (score > best) { best = score; saveBest(best); bestEl.textContent = best; }
    }

    // новая плитка появляется после того, как остальные доехали
    setTimeout(function () {
      addRandom();
      checkEnd();
    }, 110);
  }

  // Съеденная плитка доезжает и удаляется, победившая обновляет значение
  function absorb(gone, winner) {
    setTimeout(function () {
      if (gone.el && gone.el.parentNode) gone.el.parentNode.removeChild(gone.el);
      updateValue(winner);
    }, 100);
  }

  function checkEnd() {
    if (!won && hasValue(2048)) {
      won = true;
      showOverlay(t_g('winTitle'), t_g('winText'), t_g('winBtn'), true);
      return;
    }
    if (!canMove()) {
      over = true;
      showOverlay(t_g('overTitle'), t_g('overScore') + score +
        (score >= best && score > 0 ? t_g('overBest') : ''), t_g('overBtn'), false);
    }
  }

  function hasValue(v) {
    for (var y = 0; y < N; y++)
      for (var x = 0; x < N; x++)
        if (grid[y][x] && grid[y][x].v === v) return true;
    return false;
  }

  function canMove() {
    for (var y = 0; y < N; y++)
      for (var x = 0; x < N; x++) {
        if (!grid[y][x]) return true;
        var v = grid[y][x].v;
        if (x + 1 < N && grid[y][x + 1] && grid[y][x + 1].v === v) return true;
        if (y + 1 < N && grid[y + 1][x] && grid[y + 1][x].v === v) return true;
      }
    return false;
  }

  // ---------- управление ----------
  var KEYS = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down'
  };

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var d = KEYS[e.code];
    if (!d) return;
    e.preventDefault();          // иначе стрелки прокручивают страницу
    move(d);
  });

  var start = null;
  boardEl.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    start = { x: t.clientX, y: t.clientY };
  }, { passive: true });

  boardEl.addEventListener('touchmove', function (e) {
    if (start) e.preventDefault();
  }, { passive: false });

  boardEl.addEventListener('touchend', function (e) {
    if (!start) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - start.x, dy = t.clientY - start.y;
    start = null;
    if (Math.abs(dx) < 26 && Math.abs(dy) < 26) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });

  padEl.addEventListener('click', function (e) {
    var b = e.target.closest('.g-dir');
    if (b) move(b.dataset.d);
  });

  btnNew.addEventListener('click', reset);

  // ---------- прочее ----------
  function flashAdd(n) {
    addEl.textContent = '+' + n;
    addEl.classList.remove('show');
    void addEl.offsetWidth;      // перезапуск анимации
    addEl.classList.add('show');
  }

  function showOverlay(title, text, btn, isWin) {
    overlay.innerHTML =
      '<div class="g-ov-box">' +
        '<div class="g-ov-t">' + title + '</div>' +
        '<div class="g-ov-x">' + text + '</div>' +
        '<button class="btn-action g-ov-b" type="button">' + btn + '</button>' +
      '</div>';
    overlay.className = 'g-overlay show' + (isWin ? ' is-win' : '');
    overlay.querySelector('.g-ov-b').addEventListener('click', function () {
      if (isWin) hideOverlay();
      else reset();
    });
  }
  function hideOverlay() { overlay.className = 'g-overlay'; }

  function loadBest() {
    try { return parseInt(localStorage.getItem('solvly_2048_best') || '0', 10) || 0; }
    catch (e) { return 0; }
  }
  function saveBest(v) {
    try { localStorage.setItem('solvly_2048_best', String(v)); } catch (e) {}
  }

  buildCells();
  reset();
})();
