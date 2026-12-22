const L_CC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_CC = {
  ru: {
    copy: 'Копировать',
    copied: '✓ Скопировано',
    black: 'Чёрный', white: 'Белый', gray: 'Серый',
    dark: 'Тёмный', light: 'Светлый',
    red: 'Красный', orange: 'Оранжевый', yellow: 'Жёлтый', green: 'Зелёный',
    cyan: 'Голубой', blue: 'Синий', purple: 'Фиолетовый', magenta: 'Пурпурный', pink: 'Розовый',
  },
  en: {
    copy: 'Copy',
    copied: '✓ Copied',
    black: 'Black', white: 'White', gray: 'Gray',
    dark: 'Dark', light: 'Light',
    red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green',
    cyan: 'Cyan', blue: 'Blue', purple: 'Purple', magenta: 'Magenta', pink: 'Pink',
  },
  es: {
    copy: 'Copiar',
    copied: '✓ Copiado',
    black: 'Negro', white: 'Blanco', gray: 'Gris',
    dark: 'Oscuro', light: 'Claro',
    red: 'Rojo', orange: 'Naranja', yellow: 'Amarillo', green: 'Verde',
    cyan: 'Cian', blue: 'Azul', purple: 'Violeta', magenta: 'Magenta', pink: 'Rosa',
  },
    uk: {
    copy: 'Копіювати',
    copied: '✓ Скопійовано',
    black: 'Чорний', white: 'Білий', gray: 'Сірий',
    dark: 'Темний', light: 'Світлий',
    red: 'Червоний', orange: 'Помаранчевий', yellow: 'Жовтий', green: 'Зелений',
    cyan: 'Блакитний', blue: 'Синій', purple: 'Фіолетовий', magenta: 'Пурпуровий', pink: 'Рожевий',
  },
};
function t_cc(key) {
  const dict = T_CC[L_CC] || T_CC.ru;
  const v = dict[key];
  return v !== undefined ? v : T_CC.ru[key];
}

// ============================================================
// Конверсии
// ============================================================

function hexToRgb(hex) {
  hex = hex.replace(/^#/, '');
  if (hex.length === 3) hex = hex.split('').map(c => c+c).join('');
  const n = parseInt(hex, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex({ r, g, b }) {
  return [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function rgbToCmyk({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round((1 - r - k) / (1 - k) * 100),
    m: Math.round((1 - g - k) / (1 - k) * 100),
    y: Math.round((1 - b - k) / (1 - k) * 100),
    k: Math.round(k * 100),
  };
}

function cmykToRgb({ c, m, y, k }) {
  c /= 100; m /= 100; y /= 100; k /= 100;
  return {
    r: Math.round(255 * (1 - c) * (1 - k)),
    g: Math.round(255 * (1 - m) * (1 - k)),
    b: Math.round(255 * (1 - y) * (1 - k)),
  };
}

function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb({ h, s, l }) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToHsv({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  if (d === 0) { h = 0; }
  else {
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) };
}

function hsvToRgb({ h, s, v }) {
  h /= 360; s /= 100; v /= 100;
  let r, g, b;
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: r=v; g=t; b=p; break;
    case 1: r=q; g=v; b=p; break;
    case 2: r=p; g=v; b=t; break;
    case 3: r=p; g=q; b=v; break;
    case 4: r=t; g=p; b=v; break;
    case 5: r=v; g=p; b=q; break;
  }
  return { r: Math.round(r*255), g: Math.round(g*255), b: Math.round(b*255) };
}

// Простые названия цветов
function getColorName(h, s, l) {
  if (s < 8) {
    if (l < 10) return t_cc('black');
    if (l > 90) return t_cc('white');
    return t_cc('gray');
  }
  if (l < 15) return t_cc('dark');
  if (l > 85) return t_cc('light');
  if (h < 15 || h >= 345) return t_cc('red');
  if (h < 40) return t_cc('orange');
  if (h < 65) return t_cc('yellow');
  if (h < 150) return t_cc('green');
  if (h < 195) return t_cc('cyan');
  if (h < 255) return t_cc('blue');
  if (h < 285) return t_cc('purple');
  if (h < 320) return t_cc('magenta');
  return t_cc('pink');
}

// ============================================================
// DOM
// ============================================================

let updating = false;
let recent = [];

const preview   = document.getElementById('color-preview');
const picker    = document.getElementById('color-picker');
const nameEl    = document.getElementById('color-name');
const hexBigEl  = document.getElementById('color-hex-big');
const hexInput  = document.getElementById('hex-input');
const rgbR      = document.getElementById('rgb-r');
const rgbG      = document.getElementById('rgb-g');
const rgbB      = document.getElementById('rgb-b');
const cmykC     = document.getElementById('cmyk-c');
const cmykM     = document.getElementById('cmyk-m');
const cmykY     = document.getElementById('cmyk-y');
const cmykK     = document.getElementById('cmyk-k');
const hslH      = document.getElementById('hsl-h');
const hslS      = document.getElementById('hsl-s');
const hslL      = document.getElementById('hsl-l');
const hsvH      = document.getElementById('hsv-h');
const hsvS      = document.getElementById('hsv-s');
const hsvV      = document.getElementById('hsv-v');
const toast     = document.getElementById('toast');
const recentEl  = document.getElementById('recent-swatches');

function applyRgb(rgb, source) {
  if (updating) return;
  updating = true;

  const hex = rgbToHex(rgb);
  const cmyk = rgbToCmyk(rgb);
  const hsl = rgbToHsl(rgb);
  const hsv = rgbToHsv(rgb);

  // Preview
  const fullHex = '#' + hex;
  preview.style.background = fullHex;
  picker.value = fullHex;
  hexBigEl.textContent = fullHex;
  nameEl.textContent = getColorName(hsl.h, hsl.s, hsl.l);

  // Adapt hint text color
  const textColor = hsl.l > 55 ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.8)';
  preview.querySelector('.color-preview-hint').style.color = textColor;

  if (source !== 'hex') hexInput.value = hex;
  if (source !== 'rgb') { rgbR.value = rgb.r; rgbG.value = rgb.g; rgbB.value = rgb.b; }
  if (source !== 'cmyk') { cmykC.value = cmyk.c; cmykM.value = cmyk.m; cmykY.value = cmyk.y; cmykK.value = cmyk.k; }
  if (source !== 'hsl') { hslH.value = hsl.h; hslS.value = hsl.s; hslL.value = hsl.l; }
  if (source !== 'hsv') { hsvH.value = hsv.h; hsvS.value = hsv.s; hsvV.value = hsv.v; }

  updating = false;
}

// HEX input
hexInput.addEventListener('input', () => {
  let v = hexInput.value.replace(/[^0-9a-fA-F]/g, '');
  if (v.length === 3) v = v.split('').map(c=>c+c).join('');
  if (v.length === 6) applyRgb(hexToRgb(v), 'hex');
});

// RGB inputs
[rgbR, rgbG, rgbB].forEach(el => el.addEventListener('input', () => {
  applyRgb({ r: +rgbR.value, g: +rgbG.value, b: +rgbB.value }, 'rgb');
}));

// CMYK inputs
[cmykC, cmykM, cmykY, cmykK].forEach(el => el.addEventListener('input', () => {
  applyRgb(cmykToRgb({ c: +cmykC.value, m: +cmykM.value, y: +cmykY.value, k: +cmykK.value }), 'cmyk');
}));

// HSL inputs
[hslH, hslS, hslL].forEach(el => el.addEventListener('input', () => {
  applyRgb(hslToRgb({ h: +hslH.value, s: +hslS.value, l: +hslL.value }), 'hsl');
}));

// HSV inputs
[hsvH, hsvS, hsvV].forEach(el => el.addEventListener('input', () => {
  applyRgb(hsvToRgb({ h: +hsvH.value, s: +hsvS.value, v: +hsvV.value }), 'hsv');
}));

// Color picker
picker.addEventListener('input', () => {
  const rgb = hexToRgb(picker.value.replace('#',''));
  addRecent(picker.value);
  applyRgb(rgb, 'picker');
});

// Random
document.getElementById('btn-random').addEventListener('click', () => {
  const r = Math.floor(Math.random()*256);
  const g = Math.floor(Math.random()*256);
  const b = Math.floor(Math.random()*256);
  const hex = '#' + rgbToHex({r,g,b});
  addRecent(hex);
  applyRgb({r,g,b}, '');
});

// Copy buttons
document.querySelectorAll('.format-copy').forEach(btn => {
  btn.addEventListener('click', () => {
    let text = '';
    const fmt = btn.dataset.format;
    if (fmt === 'hex') text = '#' + hexInput.value.toUpperCase();
    if (fmt === 'rgb') text = `rgb(${rgbR.value}, ${rgbG.value}, ${rgbB.value})`;
    if (fmt === 'cmyk') text = `cmyk(${cmykC.value}%, ${cmykM.value}%, ${cmykY.value}%, ${cmykK.value}%)`;
    if (fmt === 'hsl') text = `hsl(${hslH.value}, ${hslS.value}%, ${hslL.value}%)`;
    if (fmt === 'hsv') text = `hsv(${hsvH.value}, ${hsvS.value}%, ${hsvV.value}%)`;

    navigator.clipboard.writeText(text).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    });

    btn.textContent = t_cc('copied');
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = t_cc('copy'); btn.classList.remove('copied'); }, 2000);
    showToast(text);
  });
});

// Recent colors
function addRecent(hex) {
  recent = [hex, ...recent.filter(c => c !== hex)].slice(0, 12);
  renderRecent();
}

function renderRecent() {
  recentEl.innerHTML = '';
  recent.forEach(hex => {
    const div = document.createElement('div');
    div.className = 'swatch';
    div.style.background = hex;
    div.title = hex;
    div.addEventListener('click', () => {
      applyRgb(hexToRgb(hex.replace('#','')), '');
      picker.value = hex;
    });
    recentEl.appendChild(div);
  });
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Init
applyRgb(hexToRgb('2563EB'), '');
