// ============================================================
    // Переводы
    // ============================================================
    const T_CALC = {
      ru: { error: 'Ошибка', historyEmpty: 'История пуста' },
      en: { error: 'Error', historyEmpty: 'History is empty' },
      es: { error: 'Error', historyEmpty: 'El historial está vacío' },
    uk: { error: 'Помилка', historyEmpty: 'Історія порожня' },
    };
    const L_CALC = (typeof SOLVLY_LANG !== 'undefined' && T_CALC[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
    function t_calc(key) {
      const v = T_CALC[L_CALC][key];
      return v !== undefined ? v : T_CALC.ru[key];
    }

    // ============================================================
    // Состояние
    // ============================================================
    let current = '0';
    let previous = '';
    let operator = null;
    let justCalc = false;
    let history = [];

    const exprEl   = document.getElementById('calc-expr');
    const valueEl  = document.getElementById('calc-value');
    const histList = document.getElementById('history-list');

    // ============================================================
    // Отображение
    // ============================================================
    function updateDisplay() {
      valueEl.textContent = formatNum(current);
      // Уменьшаем шрифт если длинное число
      const len = current.replace('-','').replace('.','').length;
      valueEl.style.fontSize = len > 12 ? '28px' : len > 9 ? '36px' : len > 6 ? '44px' : '';
    }

    function formatNum(n) {
      if (n === t_calc('error')) return n;
      const num = parseFloat(n);
      if (isNaN(num)) return n;
      // Не форматируем если есть незавершённая точка
      if (n.endsWith('.')) return n;
      // Большие числа — экспоненциальная запись
      if (Math.abs(num) >= 1e15) return num.toExponential(6);
      return n;
    }

    function setExpr(str) {
      exprEl.textContent = str;
    }

    // ============================================================
    // Логика
    // ============================================================
    function pressDigit(d) {
      if (justCalc) { current = d; justCalc = false; return; }
      if (current === '0' && d !== '.') current = d;
      else if (current.length < 15) current += d;
    }

    function pressDot() {
      if (justCalc) { current = '0.'; justCalc = false; return; }
      if (!current.includes('.')) current += '.';
    }

    function pressOp(op) {
      if (operator && !justCalc) calculate(false);
      previous = current;
      operator = op;
      justCalc = true;
      setExpr(formatNum(previous) + ' ' + op);
    }

    function pressEquals() {
      if (!operator) return;
      const expr = formatNum(previous) + ' ' + operator + ' ' + formatNum(current) + ' =';
      calculate(true);
      addHistory(expr, current);
      operator = null;
      previous = '';
      setExpr('');
    }

    function calculate(final) {
      const a = parseFloat(previous);
      const b = parseFloat(current);
      if (isNaN(a) || isNaN(b)) return;
      let result;
      switch(operator) {
        case '+': result = a + b; break;
        case '−': result = a - b; break;
        case '×': result = a * b; break;
        case '÷': result = b === 0 ? t_calc('error') : a / b; break;
        default: return;
      }
      if (result === t_calc('error')) { current = t_calc('error'); justCalc = true; return; }
      // Округляем плавающую точку
      current = parseFloat(result.toPrecision(12)).toString();
      justCalc = true;
    }

    function pressSign() {
      if (current === '0' || current === t_calc('error')) return;
      current = current.startsWith('-') ? current.slice(1) : '-' + current;
    }

    function pressPercent() {
      const n = parseFloat(current);
      if (isNaN(n)) return;
      current = (n / 100).toString();
    }

    function pressClear() {
      current = '0';
      previous = '';
      operator = null;
      justCalc = false;
      setExpr('');
    }

    // ============================================================
    // История
    // ============================================================
    function addHistory(expr, result) {
      history.unshift({ expr, result: formatNum(result) });
      if (history.length > 20) history.pop();
      renderHistory();
    }

    function renderHistory() {
      if (history.length === 0) {
        histList.innerHTML = '<div class="calc-history-empty">' + t_calc('historyEmpty') + '</div>';
        return;
      }
      histList.innerHTML = history.map((h, i) => `
        <div class="calc-history-item" data-idx="${i}">
          <div class="calc-history-expr">${h.expr}</div>
          <div class="calc-history-res">${h.result}</div>
        </div>
      `).join('');

      histList.querySelectorAll('.calc-history-item').forEach(item => {
        item.addEventListener('click', () => {
          const idx = +item.dataset.idx;
          current = history[idx].result.replace(/\s/g, '');
          justCalc = false;
          updateDisplay();
        });
      });
    }

    document.getElementById('history-clear').addEventListener('click', () => {
      history = [];
      renderHistory();
    });

    // ============================================================
    // Обработка кнопок
    // ============================================================
    document.querySelectorAll('.calc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const val    = btn.dataset.val;

        // Подсветка активного оператора
        document.querySelectorAll('.calc-btn.op').forEach(b => b.classList.remove('active'));

        switch(action) {
          case 'digit':   pressDigit(val); break;
          case 'dot':     pressDot(); break;
          case 'op':      pressOp(val); btn.classList.add('active'); break;
          case 'equals':  pressEquals(); break;
          case 'clear':   pressClear(); break;
          case 'sign':    pressSign(); break;
          case 'percent': pressPercent(); break;
        }
        updateDisplay();
      });
    });

    // ============================================================
    // Клавиатура
    // ============================================================
    document.addEventListener('keydown', e => {
      if (e.key >= '0' && e.key <= '9') pressDigit(e.key);
      else if (e.key === '.') pressDot();
      else if (e.key === '+') pressOp('+');
      else if (e.key === '-') pressOp('−');
      else if (e.key === '*') pressOp('×');
      else if (e.key === '/') { e.preventDefault(); pressOp('÷'); }
      else if (e.key === 'Enter' || e.key === '=') pressEquals();
      else if (e.key === 'Backspace') {
        if (current.length > 1 && !justCalc) current = current.slice(0,-1);
        else current = '0';
      }
      else if (e.key === 'Escape') pressClear();
      else if (e.key === '%') pressPercent();
      else return;
      updateDisplay();
    });

    updateDisplay();
