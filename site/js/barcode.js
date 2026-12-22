// ============================================================
// Генератор штрихкодов: EAN-13, EAN-8, UPC-A, Code 128.
// Кодирование написано здесь целиком — библиотека не нужна.
// Выход: настоящий вектор (SVG) и картинка (PNG), бесплатно и без пометок.
// ============================================================

// Левая половина, набор A. Правая половина — те же полосы наоборот
// (единицы и нули меняются местами), набор B — набор C задом наперёд.
const L = ['0001101','0011001','0010011','0111101','0100011',
           '0110001','0101111','0111011','0110111','0001011'];
const G = ['0100111','0110011','0011011','0100001','0011101',
           '0111001','0000101','0010001','0001001','0010111'];
const R = ['1110010','1100110','1101100','1000010','1011100',
           '1001110','1010000','1000100','1001000','1110100'];

// У EAN-13 тринадцатая цифра нигде не рисуется полосами: её кодирует
// сам порядок наборов A и B в левой половине. Это и позволяет уместить
// 13 цифр в 12 знакомест.
const PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG',
                'LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];

// Code 128: ширины штрихов и пробелов, по шесть на знак.
const C128 = [
'212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
'221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
'221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
'212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
'231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
'231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
'314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
'112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
'111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
'214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
'114131','311141','411131','211412','211214','211232','2331112'];

const T_BC = {
  ru: {
    noteEan13: 'Товарный штрихкод, который печатают на упаковке. 13 цифр: код страны, код изготовителя, код товара и контрольная цифра.',
    noteEan8: 'Укороченный вариант для маленьких упаковок — жвачка, пробники. 8 цифр.',
    noteUpca: 'Североамериканский стандарт, 12 цифр. По сути EAN-13 с нулём впереди.',
    noteCode128: 'Для складов, логистики и внутренних нужд. Кодирует буквы, цифры и знаки любой длины. В рознице не применяется.',
    enterText: 'Введите текст',
    badChars: 'Есть символы, которые Code 128 не кодирует. Допустимы латиница, цифры и знаки препинания.',
    code128Done: (n) => 'Готово. Code 128 кодирует ' + n + ' симв.',
    enterDigits: 'Введите цифры',
    tooLong: (need, got) => 'Слишком длинно: нужно ' + need + ' цифр, введено ' + got,
    checkDigitComputed: (cd, full) => 'Контрольная цифра посчитана: ' + cd + '. Полный код: ' + full,
    notEnoughDigits: (need, needMinus1) => 'Не хватает цифр: нужно ' + need + ' (или ' + needMinus1 + ', тогда последнюю посчитаем сами)',
    checkDigitWrong: (given, cd) => 'Контрольная цифра неверна: у вас ' + given + ', должна быть ' + cd + '. Такой код не прочитает кассовый сканер.',
    checkDigitOk: 'Контрольная цифра верна',
    emptyHint: 'Здесь появится штрихкод',
    svgCopied: 'SVG скопирован',
    copyFailed: 'Не удалось скопировать',
    pngFailed: 'Не удалось создать PNG',
    valueLabelCode128: 'Текст или цифры',
    valueLabelDigits: (need, needMinus1) => 'Цифры (' + need + ', или ' + needMinus1 + ' — последнюю посчитаем)',
  },
  en: {
    noteEan13: 'The retail barcode printed on packaging. 13 digits: country code, manufacturer code, product code, and a check digit.',
    noteEan8: 'A shortened version for small packages — gum, samples. 8 digits.',
    noteUpca: 'The North American standard, 12 digits. Essentially EAN-13 with a leading zero.',
    noteCode128: 'For warehouses, logistics, and internal use. Encodes letters, digits, and symbols of any length. Not used at retail.',
    enterText: 'Enter text',
    badChars: "There are characters Code 128 can't encode. Latin letters, digits, and punctuation are allowed.",
    code128Done: (n) => 'Done. Code 128 encodes ' + n + ' char.',
    enterDigits: 'Enter digits',
    tooLong: (need, got) => 'Too long: need ' + need + ' digits, got ' + got,
    checkDigitComputed: (cd, full) => 'Check digit computed: ' + cd + '. Full code: ' + full,
    notEnoughDigits: (need, needMinus1) => 'Not enough digits: need ' + need + ' (or ' + needMinus1 + ', and we\'ll compute the last one)',
    checkDigitWrong: (given, cd) => 'The check digit is wrong: you entered ' + given + ', it should be ' + cd + '. A checkout scanner won\'t read this code.',
    checkDigitOk: 'The check digit is correct',
    emptyHint: 'Your barcode will appear here',
    svgCopied: 'SVG copied',
    copyFailed: 'Could not copy',
    pngFailed: 'Could not create the PNG',
    valueLabelCode128: 'Text or digits',
    valueLabelDigits: (need, needMinus1) => 'Digits (' + need + ', or ' + needMinus1 + ' — we\'ll compute the last one)',
  },
  es: {
    noteEan13: 'El código de barras comercial que se imprime en el envase. 13 dígitos: código de país, código de fabricante, código de producto y dígito de control.',
    noteEan8: 'Versión reducida para envases pequeños — chicles, muestras. 8 dígitos.',
    noteUpca: 'El estándar norteamericano, 12 dígitos. En esencia, un EAN-13 con un cero al inicio.',
    noteCode128: 'Para almacenes, logística y uso interno. Codifica letras, números y símbolos de cualquier longitud. No se usa en el comercio minorista.',
    enterText: 'Introduce el texto',
    badChars: 'Hay caracteres que Code 128 no puede codificar. Se admiten letras latinas, números y signos de puntuación.',
    code128Done: (n) => 'Listo. Code 128 codifica ' + n + ' car.',
    enterDigits: 'Introduce los dígitos',
    tooLong: (need, got) => 'Demasiado largo: se necesitan ' + need + ' dígitos, se introdujeron ' + got,
    checkDigitComputed: (cd, full) => 'Dígito de control calculado: ' + cd + '. Código completo: ' + full,
    notEnoughDigits: (need, needMinus1) => 'Faltan dígitos: se necesitan ' + need + ' (o ' + needMinus1 + ', y calcularemos el último)',
    checkDigitWrong: (given, cd) => 'El dígito de control es incorrecto: introdujiste ' + given + ', debería ser ' + cd + '. Un lector de caja no leerá este código.',
    checkDigitOk: 'El dígito de control es correcto',
    emptyHint: 'Aquí aparecerá el código de barras',
    svgCopied: 'SVG copiado',
    copyFailed: 'No se pudo copiar',
    pngFailed: 'No se pudo crear el PNG',
    valueLabelCode128: 'Texto o dígitos',
    valueLabelDigits: (need, needMinus1) => 'Dígitos (' + need + ', o ' + needMinus1 + ' — calcularemos el último)',
  },
    uk: {
    noteEan13: 'Товарний штрихкод, який друкують на упаковці. 13 цифр: код країни, код виробника, код товару та контрольна цифра.',
    noteEan8: 'Скорочений варіант для малих упаковок — жуйка, пробники. 8 цифр.',
    noteUpca: 'Північноамериканський стандарт, 12 цифр. По суті EAN-13 з нулем попереду.',
    noteCode128: 'Для складів, логістики та внутрішніх потреб. Кодує літери, цифри та знаки будь-якої довжини. У роздробі не застосовується.',
    enterText: 'Введіть текст',
    badChars: 'Є символи, які Code 128 не кодує. Допустимі латиниця, цифри та розділові знаки.',
    code128Done: (n) => 'Готово. Code 128 кодує ' + n + ' симв.',
    enterDigits: 'Введіть цифри',
    tooLong: (need, got) => 'Задовго: потрібно ' + need + ' цифр, введено ' + got,
    checkDigitComputed: (cd, full) => 'Контрольну цифру пораховано: ' + cd + '. Повний код: ' + full,
    notEnoughDigits: (need, needMinus1) => 'Не вистачає цифр: потрібно ' + need + ' (або ' + needMinus1 + ', тоді останню порахуємо самі)',
    checkDigitWrong: (given, cd) => 'Контрольна цифра невірна: у вас ' + given + ', має бути ' + cd + '. Такий код не прочитає касовий сканер.',
    checkDigitOk: 'Контрольна цифра вірна',
    emptyHint: 'Тут з’явиться штрихкод',
    svgCopied: 'SVG скопійовано',
    copyFailed: 'Не вдалося скопіювати',
    pngFailed: 'Не вдалося створити PNG',
    valueLabelCode128: 'Текст або цифри',
    valueLabelDigits: (need, needMinus1) => 'Цифри (' + need + ', або ' + needMinus1 + ' — останню порахуємо)',
  },
};
const L_BC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
function t_bc(key) {
  const dict = T_BC[L_BC] || T_BC.ru;
  return dict[key] !== undefined ? dict[key] : T_BC.ru[key];
}

const TYPES = {
  ean13: { digits: 13, label: 'EAN-13', get note() { return t_bc('noteEan13'); } },
  ean8:  { digits: 8,  label: 'EAN-8',  get note() { return t_bc('noteEan8'); } },
  upca:  { digits: 12, label: 'UPC-A',  get note() { return t_bc('noteUpca'); } },
  code128:{ digits: 0, label: 'Code 128', get note() { return t_bc('noteCode128'); } }
};

const typeTabs   = document.getElementById('type-tabs');
const valueInput = document.getElementById('bc-value');
const valueLabel = document.getElementById('value-label');
const typeNote   = document.getElementById('type-note');
const verdict    = document.getElementById('verdict');
const svgBox     = document.getElementById('svg-box');
const heightIn   = document.getElementById('bc-height');
const showText   = document.getElementById('show-text');
const btnSvg     = document.getElementById('btn-svg');
const btnPng     = document.getElementById('btn-png');
const btnCopy    = document.getElementById('btn-copy');
const toast      = document.getElementById('toast');

let type = 'ean13';
let lastSvg = '';

// ============================================================
// Контрольная цифра
// ============================================================
// Считается одинаково для EAN-8, EAN-13 и UPC-A: цифры справа налево
// умножаются попеременно на 3 и 1, сумма дополняется до круглого десятка.
// Именно её чаще всего считают неправильно — отсюда штрихкоды,
// которые не читаются кассовым сканером.
function checkDigit(digits) {
  let sum = 0;
  for (let i = digits.length - 1, w = 3; i >= 0; i--, w = w === 3 ? 1 : 3) {
    sum += +digits[i] * w;
  }
  return (10 - (sum % 10)) % 10;
}

// ============================================================
// Кодирование
// ============================================================
function encodeEan13(code) {
  const first = +code[0];
  const left = code.slice(1, 7), right = code.slice(7);
  let bits = '101';
  for (let i = 0; i < 6; i++) {
    bits += (PARITY[first][i] === 'L' ? L : G)[+left[i]];
  }
  bits += '01010';
  for (let i = 0; i < 6; i++) bits += R[+right[i]];
  return bits + '101';
}

function encodeEan8(code) {
  let bits = '101';
  for (let i = 0; i < 4; i++) bits += L[+code[i]];
  bits += '01010';
  for (let i = 4; i < 8; i++) bits += R[+code[i]];
  return bits + '101';
}

// UPC-A — это EAN-13 с ведущим нулём, поэтому отдельного кодировщика нет.
function encodeUpca(code) { return encodeEan13('0' + code); }

function encodeCode128(text) {
  // Набор B: цифры, заглавные и строчные буквы, знаки. Самый универсальный.
  const values = [104];                    // старт в наборе B
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    if (c < 32 || c > 126) return null;     // вне набора — честный отказ
    values.push(c - 32);
  }
  // Контрольный знак: сумма значений с их позициями по модулю 103.
  let sum = values[0];
  for (let i = 1; i < values.length; i++) sum += values[i] * i;
  values.push(sum % 103);
  values.push(106);                        // стоп

  let bits = '';
  values.forEach(v => {
    const widths = C128[v];
    let dark = true;
    for (const w of widths) {
      bits += (dark ? '1' : '0').repeat(+w);
      dark = !dark;
    }
  });
  return bits;
}

// ============================================================
// Разбор ввода
// ============================================================
function parse() {
  const raw = valueInput.value.trim();

  if (type === 'code128') {
    if (!raw) return { error: t_bc('enterText') };
    const bits = encodeCode128(raw);
    if (!bits) return { error: t_bc('badChars') };
    return { bits: bits, text: raw, ok: t_bc('code128Done')(raw.length) };
  }

  const digits = raw.replace(/\D/g, '');
  const need = TYPES[type].digits;

  if (!digits) return { error: t_bc('enterDigits') };
  if (digits.length > need) return { error: t_bc('tooLong')(need, digits.length) };

  // Дописать последнюю цифру самим — то, ради чего сюда и приходят.
  if (digits.length === need - 1) {
    const cd = checkDigit(digits);
    const full = digits + cd;
    return { bits: enc(full), text: full, ok: t_bc('checkDigitComputed')(cd, full), computed: true };
  }

  if (digits.length < need - 1) {
    return { error: t_bc('notEnoughDigits')(need, need - 1) };
  }

  // Введено полностью — сверяем последнюю цифру.
  const body = digits.slice(0, -1);
  const given = +digits.slice(-1);
  const cd = checkDigit(body);
  if (given !== cd) {
    return { error: t_bc('checkDigitWrong')(given, cd), bits: enc(digits), text: digits, bad: true };
  }
  return { bits: enc(digits), text: digits, ok: t_bc('checkDigitOk') };
}

function enc(code) {
  if (type === 'ean13') return encodeEan13(code);
  if (type === 'ean8')  return encodeEan8(code);
  if (type === 'upca')  return encodeUpca(code);
  return null;
}

// ============================================================
// Отрисовка
// ============================================================
// Строим SVG сразу вектором: полосы одной толщины склеиваются в один
// прямоугольник, а не рисуются по модулю — файл выходит компактным
// и не тормозит в редакторах.
function buildSvg(bits, text) {
  const unit = 2;                       // ширина одного модуля
  const h = Math.max(20, Math.min(120, +heightIn.value || 60));
  const withText = showText.checked && text;
  const padX = 8, padTop = 4;
  const textH = withText ? 14 : 0;
  const w = bits.length * unit + padX * 2;
  const total = h + padTop + textH + 4;

  // Крайние и центральные штрихи у EAN длиннее остальных — по ним
  // сканер находит границы кода. Отмечаем их позиции.
  const longs = guardPositions(bits.length);

  let d = '';
  let i = 0;
  while (i < bits.length) {
    if (bits[i] === '0') { i++; continue; }
    let len = 1;
    while (i + len < bits.length && bits[i + len] === '1') len++;
    const isLong = longs.some(g => i >= g[0] && i + len <= g[1]);
    const bh = isLong ? h + (withText ? 8 : 0) : h;
    d += 'M' + (padX + i * unit) + ' ' + padTop + 'h' + (len * unit) + 'v' + bh + 'h-' + (len * unit) + 'z';
    i += len;
  }

  let svg = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + total +
    '" viewBox="0 0 ' + w + ' ' + total + '" shape-rendering="crispEdges">\n' +
    '  <rect width="' + w + '" height="' + total + '" fill="#FFFFFF"/>\n' +
    '  <path fill="#000000" d="' + d + '"/>\n';

  if (withText) {
    svg += '  <text x="' + (w / 2) + '" y="' + (total - 3) +
      '" font-family="monospace" font-size="12" text-anchor="middle" fill="#000000">' +
      escXml(text) + '</text>\n';
  }
  return svg + '</svg>';
}

// У EAN-13 и EAN-8 удлинённые штрихи стоят по краям и в середине.
// У Code 128 таких нет — там все одной длины.
function guardPositions(len) {
  if (type === 'code128') return [];
  if (type === 'ean8')    return [[0, 3], [31, 36], [64, 67]];
  return [[0, 3], [45, 50], [92, 95]];   // EAN-13 и UPC-A
}

function escXml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function update() {
  const r = parse();

  verdict.className = 'bc-verdict';
  if (r.error) {
    verdict.textContent = '⛔ ' + r.error;
    verdict.classList.add(r.bad ? 'err' : 'warn');
  } else {
    verdict.textContent = '✅ ' + r.ok;
    verdict.classList.add('ok');
  }

  if (!r.bits) {
    svgBox.innerHTML = '<div class="bc-empty">' + t_bc('emptyHint') + '</div>';
    lastSvg = '';
    btnSvg.disabled = btnPng.disabled = btnCopy.disabled = true;
    return;
  }

  lastSvg = buildSvg(r.bits, r.text);
  svgBox.innerHTML = lastSvg.replace(/^<\?xml[^>]*\?>\n/, '');
  btnSvg.disabled = btnPng.disabled = btnCopy.disabled = false;
}

// ============================================================
// Управление
// ============================================================
typeTabs.addEventListener('click', e => {
  const b = e.target.closest('.bc-tab');
  if (!b) return;
  typeTabs.querySelectorAll('.bc-tab').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  type = b.dataset.type;

  const t = TYPES[type];
  typeNote.textContent = t.note;
  if (type === 'code128') {
    valueLabel.textContent = t_bc('valueLabelCode128');
    valueInput.placeholder = 'SKU-000123';
    valueInput.removeAttribute('inputmode');
  } else {
    valueLabel.textContent = t_bc('valueLabelDigits')(t.digits, t.digits - 1);
    valueInput.placeholder = '4' + '0'.repeat(t.digits - 2) + '…';
    valueInput.setAttribute('inputmode', 'numeric');
  }
  update();
});

[valueInput, heightIn, showText].forEach(el => {
  el.addEventListener('input', update);
  el.addEventListener('change', update);
});

btnSvg.addEventListener('click', () => {
  download(new Blob([lastSvg], { type: 'image/svg+xml' }), name() + '.svg');
});

btnCopy.addEventListener('click', () => {
  navigator.clipboard.writeText(lastSvg)
    .then(() => showToast(t_bc('svgCopied')))
    .catch(() => showToast(t_bc('copyFailed')));
});

btnPng.addEventListener('click', () => {
  const svg = svgBox.querySelector('svg');
  if (!svg) return;
  // Рисуем в тройном размере: штрихкод часто печатают, и на бумаге
  // экранного разрешения не хватает.
  const scale = 3;
  const w = +svg.getAttribute('width'), h = +svg.getAttribute('height');
  const img = new Image();
  const url = URL.createObjectURL(new Blob([lastSvg], { type: 'image/svg+xml' }));
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = w * scale; c.height = h * scale;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.imageSmoothingEnabled = false;   // штрихи должны остаться резкими
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(b => {
      if (b) download(b, name() + '.png');
      URL.revokeObjectURL(url);
      c.width = c.height = 0;
    }, 'image/png');
  };
  img.onerror = () => { URL.revokeObjectURL(url); showToast(t_bc('pngFailed')); };
  img.src = url;
});

function name() {
  const v = valueInput.value.trim().replace(/[\\/:*?"<>|]/g, '') || 'barcode';
  return TYPES[type].label + '-' + v;
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

typeNote.textContent = TYPES.ean13.note;
update();
