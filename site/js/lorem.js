const L_LR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const output = document.getElementById('lr-output');
const countSlider = document.getElementById('lr-count');
const countVal = document.getElementById('lr-count-val');
const toast = document.getElementById('toast');

// Тип-заглушка для языков без кириллической рыбы: 'native' = осмысленный текст на языке страницы.
// ru сохраняет три режима (latin/cyrillic/russian) как было; en/es получают два (latin/native).
const MEANINGFUL_TYPE = { ru: 'russian', uk: 'russian', en: 'native', es: 'native' }[L_LR] || 'russian';

let type = 'latin';
let unit = 'paragraphs';

// ============================================================
// UI-тексты
// ============================================================
const T_LR = {
  ru: {
    copied: 'Скопировано!',
    nothingToCopy: 'Нечего копировать',
    charsAbbr: 'симв.',
    word1: 'слово', word24: 'слова', word5: 'слов',
  },
  en: {
    copied: 'Copied!',
    nothingToCopy: 'Nothing to copy',
    charsAbbr: 'chars',
    word1: 'word', word5: 'words',
  },
  es: {
    copied: '¡Copiado!',
    nothingToCopy: 'Nada que copiar',
    charsAbbr: 'caract.',
    word1: 'palabra', word5: 'palabras',
  },
    uk: {
    copied: 'Скопійовано!',
    nothingToCopy: 'Нічого копіювати',
    charsAbbr: 'симв.',
    word1: 'слово', word24: 'слова', word5: 'слів',
  },
};
function t_lr(key) {
  const dict = T_LR[L_LR] || T_LR.ru;
  const v = dict[key];
  return v !== undefined ? v : T_LR.ru[key];
}

function pluralWord(n) {
  if (L_LR === 'ru' || L_LR === 'uk') return plural(n, t_lr('word1'), t_lr('word24'), t_lr('word5'));
  return n === 1 ? t_lr('word1') : t_lr('word5');
}

// ============================================================
// Словари
// ============================================================
const WORDS_LATIN = ('lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor ' +
  'incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud ' +
  'exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure ' +
  'in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint ' +
  'occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est ' +
  'laborum perspiciatis unde omnis iste natus error voluptatem accusantium doloremque ' +
  'laudantium totam rem aperiam eaque ipsa quae ab illo inventore veritatis quasi ' +
  'architecto beatae vitae dicta explicabo nemo enim ipsam quia voluptas aspernatur ' +
  'aut odit fugit consequuntur magni dolores eos ratione sequi nesciunt neque porro ' +
  'quisquam dolorem adipisci numquam eius modi tempora incidunt magnam quaerat').split(' ');

// Псевдорусские слова (только для ru): сохраняют структуру слогов кириллицы
const WORDS_CYRILLIC = ('лорем ипсум долор сит амет консектетур адописцинг элит сед до эюсмод ' +
  'темпор инцидидунт ут лаборе эт долоре магна аликва эним ад миним вениам квис ' +
  'ноструд экзерцитацион улламко лаборис ниси аликвип экс эа коммодо консекват ' +
  'дуис ауте ирурэ ин репрехендерит волуптате велит эссе циллум эу фугиат нулла ' +
  'париатур эксцептеур синт окаэкат купидатат нон проидент сунт кулпа кви оффициа ' +
  'десерунт моллит аним ид эст лаборум перспициатис унде омнис исте натус эррор ' +
  'волуптатем аккузантиум долоремкве лаудантиум тотам рем апериам эакве ипса кваэ ' +
  'аб илло инвенторе веритатис архитекто беатаэ витаэ дикта эксплицабо немо ипсам ' +
  'квиа волуптас аспернатур аут одит фугит консеквунтур магни долорес эос ратионе').split(' ');

// Существительные для осмысленного режима — по языку страницы
const WORDS_NOUNS = {
  ru: ('дизайн макет проект интерфейс страница пользователь система решение ' +
    'разработка технология процесс данные информация результат качество структура ' +
    'элемент модуль компонент функция возможность инструмент платформа сервис ' +
    'приложение продукт команда задача цель подход метод принцип стандарт формат ' +
    'контент текст изображение раздел блок форма кнопка ссылка меню навигация ' +
    'опыт удобство скорость надёжность безопасность поддержка обновление версия').split(' '),
  uk: ('дизайн макет проєкт інтерфейс сторінка користувач система рішення ' +
    'розробка технологія процес дані інформація результат якість структура ' +
    'елемент модуль компонент функція можливість інструмент платформа сервіс ' +
    'застосунок продукт команда завдання мета підхід метод принцип стандарт формат ' +
    'контент текст зображення розділ блок форма кнопка посилання меню навігація ' +
    'досвід зручність швидкість надійність безпека підтримка оновлення версія').split(' '),
  en: ('design layout project interface page user system solution ' +
    'development technology process data information result quality structure ' +
    'element module component function capability tool platform service ' +
    'application product team task goal approach method principle standard format ' +
    'content text image section block form button link menu navigation ' +
    'experience usability speed reliability security support update version').split(' '),
  es: ('diseño maqueta proyecto interfaz página usuario sistema solución ' +
    'desarrollo tecnología proceso datos información resultado calidad estructura ' +
    'elemento módulo componente función capacidad herramienta plataforma servicio ' +
    'aplicación producto equipo tarea objetivo enfoque método principio estándar formato ' +
    'contenido texto imagen sección bloque formulario botón enlace menú navegación ' +
    'experiencia usabilidad velocidad fiabilidad seguridad soporte actualización versión').split(' '),
};

// Осмысленный текст: пул готовых предложений по языку страницы
const SENTENCES = {
  ru: [
    'Современный интерфейс строится вокруг задач пользователя, а не вокруг возможностей системы.',
    'Хорошая вёрстка незаметна: читатель просто не спотыкается о текст.',
    'Прежде чем рисовать экраны, стоит описать сценарий, ради которого человек пришёл.',
    'Единая система отступов делает макет спокойным даже без единой линии.',
    'Скорость загрузки — такая же часть дизайна, как цвет и шрифт.',
    'Пустое пространство не пропадает зря: оно даёт глазу опору.',
    'Пользователь редко читает страницу — он сканирует её взглядом.',
    'Любая форма становится проще, если убрать из неё хотя бы одно поле.',
    'Кнопка должна выглядеть так, чтобы её хотелось нажать, и было понятно, что произойдёт.',
    'Мобильная версия — не урезанная копия, а самостоятельный сценарий работы.',
    'Типографика начинается с размера строки, а не с выбора шрифта.',
    'Ошибку удобнее предотвратить, чем потом объяснять пользователю, что он сделал не так.',
    'Контраст важнее украшений: текст должен читаться при любом освещении.',
    'Хорошая навигация отвечает на вопрос «где я» раньше, чем его успели задать.',
    'Иконка без подписи понятна только тому, кто её рисовал.',
    'Правки от заказчика становятся конкретнее, когда макет заполнен настоящим текстом.',
    'Сетка нужна не для красоты, а чтобы решения принимались быстрее.',
    'Если элемент можно убрать без потери смысла — его стоит убрать.',
    'Анимация помогает объяснить переход, но мешает, когда длится дольше секунды.',
    'Разные состояния кнопки продумывают до вёрстки, а не после первого бага.',
    'Заголовок работает лучше подзаголовка, если умещается в одну строку.',
    'Порядок полей в форме важнее их оформления.',
    'Тёмная тема — не инверсия цветов, а отдельная палитра.',
    'Читаемость падает, когда строка длиннее девяноста символов.',
  ],
  uk: [
    'Сучасний інтерфейс будується навколо завдань користувача, а не навколо можливостей системи.',
    'Хороша верстка непомітна: читач просто не спотикається об текст.',
    'Перш ніж малювати екрани, варто описати сценарій, заради якого людина прийшла.',
    'Єдина система відступів робить макет спокійним навіть без жодної лінії.',
    'Швидкість завантаження — така сама частина дизайну, як колір і шрифт.',
    'Порожній простір не пропадає марно: він дає оку опору.',
    'Користувач рідко читає сторінку — він сканує її поглядом.',
    'Будь-яка форма стає простішою, якщо прибрати з неї бодай одне поле.',
    'Кнопка має виглядати так, щоб її хотілося натиснути, і було зрозуміло, що станеться.',
    'Мобільна версія — не урізана копія, а самостійний сценарій роботи.',
    'Типографіка починається з розміру рядка, а не з вибору шрифту.',
    'Помилку зручніше запобігти, ніж потім пояснювати користувачеві, що він зробив не так.',
    'Контраст важливіший за прикраси: текст має читатися за будь-якого освітлення.',
    'Хороша навігація відповідає на питання «де я» раніше, ніж його встигли поставити.',
    'Іконка без підпису зрозуміла лише тому, хто її малював.',
    'Правки від замовника стають конкретнішими, коли макет заповнений справжнім текстом.',
    'Сітка потрібна не для краси, а щоб рішення ухвалювалися швидше.',
    'Якщо елемент можна прибрати без втрати змісту — його варто прибрати.',
    'Анімація допомагає пояснити перехід, але заважає, коли триває довше за секунду.',
    'Різні стани кнопки продумують до верстки, а не після першого багу.',
    'Заголовок працює краще за підзаголовок, якщо вміщується в один рядок.',
    'Порядок полів у формі важливіший за їхнє оформлення.',
    'Темна тема — не інверсія кольорів, а окрема палітра.',
    'Читабельність падає, коли рядок довший за дев’яносто символів.',
  ],
  en: [
    "A modern interface is built around the user's tasks, not around what the system can do.",
    'Good layout is invisible: the reader never stumbles over the text.',
    "Before drawing screens, it's worth describing the scenario that brought the person here.",
    'A consistent spacing system keeps a layout calm even without a single line.',
    'Load speed is as much a part of design as color and typeface.',
    "Empty space isn't wasted: it gives the eye something to rest on.",
    'A user rarely reads a page — they scan it.',
    'Any form gets simpler once you remove at least one field from it.',
    'A button should look worth clicking, and make it clear what will happen next.',
    "A mobile version isn't a stripped-down copy — it's its own way of working.",
    "Typography starts with line length, not with picking a typeface.",
    "It's easier to prevent a mistake than to later explain to the user what went wrong.",
    'Contrast matters more than decoration: text should read in any lighting.',
    'Good navigation answers "where am I" before anyone has to ask.',
    'An icon without a label makes sense only to the person who drew it.',
    "Client feedback gets more specific once the layout is filled with real text.",
    "A grid isn't there to look nice — it's there to make decisions faster.",
    'If an element can be removed without losing meaning, it should be removed.',
    'Animation helps explain a transition, but gets in the way once it runs past a second.',
    "A button's different states get worked out before layout, not after the first bug report.",
    'A headline works better than a subheading when it fits on one line.',
    "The order of fields in a form matters more than how they're styled.",
    "Dark mode isn't inverted colors — it's its own palette.",
    'Readability drops once a line runs past ninety characters.',
  ],
  es: [
    'Una interfaz moderna se construye alrededor de las tareas del usuario, no de lo que el sistema puede hacer.',
    'Una buena maquetación pasa desapercibida: el lector nunca tropieza con el texto.',
    'Antes de dibujar pantallas conviene describir el escenario que trajo a la persona hasta aquí.',
    'Un sistema de espaciado coherente hace que el diseño se vea tranquilo incluso sin una sola línea.',
    'La velocidad de carga es tan parte del diseño como el color y la tipografía.',
    'El espacio en blanco no se desperdicia: le da al ojo un lugar donde descansar.',
    'Un usuario rara vez lee una página — la escanea.',
    'Cualquier formulario se vuelve más simple si le quitas al menos un campo.',
    'Un botón debe verse como para hacer clic, y dejar claro qué va a pasar después.',
    'Una versión móvil no es una copia recortada — es su propia forma de funcionar.',
    'La tipografía empieza por la longitud de línea, no por elegir la fuente.',
    'Es más fácil prevenir un error que explicarle después al usuario qué salió mal.',
    'El contraste importa más que la decoración: el texto debe leerse con cualquier luz.',
    'Una buena navegación responde «dónde estoy» antes de que alguien tenga que preguntarlo.',
    'Un icono sin etiqueta solo tiene sentido para quien lo dibujó.',
    'Los comentarios del cliente se vuelven más concretos cuando el diseño está lleno de texto real.',
    'Una cuadrícula no está ahí para verse bien — está ahí para que las decisiones se tomen más rápido.',
    'Si un elemento se puede quitar sin perder sentido, conviene quitarlo.',
    'La animación ayuda a explicar una transición, pero estorba cuando dura más de un segundo.',
    'Los distintos estados de un botón se piensan antes de maquetar, no después del primer error.',
    'Un titular funciona mejor que un subtítulo cuando cabe en una sola línea.',
    'El orden de los campos en un formulario importa más que su estilo.',
    'El modo oscuro no es invertir colores — es su propia paleta.',
    'La legibilidad baja cuando una línea pasa de noventa caracteres.',
  ],
};

function makeMeaningfulSentence() {
  return pick(SENTENCES[L_LR] || SENTENCES.ru);
}

// Классические первые фразы
const CLASSIC = {
  latin: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua',
  cyrillic: 'Лорем ипсум долор сит амет, консектетур адописцинг элит, сед до эюсмод темпор инцидидунт ут лаборе эт долоре магна аликва',
};
if (L_LR === 'uk') CLASSIC.cyrillic = CLASSIC.cyrillic.replace(/и/g, 'і').replace(/э/g, 'е').replace(/Л/g, 'Л');
CLASSIC[MEANINGFUL_TYPE] = (SENTENCES[L_LR] || SENTENCES.ru)[0].replace(/\.$/, '');

function toUkCyr(s) {
  return s.replace(/и/g, 'і').replace(/э/g, 'е').replace(/И/g, 'І').replace(/Э/g, 'Е');
}

function wordsForType(t) {
  if (t === 'latin') return WORDS_LATIN;
  if (t === 'cyrillic') return L_LR === 'uk' ? WORDS_CYRILLIC.map(toUkCyr) : WORDS_CYRILLIC;
  return WORDS_NOUNS[L_LR] || WORDS_NOUNS.ru;
}

// ============================================================
// Генерация
// ============================================================
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(arr) { return arr[rnd(arr.length)]; }

function makeSentence(words, minW = 5, maxW = 14) {
  if (type === MEANINGFUL_TYPE) return makeMeaningfulSentence();
  const len = minW + rnd(maxW - minW + 1);
  const parts = [];
  for (let i = 0; i < len; i++) parts.push(pick(words));

  let s = parts.join(' ');

  // Иногда вставляем запятую в середине
  if (len > 7 && Math.random() < 0.5) {
    const at = 3 + rnd(len - 5);
    const arr = s.split(' ');
    arr[at] += ',';
    s = arr.join(' ');
  }

  s = s.charAt(0).toUpperCase() + s.slice(1);
  // Разные знаки конца
  const r = Math.random();
  s += r < 0.9 ? '.' : (r < 0.96 ? '?' : '!');
  return s;
}

function makeParagraph(words, useClassic) {
  const count = 3 + rnd(4); // 3–6 предложений
  let sents;

  if (type === MEANINGFUL_TYPE) {
    // Без повторов внутри абзаца
    const pool = [...(SENTENCES[L_LR] || SENTENCES.ru)];
    sents = [];
    for (let i = 0; i < count && pool.length; i++) {
      sents.push(pool.splice(rnd(pool.length), 1)[0]);
    }
  } else {
    sents = [];
    for (let i = 0; i < count; i++) sents.push(makeSentence(words));
  }

  if (useClassic) sents[0] = CLASSIC[type] + '.';
  return sents.join(' ');
}

// ============================================================
function generate() {
  const words = wordsForType(type);
  const n = +countSlider.value;
  const useClassic = document.getElementById('lr-classic').checked;
  const asHtml = document.getElementById('lr-html').checked;

  let blocks = [];

  if (unit === 'paragraphs') {
    for (let i = 0; i < n; i++) blocks.push(makeParagraph(words, useClassic && i === 0));
    output.innerHTML = asHtml
      ? escBlock(blocks.map(b => `<p>${b}</p>`).join('\n'))
      : blocks.map(b => `<p class="lr-p">${esc(b)}</p>`).join('');

  } else if (unit === 'sentences') {
    for (let i = 0; i < n; i++) blocks.push(makeSentence(words));
    if (useClassic) blocks[0] = CLASSIC[type] + '.';
    const text = blocks.join(' ');
    output.innerHTML = asHtml
      ? escBlock(`<p>${text}</p>`)
      : `<p class="lr-p">${esc(text)}</p>`;

  } else if (unit === 'words') {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(pick(words));
    let text = arr.join(' ');
    text = text.charAt(0).toUpperCase() + text.slice(1) + '.';
    output.innerHTML = asHtml
      ? escBlock(`<p>${text}</p>`)
      : `<p class="lr-p">${esc(text)}</p>`;

  } else if (unit === 'list') {
    for (let i = 0; i < n; i++) {
      const len = 2 + rnd(5);
      const parts = [];
      for (let j = 0; j < len; j++) parts.push(pick(words));
      let item = parts.join(' ');
      blocks.push(item.charAt(0).toUpperCase() + item.slice(1));
    }
    output.innerHTML = asHtml
      ? escBlock('<ul>\n' + blocks.map(b => `  <li>${b}</li>`).join('\n') + '\n</ul>')
      : `<ul class="lr-ul">${blocks.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;
  }

  updateStats();
}

// ============================================================
function getPlainText() {
  const asHtml = document.getElementById('lr-html').checked;
  if (asHtml) {
    // В HTML-режиме внутри <pre><code> лежит исходник
    const code = output.querySelector('code');
    return code ? code.textContent : output.textContent;
  }
  // Собираем текст из абзацев / пунктов
  const nodes = output.querySelectorAll('p, li');
  return [...nodes].map(n => n.textContent).join('\n\n');
}

function updateStats() {
  const text = getPlainText();
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  document.getElementById('lr-stats').textContent =
    `${words} ${pluralWord(words)} · ${chars} ${t_lr('charsAbbr')}`;
}

function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
// Показываем HTML-код как текст в тёмном блоке
function escBlock(code) {
  return `<pre class="lr-code"><code>${esc(code)}</code></pre>`;
}

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// ============================================================
// События
// ============================================================
document.querySelectorAll('#lr-types .vat-mode-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#lr-types .vat-mode-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    type = btn.dataset.type;
    generate();
  });
});

document.querySelectorAll('#lr-units .vat-mode-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#lr-units .vat-mode-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    unit = btn.dataset.unit;

    // Разумные лимиты под каждую единицу
    const limits = { paragraphs: [1,20,3], sentences: [1,30,5], words: [5,300,50], list: [2,20,5] };
    const [min, max, def] = limits[unit];
    countSlider.min = min; countSlider.max = max; countSlider.value = def;
    countVal.textContent = def;

    // «Классическая фраза» не имеет смысла для слов и списка
    const classicWrap = document.getElementById('lr-classic').closest('.pwd-check');
    classicWrap.style.display = (unit === 'words' || unit === 'list') ? 'none' : 'inline-flex';

    generate();
  });
});

countSlider.addEventListener('input', () => {
  countVal.textContent = countSlider.value;
  generate();
});

['lr-classic','lr-html'].forEach(id =>
  document.getElementById(id).addEventListener('change', generate));

document.getElementById('btn-regen').addEventListener('click', generate);

document.getElementById('btn-copy').addEventListener('click', () => {
  const text = getPlainText();
  if (!text) { showToast(t_lr('nothingToCopy')); return; }
  navigator.clipboard.writeText(text).then(() => showToast(t_lr('copied')));
});

generate();
