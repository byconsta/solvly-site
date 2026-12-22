// ============================================================
// Тест экрана: заливка сплошными цветами для поиска дефектов.
// Всё локально, ничего никуда не отправляется.
// ============================================================

const L_ST = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
const T_ST = {
  ru: {
    red: 'Красный', redNote: 'Не горящая точка — мёртвый красный субпиксель',
    green: 'Зелёный', greenNote: 'Зелёный самый яркий для глаза, дефекты видны лучше всего',
    blue: 'Синий', blueNote: 'На синем хуже видно, смотрите внимательнее',
    white: 'Белый', whiteNote: 'Тёмные точки — битые пиксели. Пятна по краям — неравномерная подсветка',
    black: 'Чёрный', blackNote: 'Светящиеся точки — застрявшие пиксели. Сероватые области — засветка матрицы',
    gray: 'Серый 50%', grayNote: 'Показывает неравномерность подсветки и разнотон',
    yellow: 'Жёлтый', yellowNote: 'Красный и зелёный вместе — проверка их совместной работы',
    cyan: 'Голубой', cyanNote: 'Зелёный и синий вместе',
    magenta: 'Пурпурный', magentaNote: 'Красный и синий вместе',
    counterOf: 'из',
    noFullscreen: 'Браузер не дал полный экран — тест идёт на всю вкладку',
    resLabel: 'Разрешение окна системы',
    dprLabel: 'Плотность пикселей',
    dotsLabel: 'Фактических точек',
    depthLabel: 'Глубина цвета',
    bit: ' бит',
  },
  en: {
    red: 'Red', redNote: "A dark spot means a dead red subpixel",
    green: 'Green', greenNote: 'Green is the brightest to the eye, so defects show up best here',
    blue: 'Blue', blueNote: 'Harder to see on blue — look closely',
    white: 'White', whiteNote: 'Dark spots are dead pixels. Blotches near the edges are uneven backlight',
    black: 'Black', blackNote: 'Glowing spots are stuck pixels. Grayish areas are backlight bleed',
    gray: '50% Gray', grayNote: 'Shows backlight unevenness and color tinting best',
    yellow: 'Yellow', yellowNote: 'Red and green together — checks they work in tandem',
    cyan: 'Cyan', cyanNote: 'Green and blue together',
    magenta: 'Magenta', magentaNote: 'Red and blue together',
    counterOf: 'of',
    noFullscreen: "The browser wouldn't go fullscreen — the test is running in the full tab instead",
    resLabel: 'System window resolution',
    dprLabel: 'Pixel density',
    dotsLabel: 'Actual dots',
    depthLabel: 'Color depth',
    bit: '-bit',
  },
  es: {
    red: 'Rojo', redNote: 'Un punto que no se enciende es un subpíxel rojo muerto',
    green: 'Verde', greenNote: 'El verde es el más brillante para el ojo, así que los defectos se ven mejor aquí',
    blue: 'Azul', blueNote: 'Se ve peor sobre azul — mira con más atención',
    white: 'Blanco', whiteNote: 'Los puntos oscuros son píxeles muertos. Las manchas en los bordes son retroiluminación desigual',
    black: 'Negro', blackNote: 'Los puntos que brillan son píxeles atascados. Las zonas grisáceas son fuga de luz de fondo',
    gray: 'Gris 50%', grayNote: 'Es el que mejor muestra la desigualdad de la retroiluminación y los tonos',
    yellow: 'Amarillo', yellowNote: 'Rojo y verde juntos — comprueba que funcionan a la vez',
    cyan: 'Cian', cyanNote: 'Verde y azul juntos',
    magenta: 'Magenta', magentaNote: 'Rojo y azul juntos',
    counterOf: 'de',
    noFullscreen: 'El navegador no permitió pantalla completa — la prueba sigue en toda la pestaña',
    resLabel: 'Resolución de la ventana del sistema',
    dprLabel: 'Densidad de píxeles',
    dotsLabel: 'Puntos reales',
    depthLabel: 'Profundidad de color',
    bit: ' bits',
  },
    uk: {
    red: 'Червоний', redNote: 'Точка, що не горить, — мертвий червоний субпіксель',
    green: 'Зелений', greenNote: 'Зелений найяскравіший для ока, дефекти видно найкраще',
    blue: 'Синій', blueNote: 'На синьому гірше видно, дивіться уважніше',
    white: 'Білий', whiteNote: 'Темні точки — биті пікселі. Плями по краях — нерівномірне підсвічування',
    black: 'Чорний', blackNote: 'Точки, що світяться, — застряглі пікселі. Сіруваті ділянки — засвітка матриці',
    gray: 'Сірий 50%', grayNote: 'Показує нерівномірність підсвічування та різнотон',
    yellow: 'Жовтий', yellowNote: 'Червоний і зелений разом — перевірка їхньої спільної роботи',
    cyan: 'Блакитний', cyanNote: 'Зелений і синій разом',
    magenta: 'Пурпуровий', magentaNote: 'Червоний і синій разом',
    counterOf: 'з',
    noFullscreen: 'Браузер не дав повного екрана — тест іде на всю вкладку',
    resLabel: 'Роздільність вікна системи',
    dprLabel: 'Щільність пікселів',
    dotsLabel: 'Фактичних точок',
    depthLabel: 'Глибина кольору',
    bit: ' біт',
  },
};
function t_st(key) {
  const dict = T_ST[L_ST] || T_ST.ru;
  const v = dict[key];
  return v !== undefined ? v : T_ST.ru[key];
}

const stage      = document.getElementById('stage');
const hint       = document.getElementById('stage-hint');
const colorName  = document.getElementById('color-name');
const counter    = document.getElementById('color-counter');
const btnStart   = document.getElementById('btn-start');
const swatches   = document.getElementById('swatches');
const flashChk   = document.getElementById('use-flash');
const flashWarn  = document.getElementById('flash-warn');
const toast      = document.getElementById('toast');

// Порядок не случайный: сначала чистые красный, зелёный и синий —
// на них видно субпиксель, который не зажигается. Потом белый (ловит
// не гаснущие точки), чёрный (ловит не гаснущие светящиеся) и серый —
// на нём заметнее неравномерность подсветки.
const COLORS = [
  { css: '#FF0000', name: t_st('red'),     note: t_st('redNote') },
  { css: '#00FF00', name: t_st('green'),   note: t_st('greenNote') },
  { css: '#0000FF', name: t_st('blue'),    note: t_st('blueNote') },
  { css: '#FFFFFF', name: t_st('white'),   note: t_st('whiteNote') },
  { css: '#000000', name: t_st('black'),   note: t_st('blackNote') },
  { css: '#808080', name: t_st('gray'),    note: t_st('grayNote') },
  { css: '#FFFF00', name: t_st('yellow'),  note: t_st('yellowNote') },
  { css: '#00FFFF', name: t_st('cyan'),    note: t_st('cyanNote') },
  { css: '#FF00FF', name: t_st('magenta'), note: t_st('magentaNote') }
];

let index = 0;
let running = false;
let flashTimer = null;
let flashOn = false;

// ============================================================
// Показ цвета
// ============================================================
function applyColor() {
  const c = COLORS[index];
  stage.style.background = c.css;
  colorName.textContent = c.name;
  counter.textContent = (index + 1) + ' ' + t_st('counterOf') + ' ' + COLORS.length;
  hint.textContent = c.note;
  // Подсказку пишем контрастно к фону, иначе на белом она пропадает.
  hint.style.color = isLight(c.css) ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.6)';
  colorName.style.color = isLight(c.css) ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,255,0.8)';
  counter.style.color = hint.style.color;
  markActive();
}

// Светлый ли цвет — по воспринимаемой яркости, а не по среднему:
// глаз сильнее реагирует на зелёный, и «среднее» врало бы на жёлтом.
function isLight(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 140;
}

function next(step) {
  index = (index + step + COLORS.length) % COLORS.length;
  applyColor();
}

// ============================================================
// Мигание для застрявших пикселей
// ============================================================
function startFlash() {
  stopFlash();
  // Быстрая смена цветов иногда «расшевеливает» застрявший пиксель.
  // Гарантий никаких — об этом честно написано на странице.
  flashTimer = setInterval(() => {
    flashOn = !flashOn;
    stage.style.background = flashOn ? '#FFFFFF' : '#000000';
  }, 120);
}

function stopFlash() {
  clearInterval(flashTimer);
  flashTimer = null;
  flashOn = false;
}

flashChk.addEventListener('change', () => {
  flashWarn.style.display = flashChk.checked ? 'block' : 'none';
  if (!running) return;
  if (flashChk.checked) startFlash();
  else { stopFlash(); applyColor(); }
});

// ============================================================
// Полноэкранный режим
// ============================================================
function enterTest() {
  running = true;
  index = 0;
  document.body.classList.add('st-running');
  applyColor();
  if (flashChk.checked) startFlash();

  const el = stage;
  const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
  if (req) {
    // Полноэкранный режим может быть запрещён настройками или политикой
    // страницы. Тогда просто остаёмся на всю вкладку — тест всё равно
    // работает, только видна панель браузера.
    Promise.resolve(req.call(el)).catch(() => {
      showToast(t_st('noFullscreen'));
    });
  }
}

function exitTest() {
  running = false;
  stopFlash();
  document.body.classList.remove('st-running');
  stage.style.background = '';
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) Promise.resolve(exit.call(document)).catch(() => {});
  }
}

btnStart.addEventListener('click', enterTest);

// Выход из полного экрана системной кнопкой или Esc должен закрывать тест,
// иначе страница останется залитой цветом без видимого способа выйти.
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => {
  document.addEventListener(ev, () => {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fs && running) exitTest();
  });
});

// ============================================================
// Управление
// ============================================================
stage.addEventListener('click', e => {
  if (!running) return;
  if (e.target.closest('.st-swatch') || e.target.closest('.st-exit')) return;
  next(1);
});

document.addEventListener('keydown', e => {
  if (!running) return;
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); next(-1); }
  else if (e.key === 'Escape') exitTest();
});

document.getElementById('btn-exit').addEventListener('click', e => {
  e.stopPropagation();
  exitTest();
});

// ============================================================
// Полоска образцов
// ============================================================
COLORS.forEach((c, i) => {
  const b = document.createElement('button');
  b.className = 'st-swatch';
  b.type = 'button';
  b.style.background = c.css;
  b.title = c.name;
  b.setAttribute('aria-label', c.name);
  b.addEventListener('click', e => {
    e.stopPropagation();
    index = i;
    if (flashChk.checked) { flashChk.checked = false; stopFlash(); flashWarn.style.display = 'none'; }
    applyColor();
  });
  swatches.appendChild(b);
});

function markActive() {
  const items = swatches.querySelectorAll('.st-swatch');
  for (let i = 0; i < items.length; i++) {
    items[i].classList.toggle('active', i === index);
  }
}

// ============================================================
// Разрешение экрана — полезно рядом с тестом
// ============================================================
function showScreenInfo() {
  const dpr = window.devicePixelRatio || 1;
  const w = window.screen.width, h = window.screen.height;
  const el = document.getElementById('screen-info');
  el.innerHTML =
    '<div class="st-info-row"><span>' + t_st('resLabel') + '</span><strong>' + w + ' × ' + h + '</strong></div>' +
    '<div class="st-info-row"><span>' + t_st('dprLabel') + '</span><strong>' + dpr + '×</strong></div>' +
    '<div class="st-info-row"><span>' + t_st('dotsLabel') + '</span><strong>' + Math.round(w * dpr) + ' × ' + Math.round(h * dpr) + '</strong></div>' +
    '<div class="st-info-row"><span>' + t_st('depthLabel') + '</span><strong>' + (window.screen.colorDepth || '—') + t_st('bit') + '</strong></div>';
}

showScreenInfo();

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}
