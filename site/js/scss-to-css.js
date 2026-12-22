// ============================================================
// SCSS → CSS — настоящая компиляция через libsass (sass.js), локально.
// Движок (~4.4 МБ) грузится с нашего домена один раз, кэшируется.
// Всё в браузере, код никуда не уходит.
// ============================================================

const T_SC = {
  ru: {
    loadFail: 'Не удалось загрузить движок Sass',
    notInit: 'Движок Sass не инициализировался',
    enterScss: 'Введите SCSS-код',
    compiling: 'Компиляция…',
    compileOk: '✓ Скомпилировано успешно',
    compileErr: 'Ошибка компиляции',
    errLine: line => '✗ Ошибка на строке ' + (line || '?'),
    compileFirst: 'Сначала скомпилируйте',
    cssCopied: 'CSS скопирован',
    loadingEngine: 'Загружаем движок Sass (~4 МБ, один раз)…',
  },
  en: {
    loadFail: 'Couldn\'t load the Sass engine',
    notInit: 'The Sass engine failed to initialize',
    enterScss: 'Enter some SCSS code',
    compiling: 'Compiling…',
    compileOk: '✓ Compiled successfully',
    compileErr: 'Compilation error',
    errLine: line => '✗ Error on line ' + (line || '?'),
    compileFirst: 'Compile first',
    cssCopied: 'CSS copied',
    loadingEngine: 'Loading the Sass engine (~4 MB, one time)…',
  },
  es: {
    loadFail: 'No se pudo cargar el motor de Sass',
    notInit: 'El motor de Sass no se inicializó',
    enterScss: 'Introduce código SCSS',
    compiling: 'Compilando…',
    compileOk: '✓ Compilado correctamente',
    compileErr: 'Error de compilación',
    errLine: line => '✗ Error en la línea ' + (line || '?'),
    compileFirst: 'Compila primero',
    cssCopied: 'CSS copiado',
    loadingEngine: 'Cargando el motor de Sass (~4 MB, una vez)…',
  },
    uk: {
    loadFail: 'Не вдалося завантажити рушій Sass',
    notInit: 'Рушій Sass не ініціалізувався',
    enterScss: 'Введіть SCSS-код',
    compiling: 'Компіляція…',
    compileOk: '✓ Скомпільовано успішно',
    compileErr: 'Помилка компіляції',
    errLine: line => '✗ Помилка в рядку ' + (line || '?'),
    compileFirst: 'Спочатку скомпілюйте',
    cssCopied: 'CSS скопійовано',
    loadingEngine: 'Завантажуємо рушій Sass (~4 МБ, один раз)…',
  },
};
const L_SC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_sc(key, ...args) {
  const entry = (T_SC[L_SC] && T_SC[L_SC][key] !== undefined) ? T_SC[L_SC][key] : T_SC.ru[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}

const LOCAL_SASS = 'js/sass/sass.sync.js';   // самодостаточный движок (без воркера)

const input = document.getElementById('scss-input');
const output = document.getElementById('scss-output');
const status = document.getElementById('scss-status');
const styleSel = document.getElementById('output-style');
const loading = document.getElementById('scss-loading');
const btnCompile = document.getElementById('btn-compile');
const btnCopy = document.getElementById('btn-copy');
const btnDownload = document.getElementById('btn-download');
const btnExample = document.getElementById('btn-example');
const toast = document.getElementById('toast');

let sass = null;
let lastCss = '';

const EXAMPLE = `$primary: #2563eb;
$radius: 12px;
$spacing: 16px;

@mixin card($bg) {
  background: $bg;
  border-radius: $radius;
  padding: $spacing;
}

.card {
  @include card(#f1f5f9);
  color: darken($primary, 10%);

  &:hover {
    background: lighten($primary, 40%);
  }

  .title {
    font-size: 20px;
    font-weight: 700;
  }
}

@for $i from 1 through 3 {
  .mt-#{$i} { margin-top: $spacing * $i; }
}`;

// ---------- Загрузка sass.js ----------
function loadScript(src) {
  return new Promise((resolve, reject) => {
    for (const s of document.scripts) if (s.src.endsWith(src)) { resolve(); return; }
    const el = document.createElement('script');
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(t_sc('loadFail')));
    document.head.appendChild(el);
  });
}

async function ensureSass() {
  if (sass) return sass;
  loading.classList.add('show');
  await loadScript(LOCAL_SASS);
  if (typeof Sass === 'undefined') throw new Error(t_sc('notInit'));
  // в sync-версии Sass — готовый объект-синглтон, не конструктор
  sass = Sass;
  loading.classList.remove('show');
  return sass;
}

// ---------- Компиляция ----------
btnCompile.addEventListener('click', compile);

async function compile() {
  const scss = input.value.trim();
  if (!scss) { showToast(t_sc('enterScss')); return; }

  status.className = 'scss-status';
  status.textContent = t_sc('compiling');

  try {
    const s = await ensureSass();
    // стиль вывода: 0=nested,1=expanded,2=compact,3=compressed
    const styleMap = { expanded: s.style.expanded, compressed: s.style.compressed };
    s.options({ style: styleMap[styleSel.value] || s.style.expanded }, () => {
      s.compile(scss, result => {
        if (result.status === 0) {
          lastCss = result.text || '';
          output.classList.remove('error');
          output.innerHTML = highlight(lastCss);
          status.className = 'scss-status ok';
          status.textContent = t_sc('compileOk');
        } else {
          output.classList.add('error');
          output.textContent = result.formatted || result.message || t_sc('compileErr');
          status.className = 'scss-status err';
          status.textContent = t_sc('errLine', result.line);
          lastCss = '';
        }
      });
    });
  } catch (e) {
    loading.classList.remove('show');
    output.classList.add('error');
    output.textContent = e.message;
    status.className = 'scss-status err';
    status.textContent = '✗ ' + e.message;
  }
}

// ---------- Подсветка CSS ----------
function highlight(css) {
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return esc(css)
    .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="com">$1</span>')
    .replace(/([^{}\n;]+)(\{)/g, '<span class="sel">$1</span>$2')
    .replace(/([\w-]+)(\s*:\s*)([^;}\n]+)(;?)/g,
      '<span class="prop">$1</span>$2<span class="val">$3</span>$4');
}

// ---------- Действия ----------
btnCopy.addEventListener('click', () => {
  if (!lastCss) { showToast(t_sc('compileFirst')); return; }
  navigator.clipboard.writeText(lastCss).then(() => showToast(t_sc('cssCopied')));
});

btnDownload.addEventListener('click', () => {
  if (!lastCss) { showToast(t_sc('compileFirst')); return; }
  const blob = new Blob([lastCss], { type: 'text/css' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'styles.css';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

btnExample.addEventListener('click', () => {
  input.value = EXAMPLE;
  compile();
});

styleSel.addEventListener('change', () => { if (lastCss) compile(); });

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}
