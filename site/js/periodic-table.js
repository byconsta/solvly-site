// ============================================================
// Интерактивная таблица Менделеева.
//
// Данные: атомные массы — по значениям IUPAC, конфигурации, плотности,
// температуры и электроотрицательности — из открытой химической базы;
// сверено с эталонными значениями для ключевых элементов. Температуры
// хранятся в кельвинах и переводятся в градусы Цельсия при показе.
//
// Пропуски НЕ выдумываем: у ряда элементов температура плавления не
// определена (углерод возгоняется, гелий не твердеет при обычном давлении),
// а у сверхтяжёлых свойства просто не измерены — там стоит прочерк.
//
// Локализация: названия элементов (n/en/es) и категорий переведены на
// английский и испанский по международным (IUPAC) названиям; единицы
// измерения (а.е.м./amu/uma, пм/pm) и подписи интерфейса переведены через
// t_pt(). Физико-химические данные (массы, температуры, конфигурации,
// электроотрицательность) едины для всех языков.
// ============================================================

(function () {
  'use strict';

  var L_PT = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_PT = {
    ru: {
      rowMass: 'Атомная масса',
      rowGroupPeriod: 'Группа / период',
      rowBlock: 'Блок',
      rowConfig: 'Электронная конфигурация',
      rowEneg: 'Электроотрицательность',
      rowDensity: 'Плотность',
      rowMp: 'Температура плавления',
      rowBp: 'Температура кипения',
      rowRadius: 'Атомный радиус',
      rowDiscovered: 'Открыт',
      amu: 'а. е. м.',
      pauling: 'по Полингу',
      gcm3: 'г/см³',
      gasHint: 'газ',
      pm: 'пм',
      yearSuffix: ' год',
      blockSuffix: '-блок',
      copyData: 'Копировать данные',
      copied: 'Скопировано',
      copyFailed: 'Не удалось скопировать',
      missingHeavy: 'Элемент получен искусственно в единичных атомах — большинство свойств не измерено, а масса указана для наиболее устойчивого изотопа.',
      missingCarbon: 'Углерод при обычном давлении не плавится, а возгоняется — переходит сразу в газ.',
      missingHelium: 'Гелий не затвердевает при обычном давлении ни при какой температуре — для этого нужно около 25 атмосфер.',
      missingGeneric: 'Часть характеристик для этого элемента надёжно не определена.',
    },
    en: {
      rowMass: 'Atomic mass',
      rowGroupPeriod: 'Group / period',
      rowBlock: 'Block',
      rowConfig: 'Electron configuration',
      rowEneg: 'Electronegativity',
      rowDensity: 'Density',
      rowMp: 'Melting point',
      rowBp: 'Boiling point',
      rowRadius: 'Atomic radius',
      rowDiscovered: 'Discovered',
      amu: 'amu',
      pauling: 'Pauling scale',
      gcm3: 'g/cm³',
      gasHint: 'gas',
      pm: 'pm',
      yearSuffix: '',
      blockSuffix: '-block',
      copyData: 'Copy data',
      copied: 'Copied',
      copyFailed: 'Copy failed',
      missingHeavy: 'This element has only been made artificially, atom by atom — most properties are unmeasured, and the mass shown is for its most stable known isotope.',
      missingCarbon: "Carbon doesn't melt at ordinary pressure — it sublimes straight into a gas.",
      missingHelium: "Helium doesn't solidify at ordinary pressure at any temperature — that takes about 25 atmospheres.",
      missingGeneric: 'Some properties of this element are not reliably known.',
    },
    es: {
      rowMass: 'Masa atómica',
      rowGroupPeriod: 'Grupo / periodo',
      rowBlock: 'Bloque',
      rowConfig: 'Configuración electrónica',
      rowEneg: 'Electronegatividad',
      rowDensity: 'Densidad',
      rowMp: 'Punto de fusión',
      rowBp: 'Punto de ebullición',
      rowRadius: 'Radio atómico',
      rowDiscovered: 'Descubierto',
      amu: 'uma',
      pauling: 'escala de Pauling',
      gcm3: 'g/cm³',
      gasHint: 'gas',
      pm: 'pm',
      yearSuffix: '',
      blockSuffix: '-bloque',
      copyData: 'Copiar datos',
      copied: 'Copiado',
      copyFailed: 'No se pudo copiar',
      missingHeavy: 'Este elemento solo se ha obtenido artificialmente, átomo a átomo — la mayoría de sus propiedades no se han medido, y la masa mostrada corresponde a su isótopo más estable conocido.',
      missingCarbon: 'El carbono no funde a presión normal — sublima y pasa directamente a gas.',
      missingHelium: 'El helio no se solidifica a presión normal a ninguna temperatura — para eso hacen falta unas 25 atmósferas.',
      missingGeneric: 'Algunas propiedades de este elemento no se conocen con fiabilidad.',
    },
    uk: {
      rowMass: 'Атомна маса',
      rowGroupPeriod: 'Група / період',
      rowBlock: 'Блок',
      rowConfig: 'Електронна конфігурація',
      rowEneg: 'Електронегативність',
      rowDensity: 'Густина',
      rowMp: 'Температура плавлення',
      rowBp: 'Температура кипіння',
      rowRadius: 'Атомний радіус',
      rowDiscovered: 'Відкрито',
      amu: 'а. о. м.',
      pauling: 'за Полінгом',
      gcm3: 'г/см³',
      gasHint: 'газ',
      pm: 'пм',
      yearSuffix: ' рік',
      blockSuffix: '-блок',
      copyData: 'Копіювати дані',
      copied: 'Скопійовано',
      copyFailed: 'Не вдалося скопіювати',
      missingHeavy: 'Елемент отримано штучно в поодиноких атомах — більшість властивостей не виміряно, а масу вказано для найстійкішого ізотопу.',
      missingCarbon: 'Вуглець за звичайного тиску не плавиться, а сублімується — переходить одразу в газ.',
      missingHelium: 'Гелій не твердне за звичайного тиску за жодної температури — для цього потрібно близько 25 атмосфер.',
      missingGeneric: 'Частину характеристик для цього елемента надійно не визначено.',
    },
  };
  function t_pt(key) {
    var dict = T_PT[L_PT] || T_PT.ru;
    var v = dict[key];
    return v !== undefined ? v : T_PT.ru[key];
  }

  var CAT_PLURAL_BY_LANG = {
    ru: { alkali: 'Щелочные металлы', alkaline: 'Щёлочноземельные', transition: 'Переходные металлы', post: 'Постпереходные', metalloid: 'Полуметаллы', nonmetal: 'Неметаллы', halogen: 'Галогены', noble: 'Благородные газы', lanth: 'Лантаноиды', act: 'Актиноиды' },
    en: { alkali: 'Alkali metals', alkaline: 'Alkaline earth metals', transition: 'Transition metals', post: 'Post-transition metals', metalloid: 'Metalloids', nonmetal: 'Nonmetals', halogen: 'Halogens', noble: 'Noble gases', lanth: 'Lanthanides', act: 'Actinides' },
    es: { alkali: 'Metales alcalinos', alkaline: 'Alcalinotérreos', transition: 'Metales de transición', post: 'Post-transición', metalloid: 'Metaloides', nonmetal: 'No metales', halogen: 'Halógenos', noble: 'Gases nobles', lanth: 'Lantánidos', act: 'Actínidos' },
    uk: { alkali: 'Лужні метали', alkaline: 'Лужноземельні', transition: 'Перехідні метали', post: 'Постперехідні', metalloid: 'Напівметали', nonmetal: 'Неметали', halogen: 'Галогени', noble: 'Шляхетні гази', lanth: 'Лантаноїди', act: 'Актиноїди' },
  };
  var CAT_SINGULAR_BY_LANG = {
    ru: { alkali: 'щелочной металл', alkaline: 'щёлочноземельный металл', transition: 'переходный металл', post: 'постпереходный металл', metalloid: 'полуметалл', nonmetal: 'неметалл', halogen: 'галоген', noble: 'благородный газ', lanth: 'лантаноид', act: 'актиноид' },
    en: { alkali: 'alkali metal', alkaline: 'alkaline earth metal', transition: 'transition metal', post: 'post-transition metal', metalloid: 'metalloid', nonmetal: 'nonmetal', halogen: 'halogen', noble: 'noble gas', lanth: 'lanthanide', act: 'actinide' },
    es: { alkali: 'metal alcalino', alkaline: 'metal alcalinotérreo', transition: 'metal de transición', post: 'metal post-transición', metalloid: 'metaloide', nonmetal: 'no metal', halogen: 'halógeno', noble: 'gas noble', lanth: 'lantánido', act: 'actínido' },
    uk: { alkali: 'лужний метал', alkaline: 'лужноземельний метал', transition: 'перехідний метал', post: 'постперехідний метал', metalloid: 'напівметал', nonmetal: 'неметал', halogen: 'галоген', noble: 'шляхетний газ', lanth: 'лантаноїд', act: 'актиноїд' },
  };
  var CAT_CODES = ['alkali', 'alkaline', 'transition', 'post', 'metalloid', 'nonmetal', 'halogen', 'noble', 'lanth', 'act'];
  function catPlural(code) { var m = CAT_PLURAL_BY_LANG[L_PT] || CAT_PLURAL_BY_LANG.ru; return m[code] || code; }
  function catSingular(code) { var m = CAT_SINGULAR_BY_LANG[L_PT] || CAT_SINGULAR_BY_LANG.ru; return m[code] || code; }
  function elName(e) { return L_PT === 'en' ? e.en : (L_PT === 'es' ? e.es : (L_PT === 'uk' ? e.uk : e.n)); }

  var ELEMENTS = [{"z":1,"s":"H","n":"Водород","en":"Hydrogen","es":"Hidrógeno","m":1.008,"g":1,"p":1,"b":"s","c":"nonmetal","ec":"1s","d":8.2e-05,"mp":14.0,"bp":20.3,"eneg":2.2,"y":1766,"r":25.0,"alt":null,"uk":"Водень"},{"z":2,"s":"He","n":"Гелий","en":"Helium","es":"Helio","m":4.0026,"g":18,"p":1,"b":"s","c":"noble","ec":"1s2","d":0.000164,"mp":null,"bp":4.2,"eneg":null,"y":1895,"r":120.0,"alt":null,"uk":"Гелій"},{"z":3,"s":"Li","n":"Литий","en":"Lithium","es":"Litio","m":6.94,"g":1,"p":2,"b":"s","c":"alkali","ec":"[He] 2s","d":0.534,"mp":453.6,"bp":1615.2,"eneg":0.98,"y":1817,"r":145.0,"alt":null,"uk":"Літій"},{"z":4,"s":"Be","n":"Бериллий","en":"Beryllium","es":"Berilio","m":9.0122,"g":2,"p":2,"b":"s","c":"alkaline","ec":"[He] 2s2","d":1.85,"mp":1560.2,"bp":2741.2,"eneg":1.57,"y":1798,"r":105.0,"alt":null,"uk":"Берилій"},{"z":5,"s":"B","n":"Бор","en":"Boron","es":"Boro","m":10.81,"g":13,"p":2,"b":"p","c":"metalloid","ec":"[He] 2s2 2p","d":2.34,"mp":2350.2,"bp":4273.1,"eneg":2.04,"y":1808,"r":85.0,"alt":null,"uk":"Бор"},{"z":6,"s":"C","n":"Углерод","en":"Carbon","es":"Carbono","m":12.011,"g":14,"p":2,"b":"p","c":"nonmetal","ec":"[He] 2s2 2p2","d":2.2,"mp":null,"bp":4098.1,"eneg":2.55,"y":null,"r":70.0,"alt":null,"uk":"Вуглець"},{"z":7,"s":"N","n":"Азот","en":"Nitrogen","es":"Nitrógeno","m":14.007,"g":15,"p":2,"b":"p","c":"nonmetal","ec":"[He] 2s2 2p3","d":0.001145,"mp":63.1,"bp":77.4,"eneg":3.04,"y":1772,"r":65.0,"alt":null,"uk":"Азот"},{"z":8,"s":"O","n":"Кислород","en":"Oxygen","es":"Oxígeno","m":15.999,"g":16,"p":2,"b":"p","c":"nonmetal","ec":"[He] 2s2 2p4","d":0.001308,"mp":54.4,"bp":90.2,"eneg":3.44,"y":1774,"r":60.0,"alt":null,"uk":"Кисень"},{"z":9,"s":"F","n":"Фтор","en":"Fluorine","es":"Flúor","m":18.9984,"g":17,"p":2,"b":"p","c":"halogen","ec":"[He] 2s2 2p5","d":0.001553,"mp":53.5,"bp":85.0,"eneg":3.98,"y":1886,"r":50.0,"alt":null,"uk":"Фтор"},{"z":10,"s":"Ne","n":"Неон","en":"Neon","es":"Neón","m":20.1797,"g":18,"p":2,"b":"p","c":"noble","ec":"[He] 2s2 2p6","d":0.000825,"mp":24.6,"bp":27.1,"eneg":null,"y":1898,"r":160.0,"alt":null,"uk":"Неон"},{"z":11,"s":"Na","n":"Натрий","en":"Sodium","es":"Sodio","m":22.9898,"g":1,"p":3,"b":"s","c":"alkali","ec":"[Ne] 3s","d":0.97,"mp":370.9,"bp":1156.1,"eneg":0.93,"y":1807,"r":180.0,"alt":null,"uk":"Натрій"},{"z":12,"s":"Mg","n":"Магний","en":"Magnesium","es":"Magnesio","m":24.305,"g":2,"p":3,"b":"s","c":"alkaline","ec":"[Ne] 3s2","d":1.74,"mp":923.1,"bp":1363.2,"eneg":1.31,"y":1808,"r":150.0,"alt":null,"uk":"Магній"},{"z":13,"s":"Al","n":"Алюминий","en":"Aluminum","es":"Aluminio","m":26.9815,"g":13,"p":3,"b":"p","c":"post","ec":"[Ne] 3s2 3p","d":2.7,"mp":933.5,"bp":2792.2,"eneg":1.61,"y":1825,"r":125.0,"alt":null,"uk":"Алюміній"},{"z":14,"s":"Si","n":"Кремний","en":"Silicon","es":"Silicio","m":28.085,"g":14,"p":3,"b":"p","c":"metalloid","ec":"[Ne] 3s2 3p2","d":2.33,"mp":1687.2,"bp":3538.2,"eneg":1.9,"y":1824,"r":110.0,"alt":null,"uk":"Кремній"},{"z":15,"s":"P","n":"Фосфор","en":"Phosphorus","es":"Fósforo","m":30.9738,"g":15,"p":3,"b":"p","c":"nonmetal","ec":"[Ne] 3s2 3p3","d":1.823,"mp":null,"bp":null,"eneg":2.19,"y":1669,"r":100.0,"alt":"фосфор","uk":"Фосфор"},{"z":16,"s":"S","n":"Сера","en":"Sulfur","es":"Azufre","m":32.06,"g":16,"p":3,"b":"p","c":"nonmetal","ec":"[Ne] 3s2 3p4","d":2.07,"mp":null,"bp":717.8,"eneg":2.58,"y":null,"r":100.0,"alt":null,"uk":"Сірка"},{"z":17,"s":"Cl","n":"Хлор","en":"Chlorine","es":"Cloro","m":35.45,"g":17,"p":3,"b":"p","c":"halogen","ec":"[Ne] 3s2 3p5","d":0.002898,"mp":171.6,"bp":239.1,"eneg":3.16,"y":1774,"r":100.0,"alt":null,"uk":"Хлор"},{"z":18,"s":"Ar","n":"Аргон","en":"Argon","es":"Argón","m":39.948,"g":18,"p":3,"b":"p","c":"noble","ec":"[Ne] 3s2 3p6","d":0.001633,"mp":83.8,"bp":87.3,"eneg":null,"y":1894,"r":71.0,"alt":null,"uk":"Аргон"},{"z":19,"s":"K","n":"Калий","en":"Potassium","es":"Potasio","m":39.0983,"g":1,"p":4,"b":"s","c":"alkali","ec":"[Ar] 4s","d":0.89,"mp":336.6,"bp":1032.2,"eneg":0.82,"y":1807,"r":220.0,"alt":null,"uk":"Калій"},{"z":20,"s":"Ca","n":"Кальций","en":"Calcium","es":"Calcio","m":40.078,"g":2,"p":4,"b":"s","c":"alkaline","ec":"[Ar] 4s2","d":1.54,"mp":1115.2,"bp":1757.2,"eneg":1.0,"y":1808,"r":180.0,"alt":null,"uk":"Кальцій"},{"z":21,"s":"Sc","n":"Скандий","en":"Scandium","es":"Escandio","m":44.9559,"g":3,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d 4s2","d":2.99,"mp":1814.2,"bp":3109.2,"eneg":1.36,"y":1879,"r":160.0,"alt":null,"uk":"Скандій"},{"z":22,"s":"Ti","n":"Титан","en":"Titanium","es":"Titanio","m":47.867,"g":4,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d2 4s2","d":4.506,"mp":1943.2,"bp":3560.2,"eneg":1.54,"y":1791,"r":140.0,"alt":null,"uk":"Титан"},{"z":23,"s":"V","n":"Ванадий","en":"Vanadium","es":"Vanadio","m":50.9415,"g":5,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d3 4s2","d":6.0,"mp":2183.2,"bp":3680.2,"eneg":1.63,"y":1830,"r":135.0,"alt":null,"uk":"Ванадій"},{"z":24,"s":"Cr","n":"Хром","en":"Chromium","es":"Cromo","m":51.9961,"g":6,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d5 4s","d":7.15,"mp":2180.2,"bp":2944.2,"eneg":1.66,"y":1797,"r":140.0,"alt":null,"uk":"Хром"},{"z":25,"s":"Mn","n":"Марганец","en":"Manganese","es":"Manganeso","m":54.938,"g":7,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d5 4s2","d":7.3,"mp":1519.2,"bp":2334.2,"eneg":1.55,"y":1774,"r":140.0,"alt":null,"uk":"Марганець"},{"z":26,"s":"Fe","n":"Железо","en":"Iron","es":"Hierro","m":55.845,"g":8,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d6 4s2","d":7.87,"mp":1811.2,"bp":3134.2,"eneg":1.83,"y":null,"r":140.0,"alt":null,"uk":"Залізо"},{"z":27,"s":"Co","n":"Кобальт","en":"Cobalt","es":"Cobalto","m":58.9332,"g":9,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d7 4s2","d":8.86,"mp":1768.2,"bp":3200.2,"eneg":1.88,"y":1739,"r":135.0,"alt":null,"uk":"Кобальт"},{"z":28,"s":"Ni","n":"Никель","en":"Nickel","es":"Níquel","m":58.6934,"g":10,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d8 4s2","d":8.9,"mp":1728.2,"bp":3186.2,"eneg":1.91,"y":1751,"r":135.0,"alt":null,"uk":"Нікель"},{"z":29,"s":"Cu","n":"Медь","en":"Copper","es":"Cobre","m":63.546,"g":11,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d10 4s","d":8.96,"mp":1357.8,"bp":2833.2,"eneg":1.9,"y":null,"r":135.0,"alt":null,"uk":"Мідь"},{"z":30,"s":"Zn","n":"Цинк","en":"Zinc","es":"Zinc","m":65.38,"g":12,"p":4,"b":"d","c":"transition","ec":"[Ar] 3d10 4s2","d":7.134,"mp":692.7,"bp":1180.2,"eneg":1.65,"y":null,"r":135.0,"alt":null,"uk":"Цинк"},{"z":31,"s":"Ga","n":"Галлий","en":"Gallium","es":"Galio","m":69.723,"g":13,"p":4,"b":"p","c":"post","ec":"[Ar] 3d10 4s2 4p","d":5.91,"mp":302.9,"bp":2502.2,"eneg":1.81,"y":1875,"r":130.0,"alt":null,"uk":"Галій"},{"z":32,"s":"Ge","n":"Германий","en":"Germanium","es":"Germanio","m":72.63,"g":14,"p":4,"b":"p","c":"metalloid","ec":"[Ar] 3d10 4s2 4p2","d":5.323,"mp":1211.4,"bp":3106.2,"eneg":2.01,"y":1886,"r":125.0,"alt":null,"uk":"Германій"},{"z":33,"s":"As","n":"Мышьяк","en":"Arsenic","es":"Arsénico","m":74.9216,"g":15,"p":4,"b":"p","c":"metalloid","ec":"[Ar] 3d10 4s2 4p3","d":5.75,"mp":1090.2,"bp":889.1,"eneg":2.18,"y":null,"r":115.0,"alt":null,"uk":"Арсен"},{"z":34,"s":"Se","n":"Селен","en":"Selenium","es":"Selenio","m":78.971,"g":16,"p":4,"b":"p","c":"nonmetal","ec":"[Ar] 3d10 4s2 4p4","d":4.809,"mp":null,"bp":958.1,"eneg":2.55,"y":1818,"r":115.0,"alt":null,"uk":"Селен"},{"z":35,"s":"Br","n":"Бром","en":"Bromine","es":"Bromo","m":79.904,"g":17,"p":4,"b":"p","c":"halogen","ec":"[Ar] 3d10 4s2 4p5","d":3.103,"mp":265.9,"bp":331.9,"eneg":2.96,"y":1826,"r":115.0,"alt":null,"uk":"Бром"},{"z":36,"s":"Kr","n":"Криптон","en":"Krypton","es":"Kriptón","m":83.798,"g":18,"p":4,"b":"p","c":"noble","ec":"[Ar] 3d10 4s2 4p6","d":0.003425,"mp":115.8,"bp":119.7,"eneg":null,"y":1898,"r":null,"alt":null,"uk":"Криптон"},{"z":37,"s":"Rb","n":"Рубидий","en":"Rubidium","es":"Rubidio","m":85.4678,"g":1,"p":5,"b":"s","c":"alkali","ec":"[Kr] 5s","d":1.53,"mp":312.4,"bp":961.1,"eneg":0.82,"y":1861,"r":235.0,"alt":null,"uk":"Рубідій"},{"z":38,"s":"Sr","n":"Стронций","en":"Strontium","es":"Estroncio","m":87.62,"g":2,"p":5,"b":"s","c":"alkaline","ec":"[Kr] 5s2","d":2.64,"mp":1050.2,"bp":1650.2,"eneg":0.95,"y":1790,"r":200.0,"alt":null,"uk":"Стронцій"},{"z":39,"s":"Y","n":"Иттрий","en":"Yttrium","es":"Itrio","m":88.9058,"g":3,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d 5s2","d":4.47,"mp":1795.2,"bp":3618.2,"eneg":1.22,"y":1789,"r":180.0,"alt":null,"uk":"Ітрій"},{"z":40,"s":"Zr","n":"Цирконий","en":"Zirconium","es":"Zirconio","m":91.224,"g":4,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d2 5s2","d":6.52,"mp":2127.2,"bp":4679.1,"eneg":1.33,"y":1789,"r":155.0,"alt":null,"uk":"Цирконій"},{"z":41,"s":"Nb","n":"Ниобий","en":"Niobium","es":"Niobio","m":92.9064,"g":5,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d4 5s","d":8.57,"mp":2750.2,"bp":5014.1,"eneg":1.6,"y":1801,"r":145.0,"alt":null,"uk":"Ніобій"},{"z":42,"s":"Mo","n":"Молибден","en":"Molybdenum","es":"Molibdeno","m":95.95,"g":6,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d5 5s","d":10.2,"mp":2895.2,"bp":4912.1,"eneg":2.16,"y":1778,"r":145.0,"alt":null,"uk":"Молібден"},{"z":43,"s":"Tc","n":"Технеций","en":"Technetium","es":"Tecnecio","m":97.9072,"g":7,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d5 5s2","d":11.0,"mp":2430.2,"bp":4535.1,"eneg":2.1,"y":1937,"r":135.0,"alt":null,"uk":"Технецій"},{"z":44,"s":"Ru","n":"Рутений","en":"Ruthenium","es":"Rutenio","m":101.07,"g":8,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d7 5s","d":12.1,"mp":2606.2,"bp":4420.1,"eneg":2.2,"y":1844,"r":130.0,"alt":null,"uk":"Рутеній"},{"z":45,"s":"Rh","n":"Родий","en":"Rhodium","es":"Rodio","m":102.9055,"g":9,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d8 5s","d":12.4,"mp":2236.2,"bp":3968.2,"eneg":2.28,"y":1803,"r":135.0,"alt":null,"uk":"Родій"},{"z":46,"s":"Pd","n":"Палладий","en":"Palladium","es":"Paladio","m":106.42,"g":10,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d10","d":12.0,"mp":1827.9,"bp":3236.2,"eneg":2.2,"y":1803,"r":140.0,"alt":null,"uk":"Паладій"},{"z":47,"s":"Ag","n":"Серебро","en":"Silver","es":"Plata","m":107.8682,"g":11,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d10 5s","d":10.5,"mp":1234.9,"bp":2435.2,"eneg":1.93,"y":null,"r":160.0,"alt":null,"uk":"Срібло"},{"z":48,"s":"Cd","n":"Кадмий","en":"Cadmium","es":"Cadmio","m":112.414,"g":12,"p":5,"b":"d","c":"transition","ec":"[Kr] 4d10 5s2","d":8.69,"mp":594.2,"bp":1040.2,"eneg":1.69,"y":1817,"r":155.0,"alt":null,"uk":"Кадмій"},{"z":49,"s":"In","n":"Индий","en":"Indium","es":"Indio","m":114.818,"g":13,"p":5,"b":"p","c":"post","ec":"[Kr] 4d10 5s2 5p","d":7.31,"mp":429.7,"bp":2300.2,"eneg":1.78,"y":1863,"r":155.0,"alt":null,"uk":"Індій"},{"z":50,"s":"Sn","n":"Олово","en":"Tin","es":"Estaño","m":118.71,"g":14,"p":5,"b":"p","c":"post","ec":"[Kr] 4d10 5s2 5p2","d":7.287,"mp":null,"bp":2859.2,"eneg":1.96,"y":null,"r":145.0,"alt":null,"uk":"Олово"},{"z":51,"s":"Sb","n":"Сурьма","en":"Antimony","es":"Antimonio","m":121.76,"g":15,"p":5,"b":"p","c":"metalloid","ec":"[Kr] 4d10 5s2 5p3","d":6.68,"mp":903.8,"bp":1860.2,"eneg":2.05,"y":null,"r":145.0,"alt":null,"uk":"Стибій"},{"z":52,"s":"Te","n":"Теллур","en":"Tellurium","es":"Telurio","m":127.6,"g":16,"p":5,"b":"p","c":"metalloid","ec":"[Kr] 4d10 5s2 5p4","d":6.232,"mp":722.7,"bp":1261.2,"eneg":2.1,"y":1782,"r":140.0,"alt":null,"uk":"Телур"},{"z":53,"s":"I","n":"Иод","en":"Iodine","es":"Yodo","m":126.9045,"g":17,"p":5,"b":"p","c":"halogen","ec":"[Kr] 4d10 5s2 5p5","d":4.933,"mp":386.8,"bp":457.5,"eneg":2.66,"y":1811,"r":140.0,"alt":"йод","uk":"Йод"},{"z":54,"s":"Xe","n":"Ксенон","en":"Xenon","es":"Xenón","m":131.293,"g":18,"p":5,"b":"p","c":"noble","ec":"[Kr] 4d10 5s2 5p6","d":0.005366,"mp":161.4,"bp":165.1,"eneg":2.6,"y":1898,"r":null,"alt":null,"uk":"Ксенон"},{"z":55,"s":"Cs","n":"Цезий","en":"Cesium","es":"Cesio","m":132.9055,"g":1,"p":6,"b":"s","c":"alkali","ec":"[Xe] 6s","d":1.873,"mp":301.6,"bp":944.1,"eneg":0.79,"y":1860,"r":260.0,"alt":null,"uk":"Цезій"},{"z":56,"s":"Ba","n":"Барий","en":"Barium","es":"Bario","m":137.327,"g":2,"p":6,"b":"s","c":"alkaline","ec":"[Xe] 6s2","d":3.62,"mp":1000.1,"bp":2118.2,"eneg":0.89,"y":1808,"r":215.0,"alt":null,"uk":"Барій"},{"z":57,"s":"La","n":"Лантан","en":"Lanthanum","es":"Lantano","m":138.9055,"g":3,"p":6,"b":"d","c":"lanth","ec":"[Xe] 5d 6s2","d":6.15,"mp":1193.2,"bp":3737.2,"eneg":1.1,"y":1839,"r":195.0,"alt":null,"uk":"Лантан"},{"z":58,"s":"Ce","n":"Церий","en":"Cerium","es":"Cerio","m":140.116,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f 5d 6s2","d":6.77,"mp":1072.2,"bp":3716.2,"eneg":1.12,"y":1803,"r":185.0,"alt":null,"uk":"Церій"},{"z":59,"s":"Pr","n":"Празеодим","en":"Praseodymium","es":"Praseodimio","m":140.9077,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f3 6s2","d":6.773,"mp":1204.2,"bp":3793.2,"eneg":1.13,"y":1885,"r":185.0,"alt":null,"uk":"Празеодим"},{"z":60,"s":"Nd","n":"Неодим","en":"Neodymium","es":"Neodimio","m":144.242,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f4 6s2","d":7.01,"mp":1289.2,"bp":3347.2,"eneg":1.14,"y":1925,"r":185.0,"alt":null,"uk":"Неодим"},{"z":61,"s":"Pm","n":"Прометий","en":"Promethium","es":"Prometio","m":144.9128,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f5 6s2","d":7.26,"mp":1315.2,"bp":null,"eneg":null,"y":1945,"r":185.0,"alt":null,"uk":"Прометій"},{"z":62,"s":"Sm","n":"Самарий","en":"Samarium","es":"Samario","m":150.36,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f6 6s2","d":7.52,"mp":1345.2,"bp":2067.2,"eneg":1.17,"y":1879,"r":185.0,"alt":null,"uk":"Самарій"},{"z":63,"s":"Eu","n":"Европий","en":"Europium","es":"Europio","m":151.964,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f7 6s2","d":5.24,"mp":1095.2,"bp":1802.2,"eneg":null,"y":1901,"r":185.0,"alt":null,"uk":"Європій"},{"z":64,"s":"Gd","n":"Гадолиний","en":"Gadolinium","es":"Gadolinio","m":157.25,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f7 5d 6s2","d":7.9,"mp":1586.2,"bp":3546.2,"eneg":1.2,"y":1880,"r":180.0,"alt":null,"uk":"Гадоліній"},{"z":65,"s":"Tb","n":"Тербий","en":"Terbium","es":"Terbio","m":158.9254,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f9 6s2","d":8.23,"mp":1632.2,"bp":3503.2,"eneg":null,"y":1843,"r":175.0,"alt":null,"uk":"Тербій"},{"z":66,"s":"Dy","n":"Диспрозий","en":"Dysprosium","es":"Disprosio","m":162.5,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f10 6s2","d":8.55,"mp":1685.2,"bp":2840.2,"eneg":1.22,"y":1886,"r":175.0,"alt":null,"uk":"Диспрозій"},{"z":67,"s":"Ho","n":"Гольмий","en":"Holmium","es":"Holmio","m":164.9303,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f11 6s2","d":8.8,"mp":1745.2,"bp":2973.2,"eneg":1.23,"y":1878,"r":175.0,"alt":null,"uk":"Гольмій"},{"z":68,"s":"Er","n":"Эрбий","en":"Erbium","es":"Erbio","m":167.259,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f12 6s2","d":9.07,"mp":1802.2,"bp":3141.2,"eneg":1.24,"y":1843,"r":175.0,"alt":null,"uk":"Ербій"},{"z":69,"s":"Tm","n":"Тулий","en":"Thulium","es":"Tulio","m":168.9342,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f13 6s2","d":9.321,"mp":1818.2,"bp":2223.2,"eneg":1.25,"y":1879,"r":175.0,"alt":null,"uk":"Тулій"},{"z":70,"s":"Yb","n":"Иттербий","en":"Ytterbium","es":"Iterbio","m":173.045,"g":null,"p":6,"b":"f","c":"lanth","ec":"[Xe] 4f14 6s2","d":6.9,"mp":1097.2,"bp":1469.2,"eneg":null,"y":1878,"r":175.0,"alt":null,"uk":"Ітербій"},{"z":71,"s":"Lu","n":"Лютеций","en":"Lutetium","es":"Lutecio","m":174.9668,"g":null,"p":6,"b":"f","c":"transition","ec":"[Xe] 4f14 5d 6s2","d":9.84,"mp":1936.2,"bp":3675.2,"eneg":1.0,"y":1907,"r":175.0,"alt":null,"uk":"Лютецій"},{"z":72,"s":"Hf","n":"Гафний","en":"Hafnium","es":"Hafnio","m":178.49,"g":4,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d2 6s2","d":13.3,"mp":2506.2,"bp":4873.1,"eneg":1.3,"y":1923,"r":155.0,"alt":null,"uk":"Гафній"},{"z":73,"s":"Ta","n":"Тантал","en":"Tantalum","es":"Tántalo","m":180.9479,"g":5,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d3 6s2","d":16.4,"mp":3290.2,"bp":5728.1,"eneg":1.5,"y":1802,"r":145.0,"alt":null,"uk":"Тантал"},{"z":74,"s":"W","n":"Вольфрам","en":"Tungsten","es":"Wolframio","m":183.84,"g":6,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d4 6s2","d":19.3,"mp":3687.2,"bp":5828.1,"eneg":1.7,"y":1783,"r":135.0,"alt":"вольфрам","uk":"Вольфрам"},{"z":75,"s":"Re","n":"Рений","en":"Rhenium","es":"Renio","m":186.207,"g":7,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d5 6s2","d":20.8,"mp":3458.2,"bp":5863.1,"eneg":1.9,"y":1925,"r":135.0,"alt":null,"uk":"Реній"},{"z":76,"s":"Os","n":"Осмий","en":"Osmium","es":"Osmio","m":190.23,"g":8,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d6 6s2","d":22.59,"mp":3306.2,"bp":5281.1,"eneg":2.2,"y":1804,"r":130.0,"alt":null,"uk":"Осмій"},{"z":77,"s":"Ir","n":"Иридий","en":"Iridium","es":"Iridio","m":192.217,"g":9,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d7 6s2","d":22.56,"mp":2719.2,"bp":4701.1,"eneg":2.2,"y":1804,"r":135.0,"alt":null,"uk":"Іридій"},{"z":78,"s":"Pt","n":"Платина","en":"Platinum","es":"Platino","m":195.084,"g":10,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d9 6s","d":21.5,"mp":2041.3,"bp":4098.1,"eneg":2.2,"y":1735,"r":135.0,"alt":null,"uk":"Платина"},{"z":79,"s":"Au","n":"Золото","en":"Gold","es":"Oro","m":196.9666,"g":11,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d10 6s","d":19.3,"mp":1337.3,"bp":3109.2,"eneg":2.4,"y":null,"r":135.0,"alt":null,"uk":"Золото"},{"z":80,"s":"Hg","n":"Ртуть","en":"Mercury","es":"Mercurio","m":200.592,"g":12,"p":6,"b":"d","c":"transition","ec":"[Xe] 4f14 5d10 6s2","d":13.53,"mp":234.3,"bp":629.8,"eneg":1.9,"y":null,"r":150.0,"alt":"ртуть","uk":"Ртуть"},{"z":81,"s":"Tl","n":"Таллий","en":"Thallium","es":"Talio","m":204.38,"g":13,"p":6,"b":"p","c":"post","ec":"[Xe] 4f14 5d10 6s2 6p","d":11.8,"mp":577.1,"bp":1746.2,"eneg":1.8,"y":1861,"r":190.0,"alt":null,"uk":"Талій"},{"z":82,"s":"Pb","n":"Свинец","en":"Lead","es":"Plomo","m":207.2,"g":14,"p":6,"b":"p","c":"post","ec":"[Xe] 4f14 5d10 6s2 6p2","d":11.3,"mp":600.6,"bp":2022.2,"eneg":1.8,"y":null,"r":180.0,"alt":null,"uk":"Свинець"},{"z":83,"s":"Bi","n":"Висмут","en":"Bismuth","es":"Bismuto","m":208.9804,"g":15,"p":6,"b":"p","c":"post","ec":"[Xe] 4f14 5d10 6s2 6p3","d":9.79,"mp":544.6,"bp":1837.2,"eneg":1.9,"y":null,"r":160.0,"alt":null,"uk":"Бісмут"},{"z":84,"s":"Po","n":"Полоний","en":"Polonium","es":"Polonio","m":209.0,"g":16,"p":6,"b":"p","c":"metalloid","ec":"[Xe] 4f14 5d10 6s2 6p4","d":9.2,"mp":527.1,"bp":1235.2,"eneg":2.0,"y":1898,"r":190.0,"alt":null,"uk":"Полоній"},{"z":85,"s":"At","n":"Астат","en":"Astatine","es":"Astato","m":210.0,"g":17,"p":6,"b":"p","c":"halogen","ec":"[Xe] 4f14 5d10 6s2 6p5","d":7.0,"mp":575.1,"bp":null,"eneg":2.2,"y":1940,"r":null,"alt":null,"uk":"Астат"},{"z":86,"s":"Rn","n":"Радон","en":"Radon","es":"Radón","m":222.0,"g":18,"p":6,"b":"p","c":"noble","ec":"[Xe] 4f14 5d10 6s2 6p6","d":0.009074,"mp":202.1,"bp":211.4,"eneg":null,"y":1898,"r":null,"alt":null,"uk":"Радон"},{"z":87,"s":"Fr","n":"Франций","en":"Francium","es":"Francio","m":223.0,"g":1,"p":7,"b":"s","c":"alkali","ec":"[Rn] 7s","d":1.87,"mp":294.1,"bp":null,"eneg":0.7,"y":1939,"r":null,"alt":null,"uk":"Францій"},{"z":88,"s":"Ra","n":"Радий","en":"Radium","es":"Radio","m":226.0,"g":2,"p":7,"b":"s","c":"alkaline","ec":"[Rn] 7s2","d":5.0,"mp":969.1,"bp":null,"eneg":0.9,"y":1898,"r":215.0,"alt":null,"uk":"Радій"},{"z":89,"s":"Ac","n":"Актиний","en":"Actinium","es":"Actinio","m":227.0,"g":3,"p":7,"b":"d","c":"act","ec":"[Rn] 6d 7s2","d":10.0,"mp":1323.2,"bp":3473.2,"eneg":1.1,"y":1899,"r":195.0,"alt":null,"uk":"Актиній"},{"z":90,"s":"Th","n":"Торий","en":"Thorium","es":"Torio","m":232.0377,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 6d2 7s2","d":11.7,"mp":2023.2,"bp":5058.1,"eneg":1.3,"y":1828,"r":180.0,"alt":null,"uk":"Торій"},{"z":91,"s":"Pa","n":"Протактиний","en":"Protactinium","es":"Protactinio","m":231.0359,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f2 6d 7s2","d":15.4,"mp":1845.2,"bp":null,"eneg":1.5,"y":1917,"r":180.0,"alt":null,"uk":"Протактиній"},{"z":92,"s":"U","n":"Уран","en":"Uranium","es":"Uranio","m":238.0289,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f3 6d 7s2","d":19.1,"mp":1408.2,"bp":4404.1,"eneg":1.7,"y":1789,"r":175.0,"alt":null,"uk":"Уран"},{"z":93,"s":"Np","n":"Нептуний","en":"Neptunium","es":"Neptunio","m":237.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f4 6d 7s2","d":20.2,"mp":917.1,"bp":null,"eneg":1.3,"y":1940,"r":175.0,"alt":null,"uk":"Нептуній"},{"z":94,"s":"Pu","n":"Плутоний","en":"Plutonium","es":"Plutonio","m":244.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f6 7s2","d":19.7,"mp":913.1,"bp":3501.2,"eneg":1.3,"y":1940,"r":175.0,"alt":null,"uk":"Плутоній"},{"z":95,"s":"Am","n":"Америций","en":"Americium","es":"Americio","m":243.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f7 7s2","d":12.0,"mp":1449.2,"bp":null,"eneg":null,"y":1945,"r":175.0,"alt":null,"uk":"Америцій"},{"z":96,"s":"Cm","n":"Кюрий","en":"Curium","es":"Curio","m":247.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f7 6d 7s2","d":13.51,"mp":1618.2,"bp":null,"eneg":null,"y":1944,"r":null,"alt":null,"uk":"Кюрій"},{"z":97,"s":"Bk","n":"Берклий","en":"Berkelium","es":"Berkelio","m":247.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f9 7s2","d":14.78,"mp":1259.2,"bp":null,"eneg":null,"y":1949,"r":null,"alt":null,"uk":"Берклій"},{"z":98,"s":"Cf","n":"Калифорний","en":"Californium","es":"Californio","m":251.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f10 7s2","d":15.1,"mp":1173.2,"bp":null,"eneg":null,"y":1950,"r":null,"alt":null,"uk":"Каліфорній"},{"z":99,"s":"Es","n":"Эйнштейний","en":"Einsteinium","es":"Einstenio","m":252.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f11 7s2","d":8.84,"mp":1133.2,"bp":null,"eneg":null,"y":1952,"r":null,"alt":null,"uk":"Ейнштейній"},{"z":100,"s":"Fm","n":"Фермий","en":"Fermium","es":"Fermio","m":257.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f12 7s2","d":9.7,"mp":1800.2,"bp":null,"eneg":null,"y":1953,"r":null,"alt":null,"uk":"Фермій"},{"z":101,"s":"Md","n":"Менделевий","en":"Mendelevium","es":"Mendelevio","m":258.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f13 7s2","d":10.3,"mp":1100.2,"bp":null,"eneg":null,"y":1955,"r":null,"alt":null,"uk":"Менделевій"},{"z":102,"s":"No","n":"Нобелий","en":"Nobelium","es":"Nobelio","m":259.0,"g":null,"p":7,"b":"f","c":"act","ec":"[Rn] 5f14 7s2","d":9.9,"mp":1100.2,"bp":null,"eneg":null,"y":1957,"r":null,"alt":null,"uk":"Нобелій"},{"z":103,"s":"Lr","n":"Лоуренсий","en":"Lawrencium","es":"Lawrencio","m":262.0,"g":null,"p":7,"b":"f","c":"transition","ec":"[Rn] 5f14 7s2 7p1","d":15.6,"mp":1900.2,"bp":null,"eneg":null,"y":1961,"r":null,"alt":null,"uk":"Лоуренсій"},{"z":104,"s":"Rf","n":"Резерфордий","en":"Rutherfordium","es":"Rutherfordio","m":267.0,"g":4,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d2 7s2","d":23.3,"mp":null,"bp":null,"eneg":null,"y":1969,"r":null,"alt":null,"uk":"Резерфордій"},{"z":105,"s":"Db","n":"Дубний","en":"Dubnium","es":"Dubnio","m":268.0,"g":5,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d3 7s2","d":29.3,"mp":null,"bp":null,"eneg":null,"y":1970,"r":null,"alt":null,"uk":"Дубній"},{"z":106,"s":"Sg","n":"Сиборгий","en":"Seaborgium","es":"Seaborgio","m":271.0,"g":6,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d4 7s2","d":35.0,"mp":null,"bp":null,"eneg":null,"y":1974,"r":null,"alt":null,"uk":"Сиборгій"},{"z":107,"s":"Bh","n":"Борий","en":"Bohrium","es":"Bohrio","m":274.0,"g":7,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d5 7s2","d":37.1,"mp":null,"bp":null,"eneg":null,"y":1976,"r":null,"alt":null,"uk":"Борій"},{"z":108,"s":"Hs","n":"Хассий","en":"Hassium","es":"Hasio","m":269.0,"g":8,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d6 7s2","d":40.7,"mp":null,"bp":null,"eneg":null,"y":1984,"r":null,"alt":null,"uk":"Гасій"},{"z":109,"s":"Mt","n":"Мейтнерий","en":"Meitnerium","es":"Meitnerio","m":276.0,"g":9,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d7 7s2","d":37.4,"mp":null,"bp":null,"eneg":null,"y":1982,"r":null,"alt":null,"uk":"Мейтнерій"},{"z":110,"s":"Ds","n":"Дармштадтий","en":"Darmstadtium","es":"Darmstadtio","m":281.0,"g":10,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d9 7s1","d":34.8,"mp":null,"bp":null,"eneg":null,"y":1994,"r":null,"alt":null,"uk":"Дармштадтій"},{"z":111,"s":"Rg","n":"Рентгений","en":"Roentgenium","es":"Roentgenio","m":281.0,"g":11,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d10 7s1","d":28.7,"mp":null,"bp":null,"eneg":null,"y":1994,"r":null,"alt":null,"uk":"Рентгеній"},{"z":112,"s":"Cn","n":"Коперниций","en":"Copernicium","es":"Copernicio","m":285.0,"g":12,"p":7,"b":"d","c":"transition","ec":"[Rn] 5f14 6d10 7s2","d":14.0,"mp":null,"bp":null,"eneg":null,"y":1996,"r":null,"alt":null,"uk":"Коперницій"},{"z":113,"s":"Nh","n":"Нихоний","en":"Nihonium","es":"Nihonio","m":286.0,"g":13,"p":7,"b":"p","c":"post","ec":"[Rn] 5f14 6d10 7s2 7p1","d":16.0,"mp":null,"bp":null,"eneg":null,"y":2015,"r":null,"alt":null,"uk":"Ніхоній"},{"z":114,"s":"Fl","n":"Флеровий","en":"Flerovium","es":"Flerovio","m":289.0,"g":14,"p":7,"b":"p","c":"post","ec":"[Rn] 5f14 6d10 7s2 7p2","d":9.928,"mp":null,"bp":null,"eneg":null,"y":1998,"r":null,"alt":null,"uk":"Флеровій"},{"z":115,"s":"Mc","n":"Московий","en":"Moscovium","es":"Moscovio","m":288.0,"g":15,"p":7,"b":"p","c":"post","ec":"[Rn] 5f14 6d10 7s2 7p3","d":13.5,"mp":null,"bp":null,"eneg":null,"y":2003,"r":null,"alt":null,"uk":"Московій"},{"z":116,"s":"Lv","n":"Ливерморий","en":"Livermorium","es":"Livermorio","m":293.0,"g":16,"p":7,"b":"p","c":"post","ec":"[Rn] 5f14 6d10 7s2 7p4","d":12.9,"mp":null,"bp":null,"eneg":null,"y":2000,"r":null,"alt":null,"uk":"Ліверморій"},{"z":117,"s":"Ts","n":"Теннессин","en":"Tennessine","es":"Teneso","m":294.0,"g":17,"p":7,"b":"p","c":"halogen","ec":"[Rn] 5f14 6d10 7s2 7p5","d":7.2,"mp":null,"bp":null,"eneg":null,"y":2010,"r":null,"alt":null,"uk":"Теннессин"},{"z":118,"s":"Og","n":"Оганесон","en":"Oganesson","es":"Oganesón","m":294.0,"g":18,"p":7,"b":"p","c":"noble","ec":"[Rn] 5f14 6d10 7s2 7p6","d":7.0,"mp":null,"bp":null,"eneg":null,"y":2002,"r":null,"alt":null,"uk":"Оганесон"}];

  var CATS = CAT_CODES.map(function (c) { return [c, catPlural(c)]; });

  var grid    = document.getElementById('pt-grid');
  var legend  = document.getElementById('pt-legend');
  var search  = document.getElementById('pt-search');
  var panel   = document.getElementById('pt-panel');
  var toast   = document.getElementById('toast');

  var activeCat = null;
  var selected = null;

  // ---------- раскладка ----------
  // Лантаноиды и актиноиды выносим в отдельные строки, как в обычной
  // таблице: иначе основная сетка растянулась бы на 32 столбца.
  // Первая строка сетки отдана номерам групп, поэтому период сдвигается на
  // единицу: без этого водород наехал бы на заголовок.
  function place(e) {
    if (e.z >= 57 && e.z <= 71) return { col: 3 + (e.z - 57), row: 10 };
    if (e.z >= 89 && e.z <= 103) return { col: 3 + (e.z - 89), row: 11 };
    return { col: e.g, row: e.p + 1 };
  }

  function build() {
    grid.innerHTML = '';

    ELEMENTS.forEach(function (e) {
      var p = place(e);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pt-cell cat-' + e.c;
      b.style.gridColumn = p.col;
      b.style.gridRow = p.row;
      b.dataset.z = e.z;
      b.innerHTML =
        '<span class="pt-z">' + e.z + '</span>' +
        '<span class="pt-sym">' + e.s + '</span>' +
        '<span class="pt-name">' + elName(e) + '</span>' +
        '<span class="pt-mass">' + (e.m || '') + '</span>';
      b.addEventListener('click', function () { show(e); });
      grid.appendChild(b);
    });

    // подписи-заглушки на месте вынесенных рядов
    [[3, 7, '57–71'], [3, 8, '89–103']].forEach(function (x) {
      var d = document.createElement('div');
      d.className = 'pt-cell pt-ph';
      d.style.gridColumn = x[0];
      d.style.gridRow = x[1];
      d.textContent = x[2];
      grid.appendChild(d);
    });

    // номера групп и периодов
    for (var g = 1; g <= 18; g++) {
      var h = document.createElement('div');
      h.className = 'pt-head';
      h.style.gridColumn = g;
      h.style.gridRow = '1';
      h.textContent = g;
      grid.appendChild(h);
    }
  }

  // ---------- легенда ----------
  function buildLegend() {
    legend.innerHTML = '';
    CATS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pt-leg cat-' + c[0];
      b.dataset.cat = c[0];
      b.innerHTML = '<i></i>' + c[1] + ' <span class="pt-leg-n">' +
        ELEMENTS.filter(function (e) { return e.c === c[0]; }).length + '</span>';
      b.addEventListener('click', function () {
        activeCat = activeCat === c[0] ? null : c[0];
        legend.querySelectorAll('.pt-leg').forEach(function (x) {
          x.classList.toggle('is-on', x.dataset.cat === activeCat);
        });
        applyFilter();
      });
      legend.appendChild(b);
    });
  }

  // ---------- поиск и подсветка ----------
  search.addEventListener('input', applyFilter);

  function applyFilter() {
    var q = search.value.trim().toLowerCase();
    var hits = 0;
    grid.querySelectorAll('.pt-cell[data-z]').forEach(function (cell) {
      var e = ELEMENTS[+cell.dataset.z - 1];
      var okCat = !activeCat || e.c === activeCat;
      var okQ = !q ||
        e.s.toLowerCase() === q ||
        e.s.toLowerCase().indexOf(q) === 0 ||
        e.n.toLowerCase().indexOf(q) === 0 ||
        e.en.toLowerCase().indexOf(q) === 0 ||
        e.es.toLowerCase().indexOf(q) === 0 ||
        (e.uk && e.uk.toLowerCase().indexOf(q) === 0) ||
        (e.alt && e.alt.indexOf(q) === 0) ||
        String(e.z) === q;
      var on = okCat && okQ;
      cell.classList.toggle('is-dim', !on);
      if (on) hits++;
    });
    grid.classList.toggle('is-filtered', !!(q || activeCat));
    if (q && hits === 1) {
      var only = grid.querySelector('.pt-cell[data-z]:not(.is-dim)');
      if (only) show(ELEMENTS[+only.dataset.z - 1]);
    }
  }

  // ---------- карточка элемента ----------
  function show(e) {
    selected = e;
    grid.querySelectorAll('.pt-cell').forEach(function (c) {
      c.classList.toggle('is-sel', c.dataset.z === String(e.z));
    });

    var rows = [
      [t_pt('rowMass'), e.m ? e.m + ' ' + t_pt('amu') : '—'],
      [t_pt('rowGroupPeriod'), (e.g ? e.g : '—') + ' / ' + e.p],
      [t_pt('rowBlock'), e.b + t_pt('blockSuffix')],
      [t_pt('rowConfig'), e.ec ? '<span class="pt-conf">' + e.ec + '</span>' : '—'],
      [t_pt('rowEneg'), e.eneg != null ? e.eneg + ' <span class="pt-hint">' + t_pt('pauling') + '</span>' : '—'],
      [t_pt('rowDensity'), e.d != null ? fmtDensity(e.d) : '—'],
      [t_pt('rowMp'), temp(e.mp)],
      [t_pt('rowBp'), temp(e.bp)],
      [t_pt('rowRadius'), e.r != null ? e.r + ' ' + t_pt('pm') : '—'],
      [t_pt('rowDiscovered'), e.y ? e.y + t_pt('yearSuffix') : '—']
    ];

    panel.innerHTML =
      '<div class="pt-card cat-' + e.c + '">' +
        '<div class="pt-card-top">' +
          '<div class="pt-card-sym">' + e.s + '</div>' +
          '<div class="pt-card-id">' +
            '<div class="pt-card-name">' + elName(e) + '</div>' +
            '<div class="pt-card-sub">№ ' + e.z + ' · ' + catSingular(e.c) + ((L_PT === 'ru' || L_PT === 'uk') ? ' · ' + e.en : '') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="pt-card-rows">' +
          rows.map(function (r) {
            return '<div class="pt-tr"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
          }).join('') +
        '</div>' +
        (missingNote(e) ? '<div class="pt-note">' + missingNote(e) + '</div>' : '') +
        '<button class="pt-copy" type="button">' + t_pt('copyData') + '</button>' +
      '</div>';

    panel.classList.add('show');
    panel.querySelector('.pt-copy').addEventListener('click', function () {
      var txt = elName(e) + ' (' + e.s + '), № ' + e.z + '\n' +
        rows.map(function (r) {
          var d = document.createElement('div'); d.innerHTML = r[1];
          return r[0] + ': ' + d.textContent;
        }).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { showToast(t_pt('copied')); },
                                                function () { showToast(t_pt('copyFailed')); });
      }
    });
  }

  // объясняем прочерки, а не оставляем их загадкой
  function missingNote(e) {
    if (e.z >= 104) return t_pt('missingHeavy');
    if (e.s === 'C') return t_pt('missingCarbon');
    if (e.s === 'He') return t_pt('missingHelium');
    if (e.mp == null || e.bp == null) return t_pt('missingGeneric');
    return '';
  }

  function temp(k) {
    if (k == null) return '—';
    var c = k - 273.15;
    return (Math.round(c * 10) / 10) + ' °C <span class="pt-hint">(' + k + ' K)</span>';
  }

  function fmtDensity(d) {
    if (d < 0.01) return d.toExponential(2).replace('e-', '·10⁻') + ' ' + t_pt('gcm3') + ' <span class="pt-hint">— ' + t_pt('gasHint') + '</span>';
    return d + ' ' + t_pt('gcm3');
  }

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }

  build();
  buildLegend();
  show(ELEMENTS[5]);   // углерод как пример при открытии
})();
