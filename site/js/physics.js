// ============================================================
// Физика: справочник констант и решатель школьных формул.
//
// Константы — значения CODATA-2022. Часть из них ТОЧНЫЕ по определению
// (с 2019 года скорость света, постоянные Планка, Больцмана, Авогадро и
// заряд электрона задают систему СИ, а не измеряются), часть — измеренные
// с погрешностью. Это разные вещи, поэтому помечаем прямо в таблице.
//
// Решатель устроен «наоборот» обычных калькуляторов: не отдельная форма на
// каждую величину, а одна формула, где заполняешь известное и оставляешь
// пустым искомое. Так одна карточка заменяет три-четыре калькулятора.
// ============================================================

(function () {
  'use strict';

  var L_PH = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_PH = {
    ru: {
      exact: 'точно',
      exactTitle: 'Значение задано определением, а не измерено',
      calc: 'Вычислить',
      reset: 'Очистить',
      msgLeaveBlank: 'Оставьте пустым то, что нужно найти',
      msgFillAllButOne: 'Заполните всё, кроме одной величины',
      msgNotExpressible: 'Эту величину формула не выражает — она входит нелинейно',
      msgDivByZero: 'Не считается: скорее всего, деление на ноль',
      msgDone: 'Готово',
      copiedPrefix: 'Скопировано: ',
      copyFailed: 'Не удалось скопировать',
      decSep: ',',
    },
    en: {
      exact: 'exact',
      exactTitle: 'The value is defined exactly, not measured',
      calc: 'Calculate',
      reset: 'Clear',
      msgLeaveBlank: 'Leave the value you want to find blank',
      msgFillAllButOne: 'Fill in every value except one',
      msgNotExpressible: "This formula can't solve for that value — it appears non-linearly",
      msgDivByZero: "Can't compute — likely a division by zero",
      msgDone: 'Done',
      copiedPrefix: 'Copied: ',
      copyFailed: "Couldn't copy",
      decSep: '.',
    },
    es: {
      exact: 'exacto',
      exactTitle: 'El valor está definido con exactitud, no medido',
      calc: 'Calcular',
      reset: 'Limpiar',
      msgLeaveBlank: 'Deja en blanco el valor que quieres hallar',
      msgFillAllButOne: 'Rellena todos los valores menos uno',
      msgNotExpressible: 'Esta fórmula no puede despejar ese valor — aparece de forma no lineal',
      msgDivByZero: 'No se puede calcular: probablemente una división entre cero',
      msgDone: 'Listo',
      copiedPrefix: 'Copiado: ',
      copyFailed: 'No se pudo copiar',
      decSep: ',',
    },
    uk: {
      exact: 'точно',
      exactTitle: 'Значення задано визначенням, а не виміряно',
      calc: 'Обчислити',
      reset: 'Очистити',
      msgLeaveBlank: 'Залиште порожнім те, що потрібно знайти',
      msgFillAllButOne: 'Заповніть усе, крім однієї величини',
      msgNotExpressible: 'Цю величину формула не виражає — вона входить нелінійно',
      msgDivByZero: 'Не обчислюється: найімовірніше, ділення на нуль',
      msgDone: 'Готово',
      copiedPrefix: 'Скопійовано: ',
      copyFailed: 'Не вдалося скопіювати',
      decSep: ',',
    },
  };

  function t_ph(key) {
    var dict = T_PH[L_PH] || T_PH.ru;
    var v = dict[key];
    return v !== undefined ? v : T_PH.ru[key];
  }

  // ---------- константы ----------
  // [название, символ, значение, единица, точно?, примечание]
  var CONSTANTS_BY_LANG = {
    ru: [
      ['Скорость света в вакууме', 'c', 299792458, 'м/с', 1, 'Задана точно: через неё определён метр'],
      ['Гравитационная постоянная', 'G', 6.6743e-11, 'м³·кг⁻¹·с⁻²', 0, 'Измерена хуже всех фундаментальных констант'],
      ['Ускорение свободного падения', 'g', 9.80665, 'м/с²', 1, 'Стандартное значение; реальное зависит от широты и высоты'],
      ['Постоянная Планка', 'h', 6.62607015e-34, 'Дж·с', 1, 'Через неё с 2019 года определён килограмм'],
      ['Приведённая постоянная Планка', 'ħ', 1.054571817e-34, 'Дж·с', 0, 'h делённая на 2π'],
      ['Элементарный заряд', 'e', 1.602176634e-19, 'Кл', 1, 'Через неё определён ампер'],
      ['Постоянная Больцмана', 'k', 1.380649e-23, 'Дж/К', 1, 'Через неё определён кельвин'],
      ['Постоянная Авогадро', 'Nₐ', 6.02214076e23, 'моль⁻¹', 1, 'Через неё определён моль'],
      ['Универсальная газовая постоянная', 'R', 8.314462618, 'Дж/(моль·К)', 1, 'Произведение k и Nₐ'],
      ['Масса электрона', 'mₑ', 9.1093837139e-31, 'кг', 0, ''],
      ['Масса протона', 'mₚ', 1.67262192595e-27, 'кг', 0, 'Примерно в 1836 раз тяжелее электрона'],
      ['Масса нейтрона', 'mₙ', 1.6749275e-27, 'кг', 0, ''],
      ['Атомная единица массы', 'u', 1.66053906892e-27, 'кг', 0, 'Одна двенадцатая массы атома углерода-12'],
      ['Электрическая постоянная', 'ε₀', 8.8541878188e-12, 'Ф/м', 0, ''],
      ['Магнитная постоянная', 'μ₀', 1.25663706127e-6, 'Гн/м', 0, ''],
      ['Постоянная Стефана — Больцмана', 'σ', 5.670374419e-8, 'Вт/(м²·К⁴)', 1, 'Излучение абсолютно чёрного тела'],
      ['Постоянная Фарадея', 'F', 96485.33212, 'Кл/моль', 1, 'Заряд одного моля электронов'],
      ['Постоянная тонкой структуры', 'α', 7.2973525643e-3, '—', 0, 'Безразмерна, примерно 1/137'],
      ['Радиус Бора', 'a₀', 5.29177210544e-11, 'м', 0, 'Характерный размер атома водорода'],
      ['Нормальное атмосферное давление', 'atm', 101325, 'Па', 1, 'По определению'],
      ['Абсолютный нуль', '0 K', -273.15, '°C', 1, 'Нижняя граница температуры'],
      ['Электронвольт', 'эВ', 1.602176634e-19, 'Дж', 1, 'Энергия электрона в поле 1 вольт']
    ],
    uk: [
      ['Швидкість світла у вакуумі', 'c', 299792458, 'м/с', 1, 'Задана точно: через неї визначено метр'],
      ['Гравітаційна стала', 'G', 6.6743e-11, 'м³·кг⁻¹·с⁻²', 0, 'Виміряна гірше за всі фундаментальні сталі'],
      ['Прискорення вільного падіння', 'g', 9.80665, 'м/с²', 1, 'Стандартне значення; реальне залежить від широти та висоти'],
      ['Стала Планка', 'h', 6.62607015e-34, 'Дж·с', 1, 'Через неї з 2019 року визначено кілограм'],
      ['Зведена стала Планка', 'ħ', 1.054571817e-34, 'Дж·с', 0, 'h, поділена на 2π'],
      ['Елементарний заряд', 'e', 1.602176634e-19, 'Кл', 1, 'Через нього визначено ампер'],
      ['Стала Больцмана', 'k', 1.380649e-23, 'Дж/К', 1, 'Через неї визначено кельвін'],
      ['Стала Авогадро', 'Nₐ', 6.02214076e23, 'моль⁻¹', 1, 'Через неї визначено моль'],
      ['Універсальна газова стала', 'R', 8.314462618, 'Дж/(моль·К)', 1, 'Добуток k і Nₐ'],
      ['Маса електрона', 'mₑ', 9.1093837139e-31, 'кг', 0, ''],
      ['Маса протона', 'mₚ', 1.67262192595e-27, 'кг', 0, 'Приблизно у 1836 разів важчий за електрон'],
      ['Маса нейтрона', 'mₙ', 1.6749275e-27, 'кг', 0, ''],
      ['Атомна одиниця маси', 'u', 1.66053906892e-27, 'кг', 0, 'Одна дванадцята маси атома вуглецю-12'],
      ['Електрична стала', 'ε₀', 8.8541878188e-12, 'Ф/м', 0, ''],
      ['Магнітна стала', 'μ₀', 1.25663706127e-6, 'Гн/м', 0, ''],
      ['Стала Стефана — Больцмана', 'σ', 5.670374419e-8, 'Вт/(м²·К⁴)', 1, 'Випромінювання абсолютно чорного тіла'],
      ['Стала Фарадея', 'F', 96485.33212, 'Кл/моль', 1, 'Заряд одного моля електронів'],
      ['Стала тонкої структури', 'α', 7.2973525643e-3, '—', 0, 'Безрозмірна, приблизно 1/137'],
      ['Радіус Бора', 'a₀', 5.29177210544e-11, 'м', 0, 'Характерний розмір атома водню'],
      ['Нормальний атмосферний тиск', 'atm', 101325, 'Па', 1, 'За визначенням'],
      ['Абсолютний нуль', '0 K', -273.15, '°C', 1, 'Нижня межа температури'],
      ['Електронвольт', 'еВ', 1.602176634e-19, 'Дж', 1, 'Енергія електрона в полі 1 вольт']
    ],
    en: [
      ['Speed of light in vacuum', 'c', 299792458, 'm/s', 1, 'Defined exactly: it defines the metre'],
      ['Gravitational constant', 'G', 6.6743e-11, 'm³·kg⁻¹·s⁻²', 0, 'The worst-measured of the fundamental constants'],
      ['Standard gravity', 'g', 9.80665, 'm/s²', 1, 'Standard value; the real one depends on latitude and altitude'],
      ['Planck constant', 'h', 6.62607015e-34, 'J·s', 1, 'Has defined the kilogram since 2019'],
      ['Reduced Planck constant', 'ħ', 1.054571817e-34, 'J·s', 0, 'h divided by 2π'],
      ['Elementary charge', 'e', 1.602176634e-19, 'C', 1, 'Defines the ampere'],
      ['Boltzmann constant', 'k', 1.380649e-23, 'J/K', 1, 'Defines the kelvin'],
      ['Avogadro constant', 'Nₐ', 6.02214076e23, 'mol⁻¹', 1, 'Defines the mole'],
      ['Universal gas constant', 'R', 8.314462618, 'J/(mol·K)', 1, 'The product of k and Nₐ'],
      ['Electron mass', 'mₑ', 9.1093837139e-31, 'kg', 0, ''],
      ['Proton mass', 'mₚ', 1.67262192595e-27, 'kg', 0, 'About 1836 times heavier than the electron'],
      ['Neutron mass', 'mₙ', 1.6749275e-27, 'kg', 0, ''],
      ['Atomic mass unit', 'u', 1.66053906892e-27, 'kg', 0, 'One-twelfth the mass of a carbon-12 atom'],
      ['Vacuum electric permittivity', 'ε₀', 8.8541878188e-12, 'F/m', 0, ''],
      ['Vacuum magnetic permeability', 'μ₀', 1.25663706127e-6, 'H/m', 0, ''],
      ['Stefan–Boltzmann constant', 'σ', 5.670374419e-8, 'W/(m²·K⁴)', 1, 'Blackbody radiation'],
      ['Faraday constant', 'F', 96485.33212, 'C/mol', 1, 'The charge of one mole of electrons'],
      ['Fine-structure constant', 'α', 7.2973525643e-3, '—', 0, 'Dimensionless, about 1/137'],
      ['Bohr radius', 'a₀', 5.29177210544e-11, 'm', 0, 'The characteristic size of a hydrogen atom'],
      ['Standard atmospheric pressure', 'atm', 101325, 'Pa', 1, 'By definition'],
      ['Absolute zero', '0 K', -273.15, '°C', 1, 'The lower bound of temperature'],
      ['Electronvolt', 'eV', 1.602176634e-19, 'J', 1, 'The energy of an electron crossing a 1-volt field']
    ],
    es: [
      ['Velocidad de la luz en el vacío', 'c', 299792458, 'm/s', 1, 'Definida con exactitud: define el metro'],
      ['Constante de gravitación universal', 'G', 6.6743e-11, 'm³·kg⁻¹·s⁻²', 0, 'La peor medida de las constantes fundamentales'],
      ['Gravedad estándar', 'g', 9.80665, 'm/s²', 1, 'Valor estándar; el real depende de la latitud y la altitud'],
      ['Constante de Planck', 'h', 6.62607015e-34, 'J·s', 1, 'Define el kilogramo desde 2019'],
      ['Constante de Planck reducida', 'ħ', 1.054571817e-34, 'J·s', 0, 'h dividida entre 2π'],
      ['Carga elemental', 'e', 1.602176634e-19, 'C', 1, 'Define el amperio'],
      ['Constante de Boltzmann', 'k', 1.380649e-23, 'J/K', 1, 'Define el kelvin'],
      ['Constante de Avogadro', 'Nₐ', 6.02214076e23, 'mol⁻¹', 1, 'Define el mol'],
      ['Constante universal de los gases', 'R', 8.314462618, 'J/(mol·K)', 1, 'El producto de k y Nₐ'],
      ['Masa del electrón', 'mₑ', 9.1093837139e-31, 'kg', 0, ''],
      ['Masa del protón', 'mₚ', 1.67262192595e-27, 'kg', 0, 'Unas 1836 veces más pesado que el electrón'],
      ['Masa del neutrón', 'mₙ', 1.6749275e-27, 'kg', 0, ''],
      ['Unidad de masa atómica', 'u', 1.66053906892e-27, 'kg', 0, 'Una doceava parte de la masa de un átomo de carbono-12'],
      ['Permitividad eléctrica del vacío', 'ε₀', 8.8541878188e-12, 'F/m', 0, ''],
      ['Permeabilidad magnética del vacío', 'μ₀', 1.25663706127e-6, 'H/m', 0, ''],
      ['Constante de Stefan-Boltzmann', 'σ', 5.670374419e-8, 'W/(m²·K⁴)', 1, 'Radiación de cuerpo negro'],
      ['Constante de Faraday', 'F', 96485.33212, 'C/mol', 1, 'La carga de un mol de electrones'],
      ['Constante de estructura fina', 'α', 7.2973525643e-3, '—', 0, 'Adimensional, aproximadamente 1/137'],
      ['Radio de Bohr', 'a₀', 5.29177210544e-11, 'm', 0, 'El tamaño característico del átomo de hidrógeno'],
      ['Presión atmosférica estándar', 'atm', 101325, 'Pa', 1, 'Por definición'],
      ['Cero absoluto', '0 K', -273.15, '°C', 1, 'El límite inferior de temperatura'],
      ['Electronvoltio', 'eV', 1.602176634e-19, 'J', 1, 'La energía de un electrón al atravesar un campo de 1 voltio']
    ],
  };
  var CONSTANTS = CONSTANTS_BY_LANG[L_PH] || CONSTANTS_BY_LANG.ru;

  // ---------- формулы ----------
  // solve[k] — как выразить величину k через остальные. Ключи величин (v0,
  // a, t, ro, nu...) — это внутренние обозначения формул, они одинаковы во
  // всех языках; переводятся только название формулы, подписи полей и
  // единицы измерения (международные символы СИ, не русские сокращения).
  var GROUPS_BY_LANG = {
    ru: [
      { title: 'Механика', icon: '🏃', items: [
        { n: 'Равноускоренное движение', f: 'v = v₀ + a·t',
          v: [['v', 'Конечная скорость', 'м/с'], ['v0', 'Начальная скорость', 'м/с'],
              ['a', 'Ускорение', 'м/с²'], ['t', 'Время', 'с']],
          s: { v: function (x) { return x.v0 + x.a * x.t; },
               v0: function (x) { return x.v - x.a * x.t; },
               a: function (x) { return (x.v - x.v0) / x.t; },
               t: function (x) { return (x.v - x.v0) / x.a; } } },

        { n: 'Путь при равноускоренном движении', f: 's = v₀·t + a·t²/2',
          v: [['s', 'Путь', 'м'], ['v0', 'Начальная скорость', 'м/с'],
              ['a', 'Ускорение', 'м/с²'], ['t', 'Время', 'с']],
          s: { s: function (x) { return x.v0 * x.t + x.a * x.t * x.t / 2; },
               v0: function (x) { return (x.s - x.a * x.t * x.t / 2) / x.t; },
               a: function (x) { return 2 * (x.s - x.v0 * x.t) / (x.t * x.t); } } },

        { n: 'Второй закон Ньютона', f: 'F = m·a',
          v: [['F', 'Сила', 'Н'], ['m', 'Масса', 'кг'], ['a', 'Ускорение', 'м/с²']],
          s: { F: function (x) { return x.m * x.a; },
               m: function (x) { return x.F / x.a; },
               a: function (x) { return x.F / x.m; } } },

        { n: 'Импульс', f: 'p = m·v',
          v: [['p', 'Импульс', 'кг·м/с'], ['m', 'Масса', 'кг'], ['v', 'Скорость', 'м/с']],
          s: { p: function (x) { return x.m * x.v; },
               m: function (x) { return x.p / x.v; },
               v: function (x) { return x.p / x.m; } } },

        { n: 'Кинетическая энергия', f: 'E = m·v²/2',
          v: [['E', 'Энергия', 'Дж'], ['m', 'Масса', 'кг'], ['v', 'Скорость', 'м/с']],
          s: { E: function (x) { return x.m * x.v * x.v / 2; },
               m: function (x) { return 2 * x.E / (x.v * x.v); },
               v: function (x) { return Math.sqrt(2 * x.E / x.m); } } },

        { n: 'Потенциальная энергия', f: 'E = m·g·h',
          v: [['E', 'Энергия', 'Дж'], ['m', 'Масса', 'кг'], ['h', 'Высота', 'м'], ['g', 'Ускорение св. падения', 'м/с²', 9.81]],
          s: { E: function (x) { return x.m * x.g * x.h; },
               m: function (x) { return x.E / (x.g * x.h); },
               h: function (x) { return x.E / (x.m * x.g); } } },

        { n: 'Работа и мощность', f: 'N = A / t',
          v: [['N', 'Мощность', 'Вт'], ['A', 'Работа', 'Дж'], ['t', 'Время', 'с']],
          s: { N: function (x) { return x.A / x.t; },
               A: function (x) { return x.N * x.t; },
               t: function (x) { return x.A / x.N; } } },

        { n: 'Закон всемирного тяготения', f: 'F = G·m₁·m₂ / r²',
          v: [['F', 'Сила', 'Н'], ['m1', 'Масса 1', 'кг'], ['m2', 'Масса 2', 'кг'], ['r', 'Расстояние', 'м']],
          s: { F: function (x) { return 6.6743e-11 * x.m1 * x.m2 / (x.r * x.r); },
               m1: function (x) { return x.F * x.r * x.r / (6.6743e-11 * x.m2); },
               m2: function (x) { return x.F * x.r * x.r / (6.6743e-11 * x.m1); },
               r: function (x) { return Math.sqrt(6.6743e-11 * x.m1 * x.m2 / x.F); } } }
      ]},

      { title: 'Давление и плотность', icon: '💧', items: [
        { n: 'Плотность', f: 'ρ = m / V',
          v: [['ro', 'Плотность', 'кг/м³'], ['m', 'Масса', 'кг'], ['V', 'Объём', 'м³']],
          s: { ro: function (x) { return x.m / x.V; },
               m: function (x) { return x.ro * x.V; },
               V: function (x) { return x.m / x.ro; } } },

        { n: 'Давление', f: 'p = F / S',
          v: [['p', 'Давление', 'Па'], ['F', 'Сила', 'Н'], ['S', 'Площадь', 'м²']],
          s: { p: function (x) { return x.F / x.S; },
               F: function (x) { return x.p * x.S; },
               S: function (x) { return x.F / x.p; } } },

        { n: 'Гидростатическое давление', f: 'p = ρ·g·h',
          v: [['p', 'Давление', 'Па'], ['ro', 'Плотность жидкости', 'кг/м³'],
              ['h', 'Глубина', 'м'], ['g', 'Ускорение св. падения', 'м/с²', 9.81]],
          s: { p: function (x) { return x.ro * x.g * x.h; },
               ro: function (x) { return x.p / (x.g * x.h); },
               h: function (x) { return x.p / (x.ro * x.g); } } },

        { n: 'Сила Архимеда', f: 'F = ρ·g·V',
          v: [['F', 'Выталкивающая сила', 'Н'], ['ro', 'Плотность жидкости', 'кг/м³'],
              ['V', 'Объём тела', 'м³'], ['g', 'Ускорение св. падения', 'м/с²', 9.81]],
          s: { F: function (x) { return x.ro * x.g * x.V; },
               ro: function (x) { return x.F / (x.g * x.V); },
               V: function (x) { return x.F / (x.ro * x.g); } } }
      ]},

      { title: 'Электричество', icon: '⚡', items: [
        { n: 'Закон Ома', f: 'I = U / R',
          v: [['I', 'Сила тока', 'А'], ['U', 'Напряжение', 'В'], ['R', 'Сопротивление', 'Ом']],
          s: { I: function (x) { return x.U / x.R; },
               U: function (x) { return x.I * x.R; },
               R: function (x) { return x.U / x.I; } } },

        { n: 'Мощность тока', f: 'P = U·I',
          v: [['P', 'Мощность', 'Вт'], ['U', 'Напряжение', 'В'], ['I', 'Сила тока', 'А']],
          s: { P: function (x) { return x.U * x.I; },
               U: function (x) { return x.P / x.I; },
               I: function (x) { return x.P / x.U; } } },

        { n: 'Закон Джоуля — Ленца', f: 'Q = I²·R·t',
          v: [['Q', 'Теплота', 'Дж'], ['I', 'Сила тока', 'А'], ['R', 'Сопротивление', 'Ом'], ['t', 'Время', 'с']],
          s: { Q: function (x) { return x.I * x.I * x.R * x.t; },
               I: function (x) { return Math.sqrt(x.Q / (x.R * x.t)); },
               R: function (x) { return x.Q / (x.I * x.I * x.t); },
               t: function (x) { return x.Q / (x.I * x.I * x.R); } } },

        { n: 'Сопротивление проводника', f: 'R = ρ·l / S',
          v: [['R', 'Сопротивление', 'Ом'], ['ro', 'Удельное сопротивление', 'Ом·м'],
              ['l', 'Длина', 'м'], ['S', 'Площадь сечения', 'м²']],
          s: { R: function (x) { return x.ro * x.l / x.S; },
               ro: function (x) { return x.R * x.S / x.l; },
               l: function (x) { return x.R * x.S / x.ro; },
               S: function (x) { return x.ro * x.l / x.R; } } }
      ]},

      { title: 'Теплота', icon: '🔥', items: [
        { n: 'Нагревание и охлаждение', f: 'Q = c·m·Δt',
          v: [['Q', 'Теплота', 'Дж'], ['c', 'Удельная теплоёмкость', 'Дж/(кг·К)'],
              ['m', 'Масса', 'кг'], ['dt', 'Изменение температуры', 'К']],
          s: { Q: function (x) { return x.c * x.m * x.dt; },
               c: function (x) { return x.Q / (x.m * x.dt); },
               m: function (x) { return x.Q / (x.c * x.dt); },
               dt: function (x) { return x.Q / (x.c * x.m); } } },

        { n: 'Плавление и кристаллизация', f: 'Q = λ·m',
          v: [['Q', 'Теплота', 'Дж'], ['L', 'Удельная теплота плавления', 'Дж/кг'], ['m', 'Масса', 'кг']],
          s: { Q: function (x) { return x.L * x.m; },
               L: function (x) { return x.Q / x.m; },
               m: function (x) { return x.Q / x.L; } } },

        { n: 'Уравнение состояния идеального газа', f: 'p·V = ν·R·T',
          v: [['p', 'Давление', 'Па'], ['V', 'Объём', 'м³'], ['nu', 'Количество вещества', 'моль'], ['T', 'Температура', 'К']],
          s: { p: function (x) { return x.nu * 8.314462618 * x.T / x.V; },
               V: function (x) { return x.nu * 8.314462618 * x.T / x.p; },
               nu: function (x) { return x.p * x.V / (8.314462618 * x.T); },
               T: function (x) { return x.p * x.V / (x.nu * 8.314462618); } } }
      ]},

      { title: 'Колебания и волны', icon: '〰️', items: [
        { n: 'Период и частота', f: 'T = 1 / ν',
          v: [['T', 'Период', 'с'], ['nu', 'Частота', 'Гц']],
          s: { T: function (x) { return 1 / x.nu; },
               nu: function (x) { return 1 / x.T; } } },

        { n: 'Математический маятник', f: 'T = 2π·√(l/g)',
          v: [['T', 'Период', 'с'], ['l', 'Длина нити', 'м'], ['g', 'Ускорение св. падения', 'м/с²', 9.81]],
          s: { T: function (x) { return 2 * Math.PI * Math.sqrt(x.l / x.g); },
               l: function (x) { return x.g * Math.pow(x.T / (2 * Math.PI), 2); } } },

        { n: 'Длина волны', f: 'λ = v / ν',
          v: [['lam', 'Длина волны', 'м'], ['v', 'Скорость волны', 'м/с'], ['nu', 'Частота', 'Гц']],
          s: { lam: function (x) { return x.v / x.nu; },
               v: function (x) { return x.lam * x.nu; },
               nu: function (x) { return x.v / x.lam; } } }
      ]}
    ],

    uk: [
      { title: 'Механіка', icon: '🏃', items: [
        { n: 'Рівноприскорений рух', f: 'v = v₀ + a·t',
          v: [['v', 'Кінцева швидкість', 'м/с'], ['v0', 'Початкова швидкість', 'м/с'],
              ['a', 'Прискорення', 'м/с²'], ['t', 'Час', 'с']],
          s: { v: function (x) { return x.v0 + x.a * x.t; },
               v0: function (x) { return x.v - x.a * x.t; },
               a: function (x) { return (x.v - x.v0) / x.t; },
               t: function (x) { return (x.v - x.v0) / x.a; } } },

        { n: 'Шлях за рівноприскореного руху', f: 's = v₀·t + a·t²/2',
          v: [['s', 'Шлях', 'м'], ['v0', 'Початкова швидкість', 'м/с'],
              ['a', 'Прискорення', 'м/с²'], ['t', 'Час', 'с']],
          s: { s: function (x) { return x.v0 * x.t + x.a * x.t * x.t / 2; },
               v0: function (x) { return (x.s - x.a * x.t * x.t / 2) / x.t; },
               a: function (x) { return 2 * (x.s - x.v0 * x.t) / (x.t * x.t); } } },

        { n: 'Другий закон Ньютона', f: 'F = m·a',
          v: [['F', 'Сила', 'Н'], ['m', 'Маса', 'кг'], ['a', 'Прискорення', 'м/с²']],
          s: { F: function (x) { return x.m * x.a; },
               m: function (x) { return x.F / x.a; },
               a: function (x) { return x.F / x.m; } } },

        { n: 'Імпульс', f: 'p = m·v',
          v: [['p', 'Імпульс', 'кг·м/с'], ['m', 'Маса', 'кг'], ['v', 'Швидкість', 'м/с']],
          s: { p: function (x) { return x.m * x.v; },
               m: function (x) { return x.p / x.v; },
               v: function (x) { return x.p / x.m; } } },

        { n: 'Кінетична енергія', f: 'E = m·v²/2',
          v: [['E', 'Енергія', 'Дж'], ['m', 'Маса', 'кг'], ['v', 'Швидкість', 'м/с']],
          s: { E: function (x) { return x.m * x.v * x.v / 2; },
               m: function (x) { return 2 * x.E / (x.v * x.v); },
               v: function (x) { return Math.sqrt(2 * x.E / x.m); } } },

        { n: 'Потенціальна енергія', f: 'E = m·g·h',
          v: [['E', 'Енергія', 'Дж'], ['m', 'Маса', 'кг'], ['h', 'Висота', 'м'], ['g', 'Прискорення вільн. падіння', 'м/с²', 9.81]],
          s: { E: function (x) { return x.m * x.g * x.h; },
               m: function (x) { return x.E / (x.g * x.h); },
               h: function (x) { return x.E / (x.m * x.g); } } },

        { n: 'Робота й потужність', f: 'N = A / t',
          v: [['N', 'Потужність', 'Вт'], ['A', 'Робота', 'Дж'], ['t', 'Час', 'с']],
          s: { N: function (x) { return x.A / x.t; },
               A: function (x) { return x.N * x.t; },
               t: function (x) { return x.A / x.N; } } },

        { n: 'Закон всесвітнього тяжіння', f: 'F = G·m₁·m₂ / r²',
          v: [['F', 'Сила', 'Н'], ['m1', 'Маса 1', 'кг'], ['m2', 'Маса 2', 'кг'], ['r', 'Відстань', 'м']],
          s: { F: function (x) { return 6.6743e-11 * x.m1 * x.m2 / (x.r * x.r); },
               m1: function (x) { return x.F * x.r * x.r / (6.6743e-11 * x.m2); },
               m2: function (x) { return x.F * x.r * x.r / (6.6743e-11 * x.m1); },
               r: function (x) { return Math.sqrt(6.6743e-11 * x.m1 * x.m2 / x.F); } } }
      ]},

      { title: 'Тиск і густина', icon: '💧', items: [
        { n: 'Густина', f: 'ρ = m / V',
          v: [['ro', 'Густина', 'кг/м³'], ['m', 'Маса', 'кг'], ['V', 'Об’єм', 'м³']],
          s: { ro: function (x) { return x.m / x.V; },
               m: function (x) { return x.ro * x.V; },
               V: function (x) { return x.m / x.ro; } } },

        { n: 'Тиск', f: 'p = F / S',
          v: [['p', 'Тиск', 'Па'], ['F', 'Сила', 'Н'], ['S', 'Площа', 'м²']],
          s: { p: function (x) { return x.F / x.S; },
               F: function (x) { return x.p * x.S; },
               S: function (x) { return x.F / x.p; } } },

        { n: 'Гідростатичний тиск', f: 'p = ρ·g·h',
          v: [['p', 'Тиск', 'Па'], ['ro', 'Густина рідини', 'кг/м³'],
              ['h', 'Глибина', 'м'], ['g', 'Прискорення вільн. падіння', 'м/с²', 9.81]],
          s: { p: function (x) { return x.ro * x.g * x.h; },
               ro: function (x) { return x.p / (x.g * x.h); },
               h: function (x) { return x.p / (x.ro * x.g); } } },

        { n: 'Сила Архімеда', f: 'F = ρ·g·V',
          v: [['F', 'Виштовхувальна сила', 'Н'], ['ro', 'Густина рідини', 'кг/м³'],
              ['V', 'Об’єм тіла', 'м³'], ['g', 'Прискорення вільн. падіння', 'м/с²', 9.81]],
          s: { F: function (x) { return x.ro * x.g * x.V; },
               ro: function (x) { return x.F / (x.g * x.V); },
               V: function (x) { return x.F / (x.ro * x.g); } } }
      ]},

      { title: 'Електрика', icon: '⚡', items: [
        { n: 'Закон Ома', f: 'I = U / R',
          v: [['I', 'Сила струму', 'А'], ['U', 'Напруга', 'В'], ['R', 'Опір', 'Ом']],
          s: { I: function (x) { return x.U / x.R; },
               U: function (x) { return x.I * x.R; },
               R: function (x) { return x.U / x.I; } } },

        { n: 'Потужність струму', f: 'P = U·I',
          v: [['P', 'Потужність', 'Вт'], ['U', 'Напруга', 'В'], ['I', 'Сила струму', 'А']],
          s: { P: function (x) { return x.U * x.I; },
               U: function (x) { return x.P / x.I; },
               I: function (x) { return x.P / x.U; } } },

        { n: 'Закон Джоуля — Ленца', f: 'Q = I²·R·t',
          v: [['Q', 'Теплота', 'Дж'], ['I', 'Сила струму', 'А'], ['R', 'Опір', 'Ом'], ['t', 'Час', 'с']],
          s: { Q: function (x) { return x.I * x.I * x.R * x.t; },
               I: function (x) { return Math.sqrt(x.Q / (x.R * x.t)); },
               R: function (x) { return x.Q / (x.I * x.I * x.t); },
               t: function (x) { return x.Q / (x.I * x.I * x.R); } } },

        { n: 'Опір провідника', f: 'R = ρ·l / S',
          v: [['R', 'Опір', 'Ом'], ['ro', 'Питомий опір', 'Ом·м'],
              ['l', 'Довжина', 'м'], ['S', 'Площа перерізу', 'м²']],
          s: { R: function (x) { return x.ro * x.l / x.S; },
               ro: function (x) { return x.R * x.S / x.l; },
               l: function (x) { return x.R * x.S / x.ro; },
               S: function (x) { return x.ro * x.l / x.R; } } }
      ]},

      { title: 'Теплота', icon: '🔥', items: [
        { n: 'Нагрівання й охолодження', f: 'Q = c·m·Δt',
          v: [['Q', 'Теплота', 'Дж'], ['c', 'Питома теплоємність', 'Дж/(кг·К)'],
              ['m', 'Маса', 'кг'], ['dt', 'Зміна температури', 'К']],
          s: { Q: function (x) { return x.c * x.m * x.dt; },
               c: function (x) { return x.Q / (x.m * x.dt); },
               m: function (x) { return x.Q / (x.c * x.dt); },
               dt: function (x) { return x.Q / (x.c * x.m); } } },

        { n: 'Плавлення й кристалізація', f: 'Q = λ·m',
          v: [['Q', 'Теплота', 'Дж'], ['L', 'Питома теплота плавлення', 'Дж/кг'], ['m', 'Маса', 'кг']],
          s: { Q: function (x) { return x.L * x.m; },
               L: function (x) { return x.Q / x.m; },
               m: function (x) { return x.Q / x.L; } } },

        { n: 'Рівняння стану ідеального газу', f: 'p·V = ν·R·T',
          v: [['p', 'Тиск', 'Па'], ['V', 'Об’єм', 'м³'], ['nu', 'Кількість речовини', 'моль'], ['T', 'Температура', 'К']],
          s: { p: function (x) { return x.nu * 8.314462618 * x.T / x.V; },
               V: function (x) { return x.nu * 8.314462618 * x.T / x.p; },
               nu: function (x) { return x.p * x.V / (8.314462618 * x.T); },
               T: function (x) { return x.p * x.V / (x.nu * 8.314462618); } } }
      ]},

      { title: 'Коливання й хвилі', icon: '〰️', items: [
        { n: 'Період і частота', f: 'T = 1 / ν',
          v: [['T', 'Період', 'с'], ['nu', 'Частота', 'Гц']],
          s: { T: function (x) { return 1 / x.nu; },
               nu: function (x) { return 1 / x.T; } } },

        { n: 'Математичний маятник', f: 'T = 2π·√(l/g)',
          v: [['T', 'Період', 'с'], ['l', 'Довжина нитки', 'м'], ['g', 'Прискорення вільн. падіння', 'м/с²', 9.81]],
          s: { T: function (x) { return 2 * Math.PI * Math.sqrt(x.l / x.g); },
               l: function (x) { return x.g * Math.pow(x.T / (2 * Math.PI), 2); } } },

        { n: 'Довжина хвилі', f: 'λ = v / ν',
          v: [['lam', 'Довжина хвилі', 'м'], ['v', 'Швидкість хвилі', 'м/с'], ['nu', 'Частота', 'Гц']],
          s: { lam: function (x) { return x.v / x.nu; },
               v: function (x) { return x.lam * x.nu; },
               nu: function (x) { return x.v / x.lam; } } }
      ]}
    ],

    en: [
      { title: 'Mechanics', icon: '🏃', items: [
        { n: 'Uniformly accelerated motion', f: 'v = v₀ + a·t',
          v: [['v', 'Final velocity', 'm/s'], ['v0', 'Initial velocity', 'm/s'],
              ['a', 'Acceleration', 'm/s²'], ['t', 'Time', 's']],
          s: { v: function (x) { return x.v0 + x.a * x.t; },
               v0: function (x) { return x.v - x.a * x.t; },
               a: function (x) { return (x.v - x.v0) / x.t; },
               t: function (x) { return (x.v - x.v0) / x.a; } } },

        { n: 'Distance under uniform acceleration', f: 's = v₀·t + a·t²/2',
          v: [['s', 'Distance', 'm'], ['v0', 'Initial velocity', 'm/s'],
              ['a', 'Acceleration', 'm/s²'], ['t', 'Time', 's']],
          s: { s: function (x) { return x.v0 * x.t + x.a * x.t * x.t / 2; },
               v0: function (x) { return (x.s - x.a * x.t * x.t / 2) / x.t; },
               a: function (x) { return 2 * (x.s - x.v0 * x.t) / (x.t * x.t); } } },

        { n: "Newton's second law", f: 'F = m·a',
          v: [['F', 'Force', 'N'], ['m', 'Mass', 'kg'], ['a', 'Acceleration', 'm/s²']],
          s: { F: function (x) { return x.m * x.a; },
               m: function (x) { return x.F / x.a; },
               a: function (x) { return x.F / x.m; } } },

        { n: 'Momentum', f: 'p = m·v',
          v: [['p', 'Momentum', 'kg·m/s'], ['m', 'Mass', 'kg'], ['v', 'Velocity', 'm/s']],
          s: { p: function (x) { return x.m * x.v; },
               m: function (x) { return x.p / x.v; },
               v: function (x) { return x.p / x.m; } } },

        { n: 'Kinetic energy', f: 'E = m·v²/2',
          v: [['E', 'Energy', 'J'], ['m', 'Mass', 'kg'], ['v', 'Velocity', 'm/s']],
          s: { E: function (x) { return x.m * x.v * x.v / 2; },
               m: function (x) { return 2 * x.E / (x.v * x.v); },
               v: function (x) { return Math.sqrt(2 * x.E / x.m); } } },

        { n: 'Potential energy', f: 'E = m·g·h',
          v: [['E', 'Energy', 'J'], ['m', 'Mass', 'kg'], ['h', 'Height', 'm'], ['g', 'Gravitational acceleration', 'm/s²', 9.81]],
          s: { E: function (x) { return x.m * x.g * x.h; },
               m: function (x) { return x.E / (x.g * x.h); },
               h: function (x) { return x.E / (x.m * x.g); } } },

        { n: 'Work and power', f: 'N = A / t',
          v: [['N', 'Power', 'W'], ['A', 'Work', 'J'], ['t', 'Time', 's']],
          s: { N: function (x) { return x.A / x.t; },
               A: function (x) { return x.N * x.t; },
               t: function (x) { return x.A / x.N; } } },

        { n: 'Law of universal gravitation', f: 'F = G·m₁·m₂ / r²',
          v: [['F', 'Force', 'N'], ['m1', 'Mass 1', 'kg'], ['m2', 'Mass 2', 'kg'], ['r', 'Distance', 'm']],
          s: { F: function (x) { return 6.6743e-11 * x.m1 * x.m2 / (x.r * x.r); },
               m1: function (x) { return x.F * x.r * x.r / (6.6743e-11 * x.m2); },
               m2: function (x) { return x.F * x.r * x.r / (6.6743e-11 * x.m1); },
               r: function (x) { return Math.sqrt(6.6743e-11 * x.m1 * x.m2 / x.F); } } }
      ]},

      { title: 'Pressure & Density', icon: '💧', items: [
        { n: 'Density', f: 'ρ = m / V',
          v: [['ro', 'Density', 'kg/m³'], ['m', 'Mass', 'kg'], ['V', 'Volume', 'm³']],
          s: { ro: function (x) { return x.m / x.V; },
               m: function (x) { return x.ro * x.V; },
               V: function (x) { return x.m / x.ro; } } },

        { n: 'Pressure', f: 'p = F / S',
          v: [['p', 'Pressure', 'Pa'], ['F', 'Force', 'N'], ['S', 'Area', 'm²']],
          s: { p: function (x) { return x.F / x.S; },
               F: function (x) { return x.p * x.S; },
               S: function (x) { return x.F / x.p; } } },

        { n: 'Hydrostatic pressure', f: 'p = ρ·g·h',
          v: [['p', 'Pressure', 'Pa'], ['ro', 'Fluid density', 'kg/m³'],
              ['h', 'Depth', 'm'], ['g', 'Gravitational acceleration', 'm/s²', 9.81]],
          s: { p: function (x) { return x.ro * x.g * x.h; },
               ro: function (x) { return x.p / (x.g * x.h); },
               h: function (x) { return x.p / (x.ro * x.g); } } },

        { n: "Archimedes' force", f: 'F = ρ·g·V',
          v: [['F', 'Buoyant force', 'N'], ['ro', 'Fluid density', 'kg/m³'],
              ['V', 'Body volume', 'm³'], ['g', 'Gravitational acceleration', 'm/s²', 9.81]],
          s: { F: function (x) { return x.ro * x.g * x.V; },
               ro: function (x) { return x.F / (x.g * x.V); },
               V: function (x) { return x.F / (x.ro * x.g); } } }
      ]},

      { title: 'Electricity', icon: '⚡', items: [
        { n: "Ohm's law", f: 'I = U / R',
          v: [['I', 'Current', 'A'], ['U', 'Voltage', 'V'], ['R', 'Resistance', 'Ω']],
          s: { I: function (x) { return x.U / x.R; },
               U: function (x) { return x.I * x.R; },
               R: function (x) { return x.U / x.I; } } },

        { n: 'Electric power', f: 'P = U·I',
          v: [['P', 'Power', 'W'], ['U', 'Voltage', 'V'], ['I', 'Current', 'A']],
          s: { P: function (x) { return x.U * x.I; },
               U: function (x) { return x.P / x.I; },
               I: function (x) { return x.P / x.U; } } },

        { n: 'Joule–Lenz law', f: 'Q = I²·R·t',
          v: [['Q', 'Heat', 'J'], ['I', 'Current', 'A'], ['R', 'Resistance', 'Ω'], ['t', 'Time', 's']],
          s: { Q: function (x) { return x.I * x.I * x.R * x.t; },
               I: function (x) { return Math.sqrt(x.Q / (x.R * x.t)); },
               R: function (x) { return x.Q / (x.I * x.I * x.t); },
               t: function (x) { return x.Q / (x.I * x.I * x.R); } } },

        { n: 'Resistance of a conductor', f: 'R = ρ·l / S',
          v: [['R', 'Resistance', 'Ω'], ['ro', 'Resistivity', 'Ω·m'],
              ['l', 'Length', 'm'], ['S', 'Cross-sectional area', 'm²']],
          s: { R: function (x) { return x.ro * x.l / x.S; },
               ro: function (x) { return x.R * x.S / x.l; },
               l: function (x) { return x.R * x.S / x.ro; },
               S: function (x) { return x.ro * x.l / x.R; } } }
      ]},

      { title: 'Heat', icon: '🔥', items: [
        { n: 'Heating and cooling', f: 'Q = c·m·Δt',
          v: [['Q', 'Heat', 'J'], ['c', 'Specific heat capacity', 'J/(kg·K)'],
              ['m', 'Mass', 'kg'], ['dt', 'Temperature change', 'K']],
          s: { Q: function (x) { return x.c * x.m * x.dt; },
               c: function (x) { return x.Q / (x.m * x.dt); },
               m: function (x) { return x.Q / (x.c * x.dt); },
               dt: function (x) { return x.Q / (x.c * x.m); } } },

        { n: 'Melting and crystallization', f: 'Q = λ·m',
          v: [['Q', 'Heat', 'J'], ['L', 'Specific latent heat', 'J/kg'], ['m', 'Mass', 'kg']],
          s: { Q: function (x) { return x.L * x.m; },
               L: function (x) { return x.Q / x.m; },
               m: function (x) { return x.Q / x.L; } } },

        { n: 'Ideal gas law', f: 'p·V = ν·R·T',
          v: [['p', 'Pressure', 'Pa'], ['V', 'Volume', 'm³'], ['nu', 'Amount of substance', 'mol'], ['T', 'Temperature', 'K']],
          s: { p: function (x) { return x.nu * 8.314462618 * x.T / x.V; },
               V: function (x) { return x.nu * 8.314462618 * x.T / x.p; },
               nu: function (x) { return x.p * x.V / (8.314462618 * x.T); },
               T: function (x) { return x.p * x.V / (x.nu * 8.314462618); } } }
      ]},

      { title: 'Oscillations & Waves', icon: '〰️', items: [
        { n: 'Period and frequency', f: 'T = 1 / ν',
          v: [['T', 'Period', 's'], ['nu', 'Frequency', 'Hz']],
          s: { T: function (x) { return 1 / x.nu; },
               nu: function (x) { return 1 / x.T; } } },

        { n: 'Simple pendulum', f: 'T = 2π·√(l/g)',
          v: [['T', 'Period', 's'], ['l', 'String length', 'm'], ['g', 'Gravitational acceleration', 'm/s²', 9.81]],
          s: { T: function (x) { return 2 * Math.PI * Math.sqrt(x.l / x.g); },
               l: function (x) { return x.g * Math.pow(x.T / (2 * Math.PI), 2); } } },

        { n: 'Wavelength', f: 'λ = v / ν',
          v: [['lam', 'Wavelength', 'm'], ['v', 'Wave speed', 'm/s'], ['nu', 'Frequency', 'Hz']],
          s: { lam: function (x) { return x.v / x.nu; },
               v: function (x) { return x.lam * x.nu; },
               nu: function (x) { return x.v / x.lam; } } }
      ]}
    ],

    es: [
      { title: 'Mecánica', icon: '🏃', items: [
        { n: 'Movimiento uniformemente acelerado', f: 'v = v₀ + a·t',
          v: [['v', 'Velocidad final', 'm/s'], ['v0', 'Velocidad inicial', 'm/s'],
              ['a', 'Aceleración', 'm/s²'], ['t', 'Tiempo', 's']],
          s: { v: function (x) { return x.v0 + x.a * x.t; },
               v0: function (x) { return x.v - x.a * x.t; },
               a: function (x) { return (x.v - x.v0) / x.t; },
               t: function (x) { return (x.v - x.v0) / x.a; } } },

        { n: 'Distancia en movimiento uniformemente acelerado', f: 's = v₀·t + a·t²/2',
          v: [['s', 'Distancia', 'm'], ['v0', 'Velocidad inicial', 'm/s'],
              ['a', 'Aceleración', 'm/s²'], ['t', 'Tiempo', 's']],
          s: { s: function (x) { return x.v0 * x.t + x.a * x.t * x.t / 2; },
               v0: function (x) { return (x.s - x.a * x.t * x.t / 2) / x.t; },
               a: function (x) { return 2 * (x.s - x.v0 * x.t) / (x.t * x.t); } } },

        { n: 'Segunda ley de Newton', f: 'F = m·a',
          v: [['F', 'Fuerza', 'N'], ['m', 'Masa', 'kg'], ['a', 'Aceleración', 'm/s²']],
          s: { F: function (x) { return x.m * x.a; },
               m: function (x) { return x.F / x.a; },
               a: function (x) { return x.F / x.m; } } },

        { n: 'Cantidad de movimiento', f: 'p = m·v',
          v: [['p', 'Cantidad de movimiento', 'kg·m/s'], ['m', 'Masa', 'kg'], ['v', 'Velocidad', 'm/s']],
          s: { p: function (x) { return x.m * x.v; },
               m: function (x) { return x.p / x.v; },
               v: function (x) { return x.p / x.m; } } },

        { n: 'Energía cinética', f: 'E = m·v²/2',
          v: [['E', 'Energía', 'J'], ['m', 'Masa', 'kg'], ['v', 'Velocidad', 'm/s']],
          s: { E: function (x) { return x.m * x.v * x.v / 2; },
               m: function (x) { return 2 * x.E / (x.v * x.v); },
               v: function (x) { return Math.sqrt(2 * x.E / x.m); } } },

        { n: 'Energía potencial', f: 'E = m·g·h',
          v: [['E', 'Energía', 'J'], ['m', 'Masa', 'kg'], ['h', 'Altura', 'm'], ['g', 'Aceleración de la gravedad', 'm/s²', 9.81]],
          s: { E: function (x) { return x.m * x.g * x.h; },
               m: function (x) { return x.E / (x.g * x.h); },
               h: function (x) { return x.E / (x.m * x.g); } } },

        { n: 'Trabajo y potencia', f: 'N = A / t',
          v: [['N', 'Potencia', 'W'], ['A', 'Trabajo', 'J'], ['t', 'Tiempo', 's']],
          s: { N: function (x) { return x.A / x.t; },
               A: function (x) { return x.N * x.t; },
               t: function (x) { return x.A / x.N; } } },

        { n: 'Ley de gravitación universal', f: 'F = G·m₁·m₂ / r²',
          v: [['F', 'Fuerza', 'N'], ['m1', 'Masa 1', 'kg'], ['m2', 'Masa 2', 'kg'], ['r', 'Distancia', 'm']],
          s: { F: function (x) { return 6.6743e-11 * x.m1 * x.m2 / (x.r * x.r); },
               m1: function (x) { return x.F * x.r * x.r / (6.6743e-11 * x.m2); },
               m2: function (x) { return x.F * x.r * x.r / (6.6743e-11 * x.m1); },
               r: function (x) { return Math.sqrt(6.6743e-11 * x.m1 * x.m2 / x.F); } } }
      ]},

      { title: 'Presión y densidad', icon: '💧', items: [
        { n: 'Densidad', f: 'ρ = m / V',
          v: [['ro', 'Densidad', 'kg/m³'], ['m', 'Masa', 'kg'], ['V', 'Volumen', 'm³']],
          s: { ro: function (x) { return x.m / x.V; },
               m: function (x) { return x.ro * x.V; },
               V: function (x) { return x.m / x.ro; } } },

        { n: 'Presión', f: 'p = F / S',
          v: [['p', 'Presión', 'Pa'], ['F', 'Fuerza', 'N'], ['S', 'Área', 'm²']],
          s: { p: function (x) { return x.F / x.S; },
               F: function (x) { return x.p * x.S; },
               S: function (x) { return x.F / x.p; } } },

        { n: 'Presión hidrostática', f: 'p = ρ·g·h',
          v: [['p', 'Presión', 'Pa'], ['ro', 'Densidad del fluido', 'kg/m³'],
              ['h', 'Profundidad', 'm'], ['g', 'Aceleración de la gravedad', 'm/s²', 9.81]],
          s: { p: function (x) { return x.ro * x.g * x.h; },
               ro: function (x) { return x.p / (x.g * x.h); },
               h: function (x) { return x.p / (x.ro * x.g); } } },

        { n: 'Empuje de Arquímedes', f: 'F = ρ·g·V',
          v: [['F', 'Fuerza de empuje', 'N'], ['ro', 'Densidad del fluido', 'kg/m³'],
              ['V', 'Volumen del cuerpo', 'm³'], ['g', 'Aceleración de la gravedad', 'm/s²', 9.81]],
          s: { F: function (x) { return x.ro * x.g * x.V; },
               ro: function (x) { return x.F / (x.g * x.V); },
               V: function (x) { return x.F / (x.ro * x.g); } } }
      ]},

      { title: 'Electricidad', icon: '⚡', items: [
        { n: 'Ley de Ohm', f: 'I = U / R',
          v: [['I', 'Intensidad de corriente', 'A'], ['U', 'Tensión', 'V'], ['R', 'Resistencia', 'Ω']],
          s: { I: function (x) { return x.U / x.R; },
               U: function (x) { return x.I * x.R; },
               R: function (x) { return x.U / x.I; } } },

        { n: 'Potencia eléctrica', f: 'P = U·I',
          v: [['P', 'Potencia', 'W'], ['U', 'Tensión', 'V'], ['I', 'Intensidad de corriente', 'A']],
          s: { P: function (x) { return x.U * x.I; },
               U: function (x) { return x.P / x.I; },
               I: function (x) { return x.P / x.U; } } },

        { n: 'Ley de Joule-Lenz', f: 'Q = I²·R·t',
          v: [['Q', 'Calor', 'J'], ['I', 'Intensidad de corriente', 'A'], ['R', 'Resistencia', 'Ω'], ['t', 'Tiempo', 's']],
          s: { Q: function (x) { return x.I * x.I * x.R * x.t; },
               I: function (x) { return Math.sqrt(x.Q / (x.R * x.t)); },
               R: function (x) { return x.Q / (x.I * x.I * x.t); },
               t: function (x) { return x.Q / (x.I * x.I * x.R); } } },

        { n: 'Resistencia de un conductor', f: 'R = ρ·l / S',
          v: [['R', 'Resistencia', 'Ω'], ['ro', 'Resistividad', 'Ω·m'],
              ['l', 'Longitud', 'm'], ['S', 'Área de la sección', 'm²']],
          s: { R: function (x) { return x.ro * x.l / x.S; },
               ro: function (x) { return x.R * x.S / x.l; },
               l: function (x) { return x.R * x.S / x.ro; },
               S: function (x) { return x.ro * x.l / x.R; } } }
      ]},

      { title: 'Calor', icon: '🔥', items: [
        { n: 'Calentamiento y enfriamiento', f: 'Q = c·m·Δt',
          v: [['Q', 'Calor', 'J'], ['c', 'Calor específico', 'J/(kg·K)'],
              ['m', 'Masa', 'kg'], ['dt', 'Variación de temperatura', 'K']],
          s: { Q: function (x) { return x.c * x.m * x.dt; },
               c: function (x) { return x.Q / (x.m * x.dt); },
               m: function (x) { return x.Q / (x.c * x.dt); },
               dt: function (x) { return x.Q / (x.c * x.m); } } },

        { n: 'Fusión y solidificación', f: 'Q = λ·m',
          v: [['Q', 'Calor', 'J'], ['L', 'Calor latente específico', 'J/kg'], ['m', 'Masa', 'kg']],
          s: { Q: function (x) { return x.L * x.m; },
               L: function (x) { return x.Q / x.m; },
               m: function (x) { return x.Q / x.L; } } },

        { n: 'Ecuación de estado del gas ideal', f: 'p·V = ν·R·T',
          v: [['p', 'Presión', 'Pa'], ['V', 'Volumen', 'm³'], ['nu', 'Cantidad de sustancia', 'mol'], ['T', 'Temperatura', 'K']],
          s: { p: function (x) { return x.nu * 8.314462618 * x.T / x.V; },
               V: function (x) { return x.nu * 8.314462618 * x.T / x.p; },
               nu: function (x) { return x.p * x.V / (8.314462618 * x.T); },
               T: function (x) { return x.p * x.V / (x.nu * 8.314462618); } } }
      ]},

      { title: 'Oscilaciones y ondas', icon: '〰️', items: [
        { n: 'Periodo y frecuencia', f: 'T = 1 / ν',
          v: [['T', 'Periodo', 's'], ['nu', 'Frecuencia', 'Hz']],
          s: { T: function (x) { return 1 / x.nu; },
               nu: function (x) { return 1 / x.T; } } },

        { n: 'Péndulo simple', f: 'T = 2π·√(l/g)',
          v: [['T', 'Periodo', 's'], ['l', 'Longitud del hilo', 'm'], ['g', 'Aceleración de la gravedad', 'm/s²', 9.81]],
          s: { T: function (x) { return 2 * Math.PI * Math.sqrt(x.l / x.g); },
               l: function (x) { return x.g * Math.pow(x.T / (2 * Math.PI), 2); } } },

        { n: 'Longitud de onda', f: 'λ = v / ν',
          v: [['lam', 'Longitud de onda', 'm'], ['v', 'Velocidad de la onda', 'm/s'], ['nu', 'Frecuencia', 'Hz']],
          s: { lam: function (x) { return x.v / x.nu; },
               v: function (x) { return x.lam * x.nu; },
               nu: function (x) { return x.v / x.lam; } } }
      ]}
    ],
  };
  var GROUPS = GROUPS_BY_LANG[L_PH] || GROUPS_BY_LANG.ru;

  var constEl  = document.getElementById('ph-constants');
  var formEl   = document.getElementById('ph-formulas');
  var searchEl = document.getElementById('ph-search');
  var toast    = document.getElementById('toast');

  // ---------- таблица констант ----------
  function buildConstants() {
    constEl.innerHTML = CONSTANTS.map(function (c, i) {
      return '<div class="ph-const" data-i="' + i + '">' +
        '<div class="ph-const-top">' +
          '<span class="ph-sym">' + c[1] + '</span>' +
          '<span class="ph-cname">' + c[0] + '</span>' +
          (c[4] ? '<span class="ph-exact" title="' + t_ph('exactTitle') + '">' + t_ph('exact') + '</span>' : '') +
        '</div>' +
        '<div class="ph-val">' + fmt(c[2]) + ' <span class="ph-unit">' + c[3] + '</span></div>' +
        (c[5] ? '<div class="ph-cnote">' + c[5] + '</div>' : '') +
        '</div>';
    }).join('');

    constEl.querySelectorAll('.ph-const').forEach(function (el) {
      el.addEventListener('click', function () {
        var c = CONSTANTS[+el.dataset.i];
        copy(c[1] + ' = ' + c[2] + ' ' + c[3]);
      });
    });
  }

  // 6.6743e-11 → 6,6743·10⁻¹¹ — привычная запись, а не программистская
  function fmt(v) {
    var a = Math.abs(v);
    if (a !== 0 && (a < 1e-3 || a >= 1e6)) {
      var s = v.toExponential();
      var p = s.split('e');
      var mant = p[0].replace('.', t_ph('decSep'));
      return mant + '·10' + sup(p[1]);
    }
    return String(v).replace('.', t_ph('decSep'));
  }

  function sup(exp) {
    var map = { '-': '⁻', '+': '', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
                '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(exp).split('').map(function (ch) { return map[ch] || ch; }).join('');
  }

  // ---------- формулы ----------
  function buildFormulas() {
    formEl.innerHTML = GROUPS.map(function (g, gi) {
      return '<div class="ph-group" data-g="' + gi + '">' +
        '<div class="ph-gtitle"><span>' + g.icon + '</span>' + g.title + '</div>' +
        g.items.map(function (it, ii) {
          return '<div class="ph-card" data-g="' + gi + '" data-i="' + ii + '">' +
            '<div class="ph-fname">' + it.n + '</div>' +
            '<div class="ph-formula">' + it.f + '</div>' +
            '<div class="ph-inputs">' +
              it.v.map(function (v) {
                return '<label class="ph-field">' +
                  '<span>' + v[1] + ', ' + v[2] + '</span>' +
                  '<input type="text" inputmode="decimal" data-k="' + v[0] + '"' +
                  (v[3] !== undefined ? ' value="' + v[3] + '"' : '') + ' placeholder="?">' +
                  '</label>';
              }).join('') +
            '</div>' +
            '<div class="ph-actions">' +
              '<button class="ph-calc" type="button">' + t_ph('calc') + '</button>' +
              '<button class="ph-reset" type="button">' + t_ph('reset') + '</button>' +
              '<span class="ph-msg"></span>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>';
    }).join('');

    formEl.querySelectorAll('.ph-card').forEach(function (card) {
      var it = GROUPS[+card.dataset.g].items[+card.dataset.i];
      card.querySelector('.ph-calc').addEventListener('click', function () { calc(card, it); });
      card.querySelector('.ph-reset').addEventListener('click', function () {
        card.querySelectorAll('input').forEach(function (i) {
          var d = it.v.filter(function (v) { return v[0] === i.dataset.k; })[0];
          i.value = (d && d[3] !== undefined) ? d[3] : '';
          i.classList.remove('is-result');
        });
        card.querySelector('.ph-msg').textContent = '';
      });
      card.querySelectorAll('input').forEach(function (i) {
        i.addEventListener('keydown', function (e) { if (e.key === 'Enter') calc(card, it); });
        i.addEventListener('input', function () { i.classList.remove('is-result'); });
      });
    });
  }

  function calc(card, it) {
    var msg = card.querySelector('.ph-msg');
    var vals = {}, empty = [];
    card.querySelectorAll('input').forEach(function (i) {
      var raw = i.value.trim().replace(',', '.');
      if (raw === '') { empty.push(i.dataset.k); return; }
      var n = Number(raw);
      if (!isFinite(n)) { empty.push(i.dataset.k); return; }
      vals[i.dataset.k] = n;
    });

    if (empty.length === 0) { msg.textContent = t_ph('msgLeaveBlank'); msg.className = 'ph-msg is-warn'; return; }
    if (empty.length > 1) { msg.textContent = t_ph('msgFillAllButOne'); msg.className = 'ph-msg is-warn'; return; }

    var want = empty[0];
    var fn = it.s[want];
    if (!fn) {
      msg.textContent = t_ph('msgNotExpressible');
      msg.className = 'ph-msg is-warn';
      return;
    }

    var res = fn(vals);
    if (!isFinite(res)) {
      msg.textContent = t_ph('msgDivByZero');
      msg.className = 'ph-msg is-warn';
      return;
    }

    var input = card.querySelector('input[data-k="' + want + '"]');
    input.value = round(res);
    input.classList.add('is-result');
    msg.textContent = t_ph('msgDone');
    msg.className = 'ph-msg is-ok';
  }

  // округляем до 6 значащих: длинный хвост из-за плавающей точки только мешает
  function round(v) {
    if (v === 0) return '0';
    var a = Math.abs(v);
    if (a < 1e-4 || a >= 1e7) return v.toExponential(4).replace('e', '·10^');
    return String(parseFloat(v.toPrecision(6)));
  }

  // ---------- поиск ----------
  searchEl.addEventListener('input', function () {
    var q = searchEl.value.trim().toLowerCase();
    var n = 0;
    constEl.querySelectorAll('.ph-const').forEach(function (el) {
      var c = CONSTANTS[+el.dataset.i];
      var on = !q || (c[0] + ' ' + c[1]).toLowerCase().indexOf(q) !== -1;
      el.style.display = on ? '' : 'none';
      if (on) n++;
    });
    formEl.querySelectorAll('.ph-card').forEach(function (card) {
      var it = GROUPS[+card.dataset.g].items[+card.dataset.i];
      var hay = (it.n + ' ' + it.f + ' ' + it.v.map(function (v) { return v[1]; }).join(' ')).toLowerCase();
      card.style.display = (!q || hay.indexOf(q) !== -1) ? '' : 'none';
    });
    formEl.querySelectorAll('.ph-group').forEach(function (g) {
      var any = [].slice.call(g.querySelectorAll('.ph-card')).some(function (c) { return c.style.display !== 'none'; });
      g.style.display = any ? '' : 'none';
    });
  });

  // ---------- утилиты ----------
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(t_ph('copiedPrefix') + text); },
                                               function () { showToast(t_ph('copyFailed')); });
    }
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  buildConstants();
  buildFormulas();
})();
