const inputs = {
  2:  document.getElementById('bc-bin'),
  8:  document.getElementById('bc-oct'),
  10: document.getElementById('bc-dec'),
  16: document.getElementById('bc-hex'),
};
const customInput = document.getElementById('bc-custom');
const customBase  = document.getElementById('bc-custom-base');
const errorEl = document.getElementById('bc-error');
const toast = document.getElementById('toast');

// Валидные символы для основания
function validChars(base) {
  const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);
  return new RegExp('^[' + digits + ']*$', 'i');
}

// Обновить все поля из десятичного значения (BigInt)
function updateAll(exceptEl, decValue) {
  Object.entries(inputs).forEach(([base, el]) => {
    if (el === exceptEl) return;
    el.value = decValue === null ? '' : decValue.toString(+base).toUpperCase();
  });
  // Произвольная система
  if (customInput !== exceptEl) {
    const cb = clampBase(customBase.value);
    customInput.value = decValue === null ? '' : decValue.toString(cb).toUpperCase();
  }
}

function clampBase(v) {
  let n = parseInt(v, 10);
  if (isNaN(n) || n < 2) n = 2;
  if (n > 36) n = 36;
  return n;
}

// Парсинг строки в BigInt по основанию
function parseBig(str, base) {
  str = str.trim().toLowerCase();
  if (str === '') return null;
  let neg = false;
  if (str[0] === '-') { neg = true; str = str.slice(1); }

  const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
  let result = 0n;
  const bigBase = BigInt(base);
  for (const ch of str) {
    const d = digits.indexOf(ch);
    if (d === -1 || d >= base) throw new Error('invalid');
    result = result * bigBase + BigInt(d);
  }
  return neg ? -result : result;
}

// Обработчик ввода для стандартных полей
Object.entries(inputs).forEach(([base, el]) => {
  base = +base;
  el.addEventListener('input', () => {
    errorEl.style.display = 'none';
    el.classList.remove('bc-invalid');

    if (!validChars(base).test(el.value.replace(/^-/, ''))) {
      el.classList.add('bc-invalid');
      showError(`Недопустимые символы для основания ${base}`);
      return;
    }
    try {
      const dec = parseBig(el.value, base);
      updateAll(el, dec);
    } catch {
      el.classList.add('bc-invalid');
      showError(`Недопустимое число для основания ${base}`);
    }
  });
});

// Произвольная система
customInput.addEventListener('input', () => {
  errorEl.style.display = 'none';
  customInput.classList.remove('bc-invalid');
  const cb = clampBase(customBase.value);

  if (!validChars(cb).test(customInput.value.replace(/^-/, ''))) {
    customInput.classList.add('bc-invalid');
    showError(`Недопустимые символы для основания ${cb}`);
    return;
  }
  try {
    const dec = parseBig(customInput.value, cb);
    updateAll(customInput, dec);
  } catch {
    customInput.classList.add('bc-invalid');
    showError(`Недопустимое число для основания ${cb}`);
  }
});

// Смена основания произвольной системы — пересчитываем из десятичного
customBase.addEventListener('input', () => {
  const cb = clampBase(customBase.value);
  const dec = parseBig(inputs[10].value, 10);
  if (dec !== null) {
    customInput.value = dec.toString(cb).toUpperCase();
  }
});

// Копирование
document.querySelectorAll('.bc-copy').forEach(btn => {
  btn.addEventListener('click', () => {
    const el = document.getElementById(btn.dataset.target);
    if (!el.value) return;
    navigator.clipboard.writeText(el.value).then(() => showToast('Скопировано!'));
  });
});

// Очистка
document.getElementById('bc-clear').addEventListener('click', () => {
  Object.values(inputs).forEach(el => { el.value = ''; el.classList.remove('bc-invalid'); });
  customInput.value = '';
  customInput.classList.remove('bc-invalid');
  errorEl.style.display = 'none';
});

function showError(msg) {
  errorEl.style.display = 'block';
  errorEl.textContent = '⚠ ' + msg;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
