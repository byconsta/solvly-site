const input   = document.getElementById('ue-input');
const output  = document.getElementById('ue-output');
const errorEl = document.getElementById('ue-error');
const toast   = document.getElementById('toast');

let direction = 'encode';
let mode      = 'component';

// ============================================================
// i18n
// ============================================================
const T_UE = {
  ru: {
    inTitleEncode: 'Исходный текст',
    inTitleDecode: 'Закодированный URL',
    outTitleEncode: 'Закодировано',
    outTitleDecode: 'Раскодировано',
    invalidSequence: '❌ Некорректная последовательность — проверьте символы % в исходной строке',
    emptyEm: '<em>пусто</em>',
    chars0: '0 символов',
    charsCount: (n) => `${n} ${plural(n, 'символ', 'символа', 'символов')}`,
    sampleEncode: 'https://solvly.xyz/поиск?запрос=привет мир&тип=всё',
    sampleDecode: 'https://solvly.xyz/%D0%BF%D0%BE%D0%B8%D1%81%D0%BA?q=%D0%BF%D1%80%D0%B8%D0%B2%D0%B5%D1%82+%D0%BC%D0%B8%D1%80&type=all',
    pasteFailed: 'Не удалось вставить',
    nothingToCopy: 'Нечего копировать',
    copied: 'Скопировано!',
    noResult: 'Нет результата',
  },
  en: {
    inTitleEncode: 'Source text',
    inTitleDecode: 'Encoded URL',
    outTitleEncode: 'Encoded',
    outTitleDecode: 'Decoded',
    invalidSequence: '❌ Invalid sequence — check the % characters in the source string',
    emptyEm: '<em>empty</em>',
    chars0: '0 characters',
    charsCount: (n) => `${n} ${n === 1 ? 'character' : 'characters'}`,
    sampleEncode: 'https://solvly.xyz/search?query=hello world&type=café',
    sampleDecode: 'https://solvly.xyz/search?query=hello%20world&type=caf%C3%A9',
    pasteFailed: 'Could not paste',
    nothingToCopy: 'Nothing to copy',
    copied: 'Copied!',
    noResult: 'No result',
  },
  es: {
    inTitleEncode: 'Texto original',
    inTitleDecode: 'URL codificada',
    outTitleEncode: 'Codificado',
    outTitleDecode: 'Decodificado',
    invalidSequence: '❌ Secuencia no válida — revisa los caracteres % en la cadena original',
    emptyEm: '<em>vacío</em>',
    chars0: '0 caracteres',
    charsCount: (n) => `${n} ${n === 1 ? 'carácter' : 'caracteres'}`,
    sampleEncode: 'https://solvly.xyz/búsqueda?consulta=hola mundo&tipo=todo',
    sampleDecode: 'https://solvly.xyz/b%C3%BAsqueda?consulta=hola%20mundo&tipo=todo',
    pasteFailed: 'No se pudo pegar',
    nothingToCopy: 'Nada que copiar',
    copied: '¡Copiado!',
    noResult: 'Sin resultado',
  },
    uk: {
    inTitleEncode: 'Вихідний текст',
    inTitleDecode: 'Закодований URL',
    outTitleEncode: 'Закодовано',
    outTitleDecode: 'Розкодовано',
    invalidSequence: '❌ Некоректна послідовність — перевірте символи % у вихідному рядку',
    emptyEm: '<em>порожньо</em>',
    chars0: '0 символів',
    charsCount: (n) => `${n} ${plural(n, 'символ', 'символи', 'символів')}`,
    sampleEncode: 'https://solvly.xyz/пошук?запит=привіт світ&тип=усе',
    sampleDecode: 'https://solvly.xyz/%D0%BF%D0%BE%D0%B8%D1%81%D0%BA?q=%D0%BF%D1%80%D0%B8%D0%B2%D0%B5%D1%82+%D0%BC%D0%B8%D1%80&type=all',
    pasteFailed: 'Не вдалося вставити',
    nothingToCopy: 'Нічого копіювати',
    copied: 'Скопійовано!',
    noResult: 'Немає результату',
  },
};
const L_UE = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_ue(key, ...args) {
  const entry = (T_UE[L_UE] && T_UE[L_UE][key] !== undefined) ? T_UE[L_UE][key] : T_UE.ru[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}

// ============================================================
// Переключение направления
// ============================================================
document.querySelectorAll('.ue-dir-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ue-dir-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    direction = btn.dataset.dir;

    const enc = direction === 'encode';
    document.getElementById('in-title').textContent  = enc ? t_ue('inTitleEncode') : t_ue('inTitleDecode');
    document.getElementById('out-title').textContent = enc ? t_ue('outTitleEncode') : t_ue('outTitleDecode');
    document.getElementById('ue-mode-block').style.display = enc ? 'flex' : 'none';

    convert();
  });
});

// Режим кодирования
document.querySelectorAll('.ue-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ue-mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    mode = btn.dataset.mode;
    convert();
  });
});

// ============================================================
// Конвертация
// ============================================================
function convert() {
  const text = input.value;
  errorEl.style.display = 'none';
  updateStats(input, 'in-stats');

  if (!text) {
    output.value = '';
    document.getElementById('out-stats').textContent = '—';
    document.getElementById('ue-params-block').style.display = 'none';
    return;
  }

  try {
    if (direction === 'encode') {
      output.value = mode === 'component'
        ? encodeURIComponent(text)
        : encodeURI(text);
    } else {
      // Декодирование: поддержка + как пробела
      const prepared = text.replace(/\+/g, ' ');
      output.value = decodeURIComponent(prepared);
    }
    updateStats(output, 'out-stats');
    showParams(direction === 'encode' ? text : output.value);

  } catch(e) {
    output.value = '';
    errorEl.style.display = 'block';
    errorEl.textContent = t_ue('invalidSequence');
    document.getElementById('out-stats').textContent = '—';
    document.getElementById('ue-params-block').style.display = 'none';
  }
}

// ============================================================
// Разбор параметров URL
// ============================================================
function showParams(str) {
  const block = document.getElementById('ue-params-block');
  const qIndex = str.indexOf('?');

  if (qIndex === -1 || !/^https?:\/\//i.test(str.trim())) {
    block.style.display = 'none';
    return;
  }

  const query = str.slice(qIndex + 1).split('#')[0];
  if (!query) { block.style.display = 'none'; return; }

  const pairs = query.split('&').filter(Boolean);
  if (!pairs.length) { block.style.display = 'none'; return; }

  block.style.display = 'block';
  document.getElementById('ue-params').innerHTML = pairs.map(p => {
    const eq = p.indexOf('=');
    const key = eq === -1 ? p : p.slice(0, eq);
    const val = eq === -1 ? '' : p.slice(eq + 1);
    let decodedVal = val;
    try { decodedVal = decodeURIComponent(val.replace(/\+/g, ' ')); } catch {}
    return `
      <div class="ue-param-row">
        <span class="ue-param-key">${escHtml(safeDecode(key))}</span>
        <span class="ue-param-val">${escHtml(decodedVal) || t_ue('emptyEm')}</span>
      </div>`;
  }).join('');
}

function safeDecode(s) {
  try { return decodeURIComponent(s.replace(/\+/g, ' ')); }
  catch { return s; }
}

// ============================================================
// Статистика
// ============================================================
function updateStats(el, statsId) {
  const len = el.value.length;
  document.getElementById(statsId).textContent =
    len ? t_ue('charsCount', len) : (statsId === 'in-stats' ? t_ue('chars0') : '—');
}

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

// ============================================================
// События
// ============================================================
input.addEventListener('input', convert);

document.getElementById('btn-sample').addEventListener('click', () => {
  input.value = direction === 'encode' ? t_ue('sampleEncode') : t_ue('sampleDecode');
  convert();
});

document.getElementById('btn-paste').addEventListener('click', async () => {
  try {
    input.value = await navigator.clipboard.readText();
    convert();
  } catch { showToast(t_ue('pasteFailed')); }
});

document.getElementById('btn-clear').addEventListener('click', () => {
  input.value = ''; output.value = '';
  errorEl.style.display = 'none';
  convert();
});

document.getElementById('btn-copy-out').addEventListener('click', () => {
  if (!output.value) { showToast(t_ue('nothingToCopy')); return; }
  navigator.clipboard.writeText(output.value).then(() => showToast(t_ue('copied')));
});

// Перенести результат в поле ввода и переключить направление
document.getElementById('btn-swap').addEventListener('click', () => {
  if (!output.value) { showToast(t_ue('noResult')); return; }
  input.value = output.value;
  const target = direction === 'encode' ? 'decode' : 'encode';
  document.querySelector(`.ue-dir-btn[data-dir="${target}"]`).click();
});

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

convert();
