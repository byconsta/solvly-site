const T_BMI = {
  ru: {
    kg: 'кг', lb: 'фунт',
    under: 'Недостаточный вес', normal: 'Норма', over: 'Избыточный вес', obese: 'Ожирение',
    range: (minW, maxW, unit) => `Рекомендуемый диапазон веса для вашего роста: <strong>${minW} – ${maxW} ${unit}</strong>`,
  },
  en: {
    kg: 'kg', lb: 'lb',
    under: 'Underweight', normal: 'Normal', over: 'Overweight', obese: 'Obese',
    range: (minW, maxW, unit) => `Recommended weight range for your height: <strong>${minW} – ${maxW} ${unit}</strong>`,
  },
  es: {
    kg: 'kg', lb: 'lb',
    under: 'Peso insuficiente', normal: 'Normal', over: 'Sobrepeso', obese: 'Obesidad',
    range: (minW, maxW, unit) => `Rango de peso recomendado para tu altura: <strong>${minW} – ${maxW} ${unit}</strong>`,
  },
    uk: {
    kg: 'кг', lb: 'фунт',
    under: 'Недостатня вага', normal: 'Норма', over: 'Надлишкова вага', obese: 'Ожиріння',
    range: (minW, maxW, unit) => `Рекомендований діапазон ваги для вашого зросту: <strong>${minW} – ${maxW} ${unit}</strong>`,
  },
};
const L_BMI = (typeof SOLVLY_LANG !== 'undefined' && T_BMI[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_bmi(key) {
  const v = T_BMI[L_BMI][key];
  return v !== undefined ? v : T_BMI.ru[key];
}

let units = 'metric';

const heightCm = document.getElementById('height-cm');
const heightFt = document.getElementById('height-ft');
const heightIn = document.getElementById('height-in');
const weightInput = document.getElementById('weight');
const ageInput = document.getElementById('age');
const resultEl = document.getElementById('bmi-result');
const toast = document.getElementById('toast');

document.querySelectorAll('[data-units]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-units]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    units = btn.dataset.units;

    document.getElementById('height-metric-wrap').style.display = units === 'metric' ? 'block' : 'none';
    document.getElementById('height-imperial-wrap').style.display = units === 'imperial' ? 'flex' : 'none';
    document.getElementById('weight-unit').textContent = units === 'metric' ? t_bmi('kg') : t_bmi('lb');

    calculate();
  });
});

[heightCm, heightFt, heightIn, weightInput, ageInput].forEach(inp => {
  inp.addEventListener('input', calculate);
});

function calculate() {
  let heightM, weightKg;

  if (units === 'metric') {
    const cm = parseFloat(heightCm.value);
    const kg = parseFloat(weightInput.value);
    if (!cm || !kg) { resultEl.style.display = 'none'; return; }
    heightM = cm / 100;
    weightKg = kg;
  } else {
    const ft = parseFloat(heightFt.value) || 0;
    const inch = parseFloat(heightIn.value) || 0;
    const lb = parseFloat(weightInput.value);
    if ((!ft && !inch) || !lb) { resultEl.style.display = 'none'; return; }
    const totalInches = ft * 12 + inch;
    heightM = totalInches * 0.0254;
    weightKg = lb * 0.453592;
  }

  if (heightM <= 0 || weightKg <= 0) { resultEl.style.display = 'none'; return; }

  const bmi = weightKg / (heightM * heightM);
  showResult(bmi, heightM);
}

function showResult(bmi, heightM) {
  resultEl.style.display = 'block';

  document.getElementById('bmi-value').textContent = bmi.toFixed(1);

  const { label, color } = getCategory(bmi);
  const catEl = document.getElementById('bmi-category');
  catEl.textContent = label;
  catEl.style.color = color;

  // Маркер на шкале (диапазон 15-40)
  const minBmi = 15, maxBmi = 40;
  const pct = Math.max(0, Math.min(100, ((bmi - minBmi) / (maxBmi - minBmi)) * 100));
  document.getElementById('bmi-marker').style.left = pct + '%';

  // Рекомендуемый диапазон веса
  const minWeight = (18.5 * heightM * heightM).toFixed(1);
  const maxWeight = (24.9 * heightM * heightM).toFixed(1);

  const unit = units === 'metric' ? t_bmi('kg') : t_bmi('lb');
  const minW = units === 'metric' ? minWeight : (minWeight / 0.453592).toFixed(1);
  const maxW = units === 'metric' ? maxWeight : (maxWeight / 0.453592).toFixed(1);

  document.getElementById('bmi-range-info').innerHTML = t_bmi('range')(minW, maxW, unit);
}

function getCategory(bmi) {
  if (bmi < 18.5) return { label: t_bmi('under'), color: '#3B82F6' };
  if (bmi < 25)   return { label: t_bmi('normal'), color: '#16A34A' };
  if (bmi < 30)   return { label: t_bmi('over'), color: '#D97706' };
  return { label: t_bmi('obese'), color: '#DC2626' };
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// FAQ handled via onclick in HTML
