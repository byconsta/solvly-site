const L_PWD = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_PWD = {
  ru: {
    placeholder: 'Нажмите «Сгенерировать»',
    strengthWeak: 'Слабый',
    strengthMedium: 'Средний',
    strengthGood: 'Хороший',
    strengthStrong: 'Надёжный',
    copied: 'Пароль скопирован!',
    bulkItemCopied: 'Скопировано!',
    generateFirst: 'Сначала сгенерируйте пароли',
    allCopied: 'Все пароли скопированы!',
    copyTitle: 'Копировать',
  },
  en: {
    placeholder: 'Click "Generate"',
    strengthWeak: 'Weak',
    strengthMedium: 'Medium',
    strengthGood: 'Good',
    strengthStrong: 'Strong',
    copied: 'Password copied!',
    bulkItemCopied: 'Copied!',
    generateFirst: 'Generate passwords first',
    allCopied: 'All passwords copied!',
    copyTitle: 'Copy',
  },
  es: {
    placeholder: 'Haz clic en «Generar»',
    strengthWeak: 'Débil',
    strengthMedium: 'Media',
    strengthGood: 'Buena',
    strengthStrong: 'Fuerte',
    copied: '¡Contraseña copiada!',
    bulkItemCopied: '¡Copiado!',
    generateFirst: 'Genera contraseñas primero',
    allCopied: '¡Todas las contraseñas copiadas!',
    copyTitle: 'Copiar',
  },
    uk: {
    placeholder: 'Натисніть «Згенерувати»',
    strengthWeak: 'Слабкий',
    strengthMedium: 'Середній',
    strengthGood: 'Добрий',
    strengthStrong: 'Надійний',
    copied: 'Пароль скопійовано!',
    bulkItemCopied: 'Скопійовано!',
    generateFirst: 'Спочатку згенеруйте паролі',
    allCopied: 'Усі паролі скопійовано!',
    copyTitle: 'Копіювати',
  },
};

function t_pwd(key) {
  const dict = T_PWD[L_PWD] || T_PWD.ru;
  const v = dict[key];
  return v !== undefined ? v : T_PWD.ru[key];
}

const CHARS = {
  upper:   'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower:   'abcdefghijklmnopqrstuvwxyz',
  digits:  '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

const SIMILAR = /[0OoIl1S5]/g;

function generate() {
  const len      = +document.getElementById('len-range').value;
  const useUpper = document.getElementById('use-upper').checked;
  const useLower = document.getElementById('use-lower').checked;
  const useDigits= document.getElementById('use-digits').checked;
  const useSyms  = document.getElementById('use-symbols').checked;
  const excSim   = document.getElementById('use-similar').checked;

  // Хотя бы один набор должен быть выбран
  if (!useUpper && !useLower && !useDigits && !useSyms) {
    document.getElementById('use-lower').checked = true;
  }

  let pool = '';
  const required = [];

  if (useUpper)  { let s = CHARS.upper;   if (excSim) s = s.replace(SIMILAR,''); pool += s; required.push(s); }
  if (useLower)  { let s = CHARS.lower;   if (excSim) s = s.replace(SIMILAR,''); pool += s; required.push(s); }
  if (useDigits) { let s = CHARS.digits;  if (excSim) s = s.replace(SIMILAR,''); pool += s; required.push(s); }
  if (useSyms)   { let s = CHARS.symbols; pool += s; required.push(s); }

  if (!pool) return '';

  // Криптографически случайные числа
  const arr = new Uint32Array(len + required.length);
  crypto.getRandomValues(arr);

  let pwd = [];

  // Гарантируем по одному символу из каждого набора
  required.forEach((set, i) => {
    pwd.push(set[arr[len + i] % set.length]);
  });

  // Остальные символы
  for (let i = pwd.length; i < len; i++) {
    pwd.push(pool[arr[i] % pool.length]);
  }

  // Перемешиваем
  const shuffle = new Uint32Array(pwd.length);
  crypto.getRandomValues(shuffle);
  for (let i = pwd.length - 1; i > 0; i--) {
    const j = shuffle[i] % (i + 1);
    [pwd[i], pwd[j]] = [pwd[j], pwd[i]];
  }

  return pwd.join('');
}

function strength(pwd) {
  if (!pwd || pwd === t_pwd('placeholder')) return { score: 0, label: '' };
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (pwd.length >= 16) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[a-z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  if (score <= 2) return { score: 1, label: t_pwd('strengthWeak'), color: '#EF4444' };
  if (score <= 4) return { score: 2, label: t_pwd('strengthMedium'), color: '#F59E0B' };
  if (score <= 5) return { score: 3, label: t_pwd('strengthGood'), color: '#3B82F6' };
  return { score: 4, label: t_pwd('strengthStrong'), color: '#22C55E' };
}

function updateDisplay(pwd) {
  const textEl   = document.getElementById('pwd-text');
  const fill     = document.getElementById('strength-fill');
  const label    = document.getElementById('strength-label');

  textEl.textContent = pwd;

  // Подсветка символов
  if (pwd && pwd !== t_pwd('placeholder')) {
    // Та же причина, что и в пакетной генерации: символ пароля нельзя
    // склеивать в строку HTML. Собираем узлы и кладём символ в textContent.
    textEl.textContent = '';
    const frag = document.createDocumentFragment();
    pwd.split('').forEach(ch => {
      const kind = /[A-Z]/.test(ch) ? 'upper'
                 : /[a-z]/.test(ch) ? 'lower'
                 : /[0-9]/.test(ch) ? 'digit'
                 : 'symbol';
      const el = document.createElement('span');
      el.className = 'pwd-char ' + kind;
      el.textContent = ch;
      frag.appendChild(el);
    });
    textEl.appendChild(frag);
  }

  const s = strength(pwd);
  fill.style.width = (s.score / 4 * 100) + '%';
  fill.style.background = s.color || 'var(--border)';
  label.textContent = s.label;
  label.style.color = s.color || 'var(--muted)';
}

function generateAndShow() {
  const pwd = generate();
  updateDisplay(pwd);
  return pwd;
}

// Кнопки
document.getElementById('btn-generate').addEventListener('click', generateAndShow);
document.getElementById('btn-refresh').addEventListener('click', generateAndShow);

document.getElementById('btn-copy').addEventListener('click', () => {
  const text = document.getElementById('pwd-text').textContent;
  if (!text || text === t_pwd('placeholder')) return;
  navigator.clipboard.writeText(text).then(() => showToast(t_pwd('copied')));
});

// Длина
const lenRange = document.getElementById('len-range');
lenRange.addEventListener('input', () => {
  document.getElementById('len-val').textContent = lenRange.value;
  updatePresets();
});

function updatePresets() {
  document.querySelectorAll('[data-len]').forEach(b => {
    b.classList.toggle('active', +b.dataset.len === +lenRange.value);
  });
}

document.querySelectorAll('[data-len]').forEach(btn => {
  btn.addEventListener('click', () => {
    lenRange.value = btn.dataset.len;
    document.getElementById('len-val').textContent = btn.dataset.len;
    updatePresets();
  });
});

// Пакетная генерация
document.getElementById('btn-bulk-gen').addEventListener('click', () => {
  const count = +document.getElementById('bulk-count').value;
  const list = document.getElementById('pwd-bulk-list');
  list.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const pwd = generate();
    const row = document.createElement('div');
    row.className = 'pwd-bulk-row';

    // Только textContent, никакого innerHTML: в наборе символов есть «<», «>»
    // и «&». При вставке через innerHTML браузер принимал «<» за начало тега —
    // остаток пароля пропадал, кнопка копирования затягивалась внутрь него и
    // съезжала на другую строку, а «&» мог быть съеден как начало сущности.
    // Пароль при этом молча обрезался, и человек копировал не то, что видел.
    const span = document.createElement('span');
    span.className = 'pwd-bulk-text';
    span.textContent = pwd;

    const btn = document.createElement('button');
    btn.className = 'pwd-icon-btn';
    btn.type = 'button';
    btn.title = t_pwd('copyTitle');
    btn.textContent = '⎘';
    // Пароль держим в замыкании, а не в атрибуте onclick: в атрибуте его
    // пришлось бы экранировать дважды — как HTML и как строку JS.
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(pwd).then(() => showToast(t_pwd('bulkItemCopied')));
    });

    row.appendChild(span);
    row.appendChild(btn);
    list.appendChild(row);
  }
});

document.getElementById('btn-bulk-copy').addEventListener('click', () => {
  const rows = document.querySelectorAll('.pwd-bulk-text');
  if (!rows.length) { showToast(t_pwd('generateFirst')); return; }
  const text = [...rows].map(r => r.textContent).join('\n');
  navigator.clipboard.writeText(text).then(() => showToast(t_pwd('allCopied')));
});

// Копирование кликом по паролю
document.getElementById('pwd-display').addEventListener('click', (e) => {
  if (e.target.closest('.pwd-icon-btn')) return;
  const text = document.getElementById('pwd-text').textContent;
  if (!text || text === t_pwd('placeholder')) return;
  navigator.clipboard.writeText(text).then(() => showToast(t_pwd('copied')));
});

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// FAQ handled via onclick in HTML

// Авто-генерация при загрузке
generateAndShow();
