const domainInput = document.getElementById('ssl-domain');
const loading = document.getElementById('ssl-loading');
const errorEl = document.getElementById('ssl-error');
const resultEl = document.getElementById('ssl-result');
const toast = document.getElementById('toast');

const L_SSL = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_SSL = {
  ru: {
    enterDomain: 'Введите домен',
    checkFailed: 'Не удалось проверить сертификат',
    invalidTitle: 'Сертификат недействителен',
    invalidSub: 'Срок действия истёк или ещё не начался',
    expiringTitle: 'Скоро истекает',
    expiringSub: (days, unit) => 'Осталось ' + days + ' ' + unit + ' — пора обновлять',
    validTitle: 'Сертификат действителен',
    validSub: (days, unit) => 'Ещё ' + days + ' ' + unit + ' до истечения',
    daysLeft: (days, unit) => days + ' ' + unit,
    dayUnit: n => plural(n, 'день', 'дня', 'дней'),
    locale: 'ru-RU',
  },
  en: {
    enterDomain: 'Enter a domain',
    checkFailed: 'Could not check the certificate',
    invalidTitle: 'Certificate is invalid',
    invalidSub: 'It has expired or is not yet valid',
    expiringTitle: 'Expiring soon',
    expiringSub: (days, unit) => days + ' ' + unit + ' left — time to renew',
    validTitle: 'Certificate is valid',
    validSub: (days, unit) => days + ' ' + unit + ' left until expiry',
    daysLeft: (days, unit) => days + ' ' + unit,
    dayUnit: n => n === 1 ? 'day' : 'days',
    locale: 'en-US',
  },
  es: {
    enterDomain: 'Introduce un dominio',
    checkFailed: 'No se pudo verificar el certificado',
    invalidTitle: 'El certificado no es válido',
    invalidSub: 'Ha caducado o aún no es válido',
    expiringTitle: 'Caduca pronto',
    expiringSub: (days, unit) => 'Quedan ' + days + ' ' + unit + ' — es hora de renovarlo',
    validTitle: 'El certificado es válido',
    validSub: (days, unit) => 'Quedan ' + days + ' ' + unit + ' para que caduque',
    daysLeft: (days, unit) => days + ' ' + unit,
    dayUnit: n => n === 1 ? 'día' : 'días',
    locale: 'es-ES',
  },
    uk: {
    enterDomain: 'Введіть домен',
    checkFailed: 'Не вдалося перевірити сертифікат',
    invalidTitle: 'Сертифікат недійсний',
    invalidSub: 'Строк дії минув або ще не розпочався',
    expiringTitle: 'Незабаром спливає',
    expiringSub: (days, unit) => 'Залишилося ' + days + ' ' + unit + ' — час оновлювати',
    validTitle: 'Сертифікат чинний',
    validSub: (days, unit) => 'Ще ' + days + ' ' + unit + ' до спливу',
    daysLeft: (days, unit) => days + ' ' + unit,
    dayUnit: n => plural(n, 'день', 'дні', 'днів'),
    locale: 'uk-UA',
  },
};
function t_ssl(key) {
  const dict = T_SSL[L_SSL] || T_SSL.ru;
  const v = dict[key];
  return v !== undefined ? v : T_SSL.ru[key];
}

document.getElementById('btn-check').addEventListener('click', check);
domainInput.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });

async function check() {
  let domain = domainInput.value.trim();
  if (!domain) { showToast(t_ssl('enterDomain')); return; }

  loading.style.display = 'flex';
  errorEl.style.display = 'none';
  resultEl.style.display = 'none';

  try {
    const resp = await fetch('/ssl-check.php?domain=' + encodeURIComponent(domain));
    const data = await resp.json();

    if (data.error) throw new Error(data.error);
    render(data);

  } catch(e) {
    loading.style.display = 'none';
    errorEl.style.display = 'block';
    errorEl.textContent = '❌ ' + (e.message || t_ssl('checkFailed'));
  }
}

function render(d) {
  loading.style.display = 'none';
  resultEl.style.display = 'block';

  // Статус
  const card = document.getElementById('ssl-status-card');
  const icon = document.getElementById('ssl-status-icon');
  const title = document.getElementById('ssl-status-title');
  const sub = document.getElementById('ssl-status-sub');

  const unit = t_ssl('dayUnit')(d.days_left);

  card.className = 'ssl-status-card';
  if (!d.valid) {
    card.classList.add('invalid');
    icon.textContent = '⛔';
    title.textContent = t_ssl('invalidTitle');
    sub.textContent = t_ssl('invalidSub');
  } else if (d.days_left <= 14) {
    card.classList.add('warning');
    icon.textContent = '⚠️';
    title.textContent = t_ssl('expiringTitle');
    sub.textContent = t_ssl('expiringSub')(d.days_left, unit);
  } else {
    card.classList.add('valid');
    icon.textContent = '✅';
    title.textContent = t_ssl('validTitle');
    sub.textContent = t_ssl('validSub')(d.days_left, unit);
  }

  // Детали
  document.getElementById('ssl-subject').textContent = d.subject || '—';
  document.getElementById('ssl-issuer').textContent = d.issuer_cn
    ? `${d.issuer} (${d.issuer_cn})` : d.issuer || '—';
  document.getElementById('ssl-from').textContent = fmtDate(d.valid_from);
  document.getElementById('ssl-to').textContent = fmtDate(d.valid_to);

  const daysEl = document.getElementById('ssl-days');
  daysEl.textContent = t_ssl('daysLeft')(d.days_left, unit);
  daysEl.style.color = d.days_left <= 14 ? '#DC2626' : d.days_left <= 30 ? '#D97706' : '#16A34A';
  daysEl.style.fontWeight = '700';

  document.getElementById('ssl-sig').textContent = d.sig_type || '—';

  // SAN
  const sansBlock = document.getElementById('ssl-sans-block');
  if (d.sans && d.sans.length) {
    sansBlock.style.display = 'block';
    document.getElementById('ssl-sans').innerHTML = d.sans.map(s =>
      `<span class="ssl-san">${escHtml(s)}</span>`
    ).join('');
  } else {
    sansBlock.style.display = 'none';
  }
}

function fmtDate(unix) {
  if (!unix) return '—';
  return new Date(unix * 1000).toLocaleString(t_ssl('locale'), {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Автозапуск из ?domain=
const params = new URLSearchParams(location.search);
if (params.get('domain')) {
  domainInput.value = params.get('domain');
  check();
}
