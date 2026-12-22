const T_VAT = {
  ru: {
    locale: 'ru-RU', currency: ' ₽', taxName: 'НДС',
    descAdd: 'Сумма без НДС → считаем НДС и итоговую сумму',
    descExtract: 'Сумма с НДС → выделяем НДС и сумму без налога',
    noVatLabel: 'Сумма без НДС',
    withVatLabel: 'Сумма с НДС',
    withVatEnteredLabel: 'Сумма с НДС (введено)',
    copied: 'Скопировано!',
  },
  en: {
    locale: 'en-US', currency: ' $', taxName: 'VAT',
    descAdd: 'Amount without VAT → calculate VAT and the total amount',
    descExtract: 'Amount with VAT → extract VAT and the amount without tax',
    noVatLabel: 'Amount without VAT',
    withVatLabel: 'Amount with VAT',
    withVatEnteredLabel: 'Amount with VAT (entered)',
    copied: 'Copied!',
  },
  es: {
    locale: 'es-ES', currency: ' €', taxName: 'IVA',
    descAdd: 'Importe sin IVA → calculamos el IVA y el importe total',
    descExtract: 'Importe con IVA → extraemos el IVA y el importe sin impuesto',
    noVatLabel: 'Importe sin IVA',
    withVatLabel: 'Importe con IVA',
    withVatEnteredLabel: 'Importe con IVA (introducido)',
    copied: '¡Copiado!',
  },
    uk: {
    locale: 'uk-UA', currency: ' ₴', taxName: 'ПДВ',
    descAdd: 'Сума без ПДВ → рахуємо ПДВ і підсумкову суму',
    descExtract: 'Сума з ПДВ → виділяємо ПДВ і суму без податку',
    noVatLabel: 'Сума без ПДВ',
    withVatLabel: 'Сума з ПДВ',
    withVatEnteredLabel: 'Сума з ПДВ (введено)',
    copied: 'Скопійовано!',
  },
};
const L_VAT = (typeof SOLVLY_LANG !== 'undefined' && T_VAT[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_vat(key) {
  const v = T_VAT[L_VAT][key];
  return v !== undefined ? v : T_VAT.ru[key];
}

let mode = 'add'; // add = начислить, extract = выделить

const amountInput = document.getElementById('vat-amount');
const rateInput   = document.getElementById('vat-rate');
const resultWrap  = document.getElementById('vat-result');
const modeDesc    = document.getElementById('mode-desc');
const vatFormula  = document.getElementById('vat-formula');
const card1Label  = document.getElementById('card1-label');
const card3Label  = document.getElementById('card3-label');
const card1Value  = document.getElementById('card1-value');
const vatValue    = document.getElementById('vat-value');
const card3Value  = document.getElementById('card3-value');
const toast       = document.getElementById('toast');

// Режим
document.querySelectorAll('.vat-mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.vat-mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    updateDesc();
    calculate();
  });
});

function updateDesc() {
  if (mode === 'add') {
    modeDesc.textContent = t_vat('descAdd');
    card1Label.textContent = t_vat('noVatLabel');
    card3Label.textContent = t_vat('withVatLabel');
  } else {
    modeDesc.textContent = t_vat('descExtract');
    card1Label.textContent = t_vat('noVatLabel');
    card3Label.textContent = t_vat('withVatEnteredLabel');
  }
}

// Ставка пресеты
document.querySelectorAll('[data-rate]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-rate]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    rateInput.value = btn.dataset.rate;
    calculate();
  });
});

rateInput.addEventListener('input', () => {
  // Снимаем активный пресет если вручную изменили
  const val = +rateInput.value;
  document.querySelectorAll('[data-rate]').forEach(b => {
    b.classList.toggle('active', +b.dataset.rate === val);
  });
  calculate();
});

amountInput.addEventListener('input', calculate);

function calculate() {
  const amount = parseFloat(amountInput.value);
  const rate   = parseFloat(rateInput.value);

  if (!amountInput.value || isNaN(amount) || amount < 0 || isNaN(rate) || rate < 0) {
    resultWrap.style.display = 'none';
    return;
  }

  let noVat, vat, withVat;

  if (mode === 'add') {
    // Начислить: дано без НДС
    noVat    = amount;
    vat      = amount * rate / 100;
    withVat  = amount + vat;
  } else {
    // Выделить: дано с НДС
    withVat  = amount;
    noVat    = amount / (1 + rate / 100);
    vat      = withVat - noVat;
  }

  card1Value.textContent = fmt(noVat);
  vatValue.textContent   = fmt(vat);
  card3Value.textContent = fmt(withVat);

  // Формула
  if (mode === 'add') {
    vatFormula.innerHTML = `
      <span class="vat-formula-part">${fmt(noVat)}</span>
      <span class="vat-formula-op">+</span>
      <span class="vat-formula-part accent">${fmt(vat)} ${t_vat('taxName')} ${rate}%</span>
      <span class="vat-formula-op">=</span>
      <span class="vat-formula-part">${fmt(withVat)}</span>
    `;
  } else {
    vatFormula.innerHTML = `
      <span class="vat-formula-part">${fmt(withVat)}</span>
      <span class="vat-formula-op">−</span>
      <span class="vat-formula-part accent">${fmt(vat)} ${t_vat('taxName')} ${rate}%</span>
      <span class="vat-formula-op">=</span>
      <span class="vat-formula-part">${fmt(noVat)}</span>
    `;
  }

  resultWrap.style.display = 'block';
}

function fmt(n) {
  return n.toLocaleString(t_vat('locale'), { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + t_vat('currency');
}

// Копирование
document.querySelectorAll('.vat-copy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const el = document.getElementById(btn.dataset.target);
    const text = el.textContent.replace(t_vat('currency'), '').replace(/\s/g, '');
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = '✓';
      setTimeout(() => btn.textContent = '⎘', 1500);
      showToast(t_vat('copied'));
    });
  });
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}
