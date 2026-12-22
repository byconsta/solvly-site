// ============================================================
  // Переводы подписей категорий и единиц
  // ============================================================
  const T_UNITS = {
    ru: {
      copy: 'Копировать',
      cats: { length: '📏 Длина', weight: '⚖️ Вес', temp: '🌡️ Температура', area: '📐 Площадь', volume: '🧴 Объём', speed: '🚀 Скорость', data: '💾 Данные', pressure: '🔵 Давление' },
      units: {
        km: 'Километр (км)', m: 'Метр (м)', cm: 'Сантиметр (см)', mm: 'Миллиметр (мм)', mi: 'Миля (mi)', yd: 'Ярд (yd)', ft: 'Фут (ft)', in: 'Дюйм (in)', nm: 'Морская миля (nmi)',
        t: 'Тонна (т)', kg: 'Килограмм (кг)', g: 'Грамм (г)', mg: 'Миллиграмм (мг)', lb: 'Фунт (lb)', oz: 'Унция (oz)', st: 'Стоун (st)',
        c: 'Цельсий (°C)', f: 'Фаренгейт (°F)', k: 'Кельвин (K)',
        km2: 'км²', m2: 'м²', cm2: 'см²', ha: 'Гектар (га)', ac: 'Акр (ac)', ft2: 'фт²', in2: 'дюйм²',
        m3: 'м³', l: 'Литр (л)', ml: 'Миллилитр (мл)', gal: 'Галлон США (gal)', guk: 'Галлон UK (gal)', qt: 'Кварта США (qt)', pt: 'Пинта США (pt)', floz: 'Жидк. унция (fl oz)', cup: 'Чашка США (cup)', tsp: 'Чайная ложка (tsp)', tbsp: 'Столовая ложка (tbsp)',
        kmh: 'км/ч', ms: 'м/с', mph: 'миль/ч (mph)', kn: 'Узел (kn)', mach: 'Мах',
        tb: 'Терабайт (ТБ)', gb: 'Гигабайт (ГБ)', mb: 'Мегабайт (МБ)', kb: 'Килобайт (КБ)', b: 'Байт (Б)', bit: 'Бит',
        bar: 'Бар (bar)', pa: 'Паскаль (Па)', kpa: 'Килопаскаль (кПа)', atm: 'Атмосфера (атм)', psi: 'PSI', mmhg: 'мм рт. ст.',
      },
    },
    en: {
      copy: 'Copy',
      cats: { length: '📏 Length', weight: '⚖️ Weight', temp: '🌡️ Temperature', area: '📐 Area', volume: '🧴 Volume', speed: '🚀 Speed', data: '💾 Data', pressure: '🔵 Pressure' },
      units: {
        km: 'Kilometer (km)', m: 'Meter (m)', cm: 'Centimeter (cm)', mm: 'Millimeter (mm)', mi: 'Mile (mi)', yd: 'Yard (yd)', ft: 'Foot (ft)', in: 'Inch (in)', nm: 'Nautical mile (nmi)',
        t: 'Tonne (t)', kg: 'Kilogram (kg)', g: 'Gram (g)', mg: 'Milligram (mg)', lb: 'Pound (lb)', oz: 'Ounce (oz)', st: 'Stone (st)',
        c: 'Celsius (°C)', f: 'Fahrenheit (°F)', k: 'Kelvin (K)',
        km2: 'km²', m2: 'm²', cm2: 'cm²', ha: 'Hectare (ha)', ac: 'Acre (ac)', ft2: 'ft²', in2: 'in²',
        m3: 'm³', l: 'Liter (L)', ml: 'Milliliter (mL)', gal: 'US gallon (gal)', guk: 'UK gallon (gal)', qt: 'US quart (qt)', pt: 'US pint (pt)', floz: 'Fluid ounce (fl oz)', cup: 'US cup (cup)', tsp: 'Teaspoon (tsp)', tbsp: 'Tablespoon (tbsp)',
        kmh: 'km/h', ms: 'm/s', mph: 'mph', kn: 'Knot (kn)', mach: 'Mach',
        tb: 'Terabyte (TB)', gb: 'Gigabyte (GB)', mb: 'Megabyte (MB)', kb: 'Kilobyte (KB)', b: 'Byte (B)', bit: 'Bit',
        bar: 'Bar (bar)', pa: 'Pascal (Pa)', kpa: 'Kilopascal (kPa)', atm: 'Atmosphere (atm)', psi: 'PSI', mmhg: 'mmHg',
      },
    },
    es: {
      copy: 'Copiar',
      cats: { length: '📏 Longitud', weight: '⚖️ Peso', temp: '🌡️ Temperatura', area: '📐 Área', volume: '🧴 Volumen', speed: '🚀 Velocidad', data: '💾 Datos', pressure: '🔵 Presión' },
      units: {
        km: 'Kilómetro (km)', m: 'Metro (m)', cm: 'Centímetro (cm)', mm: 'Milímetro (mm)', mi: 'Milla (mi)', yd: 'Yarda (yd)', ft: 'Pie (ft)', in: 'Pulgada (in)', nm: 'Milla náutica (nmi)',
        t: 'Tonelada (t)', kg: 'Kilogramo (kg)', g: 'Gramo (g)', mg: 'Miligramo (mg)', lb: 'Libra (lb)', oz: 'Onza (oz)', st: 'Stone (st)',
        c: 'Celsius (°C)', f: 'Fahrenheit (°F)', k: 'Kelvin (K)',
        km2: 'km²', m2: 'm²', cm2: 'cm²', ha: 'Hectárea (ha)', ac: 'Acre (ac)', ft2: 'ft²', in2: 'in²',
        m3: 'm³', l: 'Litro (L)', ml: 'Mililitro (mL)', gal: 'Galón EE.UU. (gal)', guk: 'Galón Reino Unido (gal)', qt: 'Cuarto EE.UU. (qt)', pt: 'Pinta EE.UU. (pt)', floz: 'Onza líquida (fl oz)', cup: 'Taza EE.UU. (cup)', tsp: 'Cucharadita (tsp)', tbsp: 'Cucharada (tbsp)',
        kmh: 'km/h', ms: 'm/s', mph: 'mph', kn: 'Nudo (kn)', mach: 'Mach',
        tb: 'Terabyte (TB)', gb: 'Gigabyte (GB)', mb: 'Megabyte (MB)', kb: 'Kilobyte (KB)', b: 'Byte (B)', bit: 'Bit',
        bar: 'Bar (bar)', pa: 'Pascal (Pa)', kpa: 'Kilopascal (kPa)', atm: 'Atmósfera (atm)', psi: 'PSI', mmhg: 'mmHg',
      },
    },
    uk: {
      copy: 'Копіювати',
      cats: { length: '📏 Довжина', weight: '⚖️ Вага', temp: '🌡️ Температура', area: '📐 Площа', volume: '🧴 Об’єм', speed: '🚀 Швидкість', data: '💾 Дані', pressure: '🔵 Тиск' },
      units: {
        km: 'Кілометр (км)', m: 'Метр (м)', cm: 'Сантиметр (см)', mm: 'Міліметр (мм)', mi: 'Миля (mi)', yd: 'Ярд (yd)', ft: 'Фут (ft)', in: 'Дюйм (in)', nm: 'Морська миля (nmi)',
        t: 'Тонна (т)', kg: 'Кілограм (кг)', g: 'Грам (г)', mg: 'Міліграм (мг)', lb: 'Фунт (lb)', oz: 'Унція (oz)', st: 'Стоун (st)',
        c: 'Цельсій (°C)', f: 'Фаренгейт (°F)', k: 'Кельвін (K)',
        km2: 'км²', m2: 'м²', cm2: 'см²', ha: 'Гектар (га)', ac: 'Акр (ac)', ft2: 'фт²', in2: 'дюйм²',
        m3: 'м³', l: 'Літр (л)', ml: 'Мілілітр (мл)', gal: 'Галон США (gal)', guk: 'Галон UK (gal)', qt: 'Кварта США (qt)', pt: 'Пінта США (pt)', floz: 'Рідка унція (fl oz)', cup: 'Чашка США (cup)', tsp: 'Чайна ложка (tsp)', tbsp: 'Столова ложка (tbsp)',
        kmh: 'км/год', ms: 'м/с', mph: 'миль/год (mph)', kn: 'Вузол (kn)', mach: 'Мах',
        tb: 'Терабайт (ТБ)', gb: 'Гігабайт (ГБ)', mb: 'Мегабайт (МБ)', kb: 'Кілобайт (КБ)', b: 'Байт (Б)', bit: 'Біт',
        bar: 'Бар (bar)', pa: 'Паскаль (Па)', kpa: 'Кілопаскаль (кПа)', atm: 'Атмосфера (атм)', psi: 'PSI', mmhg: 'мм рт. ст.',
      },
    },
  };
  const L_UNITS = (typeof SOLVLY_LANG !== 'undefined' && T_UNITS[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
  function t_units_cat(id) {
    const v = T_UNITS[L_UNITS].cats[id];
    return v !== undefined ? v : T_UNITS.ru.cats[id];
  }
  function t_units_unit(id) {
    const v = T_UNITS[L_UNITS].units[id];
    return v !== undefined ? v : T_UNITS.ru.units[id];
  }
  function t_units(key) {
    const v = T_UNITS[L_UNITS][key];
    return v !== undefined ? v : T_UNITS.ru[key];
  }

  // ============================================================
  // Категории и единицы
  // ============================================================
  const CATEGORIES = [
    {
      id: 'length', units: [
        { id: 'km',  toBase: v => v * 1000,        fromBase: v => v / 1000 },
        { id: 'm',   toBase: v => v,               fromBase: v => v },
        { id: 'cm',  toBase: v => v / 100,         fromBase: v => v * 100 },
        { id: 'mm',  toBase: v => v / 1000,        fromBase: v => v * 1000 },
        { id: 'mi',  toBase: v => v * 1609.344,    fromBase: v => v / 1609.344 },
        { id: 'yd',  toBase: v => v * 0.9144,      fromBase: v => v / 0.9144 },
        { id: 'ft',  toBase: v => v * 0.3048,      fromBase: v => v / 0.3048 },
        { id: 'in',  toBase: v => v * 0.0254,      fromBase: v => v / 0.0254 },
        { id: 'nm',  toBase: v => v * 1852,        fromBase: v => v / 1852 },
      ]
    },
    {
      id: 'weight', units: [
        { id: 't',   toBase: v => v * 1000,        fromBase: v => v / 1000 },
        { id: 'kg',  toBase: v => v,               fromBase: v => v },
        { id: 'g',   toBase: v => v / 1000,        fromBase: v => v * 1000 },
        { id: 'mg',  toBase: v => v / 1e6,         fromBase: v => v * 1e6 },
        { id: 'lb',  toBase: v => v * 0.453592,    fromBase: v => v / 0.453592 },
        { id: 'oz',  toBase: v => v * 0.0283495,   fromBase: v => v / 0.0283495 },
        { id: 'st',  toBase: v => v * 6.35029,     fromBase: v => v / 6.35029 },
      ]
    },
    {
      id: 'temp', units: [
        { id: 'c',  toBase: v => v,               fromBase: v => v },
        { id: 'f',  toBase: v => (v - 32) * 5/9,  fromBase: v => v * 9/5 + 32 },
        { id: 'k',  toBase: v => v - 273.15,      fromBase: v => v + 273.15 },
      ]
    },
    {
      id: 'area', units: [
        { id: 'km2', toBase: v => v * 1e6,         fromBase: v => v / 1e6 },
        { id: 'm2',  toBase: v => v,               fromBase: v => v },
        { id: 'cm2', toBase: v => v / 1e4,         fromBase: v => v * 1e4 },
        { id: 'ha',  toBase: v => v * 1e4,         fromBase: v => v / 1e4 },
        { id: 'ac',  toBase: v => v * 4046.856,    fromBase: v => v / 4046.856 },
        { id: 'ft2', toBase: v => v * 0.092903,    fromBase: v => v / 0.092903 },
        { id: 'in2', toBase: v => v * 0.00064516,  fromBase: v => v / 0.00064516 },
      ]
    },
    {
      id: 'volume', units: [
        { id: 'm3',  toBase: v => v * 1000,        fromBase: v => v / 1000 },
        { id: 'l',   toBase: v => v,               fromBase: v => v },
        { id: 'ml',  toBase: v => v / 1000,        fromBase: v => v * 1000 },
        { id: 'gal', toBase: v => v * 3.78541,     fromBase: v => v / 3.78541 },
        { id: 'guk', toBase: v => v * 4.54609,     fromBase: v => v / 4.54609 },
        { id: 'qt',  toBase: v => v * 0.946353,    fromBase: v => v / 0.946353 },
        { id: 'pt',  toBase: v => v * 0.473176,    fromBase: v => v / 0.473176 },
        { id: 'floz',toBase: v => v * 0.0295735,   fromBase: v => v / 0.0295735 },
        { id: 'cup', toBase: v => v * 0.236588,    fromBase: v => v / 0.236588 },
        { id: 'tsp', toBase: v => v * 0.00492892,  fromBase: v => v / 0.00492892 },
        { id: 'tbsp',toBase: v => v * 0.0147868,   fromBase: v => v / 0.0147868 },
      ]
    },
    {
      id: 'speed', units: [
        { id: 'kmh', toBase: v => v,               fromBase: v => v },
        { id: 'ms',  toBase: v => v * 3.6,         fromBase: v => v / 3.6 },
        { id: 'mph', toBase: v => v * 1.60934,     fromBase: v => v / 1.60934 },
        { id: 'kn',  toBase: v => v * 1.852,       fromBase: v => v / 1.852 },
        { id: 'mach',toBase: v => v * 1234.8,      fromBase: v => v / 1234.8 },
      ]
    },
    {
      id: 'data', units: [
        { id: 'tb',  toBase: v => v * 1e12,        fromBase: v => v / 1e12 },
        { id: 'gb',  toBase: v => v * 1e9,         fromBase: v => v / 1e9 },
        { id: 'mb',  toBase: v => v * 1e6,         fromBase: v => v / 1e6 },
        { id: 'kb',  toBase: v => v * 1000,        fromBase: v => v / 1000 },
        { id: 'b',   toBase: v => v,               fromBase: v => v },
        { id: 'bit', toBase: v => v / 8,           fromBase: v => v * 8 },
      ]
    },
    {
      id: 'pressure', units: [
        { id: 'bar', toBase: v => v * 100000,      fromBase: v => v / 100000 },
        { id: 'pa',  toBase: v => v,               fromBase: v => v },
        { id: 'kpa', toBase: v => v * 1000,        fromBase: v => v / 1000 },
        { id: 'atm', toBase: v => v * 101325,      fromBase: v => v / 101325 },
        { id: 'psi', toBase: v => v * 6894.76,     fromBase: v => v / 6894.76 },
        { id: 'mmhg',toBase: v => v * 133.322,     fromBase: v => v / 133.322 },
      ]
    },
  ];

  // ============================================================
  // Состояние
  // ============================================================
  let currentCat = 'length';

  // ============================================================
  // Рендер категорий
  // ============================================================
  function renderCats() {
    const el = document.getElementById('units-cats');
    el.innerHTML = CATEGORIES.map(c => `
      <button class="units-cat-btn${c.id === currentCat ? ' active' : ''}" data-cat="${c.id}">${t_units_cat(c.id)}</button>
    `).join('');
    el.querySelectorAll('.units-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentCat = btn.dataset.cat;
        renderCats();
        renderConverter();
      });
    });
  }

  // ============================================================
  // Рендер конвертора
  // ============================================================
  function renderConverter() {
    const cat = CATEGORIES.find(c => c.id === currentCat);
    const el = document.getElementById('units-converter');
    el.innerHTML = cat.units.map(u => `
      <div class="units-row">
        <label class="units-label">${t_units_unit(u.id)}</label>
        <div class="units-input-wrap">
          <input
            type="number"
            class="units-input"
            data-unit="${u.id}"
            placeholder="0"
            step="any"
          >
          <button class="units-copy-btn" data-unit="${u.id}" title="${t_units('copy')}">⎘</button>
        </div>
      </div>
    `).join('');

    // Обработчики ввода
    el.querySelectorAll('.units-input').forEach(input => {
      input.addEventListener('input', () => {
        const val = parseFloat(input.value);
        const unitId = input.dataset.unit;
        const unit = cat.units.find(u => u.id === unitId);

        if (input.value === '' || isNaN(val)) {
          // Очищаем все кроме текущего
          el.querySelectorAll('.units-input').forEach(i => {
            if (i !== input) i.value = '';
          });
          return;
        }

        const baseVal = unit.toBase(val);

        el.querySelectorAll('.units-input').forEach(i => {
          if (i === input) return;
          const u = cat.units.find(u => u.id === i.dataset.unit);
          const converted = u.fromBase(baseVal);
          i.value = formatNum(converted);
        });
      });
    });

    // Копирование
    el.querySelectorAll('.units-copy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = el.querySelector(`.units-input[data-unit="${btn.dataset.unit}"]`);
        if (!input.value) return;
        navigator.clipboard.writeText(input.value).then(() => {
          btn.textContent = '✓';
          setTimeout(() => btn.textContent = '⎘', 1500);
        });
      });
    });
  }

  // ============================================================
  // Форматирование чисел
  // ============================================================
  function formatNum(n) {
    if (isNaN(n) || !isFinite(n)) return '';
    if (n === 0) return '0';
    const abs = Math.abs(n);
    if (abs >= 1e12 || (abs < 1e-6 && abs > 0)) return n.toExponential(6);
    if (abs >= 1) return parseFloat(n.toPrecision(10)).toString();
    return parseFloat(n.toPrecision(8)).toString();
  }

  // Init
  renderCats();
  renderConverter();
