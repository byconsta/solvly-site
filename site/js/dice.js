const arena = document.getElementById('dice-arena');
const totalEl = document.getElementById('dice-total');
const totalValue = document.getElementById('dice-total-value');
const historyEl = document.getElementById('dice-history');
const historyList = document.getElementById('dice-history-list');
const rollBtn = document.getElementById('btn-roll');
const toast = document.getElementById('toast');

let diceCount = 1;
let rolling = false;
let history = [];

// Точки на гранях кубика (позиции для 1-6)
const PIP_LAYOUTS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

// Выбор количества
document.querySelectorAll('.dice-count-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (rolling) return;
    document.querySelectorAll('.dice-count-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    diceCount = +btn.dataset.count;
    renderDice(new Array(diceCount).fill(1));
    totalValue.textContent = '—';
  });
});

// Рендер кубиков
function renderDice(values) {
  arena.innerHTML = values.map(v => `
    <div class="die" data-value="${v}">
      <div class="die-face">
        ${[0,1,2,3,4,5,6,7,8].map(i =>
          `<span class="pip ${PIP_LAYOUTS[v].includes(i) ? 'on' : ''}"></span>`
        ).join('')}
      </div>
    </div>
  `).join('');
}

// Случайное число 1-6 через crypto
function rollDie() {
  const arr = new Uint8Array(1);
  let n;
  do {
    crypto.getRandomValues(arr);
    n = arr[0] % 6;
  } while (arr[0] >= 252); // избегаем смещения
  return n + 1;
}

// Бросок
rollBtn.addEventListener('click', () => {
  if (rolling) return;
  rolling = true;
  rollBtn.disabled = true;

  // Финальные значения
  const finalValues = Array.from({length: diceCount}, () => rollDie());

  // Анимация тряски
  const dice = [...arena.querySelectorAll('.die')];
  if (dice.length !== diceCount) {
    renderDice(new Array(diceCount).fill(1));
  }
  arena.querySelectorAll('.die').forEach(d => d.classList.add('rolling'));

  // Мелькание случайных граней во время броска
  let ticks = 0;
  const shuffle = setInterval(() => {
    renderDice(Array.from({length: diceCount}, () => rollDie()));
    arena.querySelectorAll('.die').forEach(d => d.classList.add('rolling'));
    ticks++;
    if (ticks >= 8) {
      clearInterval(shuffle);
      // Финальный результат
      renderDice(finalValues);
      const sum = finalValues.reduce((a, b) => a + b, 0);
      totalValue.textContent = sum;

      // История
      history.unshift({ values: finalValues, sum });
      if (history.length > 10) history.pop();
      renderHistory();

      rolling = false;
      rollBtn.disabled = false;
    }
  }, 80);
});

function renderHistory() {
  if (!history.length) { historyEl.style.display = 'none'; return; }
  historyEl.style.display = 'block';
  historyList.innerHTML = history.map(h =>
    `<div class="dice-history-item">
      <span class="dice-history-dice">${h.values.join(' + ')}</span>
      ${h.values.length > 1 ? `<span class="dice-history-sum">= ${h.sum}</span>` : ''}
    </div>`
  ).join('');
}

// Init
renderDice([1]);
