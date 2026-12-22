const L_QR = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_QR = {
  ru: {
    urlLabel: 'Адрес сайта', urlPh: 'https://example.ru',
    textLabel: 'Текст', textPh: 'Введите любой текст...',
    telLabel: 'Номер телефона', telPh: '+7 900 000-00-00',
    emailLabel: 'Email адрес', emailPh: 'you@example.ru',
    subjectLabel: 'Тема письма (необязательно)', subjectPh: 'Привет!',
    bodyLabel: 'Текст письма (необязательно)', bodyPh: 'Текст...',
    ssidLabel: 'Название сети (SSID)', ssidPh: 'MyHomeWifi',
    passLabel: 'Пароль', passPh: 'пароль',
    encLabel: 'Шифрование',
    genError: '⚠ Ошибка генерации',
    generateFirst: 'Сначала сгенерируйте QR-код',
    createFirst: 'Сначала создайте код',
    svgCopied: 'SVG скопирован!',
    imageOpenFailed: 'Не удалось открыть картинку',
    verifying: 'Проверяем, читается ли код…',
    verifyOk: '✅ Код читается — логотип не мешает',
    verifyFail: '⛔ Код НЕ читается. Уменьшите вырез, поставьте уровень коррекции H или выберите квадрат вместо полосы',
    verifyLoadFail: 'Проверить не удалось — библиотека не загрузилась. Обязательно проверьте код телефоном.',
    noLibrary: 'нет библиотеки',
  },
  en: {
    urlLabel: 'Website address', urlPh: 'https://example.com',
    textLabel: 'Text', textPh: 'Enter any text...',
    telLabel: 'Phone number', telPh: '+1 555 000-0000',
    emailLabel: 'Email address', emailPh: 'you@example.com',
    subjectLabel: 'Subject (optional)', subjectPh: 'Hello!',
    bodyLabel: 'Message body (optional)', bodyPh: 'Text...',
    ssidLabel: 'Network name (SSID)', ssidPh: 'MyHomeWifi',
    passLabel: 'Password', passPh: 'password',
    encLabel: 'Encryption',
    genError: '⚠ Generation error',
    generateFirst: 'Generate a QR code first',
    createFirst: 'Create a code first',
    svgCopied: 'SVG copied!',
    imageOpenFailed: "Couldn't open the image",
    verifying: 'Checking whether the code is readable…',
    verifyOk: '✅ The code reads fine — the logo isn\'t in the way',
    verifyFail: "⛔ The code doesn't read. Shrink the cutout, switch the correction level to H, or use a square instead of a band",
    verifyLoadFail: "Couldn't verify — the library failed to load. Be sure to test the code with your phone.",
    noLibrary: 'no library',
  },
  es: {
    urlLabel: 'Dirección del sitio', urlPh: 'https://example.com',
    textLabel: 'Texto', textPh: 'Escribe cualquier texto...',
    telLabel: 'Número de teléfono', telPh: '+34 600 00 00 00',
    emailLabel: 'Dirección de email', emailPh: 'tu@example.com',
    subjectLabel: 'Asunto (opcional)', subjectPh: '¡Hola!',
    bodyLabel: 'Cuerpo del mensaje (opcional)', bodyPh: 'Texto...',
    ssidLabel: 'Nombre de la red (SSID)', ssidPh: 'MyHomeWifi',
    passLabel: 'Contraseña', passPh: 'contraseña',
    encLabel: 'Cifrado',
    genError: '⚠ Error al generar',
    generateFirst: 'Genera primero un código QR',
    createFirst: 'Crea primero el código',
    svgCopied: '¡SVG copiado!',
    imageOpenFailed: 'No se pudo abrir la imagen',
    verifying: 'Comprobando si el código se puede leer…',
    verifyOk: '✅ El código se lee bien — el logotipo no molesta',
    verifyFail: '⛔ El código NO se lee. Reduce el recorte, pon el nivel de corrección en H o elige un cuadrado en vez de una franja',
    verifyLoadFail: 'No se pudo comprobar — la librería no se cargó. Asegúrate de probar el código con el teléfono.',
    noLibrary: 'sin librería',
  },
    uk: {
    urlLabel: 'Адреса сайту', urlPh: 'https://example.ru',
    textLabel: 'Текст', textPh: 'Введіть будь-який текст...',
    telLabel: 'Номер телефону', telPh: '+7 900 000-00-00',
    emailLabel: 'Email-адреса', emailPh: 'you@example.ru',
    subjectLabel: 'Тема листа (необов’язково)', subjectPh: 'Привіт!',
    bodyLabel: 'Текст листа (необов’язково)', bodyPh: 'Текст...',
    ssidLabel: 'Назва мережі (SSID)', ssidPh: 'MyHomeWifi',
    passLabel: 'Пароль', passPh: 'пароль',
    encLabel: 'Шифрування',
    genError: '⚠ Помилка генерації',
    generateFirst: 'Спочатку згенеруйте QR-код',
    createFirst: 'Спочатку створіть код',
    svgCopied: 'SVG скопійовано!',
    imageOpenFailed: 'Не вдалося відкрити картинку',
    verifying: 'Перевіряємо, чи читається код…',
    verifyOk: '✅ Код читається — логотип не заважає',
    verifyFail: '⛔ Код НЕ читається. Зменште виріз, поставте рівень корекції H або оберіть квадрат замість смуги',
    verifyLoadFail: 'Перевірити не вдалося — бібліотека не завантажилась. Обов’язково перевірте код телефоном.',
    noLibrary: 'немає бібліотеки',
  },
};
function t_qr(key) {
  const dict = T_QR[L_QR] || T_QR.ru;
  const v = dict[key];
  return v !== undefined ? v : T_QR.ru[key];
}

// ============================================================
    // Типы QR
    // ============================================================
    const QR_TYPES = {
      url: {
        fields: [{ id: 'f-url', label: t_qr('urlLabel'), placeholder: t_qr('urlPh'), type: 'url' }],
        build: d => d['f-url'] || '',
      },
      text: {
        fields: [{ id: 'f-text', label: t_qr('textLabel'), placeholder: t_qr('textPh'), type: 'textarea' }],
        build: d => d['f-text'] || '',
      },
      tel: {
        fields: [{ id: 'f-tel', label: t_qr('telLabel'), placeholder: t_qr('telPh'), type: 'tel' }],
        build: d => d['f-tel'] ? 'tel:' + d['f-tel'].replace(/\s/g, '') : '',
      },
      email: {
        fields: [
          { id: 'f-email', label: t_qr('emailLabel'), placeholder: t_qr('emailPh'), type: 'email' },
          { id: 'f-subject', label: t_qr('subjectLabel'), placeholder: t_qr('subjectPh'), type: 'text' },
          { id: 'f-body', label: t_qr('bodyLabel'), placeholder: t_qr('bodyPh'), type: 'textarea' },
        ],
        build: d => {
          if (!d['f-email']) return '';
          let url = 'mailto:' + d['f-email'];
          const params = [];
          if (d['f-subject']) params.push('subject=' + encodeURIComponent(d['f-subject']));
          if (d['f-body']) params.push('body=' + encodeURIComponent(d['f-body']));
          return params.length ? url + '?' + params.join('&') : url;
        },
      },
      wifi: {
        fields: [
          { id: 'f-ssid', label: t_qr('ssidLabel'), placeholder: t_qr('ssidPh'), type: 'text' },
          { id: 'f-pass', label: t_qr('passLabel'), placeholder: t_qr('passPh'), type: 'text' },
          { id: 'f-enc', label: t_qr('encLabel'), placeholder: '', type: 'select', options: ['WPA', 'WEP', 'nopass'] },
        ],
        build: d => {
          if (!d['f-ssid']) return '';
          const enc = d['f-enc'] || 'WPA';
          return `WIFI:T:${enc};S:${d['f-ssid']};P:${d['f-pass'] || ''};;`;
        },
      },
    };

    let currentType = 'url';
    let ecl = 'M';
    let pngSize = 400;
    let colorDark = '#000000';
    let colorLight = '#FFFFFF';
    let debounceTimer = null;
    let qrInstance = null;
    let logoImg = null;        // загруженная картинка логотипа
    let logoSvgText = null;    // если логотип векторный — его исходный текст
    let logoShape = 'square';

    const useLogo    = document.getElementById('use-logo');
    const logoOpts   = document.getElementById('logo-opts');
    const logoFile   = document.getElementById('logo-file');
    const logoSize   = document.getElementById('logo-size');
    const logoSizeVal= document.getElementById('logo-size-val');
    const logoVerdict= document.getElementById('logo-verdict');

    // ============================================================
    // Render inputs
    // ============================================================
    function renderInputs() {
      const type = QR_TYPES[currentType];
      const area = document.getElementById('qr-input-area');
      area.innerHTML = type.fields.map(f => {
        if (f.type === 'textarea') {
          return `<div class="textarea-wrap" style="margin-bottom:12px;">
            <label class="textarea-label">${f.label}</label>
            <textarea id="${f.id}" class="slug-input" placeholder="${f.placeholder}" style="height:100px;" spellcheck="false"></textarea>
          </div>`;
        }
        if (f.type === 'select') {
          return `<div class="textarea-wrap" style="margin-bottom:12px;">
            <label class="textarea-label">${f.label}</label>
            <div class="select-wrap"><select id="${f.id}">${f.options.map(o => `<option>${o}</option>`).join('')}</select></div>
          </div>`;
        }
        return `<div class="textarea-wrap" style="margin-bottom:12px;">
          <label class="textarea-label">${f.label}</label>
          <input id="${f.id}" type="${f.type}" class="slug-input" placeholder="${f.placeholder}" spellcheck="false">
        </div>`;
      }).join('');

      type.fields.forEach(f => {
        const el = document.getElementById(f.id);
        if (el) el.addEventListener('input', scheduleGenerate);
      });

      scheduleGenerate();
    }

    function getFieldValues() {
      const d = {};
      QR_TYPES[currentType].fields.forEach(f => {
        const el = document.getElementById(f.id);
        d[f.id] = el ? el.value.trim() : '';
      });
      return d;
    }

    function scheduleGenerate() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(generate, 300);
    }

    // ============================================================
    // Generate
    // ============================================================
    function generate() {
      const content = QR_TYPES[currentType].build(getFieldValues());
      const placeholder = document.getElementById('qr-placeholder');
      const output     = document.getElementById('qr-output');
      const actions    = document.getElementById('qr-actions');
      const preview    = document.getElementById('qr-content-preview');

      if (!content) {
        placeholder.style.display = 'flex';
        output.style.display = 'none';
        actions.style.display = 'none';
        preview.textContent = '';
        return;
      }

      preview.textContent = content.length > 80 ? content.slice(0, 80) + '...' : content;

      try {
        // Очищаем и пересоздаём
        output.innerHTML = '';
        const container = document.createElement('div');
        output.appendChild(container);

        const correctLevel = { L: QRCode.CorrectLevel.L, M: QRCode.CorrectLevel.M, Q: QRCode.CorrectLevel.Q, H: QRCode.CorrectLevel.H }[ecl];

        qrInstance = new QRCode(container, {
          text: content,
          width: 256,
          height: 256,
          colorDark: colorDark,
          colorLight: colorLight,
          correctLevel: correctLevel,
        });

        applyLogo();
        placeholder.style.display = 'none';
        // Именно flex, а не block: в CSS у #qr-output стоит flex с центровкой,
        // и встроенный display:block её отключал — код прижимался к углу.
        output.style.display = 'flex';
        actions.style.display = 'flex';

      } catch(e) {
        placeholder.innerHTML = `<span>${t_qr('genError')}</span>`;
        placeholder.style.display = 'flex';
        output.style.display = 'none';
        actions.style.display = 'none';
      }
    }

    // ============================================================
    // Download PNG
    // ============================================================
    document.getElementById('btn-dl-png').addEventListener('click', () => {
      // Берём canvas из qrcodejs
      const canvas = document.querySelector('#qr-output canvas');
      if (!canvas) { showToast(t_qr('generateFirst')); return; }

      // Рисуем в нужном размере
      const out = document.createElement('canvas');
      out.width = pngSize;
      out.height = pngSize;
      const ctx = out.getContext('2d');
      ctx.fillStyle = colorLight;
      ctx.fillRect(0, 0, pngSize, pngSize);
      ctx.drawImage(canvas, 0, 0, pngSize, pngSize);

      const a = document.createElement('a');
      a.href = out.toDataURL('image/png');
      a.download = 'qrcode.png';
      a.click();
    });

    // ============================================================
    // Download SVG — генерируем из canvas пикселей
    // ============================================================
    document.getElementById('btn-dl-svg').addEventListener('click', () => {
      const canvas = document.querySelector('#qr-output canvas');
      if (!canvas) { showToast(t_qr('generateFirst')); return; }

      const svgStr = qrToSvg(colorDark, colorLight);
      if (!svgStr) { showToast(t_qr('createFirst')); return; }
      const blob = new Blob([svgStr], { type: 'image/svg+xml' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'qrcode.svg';
      a.click();
    });

    // Копировать SVG
    document.getElementById('btn-copy-svg').addEventListener('click', () => {
      const canvas = document.querySelector('#qr-output canvas');
      if (!canvas) { showToast(t_qr('generateFirst')); return; }
      const svgStr = qrToSvg(colorDark, colorLight);
      if (!svgStr) { showToast(t_qr('createFirst')); return; }
      navigator.clipboard.writeText(svgStr).then(() => showToast(t_qr('svgCopied'))).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = svgStr; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        showToast(t_qr('svgCopied'));
      });
    });

    // ============================================================
    // Логотип в центре
    // ============================================================
    // Как это вообще работает: QR-код хранит данные с запасом, и часть
    // модулей можно закрыть — код всё равно прочитается. Запас задаётся
    // уровнем коррекции, у H он около 30% от объёма данных. Но 30% запаса
    // не равны 30% площади: закрывать больше четверти рискованно.
    //
    // Поэтому мы не обещаем, что «всё будет хорошо», а проверяем готовый
    // код настоящим распознавателем и говорим результат прямо.

    // Область выреза в координатах модулей.
    function logoArea(n) {
      const pct = +logoSize.value / 100;
      if (logoShape === 'band') {
        // Полоса во всю ширину — то, о чём чаще всего просят. Она опаснее
        // квадрата: посередине проходит служебная линия синхронизации,
        // и её повреждение ломает код чаще. Проверка ниже это покажет.
        const h = Math.max(1, Math.round(n * pct));
        const y = Math.round((n - h) / 2);
        return { x: 0, y: y, w: n, h: h };
      }
      const sz = Math.max(1, Math.round(n * pct));
      const off = Math.round((n - sz) / 2);
      return { x: off, y: off, w: sz, h: sz };
    }

    function inArea(a, col, row) {
      return col >= a.x && col < a.x + a.w && row >= a.y && row < a.y + a.h;
    }

    // Рисуем вырез поверх готового холста и вставляем картинку.
    function applyLogo() {
      logoVerdict.textContent = '';
      logoVerdict.className = 'qr-verdict';
      if (!useLogo.checked) return;

      const canvas = document.querySelector('#qr-output canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const n = moduleCount();
      if (!n) return;

      const a = logoArea(n);
      const k = canvas.width / n;             // пикселей на модуль
      const x = a.x * k, y = a.y * k, w = a.w * k, h = a.h * k;

      ctx.save();
      ctx.fillStyle = document.getElementById('color-light').value;
      if (logoShape === 'circle') {
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, w, h);
      }

      if (logoImg) {
        // Вписываем целиком, с небольшим отступом от края выреза,
        // иначе логотип упирается в модули и читается хуже.
        const pad = Math.min(w, h) * 0.12;
        const bw = w - pad * 2, bh = h - pad * 2;
        const r = Math.min(bw / logoImg.naturalWidth, bh / logoImg.naturalHeight);
        const dw = logoImg.naturalWidth * r, dh = logoImg.naturalHeight * r;
        ctx.drawImage(logoImg, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      }
      ctx.restore();

      verify(canvas);
    }

    function moduleCount() {
      const core = qrInstance && qrInstance._oQRCode;
      if (core && typeof core.getModuleCount === 'function') return core.getModuleCount();
      const m = matrix();
      return m ? m.length : 0;
    }

    // Проверка настоящим распознавателем: только так можно честно сказать,
    // читается код или нет. Библиотека грузится по требованию.
    function verify(canvas) {
      logoVerdict.textContent = t_qr('verifying');
      loadJsQR().then(() => {
        const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
        const res = window.jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' });
        if (res && res.data) {
          logoVerdict.textContent = t_qr('verifyOk');
          logoVerdict.className = 'qr-verdict ok';
        } else {
          logoVerdict.textContent = t_qr('verifyFail');
          logoVerdict.className = 'qr-verdict err';
        }
      }).catch(() => {
        logoVerdict.textContent = t_qr('verifyLoadFail');
        logoVerdict.className = 'qr-verdict warn';
      });
    }

    function loadJsQR() {
      if (window.jsQR) return Promise.resolve();
      return new Promise((res, rej) => {
        const sc = document.createElement('script');
        sc.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
        sc.onload = res;
        sc.onerror = () => rej(new Error(t_qr('noLibrary')));
        document.head.appendChild(sc);
      });
    }

    // ---- обработчики ----
    useLogo.addEventListener('change', () => {
      logoOpts.style.display = useLogo.checked ? 'block' : 'none';
      if (useLogo.checked) {
        // С логотипом нужен максимальный запас прочности — переключаем
        // уровень коррекции сами, иначе код развалится на первом же вырезе.
        const h = document.querySelector('.img-format-tab[data-ecl="H"]');
        if (h && !h.classList.contains('active')) h.click();
      }
      generate();
    });

    logoShape && document.getElementById('logo-shape').addEventListener('click', e => {
      const b = e.target.closest('.img-format-tab');
      if (!b) return;
      document.querySelectorAll('#logo-shape .img-format-tab').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      logoShape = b.dataset.shape;
      generate();
    });

    logoSize.addEventListener('input', () => {
      logoSizeVal.textContent = logoSize.value + '%';
      generate();
    });

    logoFile.addEventListener('change', async () => {
      const f = logoFile.files && logoFile.files[0];
      if (!f) { logoImg = null; logoSvgText = null; generate(); return; }

      // Векторный логотип сохраняем ещё и текстом: при выгрузке в SVG
      // он вставляется как есть и остаётся вектором. Через холст он стал бы
      // набором точек — вектор терялся бы молча, и это как раз то,
      // на что жаловались.
      logoSvgText = null;
      if (f.type === 'image/svg+xml' || /\.svg$/i.test(f.name)) {
        try { logoSvgText = await f.text(); } catch (e) { logoSvgText = null; }
      }

      const img = new Image();
      img.onload = () => { logoImg = img; generate(); };
      img.onerror = () => { logoImg = null; logoSvgText = null; showToast(t_qr('imageOpenFailed')); };
      img.src = URL.createObjectURL(f);
    });

    // Вкладываем чужой SVG внутрь нашего как вложенный <svg>: логотип
    // остаётся вектором и масштабируется без потери чёткости.
    // У вложенного элемента своя система координат, поэтому viewBox
    // исходника обязателен — без него содержимое уедет.
    function nestSvg(text, x, y, w, h) {
      try {
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        if (doc.querySelector('parsererror')) return null;
        const root = doc.querySelector('svg');
        if (!root) return null;

        let vb = root.getAttribute('viewBox');
        if (!vb) {
          const pw = parseFloat(root.getAttribute('width'));
          const ph = parseFloat(root.getAttribute('height'));
          if (!pw || !ph) return null;
          vb = '0 0 ' + pw + ' ' + ph;
        }

        const inner = root.innerHTML;
        if (!inner || !inner.trim()) return null;

        return '  <svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
          '" viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" ' +
          'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">' +
          inner + '</svg>\n';
      } catch (e) {
        return null;   // не разобрали — вернёмся к картинке
      }
    }

    // Собираем SVG из матрицы кода, а не из пикселей холста.
    //
    // Раньше читались пиксели, а размер модуля определялся поиском первого
    // тёмного пикселя от левого края. Но слева вверху у QR стоит чёрный
    // квадрат-ориентир: тёмный пиксель находился сразу на x=0, размер модуля
    // выходил нулевым и подменялся единицей. В итоге писался прямоугольник
    // на каждый пиксель холста — файл раздувался в десятки раз, и тяжёлые
    // редакторы вроде CorelDRAW на нём подтормаживали.
    function qrToSvg(dark, light) {
      const m = matrix();
      if (!m) return null;
      const n = m.length;

      // Идущие подряд тёмные модули в строке склеиваем в одну фигуру:
      // это сокращает число элементов в три-четыре раза без потери вида.
      // Модули под вырезом в SVG не рисуем вовсе — иначе логотип лёг бы
      // поверх них, а в векторе они остались бы лишними фигурами.
      const area = useLogo.checked ? logoArea(n) : null;
      const on = (r, c) => m[r][c] && !(area && inArea(area, c, r));

      const parts = [];
      for (let row = 0; row < n; row++) {
        let col = 0;
        while (col < n) {
          if (!on(row, col)) { col++; continue; }
          let len = 1;
          while (col + len < n && on(row, col + len)) len++;
          parts.push('M' + col + ' ' + row + 'h' + len + 'v1h-' + len + 'z');
          col += len;
        }
      }

      // Один <path> вместо тысяч <rect>: файл меньше, и редакторы
      // разбирают его заметно быстрее.
      // Картинка логотипа вкладывается внутрь файла — SVG остаётся
      // самодостаточным и не ломается без исходного файла рядом.
      let extra = '';
      if (area && logoImg) {
        const pad = Math.min(area.w, area.h) * 0.12;
        const bw = area.w - pad * 2, bh = area.h - pad * 2;
        const r = Math.min(bw / logoImg.naturalWidth, bh / logoImg.naturalHeight);
        const dw = logoImg.naturalWidth * r, dh = logoImg.naturalHeight * r;
        const px = area.x + (area.w - dw) / 2;
        const py = area.y + (area.h - dh) / 2;

        const vector = logoSvgText ? nestSvg(logoSvgText, px, py, dw, dh) : null;
        if (vector) {
          extra = vector;
        } else {
          // Растровый логотип вкладываем картинкой — иначе никак.
          const c = document.createElement('canvas');
          c.width = logoImg.naturalWidth; c.height = logoImg.naturalHeight;
          c.getContext('2d').drawImage(logoImg, 0, 0);
          extra = '  <image href="' + c.toDataURL('image/png') + '" x="' + px +
            '" y="' + py + '" width="' + dw + '" height="' + dh + '"/>\n';
          c.width = c.height = 0;
        }
      }

      return '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" ' +
        'width="' + n + '" height="' + n + '" shape-rendering="crispEdges">\n' +
        '  <rect width="' + n + '" height="' + n + '" fill="' + light + '"/>\n' +
        '  <path fill="' + dark + '" d="' + parts.join('') + '"/>\n' +
        extra +
        '</svg>';
    }

    // Матрица кода: true — тёмный модуль. Берём у библиотеки, а если её
    // внутреннее устройство изменится — считываем с холста, но уже с
    // правильным размером модуля.
    function matrix() {
      const core = qrInstance && qrInstance._oQRCode;
      if (core && typeof core.getModuleCount === 'function') {
        const n = core.getModuleCount();
        const out = [];
        for (let r = 0; r < n; r++) {
          const row = [];
          for (let c = 0; c < n; c++) row.push(!!core.isDark(r, c));
          out.push(row);
        }
        return out;
      }
      return matrixFromCanvas();
    }

    function matrixFromCanvas() {
      const canvas = document.querySelector('#qr-output canvas');
      if (!canvas) return null;
      const size = canvas.width;
      const data = canvas.getContext('2d').getImageData(0, 0, size, size).data;
      const isDarkAt = (x, y) => {
        const i = (y * size + x) * 4;
        return (data[i] + data[i + 1] + data[i + 2]) / 3 < 128;
      };

      // Верхний левый ориентир всегда ровно 7 модулей шириной — по нему
      // и вычисляем размер модуля. Это надёжнее, чем искать первый
      // тёмный пиксель: он стоит в самом углу.
      let x = 0;
      while (x < size && isDarkAt(x, 0)) x++;
      const moduleSize = Math.max(1, Math.round(x / 7));
      const n = Math.round(size / moduleSize);

      const out = [];
      for (let r = 0; r < n; r++) {
        const row = [];
        for (let c = 0; c < n; c++) {
          row.push(isDarkAt(
            Math.min(size - 1, Math.round(c * moduleSize + moduleSize / 2)),
            Math.min(size - 1, Math.round(r * moduleSize + moduleSize / 2))
          ));
        }
        out.push(row);
      }
      return out;
    }

    // ============================================================
    // Controls
    // ============================================================
    document.querySelectorAll('.qr-type-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.qr-type-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentType = tab.dataset.type;
        renderInputs();
      });
    });

    document.querySelectorAll('[data-ecl]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-ecl]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        ecl = btn.dataset.ecl;
        generate();
      });
    });

    document.getElementById('size-range').addEventListener('input', function() {
      pngSize = +this.value;
      document.getElementById('size-val').textContent = this.value;
    });

    document.getElementById('color-dark').addEventListener('input', function() {
      colorDark = this.value;
      document.getElementById('dark-val').textContent = this.value.toUpperCase();
      generate();
    });

    document.getElementById('color-light').addEventListener('input', function() {
      colorLight = this.value;
      document.getElementById('light-val').textContent = this.value.toUpperCase();
      generate();
    });

    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2000);
    }

    // Init
    renderInputs();
