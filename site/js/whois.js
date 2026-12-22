const domainInput = document.getElementById('whois-domain');
const loading = document.getElementById('whois-loading');
const errorEl = document.getElementById('whois-error');
const resultEl = document.getElementById('whois-result');
const toast = document.getElementById('toast');

// Зоны, которые идут через наш PHP whois (порт 43) — нет публичного RDAP
const PHP_ZONES = ['ru', 'рф', 'by', 'su', 'ua', 'kz', 'uz'];

const L_WH = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_WH = {
  ru: {
    enterDomain: 'Введите домен',
    fetchFailed: 'Не удалось получить данные',
    domainNotFound: 'Домен не зарегистрирован или не найден',
    noPublicRdap: tld => `Для зоны .${tld} нет публичного RDAP`,
    domainFree: 'Домен свободен — не зарегистрирован',
    registered: 'Домен зарегистрирован',
    expired: 'Домен просрочен',
    expiredSub: 'Срок регистрации истёк',
    expiringSoon: 'Скоро истекает',
    daysLeft: n => `Осталось ${n} ${plural(n,'день','дня','дней')} до окончания`,
    stillActive: n => `Активен ещё ${n} ${plural(n,'день','дня','дней')}`,
    labelDomain: 'Домен',
    labelRegistrar: 'Регистратор',
    labelCreated: 'Зарегистрирован',
    labelExpires: 'Истекает',
    labelUpdated: 'Обновлён',
    locale: 'ru-RU',
    statusMap: {
      'client transfer prohibited': 'Запрет передачи (клиент)',
      'server transfer prohibited': 'Запрет передачи (сервер)',
      'client delete prohibited': 'Запрет удаления (клиент)',
      'server delete prohibited': 'Запрет удаления (сервер)',
      'client update prohibited': 'Запрет изменений (клиент)',
      'client renew prohibited': 'Запрет продления (клиент)',
      'active': 'Активен', 'inactive': 'Неактивен', 'ok': 'OK',
      'registered, delegated, verified': 'Зарегистрирован и делегирован',
      'auto renew period': 'Автопродление',
      'redemption period': 'Период восстановления',
      'pending delete': 'Ожидает удаления',
    },
  },
  en: {
    enterDomain: 'Enter a domain',
    fetchFailed: 'Could not fetch the data',
    domainNotFound: 'The domain is not registered or was not found',
    noPublicRdap: tld => `There's no public RDAP for the .${tld} zone`,
    domainFree: 'The domain is available — not registered',
    registered: 'Domain is registered',
    expired: 'Domain has expired',
    expiredSub: 'The registration period has ended',
    expiringSoon: 'Expiring soon',
    daysLeft: n => `${n} ${n===1?'day':'days'} left until expiration`,
    stillActive: n => `Active for ${n} more ${n===1?'day':'days'}`,
    labelDomain: 'Domain',
    labelRegistrar: 'Registrar',
    labelCreated: 'Registered',
    labelExpires: 'Expires',
    labelUpdated: 'Updated',
    locale: 'en-US',
    statusMap: {
      'client transfer prohibited': 'Transfer prohibited (client)',
      'server transfer prohibited': 'Transfer prohibited (server)',
      'client delete prohibited': 'Delete prohibited (client)',
      'server delete prohibited': 'Delete prohibited (server)',
      'client update prohibited': 'Update prohibited (client)',
      'client renew prohibited': 'Renew prohibited (client)',
      'active': 'Active', 'inactive': 'Inactive', 'ok': 'OK',
      'registered, delegated, verified': 'Registered and delegated',
      'auto renew period': 'Auto-renew period',
      'redemption period': 'Redemption period',
      'pending delete': 'Pending delete',
    },
  },
  es: {
    enterDomain: 'Introduce un dominio',
    fetchFailed: 'No se pudieron obtener los datos',
    domainNotFound: 'El dominio no está registrado o no se encontró',
    noPublicRdap: tld => `No hay RDAP público para la zona .${tld}`,
    domainFree: 'El dominio está libre — no registrado',
    registered: 'El dominio está registrado',
    expired: 'El dominio ha caducado',
    expiredSub: 'El periodo de registro ha terminado',
    expiringSoon: 'Caduca pronto',
    daysLeft: n => `Quedan ${n} ${n===1?'día':'días'} para que termine`,
    stillActive: n => `Activo ${n} ${n===1?'día':'días'} más`,
    labelDomain: 'Dominio',
    labelRegistrar: 'Registrador',
    labelCreated: 'Registrado',
    labelExpires: 'Caduca',
    labelUpdated: 'Actualizado',
    locale: 'es-ES',
    statusMap: {
      'client transfer prohibited': 'Transferencia prohibida (cliente)',
      'server transfer prohibited': 'Transferencia prohibida (servidor)',
      'client delete prohibited': 'Eliminación prohibida (cliente)',
      'server delete prohibited': 'Eliminación prohibida (servidor)',
      'client update prohibited': 'Modificación prohibida (cliente)',
      'client renew prohibited': 'Renovación prohibida (cliente)',
      'active': 'Activo', 'inactive': 'Inactivo', 'ok': 'OK',
      'registered, delegated, verified': 'Registrado y delegado',
      'auto renew period': 'Renovación automática',
      'redemption period': 'Periodo de recuperación',
      'pending delete': 'Pendiente de eliminación',
    },
  },
    uk: {
    enterDomain: 'Введіть домен',
    fetchFailed: 'Не вдалося отримати дані',
    domainNotFound: 'Домен не зареєстровано або не знайдено',
    noPublicRdap: tld => `Для зони .${tld} немає публічного RDAP`,
    domainFree: 'Домен вільний — не зареєстровано',
    registered: 'Домен зареєстровано',
    expired: 'Домен прострочено',
    expiredSub: 'Строк реєстрації минув',
    expiringSoon: 'Незабаром спливає',
    daysLeft: n => `Залишилося ${n} ${plural(n,'день','дні','днів')} до закінчення`,
    stillActive: n => `Активний ще ${n} ${plural(n,'день','дні','днів')}`,
    labelDomain: 'Домен',
    labelRegistrar: 'Реєстратор',
    labelCreated: 'Зареєстровано',
    labelExpires: 'Спливає',
    labelUpdated: 'Оновлено',
    locale: 'uk-UA',
    statusMap: {
      'client transfer prohibited': 'Заборона передавання (клієнт)',
      'server transfer prohibited': 'Заборона передавання (сервер)',
      'client delete prohibited': 'Заборона видалення (клієнт)',
      'server delete prohibited': 'Заборона видалення (сервер)',
      'client update prohibited': 'Заборона змін (клієнт)',
      'client renew prohibited': 'Заборона продовження (клієнт)',
      'active': 'Активний', 'inactive': 'Неактивний', 'ok': 'OK',
      'registered, delegated, verified': 'Зареєстровано та делеговано',
      'auto renew period': 'Автопродовження',
      'redemption period': 'Період відновлення',
      'pending delete': 'Очікує видалення',
    },
  },
};
function t_wh(key) {
  const dict = T_WH[L_WH] || T_WH.ru;
  const v = dict[key];
  return v !== undefined ? v : T_WH.ru[key];
}

document.getElementById('btn-check').addEventListener('click', check);
domainInput.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });

async function check() {
  let domain = domainInput.value.trim().toLowerCase();
  if (!domain) { showToast(t_wh('enterDomain')); return; }

  domain = domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');
  const tld = domain.split('.').pop();

  loading.style.display = 'flex';
  errorEl.style.display = 'none';
  resultEl.style.display = 'none';

  try {
    if (PHP_ZONES.includes(tld)) {
      await checkViaPHP(domain);
    } else {
      await checkViaRDAP(domain, tld);
    }
  } catch(e) {
    loading.style.display = 'none';
    errorEl.style.display = 'block';
    errorEl.textContent = '❌ ' + (e.message || t_wh('fetchFailed'));
  }
}

// ============================================================
// RDAP (браузер) — для международных зон
// ============================================================
async function checkViaRDAP(domain, tld) {
  const resp = await fetch('https://rdap.org/domain/' + encodeURIComponent(domain));

  if (resp.status === 404) throw new Error(t_wh('domainNotFound'));
  if (!resp.ok) throw new Error(t_wh('noPublicRdap')(tld));

  const d = await resp.json();

  // Извлекаем данные из RDAP-структуры
  let created = null, expires = null, updated = null;
  (d.events || []).forEach(e => {
    if (e.eventAction === 'registration') created = e.eventDate;
    if (e.eventAction === 'expiration') expires = e.eventDate;
    if (e.eventAction === 'last changed' || e.eventAction === 'last update') updated = e.eventDate;
  });

  let registrar = '—';
  (d.entities || []).forEach(ent => {
    if (ent.roles && ent.roles.includes('registrar') && ent.vcardArray && ent.vcardArray[1]) {
      const fn = ent.vcardArray[1].find(v => v[0] === 'fn');
      if (fn) registrar = fn[3];
    }
  });

  const nameservers = (d.nameservers || []).map(ns => (ns.ldhName || '').toLowerCase());
  const statuses = (d.status || []).map(translateStatus);

  render({
    domain: d.ldhName || domain,
    registrar, created, expires, updated, nameservers, statuses,
  });
}

// ============================================================
// PHP whois (порт 43) — для .ru .by .рф и др.
// ============================================================
async function checkViaPHP(domain) {
  const resp = await fetch('/whois.php?domain=' + encodeURIComponent(domain));
  const d = await resp.json();

  if (d.error) throw new Error(d.error);
  if (d.registered === false) throw new Error(t_wh('domainFree'));

  render({
    domain: d.domain || domain,
    registrar: d.registrar || '—',
    created: d.created,
    expires: d.expires,
    updated: d.updated,
    nameservers: d.nameservers || [],
    statuses: (d.statuses || []).map(translateStatus),
  });
}

// ============================================================
// Общий рендер
// ============================================================
function render(d) {
  loading.style.display = 'none';
  resultEl.style.display = 'block';

  const card = document.getElementById('whois-status-card');
  const icon = document.getElementById('whois-status-icon');
  const title = document.getElementById('whois-status-title');
  const sub = document.getElementById('whois-status-sub');
  card.className = 'whois-status-card';

  if (d.expires) {
    const daysLeft = Math.floor((new Date(d.expires) - Date.now()) / 86400000);
    if (isNaN(daysLeft)) {
      card.classList.add('valid');
      icon.textContent = '✅';
      title.textContent = t_wh('registered');
      sub.textContent = d.domain;
    } else if (daysLeft < 0) {
      card.classList.add('invalid');
      icon.textContent = '⛔';
      title.textContent = t_wh('expired');
      sub.textContent = t_wh('expiredSub');
    } else if (daysLeft <= 30) {
      card.classList.add('warning');
      icon.textContent = '⚠️';
      title.textContent = t_wh('expiringSoon');
      sub.textContent = t_wh('daysLeft')(daysLeft);
    } else {
      card.classList.add('valid');
      icon.textContent = '✅';
      title.textContent = t_wh('registered');
      sub.textContent = t_wh('stillActive')(daysLeft);
    }
  } else {
    card.classList.add('valid');
    icon.textContent = '✅';
    title.textContent = t_wh('registered');
    sub.textContent = d.domain;
  }

  const rows = [
    [t_wh('labelDomain'), d.domain],
    [t_wh('labelRegistrar'), d.registrar || '—'],
    [t_wh('labelCreated'), fmtDate(d.created)],
    [t_wh('labelExpires'), fmtDate(d.expires)],
    [t_wh('labelUpdated'), fmtDate(d.updated)],
  ];
  document.getElementById('whois-details').innerHTML = rows.map(([k,v]) => `
    <div class="whois-detail-row">
      <span class="whois-detail-label">${k}</span>
      <span class="whois-detail-value">${escHtml(v)}</span>
    </div>
  `).join('');

  const nsBlock = document.getElementById('whois-ns-block');
  if (d.nameservers && d.nameservers.length) {
    nsBlock.style.display = 'block';
    document.getElementById('whois-ns').innerHTML = d.nameservers.map(ns =>
      `<span class="whois-ns-item">${escHtml(ns)}</span>`
    ).join('');
  } else {
    nsBlock.style.display = 'none';
  }

  const stBlock = document.getElementById('whois-statuses-block');
  if (d.statuses && d.statuses.length) {
    stBlock.style.display = 'block';
    document.getElementById('whois-statuses').innerHTML = d.statuses.map(s =>
      `<span class="whois-status-badge">${escHtml(s)}</span>`
    ).join('');
  } else {
    stBlock.style.display = 'none';
  }
}

function translateStatus(s) {
  const map = t_wh('statusMap');
  return map[s.toLowerCase()] || s;
}

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(t_wh('locale'), { day: '2-digit', month: 'long', year: 'numeric' });
}

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

function escHtml(s) {
  return String(s == null ? '—' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

const params = new URLSearchParams(location.search);
if (params.get('domain')) {
  domainInput.value = params.get('domain');
  check();
}
