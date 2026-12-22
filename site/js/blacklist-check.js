// ============================================================
// Проверка IP и домена в чёрных списках (DNSBL/URIBL).
// Всё в браузере через DNS-over-HTTPS — сервер не задействован.
//
// Главная особенность, которую нельзя прятать: часть списков
// (Spamhaus, URIBL, SURBL) запрещает обращаться к себе через публичные
// резолверы и вместо ответа отдаёт код отказа. Такой ответ ОБЯЗАН
// показываться как «список не ответил», а не как «чисто» — иначе
// человек решит, что у него всё хорошо, хотя проверки не было.
// ============================================================

const inputEl   = document.getElementById('bl-target');
const btnCheck  = document.getElementById('btn-check');
const loadingEl = document.getElementById('bl-loading');
const loadText  = document.getElementById('bl-loading-text');
const errorEl   = document.getElementById('bl-error');
const resultsEl = document.getElementById('bl-results');
const toast     = document.getElementById('toast');

const T_BL = {
  ru: {
    tooManyRequests: 'Слишком много DNS-запросов',
    dnsNoResponse: 'DNS-сервер не ответил',
    enterTarget: 'Введите IP-адрес или домен',
    notIpOrDomain: 'Не похоже ни на IP-адрес, ни на домен. Примеры: 8.8.8.8 или example.com',
    findingAddresses: 'Ищем адреса домена…',
    checkingIp: (ip, n) => 'Проверяем ' + ip + ' по ' + n + ' спискам…',
    checkingDomain: 'Проверяем домен по спискам…',
    checkFailed: 'Не удалось выполнить проверку',
    labelListed: 'В списке', labelClean: 'Не найден', labelRefused: 'Отказ', labelError: 'Нет ответа',
    code: 'Код: ',
    checkAndDelist: 'проверить и выйти из списка ↗',
    refusedNote: 'Список не отвечает на запросы через публичный DNS. Проверку по нему считайте невыполненной — сходите на сайт списка напрямую: ',
    open: 'открыть ↗',
    summaryListed: (n) => 'Найден в списках: ' + n,
    summaryListedSub: 'Письма с этого адреса будут отклоняться или попадать в спам. Ниже у каждого списка ссылка на его страницу проверки — выходить нужно в каждом отдельно, единой кнопки не существует.',
    summaryNoneChecked: 'Проверка не состоялась',
    summaryNoneCheckedSub: 'Ни один список не дал ответа через публичный DNS. Это не значит «чисто» — это значит, что узнать не удалось.',
    summaryOk: 'В проверенных списках не найден',
    summaryOkSub: (checked, total) => 'Ответ дали ' + checked + ' из ' + total + '. Чёрных списков в мире сотни, и эта выборка охватывает лишь распространённые.',
    domainHeading: (d) => 'Домен ' + d,
    addressHeading: (ip) => 'Адрес ' + ip,
    parseFailed: 'Не удалось разобрать адрес — проверка пропущена.',
    skippedIpv6: (n) => 'Пропущено списков: ' + n + ' — они не поддерживают IPv6. Это ограничение самих списков, а не проверки.',
    truncatedNote: 'У домена больше трёх адресов — проверены первые три.',
    checkedHead: (target, n) => 'Проверено: ' + target + ' · DNS-запросов сделано: ' + n,
    disclaimer: 'Чёрные списки ведут независимые организации по своим правилам. Попадание в один из них не всегда означает, что вы рассылали спам: адрес мог достаться от прежнего владельца или попасть в список целой подсетью. Этот инструмент только читает опубликованные данные и не может ни добавить адрес в список, ни удалить из него.',
  },
  en: {
    tooManyRequests: 'Too many DNS queries',
    dnsNoResponse: 'The DNS server did not respond',
    enterTarget: 'Enter an IP address or domain',
    notIpOrDomain: "Doesn't look like an IP address or a domain. Examples: 8.8.8.8 or example.com",
    findingAddresses: "Finding the domain's addresses…",
    checkingIp: (ip, n) => 'Checking ' + ip + ' against ' + n + ' lists…',
    checkingDomain: 'Checking the domain against lists…',
    checkFailed: 'Failed to run the check',
    labelListed: 'Listed', labelClean: 'Not found', labelRefused: 'Refused', labelError: 'No response',
    code: 'Code: ',
    checkAndDelist: 'check and request delisting ↗',
    refusedNote: "This list doesn't respond to requests via public DNS. Treat the check against it as not performed — visit the list's own site directly: ",
    open: 'open ↗',
    summaryListed: (n) => 'Found on lists: ' + n,
    summaryListedSub: 'Mail from this address will be rejected or sent to spam. Below, each list has a link to its own checking page — delisting has to be requested separately from each one; there is no single "remove everywhere" button.',
    summaryNoneChecked: 'The check could not be completed',
    summaryNoneCheckedSub: "None of the lists responded over public DNS. This doesn't mean \"clean\" — it means we couldn't find out.",
    summaryOk: 'Not found on the checked lists',
    summaryOkSub: (checked, total) => checked + ' of ' + total + ' responded. There are hundreds of blacklists worldwide, and this set only covers the common ones.',
    domainHeading: (d) => 'Domain ' + d,
    addressHeading: (ip) => 'Address ' + ip,
    parseFailed: "Couldn't parse the address — the check was skipped.",
    skippedIpv6: (n) => 'Lists skipped: ' + n + " — they don't support IPv6. This is a limitation of those lists, not of the check.",
    truncatedNote: 'The domain has more than three addresses — the first three were checked.',
    checkedHead: (target, n) => 'Checked: ' + target + ' · DNS queries made: ' + n,
    disclaimer: "Blacklists are run by independent organizations under their own rules. Being listed on one doesn't always mean you sent spam: the address may have come from a previous owner, or it may be listed as part of an entire subnet. This tool only reads published data and can't add an address to a list or remove one from it.",
  },
  es: {
    tooManyRequests: 'Demasiadas consultas DNS',
    dnsNoResponse: 'El servidor DNS no respondió',
    enterTarget: 'Introduce una dirección IP o un dominio',
    notIpOrDomain: 'No parece una dirección IP ni un dominio. Ejemplos: 8.8.8.8 o example.com',
    findingAddresses: 'Buscando las direcciones del dominio…',
    checkingIp: (ip, n) => 'Comprobando ' + ip + ' en ' + n + ' listas…',
    checkingDomain: 'Comprobando el dominio en las listas…',
    checkFailed: 'No se pudo realizar la comprobación',
    labelListed: 'En la lista', labelClean: 'No encontrado', labelRefused: 'Rechazado', labelError: 'Sin respuesta',
    code: 'Código: ',
    checkAndDelist: 'comprobar y solicitar la exclusión ↗',
    refusedNote: 'Esta lista no responde a las consultas por DNS público. Considera la comprobación no realizada — visita el sitio de la lista directamente: ',
    open: 'abrir ↗',
    summaryListed: (n) => 'Encontrado en listas: ' + n,
    summaryListedSub: 'El correo desde esta dirección será rechazado o irá a spam. Debajo, cada lista tiene un enlace a su propia página de comprobación — hay que solicitar la exclusión por separado en cada una; no existe un botón único para salir de todas.',
    summaryNoneChecked: 'No se pudo completar la comprobación',
    summaryNoneCheckedSub: 'Ninguna lista respondió por DNS público. Esto no significa "limpio" — significa que no se pudo saber.',
    summaryOk: 'No encontrado en las listas comprobadas',
    summaryOkSub: (checked, total) => 'Respondieron ' + checked + ' de ' + total + '. Hay cientos de listas negras en el mundo, y este conjunto solo cubre las más comunes.',
    domainHeading: (d) => 'Dominio ' + d,
    addressHeading: (ip) => 'Dirección ' + ip,
    parseFailed: 'No se pudo interpretar la dirección — se omitió la comprobación.',
    skippedIpv6: (n) => 'Listas omitidas: ' + n + ' — no admiten IPv6. Es una limitación de esas listas, no de la comprobación.',
    truncatedNote: 'El dominio tiene más de tres direcciones — se comprobaron las tres primeras.',
    checkedHead: (target, n) => 'Comprobado: ' + target + ' · Consultas DNS realizadas: ' + n,
    disclaimer: 'Las listas negras las gestionan organizaciones independientes con sus propias reglas. Aparecer en una de ellas no siempre significa que hayas enviado spam: la dirección puede haber pertenecido a un propietario anterior o estar listada como parte de toda una subred. Esta herramienta solo lee datos publicados y no puede añadir ni eliminar direcciones de una lista.',
  },
    uk: {
    tooManyRequests: 'Забагато DNS-запитів',
    dnsNoResponse: 'DNS-сервер не відповів',
    enterTarget: 'Введіть IP-адресу або домен',
    notIpOrDomain: 'Це не схоже ні на IP-адресу, ні на домен. Приклади: 8.8.8.8 або example.com',
    findingAddresses: 'Шукаємо адреси домену…',
    checkingIp: (ip, n) => 'Перевіряємо ' + ip + ' за ' + n + ' списками…',
    checkingDomain: 'Перевіряємо домен за списками…',
    checkFailed: 'Не вдалося виконати перевірку',
    labelListed: 'У списку', labelClean: 'Не знайдено', labelRefused: 'Відмова', labelError: 'Немає відповіді',
    code: 'Код: ',
    checkAndDelist: 'перевірити та вийти зі списку ↗',
    refusedNote: 'Список не відповідає на запити через публічний DNS. Перевірку за ним вважайте невиконаною — сходіть на сайт списку напряму: ',
    open: 'відкрити ↗',
    summaryListed: (n) => 'Знайдено в списках: ' + n,
    summaryListedSub: 'Листи з цієї адреси відхилятимуться або потрапятимуть у спам. Нижче в кожного списку посилання на його сторінку перевірки — виходити потрібно в кожному окремо, єдиної кнопки не існує.',
    summaryNoneChecked: 'Перевірка не відбулася',
    summaryNoneCheckedSub: 'Жоден список не дав відповіді через публічний DNS. Це не означає «чисто» — це означає, що дізнатися не вдалося.',
    summaryOk: 'У перевірених списках не знайдено',
    summaryOkSub: (checked, total) => 'Відповіли ' + checked + ' із ' + total + '. Чорних списків у світі сотні, і ця вибірка охоплює лише поширені.',
    domainHeading: (d) => 'Домен ' + d,
    addressHeading: (ip) => 'Адреса ' + ip,
    parseFailed: 'Не вдалося розібрати адресу — перевірку пропущено.',
    skippedIpv6: (n) => 'Пропущено списків: ' + n + ' — вони не підтримують IPv6. Це обмеження самих списків, а не перевірки.',
    truncatedNote: 'У домену більше трьох адрес — перевірено перші три.',
    checkedHead: (target, n) => 'Перевірено: ' + target + ' · DNS-запитів зроблено: ' + n,
    disclaimer: 'Чорні списки ведуть незалежні організації за своїми правилами. Потрапляння в один із них не завжди означає, що ви розсилали спам: адреса могла дістатися від попереднього власника або потрапити до списку цілою підмережею. Цей інструмент лише читає опубліковані дані й не може ні додати адресу до списку, ні видалити з нього.',
  },
};
const L_BL = (typeof SOLVLY_LANG !== 'undefined' && T_BL[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_bl(key) {
  const v = T_BL[L_BL][key];
  return v !== undefined ? v : T_BL.ru[key];
}

const DOH = 'https://dns.google/resolve';
const MAX_REQUESTS = 120;
let requestCount = 0;

// Списки для IP-адресов. `v6` — поддерживает ли список IPv6.
const IP_LISTS = [
  { zone: 'zen.spamhaus.org',       name: 'Spamhaus ZEN',      v6: true,  delist: 'https://check.spamhaus.org/' },
  { zone: 'bl.spamcop.net',         name: 'SpamCop',           v6: false, delist: 'https://www.spamcop.net/bl.shtml' },
  { zone: 'b.barracudacentral.org', name: 'Barracuda',         v6: false, delist: 'https://www.barracudacentral.org/rbl/removal-request' },
  { zone: 'dnsbl-1.uceprotect.net', name: 'UCEPROTECT L1',     v6: false, delist: 'https://www.uceprotect.net/en/rblcheck.php' },
  { zone: 'psbl.surriel.com',       name: 'PSBL',              v6: false, delist: 'https://psbl.org/remove' },
  { zone: 'bl.blocklist.de',        name: 'blocklist.de',      v6: true,  delist: 'https://www.blocklist.de/en/delist.html' },
  { zone: 'ix.dnsbl.manitu.net',    name: 'NiX Spam',          v6: false, delist: 'https://www.dnsbl.manitu.net/lookup.php' },
  { zone: 'dnsbl.dronebl.org',      name: 'DroneBL',           v6: true,  delist: 'https://dronebl.org/lookup' },
  { zone: 'spam.spamrats.com',      name: 'SpamRats',          v6: false, delist: 'https://spamrats.com/lookup.php' },
  { zone: 'all.s5h.net',            name: 's5h.net',           v6: false, delist: 'https://www.usenix.org.uk/content/rbl.html' },
  { zone: 'db.wpbl.info',           name: 'WPBL',              v6: false, delist: 'https://www.wpbl.info/' },
  { zone: 'truncate.gbudb.net',     name: 'GBUdb Truncate',    v6: false, delist: 'https://www.gbudb.com/truncate/' }
];

// Списки для доменов.
const DOMAIN_LISTS = [
  { zone: 'dbl.spamhaus.org', name: 'Spamhaus DBL', delist: 'https://check.spamhaus.org/' },
  { zone: 'multi.surbl.org',  name: 'SURBL',        delist: 'https://www.surbl.org/lookup' },
  { zone: 'multi.uribl.com',  name: 'URIBL',        delist: 'https://admin.uribl.com/' }
];

// ============================================================
// DNS
// ============================================================
async function dnsQuery(name, type) {
  if (++requestCount > MAX_REQUESTS) throw new Error(t_bl('tooManyRequests'));
  const resp = await fetch(DOH + '?name=' + encodeURIComponent(name) + '&type=' + (type || 'A'));
  if (!resp.ok) throw new Error(t_bl('dnsNoResponse'));
  return resp.json();
}

// ============================================================
// Адреса
// ============================================================
function isIpv4(s) {
  const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  return !!m && m.slice(1).every(o => +o >= 0 && +o <= 255 && !/^0\d/.test(o));
}

function isIpv6(s) {
  return s.indexOf(':') !== -1 && /^[0-9a-f:]+$/i.test(s);
}

function reverseIpv4(ip) {
  return ip.split('.').reverse().join('.');
}

// IPv6 в DNSBL записывается «нибблами» задом наперёд: каждая
// шестнадцатеричная цифра отдельной меткой, всего 32 штуки.
function expandIpv6(ip) {
  let head = ip, tail = '';
  if (ip.indexOf('::') !== -1) {
    const parts = ip.split('::');
    head = parts[0]; tail = parts[1] || '';
  }
  const h = head ? head.split(':').filter(Boolean) : [];
  const t = tail ? tail.split(':').filter(Boolean) : [];
  const missing = 8 - h.length - t.length;
  if (missing < 0) return null;
  const groups = h.concat(new Array(ip.indexOf('::') !== -1 ? missing : 0).fill('0'), t);
  if (groups.length !== 8) return null;
  // Через map + join нельзя: null от битой группы join превратит в пустую
  // строку, и мусорный адрес молча проедет дальше. Ловил на '2001:zzzz::1'.
  let flat = '';
  for (let i = 0; i < groups.length; i++) {
    if (!/^[0-9a-f]{1,4}$/i.test(groups[i])) return null;
    flat += ('0000' + groups[i].toLowerCase()).slice(-4);
  }
  return flat;
}

function reverseIpv6(ip) {
  const flat = expandIpv6(ip);
  if (!flat) return null;
  return flat.split('').reverse().join('.');
}

// ============================================================
// Разбор ответа списка
// ============================================================
// Возвращает: 'listed' | 'clean' | 'refused' | 'error'
function classify(data, zone) {
  if (!data) return 'error';

  // NXDOMAIN — адреса в списке нет. Это нормальный отрицательный ответ.
  if (data.Status === 3) return 'clean';
  if (data.Status !== 0) return 'error';

  const ips = (data.Answer || []).filter(a => a.type === 1).map(a => a.data);
  if (!ips.length) return 'clean';

  // 127.255.255.x — служебные коды: «запрос через публичный резолвер»,
  // «превышен лимит», «ошибка запроса». Ответом о репутации они не являются.
  if (ips.some(ip => /^127\.255\.255\./.test(ip))) return 'refused';

  // URIBL и SURBL на отказ отвечают именно 127.0.0.1.
  if (/uribl|surbl/.test(zone) && ips.indexOf('127.0.0.1') !== -1) return 'refused';

  return 'listed';
}

async function checkZone(query, zone) {
  let data = null;
  try { data = await dnsQuery(query + '.' + zone, 'A'); }
  catch (e) { return { status: 'error', codes: [] }; }

  const status = classify(data, zone);
  const codes = (data.Answer || []).filter(a => a.type === 1).map(a => a.data);

  // Причину (TXT) спрашиваем только когда действительно в списке —
  // это лишний запрос, и на чистых адресах он не нужен.
  let reason = '';
  if (status === 'listed') {
    try {
      const txt = await dnsQuery(query + '.' + zone, 'TXT');
      const rec = (txt.Answer || []).filter(a => a.type === 16)[0];
      if (rec) reason = rec.data.replace(/"/g, '').trim();
    } catch (e) { /* причина необязательна */ }
  }
  return { status: status, codes: codes, reason: reason };
}

// Запускаем пачками: разом все три десятка запросов часть браузеров
// и сам резолвер начинают придерживать, и проверка идёт дольше.
async function inBatches(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    const batch = items.slice(i, i + size);
    const res = await Promise.all(batch.map(fn));
    res.forEach(r => out.push(r));
  }
  return out;
}

// ============================================================
// Основная проверка
// ============================================================
async function runCheck() {
  let target = inputEl.value.trim().toLowerCase();
  if (!target) { showToast(t_bl('enterTarget')); return; }
  target = target.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^.*@/, '').replace(/^\[|\]$/g, '');

  requestCount = 0;
  errorEl.style.display = 'none';
  resultsEl.style.display = 'none';
  loadingEl.style.display = 'flex';
  btnCheck.disabled = true;

  try {
    let ips = [], domain = null, truncated = false;

    if (isIpv4(target) || isIpv6(target)) {
      ips = [target];
    } else {
      if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(target) && !/^xn--/.test(target)) {
        throw new Error(t_bl('notIpOrDomain'));
      }
      domain = target.replace(/^www\./, '');
      loadText.textContent = t_bl('findingAddresses');
      const a = await dnsQuery(domain, 'A');
      ips = (a.Answer || []).filter(r => r.type === 1).map(r => r.data);
      // Больше трёх адресов проверять смысла мало: у крупных площадок их
      // десятки, а лимит запросов один на всех.
      if (ips.length > 3) { ips = ips.slice(0, 3); truncated = true; }
    }

    const ipResults = [];
    for (const ip of ips) {
      const v6 = isIpv6(ip);
      const rev = v6 ? reverseIpv6(ip) : reverseIpv4(ip);
      if (!rev) { ipResults.push({ ip: ip, bad: true, rows: [] }); continue; }

      const lists = IP_LISTS.filter(l => !v6 || l.v6);
      loadText.textContent = t_bl('checkingIp')(ip, lists.length);
      const rows = await inBatches(lists, 6, async l => {
        const r = await checkZone(rev, l.zone);
        return { list: l, res: r };
      });
      ipResults.push({ ip: ip, v6: v6, rows: rows, skipped: v6 ? IP_LISTS.length - lists.length : 0 });
    }

    let domainRows = [];
    if (domain) {
      loadText.textContent = t_bl('checkingDomain');
      domainRows = await inBatches(DOMAIN_LISTS, 3, async l => {
        const r = await checkZone(domain, l.zone);
        return { list: l, res: r };
      });
    }

    render(target, domain, ipResults, domainRows, truncated);
  } catch (e) {
    showError(e.message || t_bl('checkFailed'));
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

const LABEL = {
  listed:  { text: t_bl('labelListed'),  cls: 'listed'  },
  clean:   { text: t_bl('labelClean'),   cls: 'clean'   },
  refused: { text: t_bl('labelRefused'), cls: 'refused' },
  error:   { text: t_bl('labelError'),   cls: 'error'   }
};

function rowsHtml(rows) {
  return '<table class="bl-table"><tbody>' + rows.map(r => {
    const st = LABEL[r.res.status];
    const extra = r.res.status === 'listed'
      ? '<div class="bl-reason">' + (r.res.reason ? esc(r.res.reason) : t_bl('code') + esc(r.res.codes.join(', '))) +
        ' · <a href="' + esc(r.list.delist) + '" target="_blank" rel="noopener nofollow">' + t_bl('checkAndDelist') + '</a></div>'
      : r.res.status === 'refused'
        ? '<div class="bl-reason">' + t_bl('refusedNote') + '<a href="' + esc(r.list.delist) + '" target="_blank" rel="noopener nofollow">' + t_bl('open') + '</a></div>'
        : '';
    return '<tr class="bl-row bl-row-' + st.cls + '">' +
      '<td class="bl-name">' + esc(r.list.name) + '<div class="bl-zone">' + esc(r.list.zone) + '</div>' + extra + '</td>' +
      '<td class="bl-status"><span class="bl-badge bl-badge-' + st.cls + '">' + st.text + '</span></td>' +
      '</tr>';
  }).join('') + '</tbody></table>';
}

function render(target, domain, ipResults, domainRows, truncated) {
  const all = [];
  ipResults.forEach(r => r.rows.forEach(x => all.push(x)));
  domainRows.forEach(x => all.push(x));

  const listed  = all.filter(r => r.res.status === 'listed').length;
  const refused = all.filter(r => r.res.status === 'refused' || r.res.status === 'error').length;
  const checked = all.length - refused;

  let summary;
  if (listed) {
    summary = '<div class="bl-summary bl-sum-err"><strong>' + t_bl('summaryListed')(listed) + '</strong>' +
      '<span>' + t_bl('summaryListedSub') + '</span></div>';
  } else if (checked === 0) {
    summary = '<div class="bl-summary bl-sum-warn"><strong>' + t_bl('summaryNoneChecked') + '</strong>' +
      '<span>' + t_bl('summaryNoneCheckedSub') + '</span></div>';
  } else {
    summary = '<div class="bl-summary bl-sum-ok"><strong>' + t_bl('summaryOk') + '</strong>' +
      '<span>' + t_bl('summaryOkSub')(checked, all.length) + '</span></div>';
  }

  let html = '';

  if (domainRows.length) {
    html += '<div class="bl-block"><h3 class="bl-block-title">' + t_bl('domainHeading')('<span class="bl-mono">' + esc(domain) + '</span>') + '</h3>' + rowsHtml(domainRows) + '</div>';
  }

  ipResults.forEach(r => {
    if (r.bad) {
      html += '<div class="bl-block"><h3 class="bl-block-title">' + t_bl('addressHeading')('<span class="bl-mono">' + esc(r.ip) + '</span>') + '</h3>' +
        '<p class="bl-note">' + t_bl('parseFailed') + '</p></div>';
      return;
    }
    let note = '';
    if (r.skipped) {
      note = '<p class="bl-note">' + t_bl('skippedIpv6')(r.skipped) + '</p>';
    }
    html += '<div class="bl-block"><h3 class="bl-block-title">' + t_bl('addressHeading')('<span class="bl-mono">' + esc(r.ip) + '</span>') + '</h3>' + note + rowsHtml(r.rows) + '</div>';
  });

  if (truncated) {
    html += '<p class="bl-note">' + t_bl('truncatedNote') + '</p>';
  }

  resultsEl.innerHTML =
    '<div class="bl-head">' + t_bl('checkedHead')('<strong>' + esc(target) + '</strong>', requestCount) + '</div>' +
    summary + html +
    '<p class="bl-disclaimer">' + t_bl('disclaimer') + '</p>';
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
inputEl.addEventListener('keydown', e => { if (e.key === 'Enter') runCheck(); });
