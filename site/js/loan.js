// ============================================================
// Кредитный калькулятор — аннуитетный платёж, переплата, график.
// Формула аннуитета: P = S * r / (1 - (1+r)^-n)
//   S — сумма кредита, r — месячная ставка (годовая/12/100), n — месяцев.
// Всё считается в браузере.
// ============================================================

const T_LOAN = {
  ru: { currency: '₽', locale: 'ru-RU', monthlyFor: (n) => `Ежемесячный платёж на ${n} мес. (${(n/12).toFixed(n%12?1:0)} лет)`, showTable: 'Показать график платежей', hideTable: 'Скрыть график платежей' },
  en: { currency: '$', locale: 'en-US', monthlyFor: (n) => `Monthly payment for ${n} mo. (${(n/12).toFixed(n%12?1:0)} yrs)`, showTable: 'Show payment schedule', hideTable: 'Hide payment schedule' },
  es: { currency: '€', locale: 'es-ES', monthlyFor: (n) => `Pago mensual durante ${n} meses (${(n/12).toFixed(n%12?1:0)} años)`, showTable: 'Mostrar tabla de pagos', hideTable: 'Ocultar tabla de pagos' },
    uk: { currency: '₴', locale: 'uk-UA', monthlyFor: (n) => `Щомісячний платіж на ${n} міс. (${(n/12).toFixed(n%12?1:0)} р.)`, showTable: 'Показати графік платежів', hideTable: 'Приховати графік платежів' },
};
const L_LOAN = (typeof SOLVLY_LANG !== 'undefined' && T_LOAN[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_loan(key) {
  const v = T_LOAN[L_LOAN][key];
  return v !== undefined ? v : T_LOAN.ru[key];
}

let termUnit = 'years';   // 'years' | 'months'

const elAmount = document.getElementById('loan-amount');
const elAmountSlider = document.getElementById('loan-amount-slider');
const elRate = document.getElementById('loan-rate');
const elRateSlider = document.getElementById('loan-rate-slider');
const elTerm = document.getElementById('loan-term');
const elTermSlider = document.getElementById('loan-term-slider');
const unitBtns = document.querySelectorAll('.loan-unit-btn');

const resultEl = document.getElementById('loan-result');
const mainValue = document.getElementById('main-value');
const mainSub = document.getElementById('main-sub');
const cardOverpay = document.getElementById('card-overpay');
const cardTotal = document.getElementById('card-total');
const cardRate = document.getElementById('card-rate');
const canvas = document.getElementById('loan-canvas');
const tableToggle = document.getElementById('table-toggle');
const tableScroll = document.getElementById('table-scroll');
const tableWrap = document.getElementById('table-body');

let schedule = [];

// ---------- Синхронизация инпут ↔ слайдер ----------
function link(input, slider) {
  input.addEventListener('input', () => { slider.value = clampToSlider(input.value, slider); calc(); });
  slider.addEventListener('input', () => { input.value = slider.value; calc(); });
}
function clampToSlider(v, slider) {
  v = parseFloat(v) || 0;
  return Math.min(Math.max(v, +slider.min), +slider.max);
}
link(elAmount, elAmountSlider);
link(elRate, elRateSlider);
link(elTerm, elTermSlider);

// ---------- Переключатель срока ----------
unitBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    unitBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    termUnit = btn.dataset.unit;
    // подстроить диапазон слайдера
    if (termUnit === 'years') { elTermSlider.min = 1; elTermSlider.max = 30; if (+elTerm.value > 30) elTerm.value = 30; }
    else { elTermSlider.min = 1; elTermSlider.max = 360; }
    elTermSlider.value = clampToSlider(elTerm.value, elTermSlider);
    calc();
  });
});

// ---------- Расчёт ----------
function calc() {
  const S = parseFloat(elAmount.value) || 0;
  const annualRate = parseFloat(elRate.value) || 0;
  let n = parseInt(elTerm.value) || 0;
  if (termUnit === 'years') n = n * 12;

  if (S <= 0 || n <= 0) { resultEl.classList.remove('show'); return; }

  const r = annualRate / 12 / 100;
  let monthly;
  if (r === 0) {
    monthly = S / n;   // беспроцентный
  } else {
    monthly = S * r / (1 - Math.pow(1 + r, -n));
  }

  const total = monthly * n;
  const overpay = total - S;

  resultEl.classList.add('show');
  mainValue.textContent = fmtMoney(monthly) + ' ' + t_loan('currency');
  mainSub.textContent = t_loan('monthlyFor')(n);
  cardOverpay.textContent = fmtMoney(overpay) + ' ' + t_loan('currency');
  cardTotal.textContent = fmtMoney(total) + ' ' + t_loan('currency');
  cardRate.textContent = (overpay / S * 100).toFixed(1) + '%';

  buildSchedule(S, r, n, monthly);
  drawChart();
  if (tableScroll.classList.contains('show')) renderTable();
  syncUrl();
}

// ---------- График погашения ----------
function buildSchedule(S, r, n, monthly) {
  schedule = [];
  let balance = S;
  for (let i = 1; i <= n; i++) {
    const interest = balance * r;
    let principal = monthly - interest;
    if (i === n) principal = balance;   // последний платёж закрывает остаток
    balance -= principal;
    if (balance < 0.01) balance = 0;
    schedule.push({ month: i, payment: principal + interest, principal, interest, balance });
  }
}

function drawChart() {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  if (schedule.length === 0) return;

  const padL = 8, padR = 8, padT = 10, padB = 10;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const n = schedule.length;
  const maxBal = schedule[0].balance + schedule[0].principal; // ≈ S

  // площадь остатка долга
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  schedule.forEach((row, i) => {
    const x = padL + (i / (n - 1 || 1)) * plotW;
    const y = padT + plotH - (row.balance / maxBal) * plotH;
    ctx.lineTo(x, y);
  });
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  grad.addColorStop(0, 'rgba(37,99,235,0.25)');
  grad.addColorStop(1, 'rgba(37,99,235,0.02)');
  ctx.fillStyle = grad;
  ctx.fill();

  // линия остатка
  ctx.beginPath();
  schedule.forEach((row, i) => {
    const x = padL + (i / (n - 1 || 1)) * plotW;
    const y = padT + plotH - (row.balance / maxBal) * plotH;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ---------- Таблица ----------
tableToggle.addEventListener('click', () => {
  const open = tableScroll.classList.toggle('show');
  tableToggle.querySelector('span').textContent = open ? t_loan('hideTable') : t_loan('showTable');
  if (open) renderTable();
});

function renderTable() {
  tableWrap.innerHTML = schedule.map(row => `
    <tr>
      <td>${row.month}</td>
      <td>${fmtMoney(row.payment)}</td>
      <td>${fmtMoney(row.principal)}</td>
      <td>${fmtMoney(row.interest)}</td>
      <td>${fmtMoney(row.balance)}</td>
    </tr>`).join('');
}

// ---------- Формат ----------
function fmtMoney(n) {
  return Math.round(n).toLocaleString(t_loan('locale'));
}

// ---------- URL ----------
function syncUrl() {
  const p = new URLSearchParams();
  p.set('s', elAmount.value); p.set('r', elRate.value);
  p.set('t', elTerm.value); p.set('u', termUnit);
  history.replaceState(null, '', '?' + p.toString());
}
function loadFromUrl() {
  const p = new URLSearchParams(location.search);
  if (p.has('s')) { elAmount.value = p.get('s'); elAmountSlider.value = clampToSlider(p.get('s'), elAmountSlider); }
  if (p.has('r')) { elRate.value = p.get('r'); elRateSlider.value = clampToSlider(p.get('r'), elRateSlider); }
  if (p.has('u') && p.get('u') === 'months') {
    termUnit = 'months';
    unitBtns.forEach(b => b.classList.toggle('active', b.dataset.unit === 'months'));
    elTermSlider.min = 1; elTermSlider.max = 360;
  }
  if (p.has('t')) { elTerm.value = p.get('t'); elTermSlider.value = clampToSlider(p.get('t'), elTermSlider); }
}

window.addEventListener('resize', () => { if (schedule.length) drawChart(); });

// ---------- Старт ----------
loadFromUrl();
calc();
