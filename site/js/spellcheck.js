const T_SC = {
  ru: {
    charWord: 'символов',
    tooLong: 'Текст слишком длинный. Максимум 10 000 символов.',
    checkFailed: 'Не удалось проверить текст. Проверьте подключение к интернету.',
    noErrors: '✅ Ошибок не найдено — текст написан правильно',
    errorsFound: (n) => `⚠️ Найдено ошибок: <strong>${n}</strong>`,
    foundErrorsTitle: 'Найденные ошибки:',
    noSuggestions: 'Вариантов нет',
    skip: 'Пропустить',
    clickToFix: 'Нажмите для исправления',
    copied: 'Скопировано!',
    locale: 'ru',
  },
  en: {
    charWord: 'characters',
    tooLong: 'The text is too long. Maximum 10,000 characters.',
    checkFailed: 'Could not check the text. Check your internet connection.',
    noErrors: '✅ No errors found — the text is written correctly',
    errorsFound: (n) => `⚠️ Errors found: <strong>${n}</strong>`,
    foundErrorsTitle: 'Errors found:',
    noSuggestions: 'No suggestions',
    skip: 'Skip',
    clickToFix: 'Click to fix',
    copied: 'Copied!',
    locale: 'en',
  },
  es: {
    charWord: 'caracteres',
    tooLong: 'El texto es demasiado largo. Máximo 10.000 caracteres.',
    checkFailed: 'No se pudo revisar el texto. Comprueba tu conexión a internet.',
    noErrors: '✅ No se encontraron errores — el texto está bien escrito',
    errorsFound: (n) => `⚠️ Errores encontrados: <strong>${n}</strong>`,
    foundErrorsTitle: 'Errores encontrados:',
    noSuggestions: 'Sin sugerencias',
    skip: 'Omitir',
    clickToFix: 'Haz clic para corregir',
    copied: '¡Copiado!',
    locale: 'es',
  },
    uk: {
    charWord: 'символів',
    tooLong: 'Текст задовгий. Максимум 10 000 символів.',
    checkFailed: 'Не вдалося перевірити текст. Перевірте підключення до інтернету.',
    noErrors: '✅ Помилок не знайдено — текст написано правильно',
    errorsFound: (n) => `⚠️ Знайдено помилок: <strong>${n}</strong>`,
    foundErrorsTitle: 'Знайдені помилки:',
    noSuggestions: 'Варіантів немає',
    skip: 'Пропустити',
    clickToFix: 'Натисніть для виправлення',
    copied: 'Скопійовано!',
    locale: 'uk',
  },
};
const L_SC = (typeof SOLVLY_LANG !== 'undefined' && T_SC[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_sc(key) {
  const v = T_SC[L_SC][key];
  return v !== undefined ? v : T_SC.ru[key];
}

const spellInput   = document.getElementById('spell-input');
    const btnCheck     = document.getElementById('btn-check');
    const btnClear     = document.getElementById('btn-clear');
    const btnBack      = document.getElementById('btn-back');
    const btnCopyCorrected = document.getElementById('btn-copy-corrected');
    const inputWrap    = document.getElementById('input-wrap');
    const resultWrap   = document.getElementById('result-wrap');
    const loadingWrap  = document.getElementById('loading-wrap');
    const spellStatus  = document.getElementById('spell-status');
    const resultText   = document.getElementById('spell-result-text');
    const errorsList   = document.getElementById('errors-list');
    const spellHint    = document.getElementById('spell-hint');
    const toast        = document.getElementById('toast');

    // Хранилище ошибок и исправлений
    let errors = [];
    let correctedWords = {}; // позиция → выбранное исправление
    let originalText = '';

    // Счётчик символов
    spellInput.addEventListener('input', () => {
      spellHint.textContent = spellInput.value.length.toLocaleString(t_sc('locale')) + ' ' + t_sc('charWord');
    });

    // Українська: LanguageTool (uk-UA) замість Яндекс.Спеллера
    async function checkSpellingUk(text) {
      const body = new URLSearchParams({ text: text, language: 'uk-UA' });
      const r = await fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
        body: body
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const list = (d.matches || [])
        .filter(m => { const t = m.rule && m.rule.issueType; return m.length > 0 && t !== 'style' && t !== 'typographical' && t !== 'whitespace'; })
        .sort((a, b) => a.offset - b.offset);
      const out = [];
      let end = 0;
      list.forEach(m => {
        if (m.offset < end) return;
        end = m.offset + m.length;
        out.push({
          pos: m.offset,
          len: m.length,
          word: esc(text.substr(m.offset, m.length)),
          s: (m.replacements || []).slice(0, 5).map(x => esc(x.value))
        });
      });
      return out;
    }

    // JSONP — обход CORS для Яндекс Спеллера
    function checkSpelling(text) {
      if (typeof SOLVLY_LANG !== 'undefined' && SOLVLY_LANG === 'uk') return checkSpellingUk(text);
      return new Promise((resolve, reject) => {
        const cbName = 'spellCb_' + Date.now();
        const script = document.createElement('script');
        const timer = setTimeout(() => {
          delete window[cbName];
          script.remove();
          reject(new Error('Timeout'));
        }, 10000);

        window[cbName] = (data) => {
          clearTimeout(timer);
          delete window[cbName];
          script.remove();
          resolve(data);
        };

        script.src = 'https://speller.yandex.net/services/spellservice.json/checkText'
          + '?text=' + encodeURIComponent(text)
          + '&lang=ru&options=518'
          + '&callback=' + cbName;

        script.onerror = () => {
          clearTimeout(timer);
          delete window[cbName];
          reject(new Error('Script error'));
        };

        document.head.appendChild(script);
      });
    }

    // Проверка
    btnCheck.addEventListener('click', async () => {
      const text = spellInput.value.trim();
      if (!text) return;
      if (text.length > 10000) {
        showToast(t_sc('tooLong'));
        return;
      }

      originalText = spellInput.value;
      errors = [];
      correctedWords = {};

      // Показываем загрузку
      inputWrap.style.display = 'none';
      resultWrap.style.display = 'none';
      loadingWrap.style.display = 'flex';

    try {
        const errors = await checkSpelling(text);
        loadingWrap.style.display = 'none';
        renderResult(text, errors);
        resultWrap.style.display = 'block';

      } catch (e) {
        loadingWrap.style.display = 'none';
        inputWrap.style.display = 'block';
        showToast(t_sc('checkFailed'));
      }
    });

    function renderResult(text, errors) {
      // Статус
      if (errors.length === 0) {
        spellStatus.className = 'spell-status ok';
        spellStatus.innerHTML = t_sc('noErrors');
      } else {
        spellStatus.className = 'spell-status errors';
        spellStatus.innerHTML = t_sc('errorsFound')(errors.length);
      }

      // Рендерим текст с подсветкой
      renderHighlighted(text, errors);

      // Список ошибок
      if (errors.length > 0) {
        errorsList.innerHTML = `<div class="spell-errors-title">${t_sc('foundErrorsTitle')}</div>`;
        errors.forEach((err, idx) => {
          const div = document.createElement('div');
          div.className = 'spell-error-item';
          div.id = 'err-' + idx;

          const suggestions = err.s.length > 0
            ? err.s.map(s => `<button class="spell-suggest" data-idx="${idx}" data-word="${s}">${s}</button>`).join('')
            : `<span class="spell-no-suggest">${t_sc('noSuggestions')}</span>`;

          div.innerHTML = `
            <div class="spell-error-word">
              <span class="spell-wrong">${err.word}</span>
              <span class="spell-arrow">→</span>
              <div class="spell-suggests">${suggestions}</div>
              <button class="spell-skip" data-idx="${idx}">${t_sc('skip')}</button>
            </div>
          `;
          errorsList.appendChild(div);
        });

        // Обработчики замены
        errorsList.querySelectorAll('.spell-suggest').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = +btn.dataset.idx;
            const word = btn.dataset.word;
            applyFix(idx, word);
          });
        });

        errorsList.querySelectorAll('.spell-skip').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = +btn.dataset.idx;
            skipError(idx);
          });
        });
      } else {
        errorsList.innerHTML = '';
      }
    }

    function renderHighlighted(text, errors) {
      if (errors.length === 0) {
        resultText.textContent = text;
        return;
      }

      let html = '';
      let pos = 0;
      const sortedErrors = [...errors].sort((a, b) => a.pos - b.pos);

      sortedErrors.forEach((err, idx) => {
        // Текст до ошибки
        const before = text.slice(pos, err.pos);
        html += escapeHtml(before);

        // Исправленное или подсвеченное слово
        const fixed = correctedWords[idx];
        if (fixed === '__skip__') {
          html += escapeHtml(text.slice(err.pos, err.pos + err.len));
        } else if (fixed) {
          html += `<span class="spell-fixed">${escapeHtml(fixed)}</span>`;
        } else {
          html += `<span class="spell-highlight" data-idx="${idx}" title="${t_sc('clickToFix')}">${escapeHtml(text.slice(err.pos, err.pos + err.len))}</span>`;
        }

        pos = err.pos + err.len;
      });

      html += escapeHtml(text.slice(pos));
      resultText.innerHTML = html.replace(/\n/g, '<br>');

      // Клик по подсвеченному слову — скролл к ошибке в списке
      resultText.querySelectorAll('.spell-highlight').forEach(el => {
        el.addEventListener('click', () => {
          const idx = el.dataset.idx;
          const errItem = document.getElementById('err-' + idx);
          if (errItem) errItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });
    }

    function applyFix(idx, word) {
      correctedWords[idx] = word;
      renderHighlighted(originalText, errors);
      // Зачёркиваем в списке
      const item = document.getElementById('err-' + idx);
      if (item) item.classList.add('done');
    }

    function skipError(idx) {
      correctedWords[idx] = '__skip__';
      renderHighlighted(originalText, errors);
      const item = document.getElementById('err-' + idx);
      if (item) item.classList.add('skipped');
    }

    // Копировать исправленный текст
    btnCopyCorrected.addEventListener('click', () => {
      let text = originalText;
      // Применяем исправления с конца чтобы не сбивать позиции
      const sortedErrors = [...errors]
        .map((e, i) => ({ ...e, idx: i }))
        .sort((a, b) => b.pos - a.pos);

      sortedErrors.forEach(err => {
        const fix = correctedWords[err.idx];
        if (fix && fix !== '__skip__') {
          text = text.slice(0, err.pos) + fix + text.slice(err.pos + err.len);
        }
      });

      navigator.clipboard.writeText(text).then(() => showToast(t_sc('copied'))).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        showToast(t_sc('copied'));
      });
    });

    // Назад
    btnBack.addEventListener('click', () => {
      resultWrap.style.display = 'none';
      inputWrap.style.display = 'block';
    });

    // Очистить
    btnClear.addEventListener('click', () => {
      spellInput.value = '';
      spellHint.textContent = '0 ' + t_sc('charWord');
      spellInput.focus();
    });

    function escapeHtml(str) {
      return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2000);
    }

    // Enter для проверки
    spellInput.addEventListener('keydown', e => {
      if (e.ctrlKey && e.key === 'Enter') btnCheck.click();
    });
