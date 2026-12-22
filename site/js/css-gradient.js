const COLORS = {
  type:  'linear',
  angle: 90,
  shape: 'circle',
  stops: [
    { color: '#2563EB', pos: 0 },
    { color: '#7C3AED', pos: 100 },
  ],
};

const preview   = document.getElementById('grad-preview');
const codeEl    = document.getElementById('grad-code');
const stopsEl   = document.getElementById('grad-stops');
const toast     = document.getElementById('toast');

const L_GR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_GR = {
  ru: {
    cssCopied: 'CSS скопирован!',
    presetApplied: name => name + ' применён!',
  },
  en: {
    cssCopied: 'CSS copied!',
    presetApplied: name => name + ' applied!',
  },
  es: {
    cssCopied: '¡CSS copiado!',
    presetApplied: name => name + ' aplicado!',
  },
    uk: {
    cssCopied: 'CSS скопійовано!',
    presetApplied: name => name + ' застосовано!',
  },
};
function t_gr(key) {
  const dict = T_GR[L_GR] || T_GR.ru;
  const v = dict[key];
  return v !== undefined ? v : T_GR.ru[key];
}

// Тип
document.querySelectorAll('[data-type]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-type]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    COLORS.type = btn.dataset.type;
    document.getElementById('angle-group').style.display = COLORS.type === 'linear' ? 'block' : 'none';
    document.getElementById('shape-group').style.display = COLORS.type === 'radial' ? 'block' : 'none';
    render();
  });
});

// Угол
const angleInput = document.getElementById('angle');
angleInput.addEventListener('input', () => {
  COLORS.angle = +angleInput.value;
  document.getElementById('angle-val').textContent = COLORS.angle;
  updateAnglePresets();
  render();
});

document.querySelectorAll('[data-angle]').forEach(btn => {
  btn.addEventListener('click', () => {
    COLORS.angle = +btn.dataset.angle;
    angleInput.value = COLORS.angle;
    document.getElementById('angle-val').textContent = COLORS.angle;
    updateAnglePresets();
    render();
  });
});

function updateAnglePresets() {
  document.querySelectorAll('[data-angle]').forEach(b => {
    b.classList.toggle('active', +b.dataset.angle === COLORS.angle);
  });
}

// Форма
document.querySelectorAll('[data-shape]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-shape]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    COLORS.shape = btn.dataset.shape;
    render();
  });
});

// ============================================================
// Цветовые точки
// ============================================================
function renderStops() {
  stopsEl.innerHTML = COLORS.stops.map((stop, i) => `
    <div class="grad-stop-row" data-idx="${i}">
      <input type="color" class="grad-stop-color" value="${stop.color}" data-idx="${i}">
      <input type="text" class="grad-stop-hex" value="${stop.color.toUpperCase()}" data-idx="${i}">
      <input type="range" class="grad-stop-pos" min="0" max="100" value="${stop.pos}" data-idx="${i}">
      <span class="grad-stop-pos-val">${stop.pos}%</span>
      ${COLORS.stops.length > 2 ? `<button class="grad-stop-remove" data-idx="${i}">✕</button>` : ''}
    </div>
  `).join('');

  // Обработчики
  stopsEl.querySelectorAll('.grad-stop-color').forEach(inp => {
    inp.addEventListener('input', () => {
      const idx = +inp.dataset.idx;
      COLORS.stops[idx].color = inp.value;
      stopsEl.querySelector(`.grad-stop-hex[data-idx="${idx}"]`).value = inp.value.toUpperCase();
      render();
    });
  });

  stopsEl.querySelectorAll('.grad-stop-hex').forEach(inp => {
    inp.addEventListener('input', () => {
      const idx = +inp.dataset.idx;
      let val = inp.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        COLORS.stops[idx].color = val;
        stopsEl.querySelector(`.grad-stop-color[data-idx="${idx}"]`).value = val;
        render();
      }
    });
  });

  stopsEl.querySelectorAll('.grad-stop-pos').forEach(inp => {
    inp.addEventListener('input', () => {
      const idx = +inp.dataset.idx;
      COLORS.stops[idx].pos = +inp.value;
      inp.nextElementSibling.textContent = inp.value + '%';
      render();
    });
  });

  stopsEl.querySelectorAll('.grad-stop-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = +btn.dataset.idx;
      COLORS.stops.splice(idx, 1);
      renderStops();
      render();
    });
  });
}

document.getElementById('btn-add-stop').addEventListener('click', () => {
  const lastPos = COLORS.stops[COLORS.stops.length - 1].pos;
  const newPos = Math.min(100, lastPos + 20);
  const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
  COLORS.stops.push({ color: randomColor, pos: newPos });
  renderStops();
  render();
});

// ============================================================
// Генерация CSS и рендер
// ============================================================
function buildGradientString() {
  const sorted = [...COLORS.stops].sort((a, b) => a.pos - b.pos);
  const stopsStr = sorted.map(s => `${s.color} ${s.pos}%`).join(', ');

  if (COLORS.type === 'linear') {
    return `linear-gradient(${COLORS.angle}deg, ${stopsStr})`;
  } else if (COLORS.type === 'radial') {
    return `radial-gradient(${COLORS.shape}, ${stopsStr})`;
  } else {
    return `conic-gradient(from ${COLORS.angle}deg, ${stopsStr})`;
  }
}

function render() {
  const gradStr = buildGradientString();
  preview.style.background = gradStr;

  const css = `background: ${gradStr};`;
  codeEl.innerHTML = syntaxHighlightCSS(css);
}

function syntaxHighlightCSS(css) {
  return css
    .replace(/(#[0-9A-Fa-f]{6})/g, '<span style="color:#fab387;">$1</span>')
    .replace(/(linear-gradient|radial-gradient|conic-gradient)/g, '<span style="color:#89b4fa;">$1</span>')
    .replace(/(background)/g, '<span style="color:#a6e3a1;">$1</span>');
}

// Копировать
document.getElementById('btn-copy-css').addEventListener('click', () => {
  const css = `background: ${buildGradientString()};`;
  navigator.clipboard.writeText(css).then(() => showToast(t_gr('cssCopied')));
});

// ============================================================
// Пресеты
// ============================================================
const PRESETS = [
  { name: 'Sunset', stops: ['#FF512F', '#F09819'], angle: 90 },
  { name: 'Ocean', stops: ['#2E3192', '#1BFFFF'], angle: 135 },
  { name: 'Purple Dream', stops: ['#667EEA', '#764BA2'], angle: 90 },
  { name: 'Peach', stops: ['#FFAFBD', '#FFC3A0'], angle: 90 },
  { name: 'Mint', stops: ['#00B09B', '#96C93D'], angle: 90 },
  { name: 'Fire', stops: ['#F00000', '#DC281E'], angle: 90 },
  { name: 'Sky', stops: ['#00C6FB', '#005BEA'], angle: 135 },
  { name: 'Candy', stops: ['#D9A7C7', '#FFFCDC'], angle: 90 },
  { name: 'Forest', stops: ['#134E5E', '#71B280'], angle: 135 },
  { name: 'Royal', stops: ['#141E30', '#243B55'], angle: 90 },
  { name: 'Lava', stops: ['#360033', '#0B8793'], angle: 135 },
  { name: 'Aurora', stops: ['#00C9FF', '#92FE9D'], angle: 90 },
];

function renderPresets() {
  const el = document.getElementById('grad-presets');
  el.innerHTML = PRESETS.map(p => `
    <div class="grad-preset-card" style="background:linear-gradient(${p.angle}deg, ${p.stops[0]}, ${p.stops[1]});" data-preset='${JSON.stringify(p)}'>
      <span class="grad-preset-name">${p.name}</span>
    </div>
  `).join('');

  el.querySelectorAll('.grad-preset-card').forEach(card => {
    card.addEventListener('click', () => {
      const preset = JSON.parse(card.dataset.preset);
      COLORS.type = 'linear';
      COLORS.angle = preset.angle;
      COLORS.stops = preset.stops.map((c, i) => ({ color: c, pos: i === 0 ? 0 : 100 }));

      document.querySelectorAll('[data-type]').forEach(b => b.classList.toggle('active', b.dataset.type === 'linear'));
      document.getElementById('angle-group').style.display = 'block';
      document.getElementById('shape-group').style.display = 'none';
      angleInput.value = preset.angle;
      document.getElementById('angle-val').textContent = preset.angle;
      updateAnglePresets();

      renderStops();
      render();
      showToast(t_gr('presetApplied')(preset.name));
    });
  });
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Init
renderStops();
renderPresets();
render();
