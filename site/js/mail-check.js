// ============================================================
// Проверка почтовых записей домена: MX, SPF, DKIM, DMARC.
// Всё в браузере через DNS-over-HTTPS, как в dns-lookup.js.
// ============================================================

const domainInput = document.getElementById('mc-domain');
const selInput    = document.getElementById('mc-selector');
const btnCheck    = document.getElementById('btn-check');
const loadingEl   = document.getElementById('mc-loading');
const loadingText = document.getElementById('mc-loading-text');
const errorEl     = document.getElementById('mc-error');
const resultsEl   = document.getElementById('mc-results');
const toast       = document.getElementById('toast');

const DOH = 'https://dns.google/resolve';

const L_MC = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_MC = {
  ru: {
    enterDomain: 'Введите домен',
    badDomain: 'Не похоже на домен. Введите так: example.com',
    checkFailed: 'Не удалось выполнить проверку',
    tooManyRequests: 'Слишком много DNS-запросов',
    dnsNoResponse: 'DNS-сервер не ответил',
    stepMx: 'Смотрим почтовые серверы…',
    stepSpf: 'Читаем SPF…',
    stepLookups: 'Считаем DNS-запросы в SPF…',
    stepDmarc: 'Читаем DMARC…',
    stepDkimCustom: sel => 'Проверяем селектор ' + sel + '…',
    stepDkimKnown: 'Перебираем известные селекторы DKIM…',
    spfMissing: 'SPF-записи нет. Любой сервер в интернете может отправлять письма от имени вашего домена, и получатель не сможет это распознать.',
    spfMultiple: n => 'SPF-записей несколько (' + n + '). По стандарту это ошибка: получатели отбракуют проверку целиком. Нужна ровно одна запись — объедините их.',
    spfNoAll: 'В записи нет механизма all — не сказано, что делать с письмами от чужих серверов. По умолчанию это трактуется мягко, защита почти не работает.',
    spfPlusAll: '«+all» разрешает отправку кому угодно. Это полностью обесценивает SPF — то же самое, что записи нет вовсе.',
    spfQuestionAll: '«?all» означает «не имею мнения». Годится только на время настройки, защиты не даёт.',
    spfTildeAll: '«~all» — мягкий отказ: чужие письма помечаются подозрительными, но обычно доставляются. Разумный режим на время настройки.',
    spfDashAll: '«-all» — строгий отказ: письма с чужих серверов отклоняются. Самый надёжный вариант, если вы уверены, что перечислили всех отправителей.',
    spfPtr: 'Используется механизм ptr — он объявлен устаревшим, работает медленно, и часть получателей его просто игнорирует.',
    spfTooLong: len => 'Запись очень длинная (' + len + ' символов). Такие записи чаще упираются в лимит DNS-запросов и труднее читаются.',
    spfLoop: 'В цепочке include обнаружено кольцо — домен ссылается сам на себя. Проверка на стороне получателя завершится ошибкой.',
    spfOverLimit: n => 'DNS-запросов в цепочке: ' + n + ' при разрешённых 10. Получатели прекращают проверку на одиннадцатом — SPF не работает, хотя внешне запись выглядит правильной.',
    spfNearLimit: n => 'DNS-запросов в цепочке: ' + n + ' из 10. Запас почти исчерпан — ещё один сервис рассылок, и SPF сломается.',
    spfLookupsOk: n => 'DNS-запросов в цепочке: ' + n + ' из 10 разрешённых.',
    dmarcMissing: 'DMARC-записи нет. Даже при настроенных SPF и DKIM получатель не знает, как поступить с письмом, которое проверку не прошло. И отчётов о подделках вы не увидите.',
    dmarcMultiple: 'DMARC-записей несколько. По стандарту домен с несколькими записями считается ненастроенным — проверка не применится вовсе.',
    dmarcNoP: 'Не указан обязательный параметр p — политика обработки. Без него запись недействительна.',
    dmarcPNone: 'Политика p=none — только наблюдение. Отчёты приходят, но поддельные письма доставляются как обычно. Это стартовая ступень, на ней не стоит останавливаться надолго.',
    dmarcPQuarantine: 'Политика p=quarantine — непрошедшие проверку письма отправляются в спам.',
    dmarcPReject: 'Политика p=reject — непрошедшие проверку письма отклоняются. Самая строгая защита от подделки вашего домена.',
    dmarcPUnknown: p => 'Неизвестное значение p=' + p + '. Допустимы только none, quarantine и reject.',
    dmarcNoRua: 'Не задан адрес для отчётов (rua). Вы не узнаете, кто рассылает письма от вашего имени — а это главная польза DMARC.',
    dmarcRua: addr => 'Сводные отчёты приходят на: ' + addr,
    dmarcPct: pct => 'pct=' + pct + ' — политика применяется лишь к части писем. Остальные проходят без проверки.',
    dmarcSp: sp => 'Для поддоменов задана отдельная политика sp=' + sp + '.',
    dmarcSpInherit: 'Отдельной политики для поддоменов нет — они наследуют основную.',
    dmarcRuf: 'Задан ruf — подробные отчёты по каждому письму. Они содержат фрагменты чужой переписки, шлют их немногие, и хранить такое стоит осознанно.',
    dkimNoP: 'В записи нет параметра p — открытого ключа. Подпись проверить невозможно.',
    dkimRevoked: 'Ключ отозван (p= пустой). Селектор существует, но подписи по нему больше не принимаются.',
    dkimEd25519: 'Ключ ed25519 — современный и короткий. Учтите, что часть почтовых серверов его пока не проверяет.',
    dkimWeak: 'Похоже на ключ 1024 бита. Он ещё работает, но считается слабым — при следующей смене ключа стоит взять 2048.',
    dkimStrong: 'Длина ключа соответствует 2048 битам — это сегодняшняя норма.',
    dkimTest: 'Флаг t=y — режим испытаний. Получатели не будут применять к таким письмам строгие меры. После настройки его убирают.',
    dkimNotFoundCustom: sel => 'Селектор «' + sel + '» не найден. Проверьте написание — оно берётся из заголовка s= в подписи письма.',
    dkimNotFoundKnown: n => 'Ни один из ' + n + ' распространённых селекторов не найден. Это НЕ значит, что DKIM отсутствует: селектор — произвольное слово, и узнать его из DNS нельзя. Посмотрите его в заголовке своего письма и введите вручную.',
    mxNone: 'MX-записей нет — домен не принимает почту. Если это домен только для сайта, так и задумано.',
    mxEmpty: 'Стоит «пустой MX» — домен явно объявлен не принимающим почту. Это правильный способ так сказать.',
    mxCount: n => 'Почтовых серверов: ' + n + '. Меньший приоритет — выше очередь.',
    thPriority: 'Приоритет',
    thServer: 'Сервер',
    titleMx: 'Почтовые серверы (MX)',
    titleSpf: 'SPF — кто вправе слать письма',
    titleDkim: 'DKIM — подпись писем',
    titleDmarc: 'DMARC — что делать с подделками',
    badgeOk: 'Настроено',
    badgeWarn: 'Есть замечания',
    badgeErr: 'Проблема',
    selectorLabel: sel => 'Селектор: ' + sel,
    domainHead: (domain, count) => 'Домен: ' + domain + ' · DNS-запросов сделано: ' + count,
    summaryErrHead: n => 'Найдено проблем: ' + n,
    summaryErrSub: 'Письма от вашего домена сейчас легко подделать, а часть ваших собственных писем может попадать в спам.',
    summaryWarnHead: n => 'Замечаний: ' + n,
    summaryWarnSub: 'Основа настроена, но защиту можно усилить.',
    summaryOkHead: 'Всё в порядке',
    summaryOkSub: 'MX, SPF и DMARC настроены разумно.',
    disclaimer: 'Проверка показывает только то, что опубликовано в DNS. Она не отправляет писем и не может подтвердить, что почта действительно доходит.',
  },
  en: {
    enterDomain: 'Enter a domain',
    badDomain: "Doesn't look like a domain. Enter it like this: example.com",
    checkFailed: 'Could not complete the check',
    tooManyRequests: 'Too many DNS lookups',
    dnsNoResponse: 'DNS server did not respond',
    stepMx: 'Looking up mail servers…',
    stepSpf: 'Reading SPF…',
    stepLookups: 'Counting SPF DNS lookups…',
    stepDmarc: 'Reading DMARC…',
    stepDkimCustom: sel => 'Checking selector ' + sel + '…',
    stepDkimKnown: 'Trying known DKIM selectors…',
    spfMissing: 'No SPF record. Any server on the internet can send mail on behalf of your domain, and the recipient has no way to detect it.',
    spfMultiple: n => 'There are multiple SPF records (' + n + '). Per the standard this is an error: recipients will fail the check entirely. You need exactly one record — merge them.',
    spfNoAll: "The record has no 'all' mechanism — it doesn't say what to do with mail from other servers. By default this is treated leniently, so protection barely works.",
    spfPlusAll: '"+all" allows anyone to send. This completely nullifies SPF — same as having no record at all.',
    spfQuestionAll: '"?all" means "no opinion." Fine only while you\'re still setting things up; it provides no protection.',
    spfTildeAll: '"~all" — soft fail: other servers\' mail is marked suspicious but usually still delivered. A reasonable setting while you\'re still configuring things.',
    spfDashAll: '"-all" — hard fail: mail from other servers is rejected. The most reliable option, if you\'re sure you\'ve listed every sender.',
    spfPtr: "The 'ptr' mechanism is in use — it's deprecated, slow, and many recipients simply ignore it.",
    spfTooLong: len => 'The record is very long (' + len + ' characters). Such records are more likely to hit the DNS lookup limit and are harder to read.',
    spfLoop: 'A loop was found in the include chain — the domain refers back to itself. The check will fail with an error on the recipient\'s side.',
    spfOverLimit: n => 'DNS lookups in the chain: ' + n + ' out of the 10 allowed. Recipients stop checking at the eleventh lookup — SPF doesn\'t work even though the record looks fine on the surface.',
    spfNearLimit: n => 'DNS lookups in the chain: ' + n + ' out of 10. The margin is almost used up — one more mailing service and SPF will break.',
    spfLookupsOk: n => 'DNS lookups in the chain: ' + n + ' out of 10 allowed.',
    dmarcMissing: 'No DMARC record. Even with SPF and DKIM set up, the recipient doesn\'t know what to do with mail that fails the check. And you won\'t see any spoofing reports.',
    dmarcMultiple: 'There are multiple DMARC records. Per the standard, a domain with multiple records is treated as unconfigured — the check won\'t apply at all.',
    dmarcNoP: 'The required "p" parameter (handling policy) is missing. Without it the record is invalid.',
    dmarcPNone: 'Policy p=none — monitoring only. Reports arrive, but spoofed mail is still delivered as usual. This is a starting point — don\'t stay on it too long.',
    dmarcPQuarantine: 'Policy p=quarantine — mail that fails the check is sent to spam.',
    dmarcPReject: 'Policy p=reject — mail that fails the check is rejected. The strongest protection against spoofing of your domain.',
    dmarcPUnknown: p => 'Unknown value p=' + p + '. Only none, quarantine, and reject are valid.',
    dmarcNoRua: 'No report address (rua) is set. You won\'t find out who is sending mail on your behalf — which is DMARC\'s main benefit.',
    dmarcRua: addr => 'Aggregate reports are sent to: ' + addr,
    dmarcPct: pct => 'pct=' + pct + ' — the policy only applies to part of the mail. The rest passes through unchecked.',
    dmarcSp: sp => 'A separate policy is set for subdomains: sp=' + sp + '.',
    dmarcSpInherit: 'No separate policy for subdomains — they inherit the main one.',
    dmarcRuf: 'ruf is set — detailed per-message reports. They contain fragments of other people\'s mail, few providers send them, and storing this data should be a deliberate choice.',
    dkimNoP: 'The record has no "p" parameter — no public key. The signature can\'t be verified.',
    dkimRevoked: 'The key has been revoked (p= is empty). The selector exists, but signatures under it are no longer accepted.',
    dkimEd25519: 'ed25519 key — modern and short. Note that some mail servers don\'t verify it yet.',
    dkimWeak: 'This looks like a 1024-bit key. It still works but is considered weak — use 2048 bits next time you rotate the key.',
    dkimStrong: 'The key length corresponds to 2048 bits — today\'s standard.',
    dkimTest: 'Flag t=y — testing mode. Recipients won\'t apply strict handling to such mail. Remove it once setup is done.',
    dkimNotFoundCustom: sel => 'Selector "' + sel + '" was not found. Check the spelling — it comes from the s= parameter in the message\'s DKIM-Signature header.',
    dkimNotFoundKnown: n => 'None of the ' + n + ' common selectors were found. This does NOT mean DKIM is missing: the selector is an arbitrary word and can\'t be discovered via DNS. Check it in the header of one of your messages and enter it manually.',
    mxNone: 'No MX records — the domain doesn\'t accept mail. If this is a website-only domain, that\'s expected.',
    mxEmpty: 'A "null MX" is set — the domain explicitly declares it doesn\'t accept mail. This is the correct way to state that.',
    mxCount: n => 'Mail servers: ' + n + '. Lower priority number means higher in the queue.',
    thPriority: 'Priority',
    thServer: 'Server',
    titleMx: 'Mail Servers (MX)',
    titleSpf: 'SPF — who may send mail',
    titleDkim: 'DKIM — message signing',
    titleDmarc: 'DMARC — what to do with forgeries',
    badgeOk: 'Configured',
    badgeWarn: 'Has notes',
    badgeErr: 'Problem',
    selectorLabel: sel => 'Selector: ' + sel,
    domainHead: (domain, count) => 'Domain: ' + domain + ' · DNS lookups made: ' + count,
    summaryErrHead: n => 'Problems found: ' + n,
    summaryErrSub: 'Mail from your domain is currently easy to forge, and some of your own mail may end up in spam.',
    summaryWarnHead: n => 'Notes: ' + n,
    summaryWarnSub: 'The basics are set up, but protection could be stronger.',
    summaryOkHead: 'All good',
    summaryOkSub: 'MX, SPF, and DMARC are configured sensibly.',
    disclaimer: 'This check only shows what\'s published in DNS. It doesn\'t send any mail and can\'t confirm that mail actually gets delivered.',
  },
  es: {
    enterDomain: 'Introduce un dominio',
    badDomain: 'No parece un dominio. Escríbelo así: example.com',
    checkFailed: 'No se pudo completar la verificación',
    tooManyRequests: 'Demasiadas consultas DNS',
    dnsNoResponse: 'El servidor DNS no respondió',
    stepMx: 'Consultando servidores de correo…',
    stepSpf: 'Leyendo SPF…',
    stepLookups: 'Contando consultas DNS en SPF…',
    stepDmarc: 'Leyendo DMARC…',
    stepDkimCustom: sel => 'Comprobando selector ' + sel + '…',
    stepDkimKnown: 'Probando selectores DKIM conocidos…',
    spfMissing: 'No hay registro SPF. Cualquier servidor de internet puede enviar correo en nombre de tu dominio, y el destinatario no puede detectarlo.',
    spfMultiple: n => 'Hay varios registros SPF (' + n + '). Según el estándar esto es un error: los destinatarios rechazarán la verificación por completo. Se necesita exactamente un registro — combínalos.',
    spfNoAll: 'El registro no tiene el mecanismo all — no se indica qué hacer con el correo de otros servidores. Por defecto se interpreta de forma laxa, la protección apenas funciona.',
    spfPlusAll: '"+all" permite el envío a cualquiera. Esto anula por completo el SPF — es como no tener registro en absoluto.',
    spfQuestionAll: '"?all" significa "sin opinión". Solo sirve mientras se está configurando, no ofrece protección.',
    spfTildeAll: '"~all" — fallo suave: el correo de otros servidores se marca como sospechoso pero normalmente se entrega. Un modo razonable durante la configuración.',
    spfDashAll: '"-all" — fallo estricto: el correo de otros servidores se rechaza. La opción más segura, si estás seguro de haber incluido a todos los remitentes.',
    spfPtr: 'Se usa el mecanismo ptr — está obsoleto, es lento y parte de los destinatarios simplemente lo ignora.',
    spfTooLong: len => 'El registro es muy largo (' + len + ' caracteres). Este tipo de registros suele chocar con el límite de consultas DNS y es más difícil de leer.',
    spfLoop: 'Se detectó un bucle en la cadena de include — el dominio se referencia a sí mismo. La verificación fallará con error en el lado del destinatario.',
    spfOverLimit: n => 'Consultas DNS en la cadena: ' + n + ' de las 10 permitidas. Los destinatarios detienen la verificación en la undécima consulta — el SPF no funciona aunque el registro parezca correcto.',
    spfNearLimit: n => 'Consultas DNS en la cadena: ' + n + ' de 10. El margen está casi agotado — un servicio de envío más y el SPF se romperá.',
    spfLookupsOk: n => 'Consultas DNS en la cadena: ' + n + ' de 10 permitidas.',
    dmarcMissing: 'No hay registro DMARC. Incluso con SPF y DKIM configurados, el destinatario no sabe qué hacer con un correo que falla la verificación. Y no verás informes de suplantación.',
    dmarcMultiple: 'Hay varios registros DMARC. Según el estándar, un dominio con varios registros se considera sin configurar — la verificación no se aplicará en absoluto.',
    dmarcNoP: 'Falta el parámetro obligatorio p — la política de tratamiento. Sin él el registro no es válido.',
    dmarcPNone: 'Política p=none — solo monitorización. Llegan los informes, pero el correo falsificado se sigue entregando con normalidad. Es un punto de partida — no conviene quedarse ahí mucho tiempo.',
    dmarcPQuarantine: 'Política p=quarantine — el correo que falla la verificación se envía a spam.',
    dmarcPReject: 'Política p=reject — el correo que falla la verificación se rechaza. La protección más estricta contra la suplantación de tu dominio.',
    dmarcPUnknown: p => 'Valor desconocido p=' + p + '. Solo son válidos none, quarantine y reject.',
    dmarcNoRua: 'No se ha configurado una dirección para informes (rua). No sabrás quién envía correo en tu nombre — que es la principal utilidad de DMARC.',
    dmarcRua: addr => 'Los informes agregados llegan a: ' + addr,
    dmarcPct: pct => 'pct=' + pct + ' — la política solo se aplica a una parte del correo. El resto pasa sin verificación.',
    dmarcSp: sp => 'Para los subdominios hay una política independiente: sp=' + sp + '.',
    dmarcSpInherit: 'No hay una política independiente para subdominios — heredan la principal.',
    dmarcRuf: 'Se ha definido ruf — informes detallados por cada mensaje. Contienen fragmentos de correo ajeno, pocos proveedores los envían, y conviene decidir con criterio si almacenarlos.',
    dkimNoP: 'El registro no tiene el parámetro p — la clave pública. No se puede verificar la firma.',
    dkimRevoked: 'La clave ha sido revocada (p= está vacío). El selector existe, pero ya no se aceptan firmas con él.',
    dkimEd25519: 'Clave ed25519 — moderna y corta. Ten en cuenta que algunos servidores de correo todavía no la verifican.',
    dkimWeak: 'Parece una clave de 1024 bits. Aún funciona, pero se considera débil — usa 2048 bits en la próxima rotación de la clave.',
    dkimStrong: 'La longitud de la clave corresponde a 2048 bits — el estándar actual.',
    dkimTest: 'Flag t=y — modo de prueba. Los destinatarios no aplicarán medidas estrictas a este correo. Retíralo una vez terminada la configuración.',
    dkimNotFoundCustom: sel => 'No se encontró el selector "' + sel + '". Revisa la ortografía — se obtiene del parámetro s= en la cabecera DKIM-Signature del mensaje.',
    dkimNotFoundKnown: n => 'No se encontró ninguno de los ' + n + ' selectores comunes. Esto NO significa que falte DKIM: el selector es una palabra arbitraria y no se puede averiguar por DNS. Búscalo en la cabecera de uno de tus mensajes e introdúcelo manualmente.',
    mxNone: 'No hay registros MX — el dominio no acepta correo. Si es un dominio solo para el sitio web, es lo esperado.',
    mxEmpty: 'Hay configurado un "MX nulo" — el dominio declara explícitamente que no acepta correo. Es la forma correcta de indicarlo.',
    mxCount: n => 'Servidores de correo: ' + n + '. Menor prioridad significa antes en la cola.',
    thPriority: 'Prioridad',
    thServer: 'Servidor',
    titleMx: 'Servidores de Correo (MX)',
    titleSpf: 'SPF — quién puede enviar correo',
    titleDkim: 'DKIM — firma de mensajes',
    titleDmarc: 'DMARC — qué hacer con las suplantaciones',
    badgeOk: 'Configurado',
    badgeWarn: 'Con observaciones',
    badgeErr: 'Problema',
    selectorLabel: sel => 'Selector: ' + sel,
    domainHead: (domain, count) => 'Dominio: ' + domain + ' · Consultas DNS realizadas: ' + count,
    summaryErrHead: n => 'Problemas encontrados: ' + n,
    summaryErrSub: 'El correo de tu dominio se puede falsificar fácilmente ahora mismo, y parte de tu propio correo puede acabar en spam.',
    summaryWarnHead: n => 'Observaciones: ' + n,
    summaryWarnSub: 'Lo básico está configurado, pero la protección se puede reforzar.',
    summaryOkHead: 'Todo en orden',
    summaryOkSub: 'MX, SPF y DMARC están configurados razonablemente.',
    disclaimer: 'Esta verificación solo muestra lo publicado en DNS. No envía correos ni puede confirmar que el correo realmente llegue a su destino.',
  },
    uk: {
    enterDomain: 'Введіть домен',
    badDomain: 'Це не схоже на домен. Введіть так: example.com',
    checkFailed: 'Не вдалося виконати перевірку',
    tooManyRequests: 'Забагато DNS-запитів',
    dnsNoResponse: 'DNS-сервер не відповів',
    stepMx: 'Дивимося поштові сервери…',
    stepSpf: 'Читаємо SPF…',
    stepLookups: 'Рахуємо DNS-запити в SPF…',
    stepDmarc: 'Читаємо DMARC…',
    stepDkimCustom: sel => 'Перевіряємо селектор ' + sel + '…',
    stepDkimKnown: 'Перебираємо відомі селектори DKIM…',
    spfMissing: 'SPF-запису немає. Будь-який сервер в інтернеті може надсилати листи від імені вашого домену, і отримувач не зможе це розпізнати.',
    spfMultiple: n => 'SPF-записів кілька (' + n + '). За стандартом це помилка: отримувачі відбракують перевірку цілком. Потрібен рівно один запис — обʼєднайте їх.',
    spfNoAll: 'У записі немає механізму all — не сказано, що робити з листами від чужих серверів. За замовчуванням це трактується мʼяко, захист майже не працює.',
    spfPlusAll: '«+all» дозволяє надсилання будь-кому. Це повністю знецінює SPF — те саме, що запису немає зовсім.',
    spfQuestionAll: '«?all» означає «не маю думки». Годиться лише на час налаштування, захисту не дає.',
    spfTildeAll: '«~all» — мʼяка відмова: чужі листи позначаються підозрілими, але зазвичай доставляються. Розумний режим на час налаштування.',
    spfDashAll: '«-all» — сувора відмова: листи з чужих серверів відхиляються. Найнадійніший варіант, якщо ви впевнені, що перелічили всіх відправників.',
    spfPtr: 'Використовується механізм ptr — його оголошено застарілим, він працює повільно, і частина отримувачів його просто ігнорує.',
    spfTooLong: len => 'Запис дуже довгий (' + len + ' символів). Такі записи частіше впираються в ліміт DNS-запитів і гірше читаються.',
    spfLoop: 'У ланцюжку include виявлено кільце — домен посилається сам на себе. Перевірка на боці отримувача завершиться помилкою.',
    spfOverLimit: n => 'DNS-запитів у ланцюжку: ' + n + ' за дозволених 10. Отримувачі припиняють перевірку на одинадцятому — SPF не працює, хоча зовні запис виглядає правильним.',
    spfNearLimit: n => 'DNS-запитів у ланцюжку: ' + n + ' із 10. Запас майже вичерпано — ще один сервіс розсилок, і SPF зламається.',
    spfLookupsOk: n => 'DNS-запитів у ланцюжку: ' + n + ' із 10 дозволених.',
    dmarcMissing: 'DMARC-запису немає. Навіть за налаштованих SPF і DKIM отримувач не знає, як вчинити з листом, що перевірку не пройшов. І звітів про підробки ви не побачите.',
    dmarcMultiple: 'DMARC-записів кілька. За стандартом домен із кількома записами вважається ненастроєним — перевірка не застосується взагалі.',
    dmarcNoP: 'Не вказано обовʼязковий параметр p — політику обробки. Без нього запис недійсний.',
    dmarcPNone: 'Політика p=none — лише спостереження. Звіти надходять, але підроблені листи доставляються як зазвичай. Це стартовий щабель, на ньому не варто зупинятися надовго.',
    dmarcPQuarantine: 'Політика p=quarantine — листи, що не пройшли перевірку, надсилаються в спам.',
    dmarcPReject: 'Політика p=reject — листи, що не пройшли перевірку, відхиляються. Найсуворіший захист від підробки вашого домену.',
    dmarcPUnknown: p => 'Невідоме значення p=' + p + '. Допустимі лише none, quarantine і reject.',
    dmarcNoRua: 'Не задано адресу для звітів (rua). Ви не дізнаєтеся, хто розсилає листи від вашого імені — а це головна користь DMARC.',
    dmarcRua: addr => 'Зведені звіти надходять на: ' + addr,
    dmarcPct: pct => 'pct=' + pct + ' — політика застосовується лише до частини листів. Решта проходить без перевірки.',
    dmarcSp: sp => 'Для піддоменів задано окрему політику sp=' + sp + '.',
    dmarcSpInherit: 'Окремої політики для піддоменів немає — вони успадковують основну.',
    dmarcRuf: 'Задано ruf — докладні звіти за кожним листом. Вони містять фрагменти чужого листування, надсилають їх небагато хто, і зберігати таке варто усвідомлено.',
    dkimNoP: 'У записі немає параметра p — відкритого ключа. Підпис перевірити неможливо.',
    dkimRevoked: 'Ключ відкликано (p= порожній). Селектор існує, але підписи за ним більше не приймаються.',
    dkimEd25519: 'Ключ ed25519 — сучасний і короткий. Зважте, що частина поштових серверів його поки не перевіряє.',
    dkimWeak: 'Схоже на ключ 1024 біти. Він ще працює, але вважається слабким — під час наступної зміни ключа варто взяти 2048.',
    dkimStrong: 'Довжина ключа відповідає 2048 бітам — це сьогоднішня норма.',
    dkimTest: 'Прапорець t=y — режим випробувань. Отримувачі не застосовуватимуть до таких листів суворих заходів. Після налаштування його прибирають.',
    dkimNotFoundCustom: sel => 'Селектор «' + sel + '» не знайдено. Перевірте написання — воно береться із заголовка s= у підписі листа.',
    dkimNotFoundKnown: n => 'Жоден із ' + n + ' поширених селекторів не знайдено. Це НЕ означає, що DKIM відсутній: селектор — довільне слово, і дізнатися його з DNS не можна. Подивіться його в заголовку свого листа й введіть вручну.',
    mxNone: 'MX-записів немає — домен не приймає пошту. Якщо це домен лише для сайту, так і задумано.',
    mxEmpty: 'Стоїть «порожній MX» — домен явно оголошено таким, що не приймає пошту. Це правильний спосіб так сказати.',
    mxCount: n => 'Поштових серверів: ' + n + '. Менший пріоритет — вища черга.',
    thPriority: 'Пріоритет',
    thServer: 'Сервер',
    titleMx: 'Поштові сервери (MX)',
    titleSpf: 'SPF — хто має право надсилати листи',
    titleDkim: 'DKIM — підпис листів',
    titleDmarc: 'DMARC — що робити з підробками',
    badgeOk: 'Налаштовано',
    badgeWarn: 'Є зауваження',
    badgeErr: 'Проблема',
    selectorLabel: sel => 'Селектор: ' + sel,
    domainHead: (domain, count) => 'Домен: ' + domain + ' · DNS-запитів зроблено: ' + count,
    summaryErrHead: n => 'Знайдено проблем: ' + n,
    summaryErrSub: 'Листи від вашого домену зараз легко підробити, а частина ваших власних листів може потрапляти в спам.',
    summaryWarnHead: n => 'Зауважень: ' + n,
    summaryWarnSub: 'Основу налаштовано, але захист можна посилити.',
    summaryOkHead: 'Усе гаразд',
    summaryOkSub: 'MX, SPF і DMARC налаштовано розумно.',
    disclaimer: 'Перевірка показує лише те, що опубліковано в DNS. Вона не надсилає листів і не може підтвердити, що пошта справді доходить.',
  },
};
function t_mc(key) {
  const dict = T_MC[L_MC] || T_MC.ru;
  const v = dict[key];
  return v !== undefined ? v : T_MC.ru[key];
}

// Предохранитель: у SPF бывают циклические include, а сама запись может
// увести в глубокую цепочку чужих доменов. Без потолка вкладка зависнет.
const MAX_REQUESTS = 80;
let requestCount = 0;

// Селекторы DKIM нельзя узнать из DNS — они не перечисляются.
// Поэтому перебираем те, что ставят распространённые почтовые службы.
// Список неизбежно неполный, и об этом честно написано на странице.
const KNOWN_SELECTORS = [
  'google', 'selector1', 'selector2', 'default', 'dkim', 'mail', 's1', 's2',
  'k1', 'k2', 'mandrill', 'zoho', 'yandex', 'mailru', 'sendgrid', 'amazonses',
  'mta', 'smtp', 'key1', 'dkim1', 'postmark', 'sm', 'protonmail', 'mailjet'
];

// ============================================================
// Запрос к DNS
// ============================================================
async function dnsQuery(name, type) {
  if (++requestCount > MAX_REQUESTS) throw new Error(t_mc('tooManyRequests'));
  const url = DOH + '?name=' + encodeURIComponent(name) + '&type=' + type;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(t_mc('dnsNoResponse'));
  return resp.json();
}

// TXT в ответе DoH приходит в кавычках, а длинные записи разрезаны
// на куски по 255 байт: "часть1" "часть2". Их надо склеить — иначе
// открытый ключ DKIM порвётся ровно посередине.
function txtValue(raw) {
  const parts = raw.match(/"([^"]*)"/g);
  if (!parts) return raw.trim();
  return parts.map(p => p.slice(1, -1)).join('');
}

async function txtRecords(name) {
  const data = await dnsQuery(name, 'TXT');
  if (!data.Answer) return [];
  return data.Answer.filter(a => a.type === 16).map(a => txtValue(a.data));
}

// ============================================================
// Разбор SPF
// ============================================================
function parseSpf(records) {
  return records.filter(r => /^v=spf1(\s|$)/i.test(r.trim()));
}

// Механизмы, каждый из которых стоит одного DNS-запроса (RFC 7208).
const LOOKUP_MECHS = /^[+\-~?]?(a|mx|ptr|exists|include)(:|$)/i;

// Считаем запросы рекурсивно: лимит в 10 распространяется на всю цепочку
// include, а не только на свою запись. Об это спотыкаются чаще всего —
// добавили ещё один сервис рассылок, и SPF молча перестал работать.
async function countLookups(domain, seen, depth) {
  seen = seen || {};
  depth = depth || 0;
  if (depth > 10 || seen[domain]) return { count: 0, loop: !!seen[domain] };
  seen[domain] = true;

  let records;
  try { records = parseSpf(await txtRecords(domain)); }
  catch (e) { return { count: 0, failed: true }; }
  if (!records.length) return { count: 0, missing: true };

  let count = 0, loop = false;
  const terms = records[0].trim().split(/\s+/).slice(1);

  for (const term of terms) {
    const redirect = term.match(/^redirect=(.+)$/i);
    if (redirect) {
      count++;
      const sub = await countLookups(redirect[1].toLowerCase(), seen, depth + 1);
      count += sub.count; loop = loop || sub.loop;
      continue;
    }
    if (!LOOKUP_MECHS.test(term)) continue;
    count++;
    const inc = term.match(/^[+\-~?]?include:(.+)$/i);
    if (inc) {
      const sub = await countLookups(inc[1].toLowerCase(), seen, depth + 1);
      count += sub.count; loop = loop || sub.loop;
    }
  }
  return { count: count, loop: loop };
}

function analyzeSpf(records) {
  const out = [];
  if (!records.length) {
    out.push({ level: 'err', text: t_mc('spfMissing') });
    return out;
  }
  if (records.length > 1) {
    out.push({ level: 'err', text: t_mc('spfMultiple')(records.length) });
  }

  const rec = records[0];
  const terms = rec.trim().split(/\s+/);
  const allTerm = terms.find(t => /^[+\-~?]?all$/i.test(t));

  if (!allTerm) {
    out.push({ level: 'warn', text: t_mc('spfNoAll') });
  } else {
    const sign = allTerm[0];
    if (sign === '+' || /^all$/i.test(allTerm)) {
      out.push({ level: 'err', text: t_mc('spfPlusAll') });
    } else if (sign === '?') {
      out.push({ level: 'warn', text: t_mc('spfQuestionAll') });
    } else if (sign === '~') {
      out.push({ level: 'ok', text: t_mc('spfTildeAll') });
    } else if (sign === '-') {
      out.push({ level: 'ok', text: t_mc('spfDashAll') });
    }
  }

  if (terms.some(t => /^[+\-~?]?ptr(:|$)/i.test(t))) {
    out.push({ level: 'warn', text: t_mc('spfPtr') });
  }
  if (rec.length > 450) {
    out.push({ level: 'warn', text: t_mc('spfTooLong')(rec.length) });
  }
  return out;
}

// ============================================================
// Разбор DMARC
// ============================================================
function parseDmarcTags(rec) {
  const tags = {};
  rec.split(';').forEach(part => {
    const m = part.trim().match(/^([a-z]+)\s*=\s*(.*)$/i);
    if (m) tags[m[1].toLowerCase()] = m[2].trim();
  });
  return tags;
}

function analyzeDmarc(records) {
  const out = [];
  const dmarc = records.filter(r => /^v=DMARC1(\s*;|$)/i.test(r.trim()));

  if (!dmarc.length) {
    out.push({ level: 'err', text: t_mc('dmarcMissing') });
    return { findings: out, records: [] };
  }
  if (dmarc.length > 1) {
    out.push({ level: 'err', text: t_mc('dmarcMultiple') });
  }

  const tags = parseDmarcTags(dmarc[0]);
  const p = (tags.p || '').toLowerCase();

  if (!p) {
    out.push({ level: 'err', text: t_mc('dmarcNoP') });
  } else if (p === 'none') {
    out.push({ level: 'warn', text: t_mc('dmarcPNone') });
  } else if (p === 'quarantine') {
    out.push({ level: 'ok', text: t_mc('dmarcPQuarantine') });
  } else if (p === 'reject') {
    out.push({ level: 'ok', text: t_mc('dmarcPReject') });
  } else {
    out.push({ level: 'err', text: t_mc('dmarcPUnknown')(p) });
  }

  if (!tags.rua) {
    out.push({ level: 'warn', text: t_mc('dmarcNoRua') });
  } else {
    out.push({ level: 'ok', text: t_mc('dmarcRua')(tags.rua) });
  }

  if (tags.pct !== undefined && tags.pct !== '100') {
    out.push({ level: 'warn', text: t_mc('dmarcPct')(tags.pct) });
  }
  if (tags.sp) {
    out.push({ level: 'ok', text: t_mc('dmarcSp')(tags.sp) });
  } else if (p === 'reject' || p === 'quarantine') {
    out.push({ level: 'ok', text: t_mc('dmarcSpInherit') });
  }
  if (tags.ruf) {
    out.push({ level: 'warn', text: t_mc('dmarcRuf') });
  }
  return { findings: out, records: dmarc };
}

// ============================================================
// DKIM
// ============================================================
function analyzeDkimKey(rec) {
  const out = [];
  const tags = parseDmarcTags(rec); // формат тегов тот же: a=b; c=d
  const p = tags.p !== undefined ? tags.p.replace(/\s/g, '') : undefined;

  if (p === undefined) {
    out.push({ level: 'err', text: t_mc('dkimNoP') });
    return out;
  }
  if (p === '') {
    out.push({ level: 'err', text: t_mc('dkimRevoked') });
    return out;
  }
  const kind = (tags.k || 'rsa').toLowerCase();
  if (kind === 'ed25519') {
    out.push({ level: 'ok', text: t_mc('dkimEd25519') });
  } else if (p.length < 300) {
    out.push({ level: 'warn', text: t_mc('dkimWeak') });
  } else {
    out.push({ level: 'ok', text: t_mc('dkimStrong') });
  }
  if (/(^|;)\s*t\s*=\s*[^;]*y/i.test(rec)) {
    out.push({ level: 'warn', text: t_mc('dkimTest') });
  }
  return out;
}

async function findDkim(domain, custom) {
  const list = custom ? [custom] : KNOWN_SELECTORS;
  const found = [];
  for (const sel of list) {
    if (requestCount > MAX_REQUESTS - 5) break;
    let recs;
    try { recs = await txtRecords(sel + '._domainkey.' + domain); }
    catch (e) { continue; }
    const dk = recs.filter(r => /(^|;)\s*(v=DKIM1|p=)/i.test(r));
    if (dk.length) found.push({ selector: sel, record: dk[0] });
  }
  return found;
}

// ============================================================
// Основная проверка
// ============================================================
async function runCheck() {
  let domain = domainInput.value.trim().toLowerCase();
  if (!domain) { showToast(t_mc('enterDomain')); return; }
  domain = domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '').replace(/^.*@/, '');
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain) && !/^xn--/.test(domain)) {
    showError(t_mc('badDomain'));
    return;
  }

  const custom = selInput.value.trim().replace(/[^a-z0-9._-]/gi, '');

  requestCount = 0;
  errorEl.style.display = 'none';
  resultsEl.style.display = 'none';
  loadingEl.style.display = 'flex';
  btnCheck.disabled = true;

  try {
    loadingText.textContent = t_mc('stepMx');
    const mx = await dnsQuery(domain, 'MX');

    loadingText.textContent = t_mc('stepSpf');
    const spfRecords = parseSpf(await txtRecords(domain));

    loadingText.textContent = t_mc('stepLookups');
    const lookups = spfRecords.length ? await countLookups(domain) : { count: 0 };

    loadingText.textContent = t_mc('stepDmarc');
    const dmarcRecords = await txtRecords('_dmarc.' + domain);

    loadingText.textContent = custom ? t_mc('stepDkimCustom')(custom) : t_mc('stepDkimKnown');
    const dkim = await findDkim(domain, custom);

    render(domain, mx, spfRecords, lookups, dmarcRecords, dkim, custom);
  } catch (e) {
    showError(e.message || t_mc('checkFailed'));
  } finally {
    loadingEl.style.display = 'none';
    btnCheck.disabled = false;
  }
}

// ============================================================
// Отрисовка
// ============================================================
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function findingsHtml(list) {
  if (!list.length) return '';
  return '<ul class="mc-findings">' + list.map(f =>
    '<li class="mc-f-' + f.level + '"><span class="mc-f-icon">' +
    (f.level === 'ok' ? '✅' : f.level === 'warn' ? '⚠️' : '⛔') +
    '</span><span>' + esc(f.text) + '</span></li>').join('') + '</ul>';
}

function card(title, icon, badge, level, body) {
  return '<div class="mc-card">' +
    '<div class="mc-card-head"><span class="mc-card-icon">' + icon + '</span>' +
    '<h3 class="mc-card-title">' + esc(title) + '</h3>' +
    '<span class="mc-badge mc-badge-' + level + '">' + esc(badge) + '</span></div>' +
    body + '</div>';
}

function worstLevel(list) {
  if (list.some(f => f.level === 'err')) return 'err';
  if (list.some(f => f.level === 'warn')) return 'warn';
  return 'ok';
}

function badge() {
  return { ok: t_mc('badgeOk'), warn: t_mc('badgeWarn'), err: t_mc('badgeErr') };
}

function render(domain, mx, spfRecords, lookups, dmarcRecords, dkim, custom) {
  let html = '';
  const BADGE = badge();

  // ---- MX ----
  const mxAnswers = (mx.Answer || []).filter(a => a.type === 15);
  const mxFindings = [];
  let mxBody = '';
  if (!mxAnswers.length) {
    mxFindings.push({ level: 'err', text: t_mc('mxNone') });
  } else if (mxAnswers.length === 1 && /^\d+\s+\.$/.test(mxAnswers[0].data.trim())) {
    mxFindings.push({ level: 'ok', text: t_mc('mxEmpty') });
  } else {
    const rows = mxAnswers.map(a => {
      const parts = a.data.trim().split(/\s+/);
      return '<tr><td class="mc-prio">' + esc(parts[0]) + '</td><td class="mc-mono">' + esc(parts.slice(1).join(' ')) + '</td></tr>';
    }).join('');
    mxBody = '<table class="mc-table"><thead><tr><th>' + esc(t_mc('thPriority')) + '</th><th>' + esc(t_mc('thServer')) + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
    mxFindings.push({ level: 'ok', text: t_mc('mxCount')(mxAnswers.length) });
  }
  html += card(t_mc('titleMx'), '📮', BADGE[worstLevel(mxFindings)], worstLevel(mxFindings), mxBody + findingsHtml(mxFindings));

  // ---- SPF ----
  const spfFindings = analyzeSpf(spfRecords);
  if (spfRecords.length) {
    if (lookups.loop) {
      spfFindings.push({ level: 'err', text: t_mc('spfLoop') });
    }
    if (lookups.count > 10) {
      spfFindings.push({ level: 'err', text: t_mc('spfOverLimit')(lookups.count) });
    } else if (lookups.count >= 8) {
      spfFindings.push({ level: 'warn', text: t_mc('spfNearLimit')(lookups.count) });
    } else {
      spfFindings.push({ level: 'ok', text: t_mc('spfLookupsOk')(lookups.count) });
    }
  }
  const spfBody = spfRecords.map(r => '<div class="mc-record">' + esc(r) + '</div>').join('');
  html += card(t_mc('titleSpf'), '📤', BADGE[worstLevel(spfFindings)], worstLevel(spfFindings), spfBody + findingsHtml(spfFindings));

  // ---- DKIM ----
  const dkimFindings = [];
  let dkimBody = '';
  if (!dkim.length) {
    dkimFindings.push({
      level: 'warn',
      text: custom
        ? t_mc('dkimNotFoundCustom')(custom)
        : t_mc('dkimNotFoundKnown')(KNOWN_SELECTORS.length)
    });
  } else {
    dkim.forEach(d => {
      dkimBody += '<div class="mc-sel">' + esc(t_mc('selectorLabel')(d.selector)).replace(esc(d.selector), '<strong>' + esc(d.selector) + '</strong>') + '</div>' +
                  '<div class="mc-record">' + esc(d.record) + '</div>';
      analyzeDkimKey(d.record).forEach(f => dkimFindings.push(f));
    });
  }
  html += card(t_mc('titleDkim'), '🔏', BADGE[worstLevel(dkimFindings)], worstLevel(dkimFindings), dkimBody + findingsHtml(dkimFindings));

  // ---- DMARC ----
  const dm = analyzeDmarc(dmarcRecords);
  const dmarcBody = dm.records.map(r => '<div class="mc-record">' + esc(r) + '</div>').join('');
  html += card(t_mc('titleDmarc'), '🛡️', BADGE[worstLevel(dm.findings)], worstLevel(dm.findings), dmarcBody + findingsHtml(dm.findings));

  // ---- Итог ----
  const all = mxFindings.concat(spfFindings, dkimFindings, dm.findings);
  const errs = all.filter(f => f.level === 'err').length;
  const warns = all.filter(f => f.level === 'warn').length;
  let summary;
  if (errs) summary = '<div class="mc-summary mc-sum-err"><strong>' + esc(t_mc('summaryErrHead')(errs)) + '</strong><span>' + esc(t_mc('summaryErrSub')) + '</span></div>';
  else if (warns) summary = '<div class="mc-summary mc-sum-warn"><strong>' + esc(t_mc('summaryWarnHead')(warns)) + '</strong><span>' + esc(t_mc('summaryWarnSub')) + '</span></div>';
  else summary = '<div class="mc-summary mc-sum-ok"><strong>' + esc(t_mc('summaryOkHead')) + '</strong><span>' + esc(t_mc('summaryOkSub')) + '</span></div>';

  resultsEl.innerHTML =
    '<div class="mc-domain-head">' + esc(t_mc('domainHead')(domain, requestCount)).replace(esc(domain), '<strong>' + esc(domain) + '</strong>') + '</div>' +
    summary + html +
    '<p class="mc-disclaimer">' + esc(t_mc('disclaimer')) + '</p>';
  resultsEl.style.display = 'block';
}

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.style.display = 'block';
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

btnCheck.addEventListener('click', runCheck);
domainInput.addEventListener('keydown', e => { if (e.key === 'Enter') runCheck(); });
selInput.addEventListener('keydown', e => { if (e.key === 'Enter') runCheck(); });
