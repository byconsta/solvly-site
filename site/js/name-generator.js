// Генератор ФИО / Random Name Generator / Generador de nombres
// Один скрипт для ru, en и es: язык берётся из SOLVLY_LANG.
// Всё считается в браузере, данные ниже — списки частых имён и фамилий.

const SOLVLY_NAMEGEN = (function () {
'use strict';
const L_NG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_NG = {
  ru: {
    copied: 'Скопировано!', allCopied: 'Весь список скопирован!', nothing: 'Сначала сгенерируйте список',
    copyTitle: 'Копировать', male: 'мужской', female: 'женский',
  },
  en: {
    copied: 'Copied!', allCopied: 'Whole list copied!', nothing: 'Generate a list first',
    copyTitle: 'Copy', male: 'male', female: 'female',
  },
  es: {
    copied: '¡Copiado!', allCopied: '¡Lista completa copiada!', nothing: 'Genera una lista primero',
    copyTitle: 'Copiar', male: 'masculino', female: 'femenino',
  },
    uk: {
    copied: 'Скопійовано!', allCopied: 'Увесь список скопійовано!', nothing: 'Спочатку згенеруйте список',
    copyTitle: 'Копіювати', male: 'чоловіча', female: 'жіноча',
  },
};
function t_ng(k) { const d = T_NG[L_NG] || T_NG.ru; return d[k] !== undefined ? d[k] : T_NG.ru[k]; }

// ============================================================
// Данные
// ============================================================
const w = (s) => s.split(/\s+/).filter(Boolean);

const NG_DATA = {
  ru: {
    maleFirst: w(`Александр Алексей Андрей Антон Аркадий Арсений Артём Артур Богдан Борис Вадим Валентин Валерий Василий
      Виктор Виталий Владимир Владислав Вячеслав Геннадий Георгий Глеб Григорий Даниил Денис Дмитрий Евгений Егор Иван
      Игнат Игорь Илья Кирилл Константин Лев Леонид Максим Марк Матвей Михаил Никита Николай Олег Павел Пётр Роман Руслан
      Святослав Семён Сергей Станислав Степан Тимофей Тимур Фёдор Филипп Эдуард Юрий Яков Ярослав Анатолий Вениамин
      Всеволод Захар Платон Назар Макар Мирон Давид Демид Елисей Ефим Герман Ростислав Тихон Трофим Эмиль Ян Леон Рустам
      Ринат Дамир Артемий`),
    femaleFirst: w(`Анастасия Анна Валентина Валерия Варвара Вера Вероника Виктория Галина Дарья Диана Ева Евгения Екатерина
      Елена Елизавета Жанна Зоя Инна Ирина Кира Кристина Ксения Лариса Лидия Любовь Людмила Маргарита Марина Мария Милана
      Надежда Наталья Нина Оксана Олеся Ольга Полина Раиса Регина Светлана София Софья Таисия Тамара Татьяна Ульяна Юлия
      Яна Алёна Алина Алиса Александра Алла Анжела Антонина Арина Белла Василиса Глафира Дина Злата Карина Клавдия Лилия
      Майя Нелли Рената Серафима Эльвира Эмма Юлиана Ангелина Агата Амина Вита Влада Евдокия Лада Мирослава Снежана`),
    // Базовые мужские фамилии. Женская форма строится по правилам (см. ruFemaleSurname).
    surnames: w(`Иванов Смирнов Кузнецов Попов Васильев Петров Соколов Михайлов Новиков Фёдоров Морозов Волков Алексеев
      Лебедев Семёнов Егоров Павлов Козлов Степанов Николаев Орлов Андреев Макаров Никитин Захаров Зайцев Соловьёв Борисов
      Яковлев Григорьев Романов Воробьёв Сергеев Кузьмин Фролов Александров Дмитриев Королёв Гусев Киселёв Ильин Максимов
      Поляков Сорокин Виноградов Ковалёв Белов Медведев Антонов Тарасов Жуков Баранов Филиппов Комаров Давыдов Беляев
      Герасимов Богданов Осипов Сидоров Матвеев Титов Марков Миронов Крылов Куликов Карпов Власов Мельников Денисов
      Гаврилов Тихонов Казаков Афанасьев Данилов Савельев Тимофеев Фомин Чернов Абрамов Мартынов Ефимов Щербаков Назаров
      Калинин Исаев Чернышёв Быков Маслов Родионов Коновалов Лазарев Воронин Климов Филатов Пономарёв Голубев Кудрявцев
      Прохоров Наумов Потапов Журавлёв Овчинников Трофимов Леонов Соболев Ермаков Колесников Гончаров Емельянов Никифоров
      Грачёв Котов Гришин Ефремов Архипов Громов Кириллов Малышев Панов Моисеев Румянцев Акимов Кондратьев Бирюков
      Горбунов Анисимов Еремин Тихомиров Галкин Лукьянов Михеев Скворцов Юдин Белоусов Нестеров Симонов Прокофьев
      Харитонов Князев Цветков Левин Митрофанов Воронов Аксёнов Мальцев Логинов Горшков Савин Краснов Майоров Демидов
      Елисеев Рожков Сазонов Ковальский Новицкий Островский Левицкий Красовский Вишневский Заболоцкий Добровольский
      Успенский Покровский Шевченко Бондаренко Ткаченко Коваленко Кравченко Савченко Лысенко Мельник Петренко Руденко
      Клименко Черных Седых Долгих Толстой`),
  },
  en: {
    maleFirst: w(`James John Robert Michael William David Richard Joseph Thomas Charles Christopher Daniel Matthew Anthony
      Mark Donald Steven Paul Andrew Joshua Kenneth Kevin Brian George Timothy Ronald Edward Jason Jeffrey Ryan Jacob Gary
      Nicholas Eric Jonathan Stephen Larry Justin Scott Brandon Benjamin Samuel Gregory Alexander Patrick Frank Raymond Jack
      Dennis Jerry Tyler Aaron Henry Adam Douglas Nathan Peter Zachary Kyle Walter Harold Jeremy Ethan Carl Keith Roger
      Gerald Christian Terry Sean Arthur Austin Noah Lawrence Jesse Joe Bryan Billy Jordan Albert Dylan Bruce Willie
      Gabriel Alan Logan Wayne Ralph Roy Eugene Randy Vincent Russell Elijah Louis Bobby Philip Johnny Oliver Harry Liam
      Mason Lucas Owen Leo Oscar Charlie Theodore Finn`),
    femaleFirst: w(`Mary Patricia Jennifer Linda Elizabeth Barbara Susan Jessica Sarah Karen Lisa Nancy Betty Sandra Margaret
      Ashley Kimberly Emily Donna Michelle Carol Amanda Melissa Deborah Stephanie Dorothy Rebecca Sharon Laura Cynthia Amy
      Kathleen Angela Shirley Brenda Emma Anna Pamela Nicole Samantha Katherine Christine Helen Debra Rachel Carolyn Janet
      Maria Catherine Heather Diane Olivia Julie Joyce Victoria Ruth Virginia Lauren Kelly Christina Joan Evelyn Judith
      Andrea Hannah Megan Cheryl Jacqueline Martha Madison Teresa Gloria Sara Janice Ann Kathryn Abigail Sophia Frances
      Jean Alice Judy Isabella Julia Grace Amber Denise Danielle Marilyn Beverly Charlotte Natalie Theresa Diana Brittany
      Doris Kayla Alexis Lori Lily Chloe Ella Amelia Ava Mia Harper`),
    surnames: w(`Smith Johnson Williams Brown Jones Garcia Miller Davis Rodriguez Martinez Hernandez Lopez Gonzalez Wilson
      Anderson Thomas Taylor Moore Jackson Martin Lee Perez Thompson White Harris Sanchez Clark Ramirez Lewis Robinson
      Walker Young Allen King Wright Scott Torres Nguyen Hill Flores Green Adams Nelson Baker Hall Rivera Campbell Mitchell
      Carter Roberts Gomez Phillips Evans Turner Diaz Parker Cruz Edwards Collins Reyes Stewart Morris Morales Murphy Cook
      Rogers Gutierrez Ortiz Morgan Cooper Peterson Bailey Reed Kelly Howard Ramos Kim Cox Ward Richardson Watson Brooks
      Chavez Wood James Bennett Gray Mendoza Ruiz Hughes Price Alvarez Castillo Sanders Patel Myers Long Ross Foster
      Jimenez Powell Jenkins Perry Russell Sullivan Bell Coleman Butler Henderson Barnes Fisher Vasquez Simmons Graham
      Murray Ford Hamilton Wallace Woods Cole West Jordan Owens Reynolds Ellis Harrison Gibson McDonald Marshall Ortega
      Hayes Kennedy Webb Tucker Hunter Hicks Crawford Henry Boyd Mason Stone Warren Dixon Burns Black Fox Rose Hart Knight
      Spencer Berry Lawson Grant Holmes Chapman Wells Hudson Palmer Shaw Bishop Pearson Fleming Cunningham Walsh O'Brien`),
  },
  es: {
    // Испания
    maleFirstES: [
      ...w(`Antonio José Manuel Francisco David Juan Javier Daniel Carlos Jesús Alejandro Miguel Rafael Pedro Ángel Pablo
        Sergio Fernando Jorge Luis Alberto Álvaro Adrián Diego Raúl Iván Rubén Óscar Enrique Víctor Ramón Andrés Joaquín
        Santiago Mario Eduardo Roberto Marcos Vicente Ignacio Hugo Gonzalo Martín Mateo Lucas Nicolás Samuel Guillermo
        Julián Cristian Ricardo Salvador Emilio Gabriel Tomás Rodrigo Alfonso Félix Gregorio Domingo Bruno Leonardo Ismael
        Isaac Aitor Iker Unai Jaime Marc Pol Xavier`),
      'José Antonio', 'José Luis', 'José Manuel', 'Juan Carlos', 'Francisco Javier', 'Juan José', 'Miguel Ángel',
      'Luis Miguel', 'José María', 'Jesús Manuel', 'Juan Antonio', 'Pedro José',
    ],
    femaleFirstES: [
      ...w(`María Carmen Ana Isabel Laura Cristina Marta Lucía Elena Paula Sara Raquel Rosa Pilar Dolores Teresa Patricia
        Sandra Silvia Beatriz Andrea Rocío Mercedes Julia Irene Alba Sonia Nuria Eva Inés Natalia Claudia Carolina Verónica
        Lorena Mónica Ángela Alicia Clara Sofía Emma Valeria Daniela Valentina Camila Martina Carla Noelia Susana Yolanda
        Esther Amparo Concepción Gloria Blanca Lidia Olga Marina Celia Victoria Adriana Fátima Miriam Ainhoa Leire Itziar
        Montserrat Mireia`),
      'María Carmen', 'María José', 'María Dolores', 'María Pilar', 'María Teresa', 'Ana María', 'María Ángeles',
      'María Luisa', 'María Isabel', 'Ana Isabel',
    ],
    surnamesES: w(`García Rodríguez González Fernández López Martínez Sánchez Pérez Gómez Martín Jiménez Ruiz Hernández Díaz
      Moreno Muñoz Álvarez Romero Alonso Gutiérrez Navarro Torres Domínguez Vázquez Ramos Gil Ramírez Serrano Blanco Molina
      Morales Suárez Ortega Delgado Castro Ortiz Rubio Marín Sanz Núñez Iglesias Medina Garrido Cortés Castillo Santos
      Lozano Guerrero Cano Prieto Méndez Cruz Calvo Gallego Vidal León Márquez Herrera Peña Flores Cabrera Campos Vega
      Fuentes Carrasco Díez Caballero Reyes Nieto Aguilar Pascual Santana Herrero Montero Lorenzo Hidalgo Giménez Ibáñez
      Ferrer Durán Santiago Benítez Mora Vicente Vargas Arias Carmona Crespo Román Pastor Soto Sáez Velasco Moya Soler
      Parra Esteban Bravo Gallardo Rojas`),
    // Мексика
    maleFirstMX: [
      ...w(`José Juan Luis Miguel Carlos Jorge Francisco Jesús Alejandro Pedro Ricardo Roberto Fernando Manuel Eduardo Javier
        Raúl Rafael Arturo Héctor Óscar Sergio Daniel Mario Gerardo Armando Ernesto Alfredo Rodrigo Diego Emiliano Santiago
        Mateo Leonardo Ángel Cuauhtémoc Ismael Gustavo Salvador Enrique Víctor Iván Andrés Guillermo Rubén Abraham Lorenzo`),
      'Marco Antonio', 'José Luis', 'Juan Carlos', 'Luis Ángel', 'Juan Pablo', 'Miguel Ángel', 'José Manuel',
    ],
    femaleFirstMX: [
      ...w(`María Guadalupe Juana Margarita Verónica Leticia Patricia Rosa Martha Francisca Elizabeth Gabriela Alejandra
        Fernanda Ximena Valeria Daniela Mariana Paola Karla Claudia Adriana Lucía Sofía Camila Regina Renata Isabella
        Jimena Andrea Diana Ana Laura Carmen Teresa Silvia Mónica Angélica Lourdes Araceli Yolanda Esmeralda Itzel
        Citlali Montserrat`),
      'María Fernanda', 'María Guadalupe', 'Ana Laura', 'Ana Sofía', 'María José', 'María del Carmen',
    ],
    surnamesMX: w(`Hernández García Martínez López González Pérez Rodríguez Sánchez Ramírez Cruz Flores Gómez Morales Vázquez
      Reyes Jiménez Torres Díaz Gutiérrez Ruiz Mendoza Aguilar Ortiz Moreno Castillo Romero Álvarez Chávez Rivera Juárez
      Ramos Méndez Domínguez Herrera Medina Castro Vargas Guzmán Velázquez Muñoz Rojas Ávila Salazar Ríos Cervantes
      Aguirre Contreras Valdez Rangel Zamora Padilla Maldonado Salinas Orozco Ochoa Escobar Estrada Villanueva
      Cisneros Sandoval Navarro Fuentes Carrillo Pacheco Delgado Soto Campos Luna Mejía Cortés Santiago Guerrero Trejo`),
  },
    uk: {
    maleFirst: w(`Олександр Андрій Артем Богдан Борис Вадим Валентин Валерій Василь Віктор Віталій Володимир Владислав В’ячеслав Геннадій Георгій Гліб Григорій Данило Денис Дмитро Євген Єгор Іван Ігор Ілля Кирило Костянтин Лев Леонід Максим Марко Матвій Михайло Микита Микола Олег Олексій Павло Петро Роман Руслан Святослав Семен Сергій Станіслав Степан Тарас Тимофій Тимур Федір Філіп Едуард Юрій Ярослав Анатолій Всеволод Захар Назар Макар Мирон Давид Остап Орест Мирослав Зіновій Богуслав Устим Олесь Левко Ростислав Тихон Трохим Ян Леон Артур`),
    femaleFirst: w(`Анастасія Анна Валентина Валерія Варвара Віра Вероніка Вікторія Галина Дарина Діана Єва Євгенія Катерина Олена Єлизавета Жанна Зоя Інна Ірина Кіра Христина Ксенія Лариса Лідія Любов Людмила Маргарита Марина Марія Мілана Надія Наталія Ніна Оксана Олеся Ольга Поліна Раїса Регіна Світлана Софія Таїсія Тамара Тетяна Уляна Юлія Яна Альона Аліна Аліса Олександра Алла Анжела Антоніна Арина Белла Василина Злата Карина Лілія Майя Рената Емма Ангеліна Віта Влада Мирослава Соломія Устина Богдана Іванна Меланія Ярослава Леся Дана Ірма Марта Оляна`),
    // Базовые мужские фамилии. Женская форма строится по правилам (см. ruFemaleSurname).
    surnames: w(`Шевченко Бондаренко Ткаченко Коваленко Кравченко Бойко Мельник Коваль Шевчук Ковальчук Кравчук Олійник Поліщук Бондар Ткачук Мороз Марченко Лисенко Руденко Савченко Петренко Клименко Гриценко Мельниченко Павленко Харченко Іваненко Тимошенко Гончаренко Гавриленко Давиденко Пономаренко Левченко Онищенко Романенко Кузьменко Сидоренко Яковенко Карпенко Литвиненко Захарченко Мазур Гнатюк Левицький Мельничук Романюк Островський Сікорський Грушевський Лисицький Гладкий Білий Мартинюк Паламарчук Козак Стельмах Приходько Чорновіл Федоренко Овчаренко Боднар Король Кушнір Гаврилюк Назаренко Тарасенко Василенко Зінченко Семененко Мартиненко Науменко Прокопенко Андрієнко Демченко Дорошенко Єрмоленко Журавель Саєнко Собко Кириленко Гнатенко Малиновський Чернявський Вишневський Лук’яненко Мирошниченко Пилипенко Калиниченко Дячук Сидорчук Максимчук Сав’юк Гребенюк Мисник Гайдук Лозинський Яценко Борисенко Бабенко Бережний Кіт Лещенко Гуменюк Ничипорук Кучер Швець Гоголь Колісник Підгорний Остапчук Верховинець Дідух Рибак Жук Голуб Вовк Лебідь Орел Соловей Ластівка Лісовий Нечай Мирний Правдивий Гордієнко`),
  },
};

// ============================================================
// Случайность (без смещения)
// ============================================================
function rndInt(n) {
  if (n <= 1) return 0;
  const lim = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= lim);
  return buf[0] % n;
}
function pick(arr) { return arr[rndInt(arr.length)]; }

// ============================================================
// Русский: отчества и женские формы фамилий
// ============================================================
const RU_PATR_EXC = {
  'Пётр': 'Петрович', 'Павел': 'Павлович', 'Лев': 'Львович', 'Яков': 'Яковлевич', 'Михаил': 'Михайлович',
  'Илья': 'Ильич', 'Никита': 'Никитич', 'Эмиль': 'Эмильевич', 'Дмитрий': 'Дмитриевич', 'Георгий': 'Георгиевич',
};
function ruPatronymicMale(name) {
  if (RU_PATR_EXC[name]) return RU_PATR_EXC[name];
  if (/ий$/.test(name)) return name.slice(0, -2) + 'ьевич';   // Василий → Васильевич, Юрий → Юрьевич
  if (/ей$/.test(name)) return name.slice(0, -2) + 'еевич';    // Сергей → Сергеевич
  if (/ай$/.test(name)) return name.slice(0, -1) + 'евич';     // Николай → Николаевич
  if (/ь$/.test(name))  return name.slice(0, -1) + 'евич';     // Игорь → Игоревич, Эмиль → Эмильевич
  return name + 'ович';                                        // Иван → Иванович
}
function ruPatronymicFemale(male) {
  if (male === 'Ильич') return 'Ильинична';
  if (/вич$/.test(male)) return male.slice(0, -3) + 'вна';
  if (/ич$/.test(male)) return male + 'на';
  return male + 'на';
}
function ruFemaleSurname(s) {
  if (/(ов|ев|ёв|ин|ын)$/.test(s)) return s + 'а';
  if (/ский$/.test(s)) return s.slice(0, -2) + 'ая';
  if (/цкий$/.test(s)) return s.slice(0, -2) + 'ая';
  if (/(ой|ый)$/.test(s)) return s.slice(0, -2) + 'ая';
  return s; // Шевченко, Черных, Мельник — не склоняются
}

// ============================================================
// Український: по батькові та жіночі форми прізвищ
// ============================================================
const UK_PATR_EXC = {
  'Григорій': 'Григорович', 'Лев': 'Львович', 'Ілля': 'Ілліч', 'Микола': 'Миколайович', 'Микита': 'Микитович',
  'Олекса': 'Олексійович', 'Сава': 'Савич', 'Кузьма': 'Кузьмич', 'Лука': 'Лукич', 'Хома': 'Хомич',
};
function ukPatronymicMale(name) {
  if (UK_PATR_EXC[name]) return UK_PATR_EXC[name];
  if (/о$/.test(name)) return name.slice(0, -1) + 'ович';   // Дмитро → Дмитрович, Михайло → Михайлович
  return name + 'ович';                                      // Іван → Іванович, Андрій → Андрійович, Василь → Васильович
}
function ukPatronymicFemale(male) {
  if (male === 'Ілліч') return 'Іллівна';
  if (/ович$/.test(male)) {
    const b = male.slice(0, -4);                              // Андрій → Андрі + ївна, Миколай → Микола + ївна
    if (/й$/.test(b)) return b.slice(0, -1) + 'ївна';
    if (/ь$/.test(b)) return b.slice(0, -1) + 'івна';
    return b + 'івна';
  }
  if (/ич$/.test(male)) return male.slice(0, -2) + 'ична';  // Кузьмич → Кузьмінічна (рідкісний випадок)
  return male + 'на';
}
function ukFemaleSurname(s) {
  if (/(ов|ев|єв|ін|їн)$/.test(s)) return s + 'а';
  if (/ий$/.test(s)) return s.slice(0, -2) + 'а';           // Левицький → Левицька, Білий → Біла
  return s; // Шевченко, Мельник, Коваль, Ткачук — не змінюються
}

// ============================================================
// Сборка записи
// ============================================================
function makeRecord(lang, gender, country) {
  if (gender === 'any') gender = rndInt(2) ? 'female' : 'male';
  const D = NG_DATA[lang];
  if (lang === 'ru' || lang === 'uk') {
    const male = gender === 'male';
    const first = pick(male ? D.maleFirst : D.femaleFirst);
    const base = pick(D.maleFirst);
    const pm = lang === 'uk' ? ukPatronymicMale(base) : ruPatronymicMale(base);
    const last = pick(D.surnames);
    return {
      gender,
      last_name: male ? last : (lang === 'uk' ? ukFemaleSurname(last) : ruFemaleSurname(last)),
      first_name: first,
      patronymic: male ? pm : (lang === 'uk' ? ukPatronymicFemale(pm) : ruPatronymicFemale(pm)),
    };
  }
  if (lang === 'en') {
    const pool = gender === 'male' ? D.maleFirst : D.femaleFirst;
    const first = pick(pool);
    let middle = pick(pool);
    while (middle === first) middle = pick(pool);
    return { gender, first_name: first, middle_name: middle, last_name: pick(D.surnames) };
  }
  // es
  const c = (country === 'es' || country === 'mx') ? country : (rndInt(2) ? 'es' : 'mx');
  const firsts = c === 'es' ? (gender === 'male' ? D.maleFirstES : D.femaleFirstES)
                            : (gender === 'male' ? D.maleFirstMX : D.femaleFirstMX);
  const surnames = c === 'es' ? D.surnamesES : D.surnamesMX;
  const a1 = pick(surnames);
  let a2 = pick(surnames);
  while (a2 === a1) a2 = pick(surnames);
  return { gender, first_name: pick(firsts), last_name: a1, last_name_2: a2 };
}

function initial(s) { return s ? s.charAt(0).toUpperCase() + '.' : ''; }

function formatRecord(r, lang, fmt) {
  if (lang === 'ru' || lang === 'uk') {
    switch (fmt) {
      case 'fi':       return `${r.last_name} ${r.first_name}`;
      case 'if':       return `${r.first_name} ${r.last_name}`;
      case 'initials': return `${r.last_name} ${initial(r.first_name)} ${initial(r.patronymic)}`;
      case 'initials2':return `${initial(r.first_name)} ${initial(r.patronymic)} ${r.last_name}`;
      case 'ifo':      return `${r.first_name} ${r.patronymic} ${r.last_name}`;
      default:         return `${r.last_name} ${r.first_name} ${r.patronymic}`;
    }
  }
  if (lang === 'en') {
    switch (fmt) {
      case 'first_middle_last': return `${r.first_name} ${r.middle_name} ${r.last_name}`;
      case 'first_mi_last':     return `${r.first_name} ${initial(r.middle_name)} ${r.last_name}`;
      case 'last_first':        return `${r.last_name}, ${r.first_name}`;
      case 'initial_last':      return `${initial(r.first_name)} ${r.last_name}`;
      default:                  return `${r.first_name} ${r.last_name}`;
    }
  }
  switch (fmt) {
    case 'n_a1':     return `${r.first_name} ${r.last_name}`;
    case 'a1_a2_n':  return `${r.last_name} ${r.last_name_2}, ${r.first_name}`;
    case 'initial':  return `${initial(r.first_name)} ${r.last_name} ${r.last_name_2}`;
    default:         return `${r.first_name} ${r.last_name} ${r.last_name_2}`;
  }
}

// Табличный вид записи для CSV/JSON
function toExport(r, lang, full) {
  if (lang === 'ru' || lang === 'uk') return { last_name: r.last_name, first_name: r.first_name, patronymic: r.patronymic, gender: r.gender, full_name: full };
  if (lang === 'en') return { first_name: r.first_name, middle_name: r.middle_name, last_name: r.last_name, gender: r.gender, full_name: full };
  return { first_name: r.first_name, last_name: r.last_name, last_name_2: r.last_name_2, gender: r.gender, full_name: full };
}

// ============================================================
// Интерфейс (работает только на странице с генератором)
// ============================================================
(function init() {
  if (typeof document === 'undefined') return;
  const listEl = document.getElementById('ng-list');
  if (!listEl) return; // подключён как библиотека (тесты)

  const toast = document.getElementById('toast');
  const fmtEl = document.getElementById('ng-format');
  const cntEl = document.getElementById('ng-count');
  const cntrEl = document.getElementById('ng-country');
  const oneLineEl = document.getElementById('ng-oneline');
  let gender = 'any';
  let current = []; // [{rec, full}]

  function showToast(msg) {
    toast.textContent = msg; toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  }
  function copy(text, msg) {
    const done = () => showToast(msg);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
    else done();
  }
  function esc(s) { return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function render() {
    listEl.innerHTML = '';
    current.forEach(({ full }) => {
      const row = document.createElement('div');
      row.className = 'pwd-bulk-row';
      row.innerHTML = `<span class="pwd-bulk-text ng-name">${esc(full)}</span>` +
        `<button class="pwd-icon-btn" title="${t_ng('copyTitle')}" data-full="${esc(full)}">⎘</button>`;
      listEl.appendChild(row);
    });
    listEl.querySelectorAll('.pwd-icon-btn').forEach((b) => {
      b.addEventListener('click', () => copy(b.dataset.full, t_ng('copied')));
    });
  }

  function generate() {
    const n = Math.max(1, Math.min(100, +cntEl.value || 10));
    const fmt = fmtEl.value;
    const country = cntrEl ? cntrEl.value : 'any';
    const seen = new Set();
    current = [];
    let guard = 0;
    while (current.length < n && guard++ < n * 20) {
      const rec = makeRecord(L_NG, gender, country);
      const full = formatRecord(rec, L_NG, fmt);
      if (seen.has(full)) continue;
      seen.add(full);
      current.push({ rec, full });
    }
    render();
  }

  function joined() {
    const names = current.map((c) => c.full);
    return oneLineEl && oneLineEl.checked ? names.join(', ') : names.join('\n');
  }

  function download(name, mime, text, bom) {
    const blob = new Blob([(bom ? '﻿' : '') + text], { type: mime + ';charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function csvCell(v) { v = String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }

  document.querySelectorAll('[data-gender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-gender]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      gender = btn.dataset.gender;
      generate();
    });
  });
  [fmtEl, cntEl, cntrEl].forEach((el) => { if (el) el.addEventListener('change', generate); });
  if (oneLineEl) oneLineEl.addEventListener('change', () => {});
  document.getElementById('ng-generate').addEventListener('click', generate);

  document.getElementById('ng-copy').addEventListener('click', () => {
    if (!current.length) { showToast(t_ng('nothing')); return; }
    copy(joined(), t_ng('allCopied'));
  });
  document.getElementById('ng-txt').addEventListener('click', () => {
    if (!current.length) { showToast(t_ng('nothing')); return; }
    download('names.txt', 'text/plain', current.map((c) => c.full).join('\n'));
  });
  document.getElementById('ng-csv').addEventListener('click', () => {
    if (!current.length) { showToast(t_ng('nothing')); return; }
    const rows = current.map((c) => toExport(c.rec, L_NG, c.full));
    const cols = Object.keys(rows[0]);
    const text = [cols.join(',')].concat(rows.map((r) => cols.map((k) => csvCell(r[k])).join(','))).join('\r\n');
    download('names.csv', 'text/csv', text, true);
  });
  document.getElementById('ng-json').addEventListener('click', () => {
    if (!current.length) { showToast(t_ng('nothing')); return; }
    download('names.json', 'application/json', JSON.stringify(current.map((c) => toExport(c.rec, L_NG, c.full)), null, 2));
  });

  generate();
})();


return { NG_DATA, makeRecord, formatRecord, ruPatronymicMale, ruPatronymicFemale, ruFemaleSurname };
})();

// Для тестов в Node
if (typeof module !== 'undefined') module.exports = SOLVLY_NAMEGEN;
