// ============================================================
// Конвертации цветов
// ============================================================
function hexToHsl(hex) {
  let r = parseInt(hex.slice(1,3),16)/255;
  let g = parseInt(hex.slice(3,5),16)/255;
  let b = parseInt(hex.slice(5,7),16)/255;
  const max=Math.max(r,g,b), min=Math.min(r,g,b);
  let h,s,l=(max+min)/2;
  if(max===min){h=s=0;}
  else{
    const d=max-min;
    s=l>0.5?d/(2-max-min):d/(max+min);
    switch(max){
      case r:h=((g-b)/d+(g<b?6:0))/6;break;
      case g:h=((b-r)/d+2)/6;break;
      case b:h=((r-g)/d+4)/6;break;
    }
  }
  return [Math.round(h*360), Math.round(s*100), Math.round(l*100)];
}

function hslToHex(h,s,l) {
  h=((h%360)+360)%360;
  s/=100; l/=100;
  const a=s*Math.min(l,1-l);
  const f=n=>{const k=(n+h/30)%12;return l-a*Math.max(Math.min(k-3,9-k,1),-1);};
  const toHex=x=>Math.round(x*255).toString(16).padStart(2,'0');
  return '#'+toHex(f(0))+toHex(f(8))+toHex(f(4));
}

function hslToRgb(h,s,l) {
  const hex = hslToHex(h,s,l);
  return [parseInt(hex.slice(1,3),16), parseInt(hex.slice(3,5),16), parseInt(hex.slice(5,7),16)];
}

function getTextColor(hex) {
  const r=parseInt(hex.slice(1,3),16);
  const g=parseInt(hex.slice(3,5),16);
  const b=parseInt(hex.slice(5,7),16);
  const lum=(0.299*r+0.587*g+0.114*b)/255;
  return lum>0.5?'#1a1a2e':'#ffffff';
}

// ============================================================
// I18N
// ============================================================
const L_CP = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
const T_CP = {
  ru: {
    complementaryLabel: 'Комплементарные',
    complementaryDesc: 'Цвета напротив друг друга на цветовом круге. Создают сильный контраст.',
    analogousLabel: 'Аналогичные',
    analogousDesc: 'Соседние цвета на круге. Создают мягкие, гармоничные сочетания.',
    triadicLabel: 'Триадные',
    triadicDesc: 'Три цвета равноудалённые на круге (по 120°). Яркие и сбалансированные.',
    tetradicLabel: 'Тетрадные',
    tetradicDesc: 'Четыре цвета прямоугольником (через 90°). Богатые, многоцветные палитры.',
    monochromaticLabel: 'Монохромные',
    monochromaticDesc: 'Оттенки одного цвета разной светлоты. Элегантно и легко использовать.',
    splitLabel: 'Сплит-комплементарные',
    splitDesc: 'Базовый цвет и два соседних с его дополнением. Мягче комплементарных.',
    copied: (hex) => hex + ' скопирован!',
  },
  en: {
    complementaryLabel: 'Complementary',
    complementaryDesc: 'Colors opposite each other on the color wheel. Create strong contrast.',
    analogousLabel: 'Analogous',
    analogousDesc: 'Neighboring colors on the wheel. Create soft, harmonious combinations.',
    triadicLabel: 'Triadic',
    triadicDesc: 'Three colors evenly spaced on the wheel (120° apart). Vibrant and balanced.',
    tetradicLabel: 'Tetradic',
    tetradicDesc: 'Four colors forming a rectangle (90° apart). Rich, multicolor palettes.',
    monochromaticLabel: 'Monochromatic',
    monochromaticDesc: 'Shades of one color at different lightness levels. Elegant and easy to use.',
    splitLabel: 'Split-Complementary',
    splitDesc: 'A base color plus two neighbors of its complement. Softer than complementary.',
    copied: (hex) => hex + ' copied!',
  },
  es: {
    complementaryLabel: 'Complementarios',
    complementaryDesc: 'Colores opuestos en el círculo cromático. Crean un contraste fuerte.',
    analogousLabel: 'Análogos',
    analogousDesc: 'Colores vecinos en el círculo. Crean combinaciones suaves y armoniosas.',
    triadicLabel: 'Triádicos',
    triadicDesc: 'Tres colores equidistantes en el círculo (cada 120°). Vivos y equilibrados.',
    tetradicLabel: 'Tetrádicos',
    tetradicDesc: 'Cuatro colores formando un rectángulo (cada 90°). Paletas ricas y multicolores.',
    monochromaticLabel: 'Monocromáticos',
    monochromaticDesc: 'Tonos de un mismo color con distinta luminosidad. Elegante y fácil de usar.',
    splitLabel: 'Complementarios divididos',
    splitDesc: 'Un color base y dos vecinos de su complementario. Más suave que los complementarios.',
    copied: (hex) => '¡' + hex + ' copiado!',
  },
    uk: {
    complementaryLabel: 'Комплементарні',
    complementaryDesc: 'Кольори навпроти один одного на колірному колі. Створюють сильний контраст.',
    analogousLabel: 'Аналогічні',
    analogousDesc: 'Сусідні кольори на колі. Створюють м’які, гармонійні поєднання.',
    triadicLabel: 'Тріадні',
    triadicDesc: 'Три кольори, рівновіддалені на колі (по 120°). Яскраві й збалансовані.',
    tetradicLabel: 'Тетрадні',
    tetradicDesc: 'Чотири кольори прямокутником (через 90°). Багаті, різнобарвні палітри.',
    monochromaticLabel: 'Монохромні',
    monochromaticDesc: 'Відтінки одного кольору різної світлоти. Елегантно й легко використовувати.',
    splitLabel: 'Спліт-комплементарні',
    splitDesc: 'Базовий колір і два сусідні з його доповненням. М’якше за комплементарні.',
    copied: (hex) => hex + ' скопійовано!',
  },
};
function t_cp(key) {
  const dict = T_CP[L_CP] || T_CP.ru;
  const v = dict[key];
  return v !== undefined ? v : T_CP.ru[key];
}

// ============================================================
// Схемы палитр
// ============================================================
const SCHEMES = {
  complementary: {
    label: t_cp('complementaryLabel'),
    desc: t_cp('complementaryDesc'),
    generate: ([h,s,l]) => [
      [h,s,l],
      [h,Math.max(s-20,10),Math.min(l+20,95)],
      [(h+180)%360,s,l],
      [(h+180)%360,Math.max(s-20,10),Math.min(l+20,95)],
      [h,s,Math.max(l-25,10)],
    ]
  },
  analogous: {
    label: t_cp('analogousLabel'),
    desc: t_cp('analogousDesc'),
    generate: ([h,s,l]) => [
      [(h-30+360)%360,s,l],
      [(h-15+360)%360,s,Math.min(l+10,95)],
      [h,s,l],
      [(h+15)%360,s,Math.min(l+10,95)],
      [(h+30)%360,s,l],
    ]
  },
  triadic: {
    label: t_cp('triadicLabel'),
    desc: t_cp('triadicDesc'),
    generate: ([h,s,l]) => [
      [h,s,l],
      [h,Math.max(s-15,10),Math.min(l+15,95)],
      [(h+120)%360,s,l],
      [(h+120)%360,Math.max(s-15,10),Math.min(l+15,95)],
      [(h+240)%360,s,l],
    ]
  },
  tetradic: {
    label: t_cp('tetradicLabel'),
    desc: t_cp('tetradicDesc'),
    generate: ([h,s,l]) => [
      [h,s,l],
      [(h+90)%360,s,l],
      [(h+180)%360,s,l],
      [(h+270)%360,s,l],
      [h,Math.max(s-20,10),Math.min(l+20,90)],
    ]
  },
  monochromatic: {
    label: t_cp('monochromaticLabel'),
    desc: t_cp('monochromaticDesc'),
    generate: ([h,s,l]) => [
      [h,s,Math.max(l-30,5)],
      [h,s,Math.max(l-15,10)],
      [h,s,l],
      [h,Math.max(s-20,5),Math.min(l+15,95)],
      [h,Math.max(s-35,5),Math.min(l+30,97)],
    ]
  },
  split: {
    label: t_cp('splitLabel'),
    desc: t_cp('splitDesc'),
    generate: ([h,s,l]) => [
      [h,s,l],
      [h,Math.max(s-15,10),Math.min(l+15,95)],
      [(h+150)%360,s,l],
      [(h+180)%360,s,l],
      [(h+210)%360,s,l],
    ]
  },
};

// ============================================================
// DOM
// ============================================================
const colorInput   = document.getElementById('base-color');
const baseHexEl    = document.getElementById('base-hex');
const paletteEl    = document.getElementById('palette-colors');
const paletteAllEl = document.getElementById('palette-all');
const schemeDescEl = document.getElementById('scheme-desc');
const toast        = document.getElementById('toast');

let currentScheme = 'complementary';
let baseHex = '#2563EB';

// Выбор схемы
document.querySelectorAll('[data-scheme]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-scheme]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentScheme = btn.dataset.scheme;
    render();
  });
});

// Пикер
colorInput.addEventListener('input', () => {
  baseHex = colorInput.value;
  baseHexEl.textContent = baseHex.toUpperCase();
  render();
});

// Случайный цвет
document.getElementById('btn-random').addEventListener('click', () => {
  const h = Math.floor(Math.random()*360);
  const s = 50 + Math.floor(Math.random()*40);
  const l = 35 + Math.floor(Math.random()*30);
  baseHex = hslToHex(h,s,l);
  colorInput.value = baseHex;
  baseHexEl.textContent = baseHex.toUpperCase();
  render();
});

// ============================================================
// Рендер
// ============================================================
function render() {
  const hsl = hexToHsl(baseHex);
  const scheme = SCHEMES[currentScheme];

  schemeDescEl.textContent = scheme.desc;

  // Основная палитра
  const colors = scheme.generate(hsl).map(([h,s,l]) => hslToHex(h,s,l));
  paletteEl.innerHTML = colors.map(hex => colorBlock(hex, true)).join('');

  // Все схемы
  paletteAllEl.innerHTML = Object.entries(SCHEMES).map(([key, sch]) => {
    const cols = sch.generate(hsl).map(([h,s,l]) => hslToHex(h,s,l));
    return `
      <div class="palette-scheme-row">
        <div class="palette-scheme-name">${sch.label}</div>
        <div class="palette-scheme-colors">
          ${cols.map(hex => colorBlock(hex, false)).join('')}
        </div>
      </div>
    `;
  }).join('');

  // Обработчики клика
  document.querySelectorAll('.palette-color-block').forEach(block => {
    block.addEventListener('click', () => {
      const hex = block.dataset.hex;
      navigator.clipboard.writeText(hex).then(() => {
        showToast(t_cp('copied')(hex));
        block.querySelector('.palette-copy-hint').textContent = '✓';
        setTimeout(() => {
          block.querySelector('.palette-copy-hint').textContent = '⎘';
        }, 1500);
      });
    });
  });
}

function colorBlock(hex, large) {
  const text = getTextColor(hex);
  const [h,s,l] = hexToHsl(hex);
  const [r,g,b] = hslToRgb(h,s,l);
  const rgb = `rgb(${r},${g},${b})`;
  return `
    <div class="palette-color-block${large ? ' large' : ''}" data-hex="${hex}" style="background:${hex};">
      <div class="palette-color-info" style="color:${text}">
        <div class="palette-color-hex">${hex.toUpperCase()}</div>
        ${large ? `<div class="palette-color-rgb">${rgb}</div>` : ''}
        <div class="palette-copy-hint" style="color:${text}">⎘</div>
      </div>
    </div>
  `;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Init
render();
