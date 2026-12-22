    const L_SLUG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

    // ============================================================
    // Транслитерация (алгоритм URL)
    // ============================================================
    const TRANSLIT = {
      'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo',
      'ж':'zh','з':'z','и':'i','й':'j','к':'k','л':'l','м':'m',
      'н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u',
      'ф':'f','х':'x','ц':'cz','ч':'ch','ш':'sh','щ':'shh',
      'ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya',
    };

    const TRANSLIT_UK = {
      'а':'a','б':'b','в':'v','г':'h','ґ':'g','д':'d','е':'e','є':'ye','ж':'zh','з':'z','и':'y','і':'i','ї':'yi','й':'y',
      'к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'kh','ц':'ts','ч':'ch',
      'ш':'sh','щ':'shch','ь':'','ю':'yu','я':'ya','’':'','ʼ':'','\'':'','ы':'y','э':'e','ё':'yo','ъ':'',
    };

    // Стоп-слова по языкам
    const STOPWORDS_BY_LANG = {
      ru: new Set([
        'и','в','на','с','по','для','из','что','как','это','не',
        'или','но','а','же','то','за','до','от','под','над','при',
        'про','без','через','между','около','после','перед','вдоль',
        'вместе','вокруг','среди','у','к','о','об','со','во','ко',
        'бы','ли','если','когда','чтобы','потому','хотя','хоть',
        'тоже','также','даже','уже','ещё','вот','вся','все','всё',
        'этот','эта','эти','то','та','те','он','она','они','оно',
        'мы','вы','я','ты','их','его','её','им','ей','нас','вас',
        'был','была','были','быть','есть','будет','будут','нет',
        'лет','году','года','год','млн','тыс','руб','топ',
      ]),
      uk: new Set([
        'і','й','та','в','у','на','з','із','зі','по','для','що','як','це','не','або','але','а','же','то','за','до','від','під','над',
        'при','про','без','через','між','біля','після','перед','вздовж','разом','навколо','серед','о','об','бо','чи','якщо','коли',
        'щоб','тому','хоча','також','навіть','вже','ще','от','ось','весь','вся','все','цей','ця','ці','той','ті','він','вона','вони',
        'воно','ми','ви','я','ти','їх','його','її','їм','нас','вас','був','була','були','бути','є','буде','будуть','немає',
        'років','році','рік','млн','тис','грн','топ',
      ]),
      en: new Set([
        'a','an','the','and','or','but','of','in','on','at','to',
        'for','with','from','by','about','as','is','it','this',
        'that','these','those','be','are','was','were','been',
        'will','would','can','could','should','not','no','so',
        'if','when','than','then','into','out','up','down','over',
        'under','again','further','once','here','there','all',
        'both','each','few','more','most','other','some','such',
        'own','same','too','very','just','year','years','top',
      ]),
      es: new Set([
        'el','la','los','las','un','una','unos','unas','y','o',
        'pero','de','en','a','al','del','con','por','para','sin',
        'sobre','entre','como','que','es','son','fue','fueron',
        'ser','estar','ha','han','no','sí','si','cuando','donde',
        'muy','más','menos','ya','tambien','también','todo','toda',
        'todos','todas','este','esta','estos','estas','ese','esa',
        'esos','esas','su','sus','lo','le','les','nos','años','año','top',
      ]),
    };
    const STOPWORDS = STOPWORDS_BY_LANG[L_SLUG] || STOPWORDS_BY_LANG.ru;

    const T_SLUG = {
      ru: {
        placeholder: 'Введите заголовок выше...',
        copied: 'Скопировано!',
        urlExample: slug => 'Пример URL: https://example.ru/<span>' + slug + '</span>',
      },
      en: {
        placeholder: 'Enter a title above...',
        copied: 'Copied!',
        urlExample: slug => 'Example URL: https://example.com/<span>' + slug + '</span>',
      },
      es: {
        placeholder: 'Introduce un título arriba...',
        copied: '¡Copiado!',
        urlExample: slug => 'Ejemplo de URL: https://example.com/<span>' + slug + '</span>',
      },
    uk: {
        placeholder: 'Введіть заголовок вище...',
        copied: 'Скопійовано!',
        urlExample: slug => 'Приклад URL: https://example.com.ua/<span>' + slug + '</span>',
      },
    };
    function t_slug(key) {
      const dict = T_SLUG[L_SLUG] || T_SLUG.ru;
      const v = dict[key];
      return v !== undefined ? v : T_SLUG.ru[key];
    }

    function slugify(text, removeStopwords, removeNumbers) {
      if (!text.trim()) return '';

      // Нижний регистр
      let result = text.toLowerCase();

      // PRE_STOP: стоп-слова кириллицы надо убирать ДО транслитерации
      if (removeStopwords) {
        result = result.split(/\s+/).filter(w => !STOPWORDS.has(w.replace(/[.,!?:;«»"()]/g, ''))).join(' ');
      }

      // Транслитерация
      { const _tm = (L_SLUG === 'uk') ? TRANSLIT_UK : TRANSLIT; result = result.split('').map(ch => _tm[ch] !== undefined ? _tm[ch] : ch).join(''); }

      // Замена $, € и т.п.
      result = result.replace(/[$€£¥]/g, 'dollar');

      // Удаление всего кроме букв, цифр, пробелов и дефисов
      result = result.replace(/[^a-z0-9\s-]/g, ' ');

      // Разбиваем на слова
      let words = result.split(/\s+/).filter(Boolean);

      // Удаляем стоп-слова
      if (removeStopwords) {
        words = words.filter(w => !STOPWORDS.has(w));
      }

      // Удаляем числа
      if (removeNumbers) {
        words = words.filter(w => !/^\d+$/.test(w));
      }

      // Собираем через дефис
      result = words.join('-');

      // Убираем двойные дефисы
      result = result.replace(/-+/g, '-').replace(/^-|-$/g, '');

      return result;
    }

    // ============================================================
    // DOM
    // ============================================================
    const input       = document.getElementById('slug-input');
    const resultEl     = document.getElementById('slug-result');
    const previewEl    = document.getElementById('slug-preview');
    const copyBtn      = document.getElementById('slug-copy');
    const optStop      = document.getElementById('opt-stopwords');
    const optNums      = document.getElementById('opt-numbers');
    const toast        = document.getElementById('toast');

    function update() {
      const slug = slugify(input.value, optStop.checked, optNums.checked);
      if (!slug) {
        resultEl.textContent = t_slug('placeholder');
        resultEl.classList.add('empty');
        previewEl.textContent = '';
      } else {
        resultEl.textContent = slug;
        resultEl.classList.remove('empty');
        previewEl.innerHTML = t_slug('urlExample')(slug);
      }
    }

    input.addEventListener('input', update);
    optStop.addEventListener('change', update);
    optNums.addEventListener('change', update);

    copyBtn.addEventListener('click', () => {
      const slug = resultEl.textContent;
      if (resultEl.classList.contains('empty')) return;
      navigator.clipboard.writeText(slug).then(() => showToast(t_slug('copied'))).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = slug; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        showToast(t_slug('copied'));
      });
    });

    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2000);
    }

    // Примеры
    const EXAMPLES_BY_LANG = {
      ru: [
        'Как выбрать ноутбук для работы в 2025 году',
        'Лучшие рестораны Москвы: топ-10 мест',
        'Что такое SEO и как оно работает',
        'Финтех стартапы привлекли $34 млрд в 2024 году',
        'Как начать бизнес без вложений: пошаговая инструкция',
        'Биткоин достиг нового максимума в $100 000',
      ],
      uk: [
        'Як вибрати ноутбук для роботи у 2025 році',
        'Найкращі ресторани Києва: топ-10 місць',
        'Що таке SEO і як воно працює',
        'Фінтех-стартапи залучили $34 млрд у 2024 році',
        'Як почати бізнес без вкладень: покрокова інструкція',
        'Біткоїн досяг нового максимуму в $100 000',
      ],
      en: [
        'How to Choose a Laptop for Work in 2025',
        'Best Restaurants in New York: Top 10 Spots',
        'What Is SEO and How Does It Work',
        'Fintech Startups Raised $34 Billion in 2024',
        'How to Start a Business Without Investment: A Step-by-Step Guide',
        'Bitcoin Reached a New High of $100,000',
      ],
      es: [
        'Cómo Elegir un Portátil para Trabajar en 2025',
        'Los Mejores Restaurantes de Madrid: Top 10',
        'Qué es el SEO y Cómo Funciona',
        'Las Startups Fintech Recaudaron $34 Mil Millones en 2024',
        'Cómo Empezar un Negocio sin Inversión: Guía Paso a Paso',
        'El Bitcoin Alcanzó un Nuevo Máximo de $100.000',
      ],
    };
    const EXAMPLES = EXAMPLES_BY_LANG[L_SLUG] || EXAMPLES_BY_LANG.ru;

    const tbody = document.getElementById('examples-body');
    EXAMPLES.forEach(ex => {
      const slug = slugify(ex, true, false);
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${ex}</td><td>${slug}</td>`;
      tr.style.cursor = 'pointer';
      tr.title = L_SLUG === 'en' ? 'Click to try' : (L_SLUG === 'es' ? 'Haz clic para probar' : (L_SLUG === 'uk' ? 'Натисніть, щоб спробувати' : 'Нажмите чтобы попробовать'));
      tr.addEventListener('click', () => {
        input.value = ex;
        update();
        input.focus();
      });
      tbody.appendChild(tr);
    });
