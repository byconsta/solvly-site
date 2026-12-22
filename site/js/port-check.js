(function () {
  'use strict';

  var L_PC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_PC = {
    ru: {
      enterHost: 'Укажите хост или IP',
      enterPort: 'Укажите порт',
      checking: 'Проверяю…',
      checkBtn: 'Проверить',
      connectingTo: (host, port) => 'Подключаюсь к ' + host + ':' + port + '…',
      checkError: 'Ошибка проверки',
      checkFailedRetry: '⚠️ Не удалось выполнить проверку. Попробуйте позже.',
      open: '● Открыт',
      closed: '● Закрыт',
      labelIp: 'IP-адрес',
      labelService: 'Сервис',
      labelResponseTime: 'Время отклика',
      msUnit: 'мс',
      bannerLabel: 'Ответ службы',
      hintOpen: 'Служба принимает соединения из интернета.',
      hintRefused: 'Сервер доступен, но на этом порту никто не слушает — служба не запущена или слушает только локальный адрес.',
      hintTimeout: 'Ответа нет: скорее всего пакеты отбрасывает фаервол. Проверьте правила на сервере и в панели хостинга.',
      useBtn: 'Проверить',
      searchEmpty: 'Ничего не найдено',
      ports: {
        20: 'Канал передачи данных FTP. Сам файл идёт здесь, а команды — по порту 21.',
        21: 'Передача файлов. Устаревший протокол: пароль идёт открытым текстом, безопаснее SFTP по порту 22.',
        22: 'Защищённый вход в консоль сервера и передача файлов. Основной рабочий порт администратора.',
        23: 'Удалённая консоль без шифрования. Небезопасен, в современных системах отключают.',
        25: 'Отправка почты между серверами. Часто блокируется провайдерами для борьбы со спамом.',
        53: 'Преобразование доменных имён в IP-адреса. Работает в основном по UDP.',
        80: 'Веб-сайт без шифрования. Сегодня обычно только перенаправляет на HTTPS.',
        110: 'Получение почты со скачиванием на устройство. Устаревает в пользу IMAP.',
        143: 'Получение почты с хранением на сервере. Позволяет читать ящик с нескольких устройств.',
        194: 'Текстовые чаты по протоколу IRC.',
        389: 'Служба каталогов: единая база пользователей организации.',
        443: 'Веб-сайт с шифрованием. Основной порт современного интернета.',
        465: 'Отправка почты с шифрованием от начала соединения.',
        587: 'Отправка почты почтовым клиентом. Рекомендуемый порт для писем от пользователя.',
        636: 'Служба каталогов LDAP с шифрованием.',
        993: 'Получение почты по IMAP с шифрованием. Стандарт для почтовых клиентов.',
        995: 'Получение почты по POP3 с шифрованием.',
        1194: 'VPN-туннель. Обычно работает по UDP.',
        1433: 'База данных Microsoft SQL Server. Наружу открывать не следует.',
        1521: 'База данных Oracle. Наружу открывать не следует.',
        2049: 'Сетевая файловая система в Unix-средах.',
        2082: 'Панель управления хостингом без шифрования.',
        2083: 'Панель управления хостингом с шифрованием. Обычный способ входа в cPanel.',
        2086: 'Панель администратора сервера WHM без шифрования.',
        2087: 'Панель администратора сервера WHM с шифрованием.',
        2095: 'Веб-интерфейс почты на хостинге cPanel.',
        2096: 'Веб-интерфейс почты cPanel с шифрованием.',
        3000: 'Порт разработки по умолчанию для Node.js, Grafana и многих фреймворков.',
        3128: 'Прокси-сервер Squid.',
        3306: 'База данных MySQL и MariaDB. Наружу открывать опасно — только localhost или VPN.',
        3389: 'Удалённый рабочий стол Windows. Частая цель атак, наружу лучше не открывать.',
        5060: 'IP-телефония: установка звонков.',
        5432: 'База данных PostgreSQL. Наружу открывать не следует.',
        5900: 'Удалённый рабочий стол VNC. Без VPN небезопасен.',
        6379: 'Кеш и хранилище Redis. По умолчанию без пароля — наружу открывать нельзя.',
        8000: 'Альтернативный веб-порт, часто у dev-серверов Python.',
        8080: 'Альтернативный веб-порт. Часто за ним стоит приложение позади прокси.',
        8443: 'Альтернативный порт HTTPS, панели управления и приложения.',
        8888: 'Альтернативный веб-порт, часто Jupyter и различные панели.',
        9000: 'Обработчик PHP, а также порт Portainer и SonarQube.',
        9200: 'Поисковый движок Elasticsearch. Наружу открывать нельзя.',
        11211: 'Кеш Memcached. Наружу открывать нельзя — используется в DDoS-усилении.',
        27017: 'База данных MongoDB. Наружу открывать не следует.',
      },
      groups: { web: 'Веб', mail: 'Почта', db: 'Базы данных', remote: 'Удалённый доступ', other: 'Прочее' },
    },
    en: {
      enterHost: 'Enter a host or IP',
      enterPort: 'Enter a port',
      checking: 'Checking…',
      checkBtn: 'Check',
      connectingTo: (host, port) => 'Connecting to ' + host + ':' + port + '…',
      checkError: 'Check error',
      checkFailedRetry: '⚠️ Could not complete the check. Try again later.',
      open: '● Open',
      closed: '● Closed',
      labelIp: 'IP address',
      labelService: 'Service',
      labelResponseTime: 'Response time',
      msUnit: 'ms',
      bannerLabel: 'Service response',
      hintOpen: 'The service is accepting connections from the internet.',
      hintRefused: "The server is reachable, but nothing is listening on this port — the service isn't running, or it's only listening on a local address.",
      hintTimeout: "No response: packets are most likely being dropped by a firewall. Check the rules on the server and in the hosting or cloud panel.",
      useBtn: 'Check',
      searchEmpty: 'Nothing found',
      ports: {
        20: "The FTP data channel. The actual file goes here, while commands go over port 21.",
        21: "File transfer. A legacy protocol: the password is sent in plain text — SFTP on port 22 is safer.",
        22: "Secure server console access and file transfer. The admin's main working port.",
        23: "A remote console without encryption. Insecure, disabled in modern systems.",
        25: "Sending mail between servers. Often blocked by providers to fight spam.",
        53: "Resolves domain names to IP addresses. Mostly runs over UDP.",
        80: "An unencrypted website. Today usually just redirects to HTTPS.",
        110: "Fetching mail by downloading it to the device. Being phased out in favor of IMAP.",
        143: "Fetching mail while keeping it stored on the server. Lets you read the mailbox from several devices.",
        194: "Text chat over the IRC protocol.",
        389: "A directory service: a shared database of an organization's users.",
        443: "An encrypted website. The main port of the modern internet.",
        465: "Sending mail with encryption from the start of the connection.",
        587: "Sending mail from a mail client. The recommended port for user-submitted mail.",
        636: "The LDAP directory service with encryption.",
        993: "Fetching mail over IMAP with encryption. The standard for mail clients.",
        995: "Fetching mail over POP3 with encryption.",
        1194: "A VPN tunnel. Usually runs over UDP.",
        1433: "The Microsoft SQL Server database. Shouldn't be exposed to the internet.",
        1521: "The Oracle database. Shouldn't be exposed to the internet.",
        2049: "The network file system used in Unix environments.",
        2082: "An unencrypted hosting control panel.",
        2083: "An encrypted hosting control panel. The usual way to log in to cPanel.",
        2086: "The WHM server admin panel without encryption.",
        2087: "The WHM server admin panel with encryption.",
        2095: "The webmail interface on cPanel hosting.",
        2096: "The webmail interface on cPanel hosting, with encryption.",
        3000: "The default development port for Node.js, Grafana, and many frameworks.",
        3128: "The Squid proxy server.",
        3306: "The MySQL and MariaDB database. Dangerous to expose to the internet — localhost or VPN only.",
        3389: "Windows Remote Desktop. A frequent attack target — better not exposed to the internet.",
        5060: "IP telephony: call setup.",
        5432: "The PostgreSQL database. Shouldn't be exposed to the internet.",
        5900: "VNC remote desktop. Insecure without a VPN.",
        6379: "The Redis cache and data store. Passwordless by default — never expose to the internet.",
        8000: "An alternate web port, often used by Python dev servers.",
        8080: "An alternate web port. Often has an app running behind a proxy.",
        8443: "An alternate HTTPS port, used by control panels and applications.",
        8888: "An alternate web port, often Jupyter and various dashboards.",
        9000: "The PHP-FPM handler, and also used by Portainer and SonarQube.",
        9200: "The Elasticsearch search engine. Shouldn't be exposed to the internet.",
        11211: "The Memcached cache. Never expose to the internet — used in DDoS amplification.",
        27017: "The MongoDB database. Shouldn't be exposed to the internet.",
      },
      groups: { web: 'Web', mail: 'Mail', db: 'Databases', remote: 'Remote access', other: 'Other' },
    },
    es: {
      enterHost: 'Indica un host o IP',
      enterPort: 'Indica un puerto',
      checking: 'Comprobando…',
      checkBtn: 'Comprobar',
      connectingTo: (host, port) => 'Conectando a ' + host + ':' + port + '…',
      checkError: 'Error de verificación',
      checkFailedRetry: '⚠️ No se pudo completar la verificación. Inténtalo más tarde.',
      open: '● Abierto',
      closed: '● Cerrado',
      labelIp: 'Dirección IP',
      labelService: 'Servicio',
      labelResponseTime: 'Tiempo de respuesta',
      msUnit: 'ms',
      bannerLabel: 'Respuesta del servicio',
      hintOpen: 'El servicio acepta conexiones desde internet.',
      hintRefused: 'El servidor es accesible, pero nadie escucha en este puerto — el servicio no está en ejecución o solo escucha en una dirección local.',
      hintTimeout: 'No hay respuesta: lo más probable es que un firewall esté descartando los paquetes. Revisa las reglas del servidor y del panel de hosting.',
      useBtn: 'Comprobar',
      searchEmpty: 'No se encontró nada',
      ports: {
        20: 'Canal de datos de FTP. El archivo en sí va por aquí, mientras que los comandos van por el puerto 21.',
        21: 'Transferencia de archivos. Protocolo obsoleto: la contraseña viaja en texto plano — SFTP por el puerto 22 es más seguro.',
        22: 'Acceso seguro a la consola del servidor y transferencia de archivos. El puerto de trabajo principal del administrador.',
        23: 'Consola remota sin cifrado. Inseguro, se desactiva en los sistemas modernos.',
        25: 'Envío de correo entre servidores. A menudo bloqueado por los proveedores para combatir el spam.',
        53: 'Resuelve nombres de dominio a direcciones IP. Funciona principalmente sobre UDP.',
        80: 'Sitio web sin cifrar. Hoy en día suele solo redirigir a HTTPS.',
        110: 'Recepción de correo descargándolo al dispositivo. En desuso a favor de IMAP.',
        143: 'Recepción de correo manteniéndolo almacenado en el servidor. Permite leer el buzón desde varios dispositivos.',
        194: 'Chats de texto mediante el protocolo IRC.',
        389: 'Servicio de directorio: una base de datos común de los usuarios de una organización.',
        443: 'Sitio web cifrado. El puerto principal del internet moderno.',
        465: 'Envío de correo con cifrado desde el inicio de la conexión.',
        587: 'Envío de correo desde un cliente de correo. Puerto recomendado para el correo enviado por el usuario.',
        636: 'Servicio de directorio LDAP con cifrado.',
        993: 'Recepción de correo por IMAP con cifrado. Estándar para clientes de correo.',
        995: 'Recepción de correo por POP3 con cifrado.',
        1194: 'Túnel VPN. Normalmente funciona sobre UDP.',
        1433: 'Base de datos Microsoft SQL Server. No debe exponerse a internet.',
        1521: 'Base de datos Oracle. No debe exponerse a internet.',
        2049: 'Sistema de archivos en red usado en entornos Unix.',
        2082: 'Panel de control de hosting sin cifrado.',
        2083: 'Panel de control de hosting con cifrado. Forma habitual de acceder a cPanel.',
        2086: 'Panel de administración del servidor WHM sin cifrado.',
        2087: 'Panel de administración del servidor WHM con cifrado.',
        2095: 'Interfaz web de correo en hosting cPanel.',
        2096: 'Interfaz web de correo cPanel con cifrado.',
        3000: 'Puerto de desarrollo predeterminado para Node.js, Grafana y muchos frameworks.',
        3128: 'Servidor proxy Squid.',
        3306: 'Base de datos MySQL y MariaDB. Peligroso exponer a internet — solo localhost o VPN.',
        3389: 'Escritorio remoto de Windows. Objetivo frecuente de ataques, mejor no exponerlo a internet.',
        5060: 'Telefonía IP: establecimiento de llamadas.',
        5432: 'Base de datos PostgreSQL. No debe exponerse a internet.',
        5900: 'Escritorio remoto VNC. Inseguro sin VPN.',
        6379: 'Caché y almacén Redis. Sin contraseña por defecto — nunca exponer a internet.',
        8000: 'Puerto web alternativo, habitual en servidores de desarrollo de Python.',
        8080: 'Puerto web alternativo. A menudo detrás de él hay una aplicación tras un proxy.',
        8443: 'Puerto HTTPS alternativo, usado por paneles de control y aplicaciones.',
        8888: 'Puerto web alternativo, habitual en Jupyter y varios paneles.',
        9000: 'Manejador de PHP-FPM, y también usado por Portainer y SonarQube.',
        9200: 'Motor de búsqueda Elasticsearch. No debe exponerse a internet.',
        11211: 'Caché Memcached. Nunca exponer a internet — se usa en amplificación de DDoS.',
        27017: 'Base de datos MongoDB. No debe exponerse a internet.',
      },
      groups: { web: 'Web', mail: 'Correo', db: 'Bases de datos', remote: 'Acceso remoto', other: 'Otros' },
    },
    uk: {
      enterHost: 'Вкажіть хост або IP',
      enterPort: 'Вкажіть порт',
      checking: 'Перевіряю…',
      checkBtn: 'Перевірити',
      connectingTo: (host, port) => 'Підключаюся до ' + host + ':' + port + '…',
      checkError: 'Помилка перевірки',
      checkFailedRetry: '⚠️ Не вдалося виконати перевірку. Спробуйте пізніше.',
      open: '● Відкритий',
      closed: '● Закритий',
      labelIp: 'IP-адреса',
      labelService: 'Сервіс',
      labelResponseTime: 'Час відгуку',
      msUnit: 'мс',
      bannerLabel: 'Відповідь служби',
      hintOpen: 'Служба приймає зʼєднання з інтернету.',
      hintRefused: 'Сервер доступний, але на цьому порту ніхто не слухає — службу не запущено або вона слухає лише локальну адресу.',
      hintTimeout: 'Відповіді немає: найімовірніше, пакети відкидає фаєрвол. Перевірте правила на сервері та в панелі хостингу.',
      useBtn: 'Перевірити',
      searchEmpty: 'Нічого не знайдено',
      ports: {
        20: 'Канал передавання даних FTP. Сам файл іде тут, а команди — портом 21.',
        21: 'Передавання файлів. Застарілий протокол: пароль іде відкритим текстом, безпечніше SFTP портом 22.',
        22: 'Захищений вхід у консоль сервера та передавання файлів. Основний робочий порт адміністратора.',
        23: 'Віддалена консоль без шифрування. Небезпечний, у сучасних системах вимикають.',
        25: 'Надсилання пошти між серверами. Часто блокується провайдерами для боротьби зі спамом.',
        53: 'Перетворення доменних імен на IP-адреси. Працює переважно по UDP.',
        80: 'Вебсайт без шифрування. Сьогодні зазвичай лише перенаправляє на HTTPS.',
        110: 'Отримання пошти із завантаженням на пристрій. Застаріває на користь IMAP.',
        143: 'Отримання пошти зі зберіганням на сервері. Дозволяє читати скриньку з кількох пристроїв.',
        194: 'Текстові чати за протоколом IRC.',
        389: 'Служба каталогів: єдина база користувачів організації.',
        443: 'Вебсайт із шифруванням. Основний порт сучасного інтернету.',
        465: 'Надсилання пошти з шифруванням від початку зʼєднання.',
        587: 'Надсилання пошти поштовим клієнтом. Рекомендований порт для листів від користувача.',
        636: 'Служба каталогів LDAP із шифруванням.',
        993: 'Отримання пошти по IMAP із шифруванням. Стандарт для поштових клієнтів.',
        995: 'Отримання пошти по POP3 із шифруванням.',
        1194: 'VPN-тунель. Зазвичай працює по UDP.',
        1433: 'База даних Microsoft SQL Server. Назовні відкривати не слід.',
        1521: 'База даних Oracle. Назовні відкривати не слід.',
        2049: 'Мережева файлова система в Unix-середовищах.',
        2082: 'Панель керування хостингом без шифрування.',
        2083: 'Панель керування хостингом із шифруванням. Звичайний спосіб входу в cPanel.',
        2086: 'Панель адміністратора сервера WHM без шифрування.',
        2087: 'Панель адміністратора сервера WHM із шифруванням.',
        2095: 'Вебінтерфейс пошти на хостингу cPanel.',
        2096: 'Вебінтерфейс пошти cPanel із шифруванням.',
        3000: 'Порт розробки за замовчуванням для Node.js, Grafana та багатьох фреймворків.',
        3128: 'Проксі-сервер Squid.',
        3306: 'База даних MySQL і MariaDB. Назовні відкривати небезпечно — лише localhost або VPN.',
        3389: 'Віддалений робочий стіл Windows. Часта ціль атак, назовні краще не відкривати.',
        5060: 'IP-телефонія: встановлення дзвінків.',
        5432: 'База даних PostgreSQL. Назовні відкривати не слід.',
        5900: 'Віддалений робочий стіл VNC. Без VPN небезпечний.',
        6379: 'Кеш і сховище Redis. За замовчуванням без пароля — назовні відкривати не можна.',
        8000: 'Альтернативний вебпорт, часто в dev-серверів Python.',
        8080: 'Альтернативний вебпорт. Часто за ним стоїть застосунок позаду проксі.',
        8443: 'Альтернативний порт HTTPS, панелі керування та застосунки.',
        8888: 'Альтернативний вебпорт, часто Jupyter і різні панелі.',
        9000: 'Обробник PHP, а також порт Portainer і SonarQube.',
        9200: 'Пошуковий рушій Elasticsearch. Назовні відкривати не можна.',
        11211: 'Кеш Memcached. Назовні відкривати не можна — використовується в DDoS-підсиленні.',
        27017: 'База даних MongoDB. Назовні відкривати не слід.',
      },
      groups: { web: 'Веб', mail: 'Пошта', db: 'Бази даних', remote: 'Віддалений доступ', other: 'Інше' },
    },
  };
  function t_pc(key) {
    var dict = T_PC[L_PC] || T_PC.ru;
    var v = dict[key];
    return v !== undefined ? v : T_PC.ru[key];
  }

  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2500);
  }

  var hostInput = document.getElementById('host-input');
  var portInput = document.getElementById('port-input');
  var btnCheck  = document.getElementById('btn-check');
  var resultEl  = document.getElementById('result');
  var refBody   = document.getElementById('ref-body');
  var refSearch = document.getElementById('ref-search');
  var refEmpty  = document.getElementById('ref-empty');

  // ============================================================
  // Справочник портов
  // ============================================================
  var PORTS = [
    { p: 20,    n: 'FTP-DATA',    g: 'other' },
    { p: 21,    n: 'FTP',         g: 'other' },
    { p: 22,    n: 'SSH / SFTP',  g: 'remote' },
    { p: 23,    n: 'Telnet',      g: 'remote' },
    { p: 25,    n: 'SMTP',        g: 'mail' },
    { p: 53,    n: 'DNS',         g: 'other' },
    { p: 80,    n: 'HTTP',        g: 'web' },
    { p: 110,   n: 'POP3',        g: 'mail' },
    { p: 143,   n: 'IMAP',        g: 'mail' },
    { p: 194,   n: 'IRC',         g: 'other' },
    { p: 389,   n: 'LDAP',        g: 'other' },
    { p: 443,   n: 'HTTPS',       g: 'web' },
    { p: 465,   n: 'SMTPS',       g: 'mail' },
    { p: 587,   n: 'SMTP',        g: 'mail' },
    { p: 636,   n: 'LDAPS',       g: 'other' },
    { p: 993,   n: 'IMAPS',       g: 'mail' },
    { p: 995,   n: 'POP3S',       g: 'mail' },
    { p: 1194,  n: 'OpenVPN',     g: 'remote' },
    { p: 1433,  n: 'MS SQL',      g: 'db' },
    { p: 1521,  n: 'Oracle DB',   g: 'db' },
    { p: 2049,  n: 'NFS',         g: 'other' },
    { p: 2082,  n: 'cPanel',      g: 'web' },
    { p: 2083,  n: 'cPanel SSL',  g: 'web' },
    { p: 2086,  n: 'WHM',        g: 'web' },
    { p: 2087,  n: 'WHM SSL',     g: 'web' },
    { p: 2095,  n: 'Webmail',     g: 'mail' },
    { p: 2096,  n: 'Webmail SSL', g: 'mail' },
    { p: 3000,  n: 'Node.js',     g: 'web' },
    { p: 3128,  n: 'Squid Proxy', g: 'other' },
    { p: 3306,  n: 'MySQL',       g: 'db' },
    { p: 3389,  n: 'RDP',         g: 'remote' },
    { p: 5060,  n: 'SIP',         g: 'other' },
    { p: 5432,  n: 'PostgreSQL',  g: 'db' },
    { p: 5900,  n: 'VNC',         g: 'remote' },
    { p: 6379,  n: 'Redis',       g: 'db' },
    { p: 8000,  n: 'HTTP alt',    g: 'web' },
    { p: 8080,  n: 'HTTP alt',    g: 'web' },
    { p: 8443,  n: 'HTTPS alt',   g: 'web' },
    { p: 8888,  n: 'HTTP alt',    g: 'web' },
    { p: 9000,  n: 'PHP-FPM',     g: 'web' },
    { p: 9200,  n: 'Elasticsearch', g: 'db' },
    { p: 11211, n: 'Memcached',   g: 'db' },
    { p: 27017, n: 'MongoDB',     g: 'db' }
  ];

  function portDesc(p) {
    return t_pc('ports')[p] || '';
  }

  var currentGroup = 'all';

  function renderRef() {
    var q = refSearch.value.trim().toLowerCase();
    var list = PORTS.filter(function (item) {
      if (currentGroup !== 'all' && item.g !== currentGroup) return false;
      if (!q) return true;
      return String(item.p).indexOf(q) === 0 ||
             item.n.toLowerCase().indexOf(q) !== -1 ||
             portDesc(item.p).toLowerCase().indexOf(q) !== -1;
    });

    refBody.innerHTML = list.map(function (item) {
      return '<tr>' +
        '<td class="pc-td-port">' + item.p + '</td>' +
        '<td class="pc-td-name">' + item.n + '</td>' +
        '<td class="pc-td-desc">' + portDesc(item.p) + '</td>' +
        '<td class="pc-td-act"><button class="pc-use" data-use="' + item.p + '">' + t_pc('useBtn') + '</button></td>' +
        '</tr>';
    }).join('');

    refEmpty.textContent = t_pc('searchEmpty');
    refEmpty.style.display = list.length ? 'none' : 'block';

    refBody.querySelectorAll('[data-use]').forEach(function (b) {
      b.addEventListener('click', function () {
        portInput.value = b.dataset.use;
        hostInput.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  document.querySelectorAll('#ref-tabs .vat-mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('#ref-tabs .vat-mode-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      currentGroup = tab.dataset.group;
      renderRef();
    });
  });

  refSearch.addEventListener('input', renderRef);

  // Быстрый выбор порта
  document.querySelectorAll('.pc-quick-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      portInput.value = b.dataset.port;
      hostInput.focus();
    });
  });

  // ============================================================
  // Проверка
  // ============================================================
  function check() {
    var host = hostInput.value.trim();
    var port = portInput.value.trim();

    if (!host) { showToast(t_pc('enterHost')); hostInput.focus(); return; }
    if (!port) { showToast(t_pc('enterPort')); portInput.focus(); return; }

    btnCheck.disabled = true;
    btnCheck.textContent = t_pc('checking');
    resultEl.style.display = 'block';
    resultEl.className = 'pc-result pc-result--wait';
    resultEl.innerHTML = '<div class="pc-res-title">' + escapeHtml(t_pc('connectingTo')(host, port)) + '</div>';

    fetch('port-check.php?host=' + encodeURIComponent(host) + '&port=' + encodeURIComponent(port))
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res) {
        if (!res.ok || res.data.error) {
          resultEl.className = 'pc-result pc-result--err';
          resultEl.innerHTML = '<div class="pc-res-title">⚠️ ' + escapeHtml(res.data.error || t_pc('checkError')) + '</div>';
          return;
        }
        renderResult(res.data);
      })
      .catch(function () {
        resultEl.className = 'pc-result pc-result--err';
        resultEl.innerHTML = '<div class="pc-res-title">' + t_pc('checkFailedRetry') + '</div>';
      })
      .then(function () {
        btnCheck.disabled = false;
        btnCheck.textContent = t_pc('checkBtn');
      });
  }

  function renderResult(d) {
    var open = d.open;
    resultEl.className = 'pc-result ' + (open ? 'pc-result--ok' : 'pc-result--closed');

    var html = '';
    html += '<div class="pc-res-head">';
    html += '<span class="pc-res-badge">' + (open ? t_pc('open') : t_pc('closed')) + '</span>';
    html += '<span class="pc-res-target">' + escapeHtml(d.host) + ':' + d.port + '</span>';
    html += '</div>';

    html += '<div class="pc-res-title">' + escapeHtml(d.status) + '</div>';

    html += '<div class="pc-res-grid">';
    html += cell(t_pc('labelIp'), d.ip);
    html += cell(t_pc('labelService'), d.service);
    html += cell(t_pc('labelResponseTime'), d.time_ms + ' ' + t_pc('msUnit'));
    html += '</div>';

    if (d.banner) {
      html += '<div class="pc-res-banner"><span class="pc-res-banner-label">' + t_pc('bannerLabel') + '</span><code>' +
              escapeHtml(d.banner) + '</code></div>';
    }

    // Подсказка по результату
    var hint = '';
    if (open) {
      hint = t_pc('hintOpen');
    } else if (d.reason === 'refused') {
      hint = t_pc('hintRefused');
    } else if (d.reason === 'timeout') {
      hint = t_pc('hintTimeout');
    }
    if (hint) html += '<div class="pc-res-hint">' + hint + '</div>';

    resultEl.innerHTML = html;
  }

  function cell(label, val) {
    return '<div class="pc-res-cell"><span class="pc-res-cell-label">' + label + '</span>' +
           '<span class="pc-res-cell-val">' + escapeHtml(String(val)) + '</span></div>';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  btnCheck.addEventListener('click', check);
  [hostInput, portInput].forEach(function (el) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') check();
    });
  });

  // Старт
  renderRef();

})();
