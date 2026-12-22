const domainInput = document.getElementById('dns-domain');
const loading  = document.getElementById('dns-loading');
const errorEl  = document.getElementById('dns-error');
const results  = document.getElementById('dns-results');
const toast    = document.getElementById('toast');

let currentType = 'ALL';

// Числовые коды типов DNS (для парсинга ответа Google DoH)
const TYPE_CODES = {
  1: 'A', 28: 'AAAA', 5: 'CNAME', 15: 'MX',
  2: 'NS', 16: 'TXT', 6: 'SOA', 257: 'CAA',
};

const T_DNS = {
  ru: {
    typeNames: {
      A: 'A — IPv4 адрес', AAAA: 'AAAA — IPv6 адрес', MX: 'MX — Почтовые серверы',
      CNAME: 'CNAME — Псевдоним', NS: 'NS — DNS серверы', TXT: 'TXT — Текстовые записи',
      SOA: 'SOA — Зона', CAA: 'CAA — Сертификаты',
    },
    enterDomain: 'Введите домен',
    checking: 'Запрашиваем DNS...',
    lookupFailed: 'Не удалось получить DNS-записи',
    serverDown: 'DNS сервер недоступен',
    notFound: 'Домен не найден',
    recordsFor: (d) => 'Записи для ' + d,
    noRecords: (t) => 'Записи' + (t !== 'ALL' ? ' типа ' + t : '') + ' не найдены для этого домена',
    copied: 'Скопировано!',
    ttlSec: 'с', ttlMin: 'м', ttlHour: 'ч', ttlDay: 'д',
  },
  en: {
    typeNames: {
      A: 'A — IPv4 address', AAAA: 'AAAA — IPv6 address', MX: 'MX — Mail servers',
      CNAME: 'CNAME — Alias', NS: 'NS — DNS servers', TXT: 'TXT — Text records',
      SOA: 'SOA — Zone', CAA: 'CAA — Certificates',
    },
    enterDomain: 'Enter a domain',
    checking: 'Querying DNS...',
    lookupFailed: 'Failed to get DNS records',
    serverDown: 'DNS server unavailable',
    notFound: 'Domain not found',
    recordsFor: (d) => 'Records for ' + d,
    noRecords: (t) => 'No' + (t !== 'ALL' ? ' ' + t + '-type' : '') + ' records found for this domain',
    copied: 'Copied!',
    ttlSec: 's', ttlMin: 'm', ttlHour: 'h', ttlDay: 'd',
  },
  es: {
    typeNames: {
      A: 'A — Dirección IPv4', AAAA: 'AAAA — Dirección IPv6', MX: 'MX — Servidores de correo',
      CNAME: 'CNAME — Alias', NS: 'NS — Servidores DNS', TXT: 'TXT — Registros de texto',
      SOA: 'SOA — Zona', CAA: 'CAA — Certificados',
    },
    enterDomain: 'Introduce un dominio',
    checking: 'Consultando DNS...',
    lookupFailed: 'No se pudieron obtener los registros DNS',
    serverDown: 'Servidor DNS no disponible',
    notFound: 'Dominio no encontrado',
    recordsFor: (d) => 'Registros de ' + d,
    noRecords: (t) => 'No se encontraron registros' + (t !== 'ALL' ? ' de tipo ' + t : '') + ' para este dominio',
    copied: '¡Copiado!',
    ttlSec: 's', ttlMin: 'min', ttlHour: 'h', ttlDay: 'd',
  },
    uk: {
    typeNames: {
      A: 'A — IPv4-адреса', AAAA: 'AAAA — IPv6-адреса', MX: 'MX — Поштові сервери',
      CNAME: 'CNAME — Псевдонім', NS: 'NS — DNS-сервери', TXT: 'TXT — Текстові записи',
      SOA: 'SOA — Зона', CAA: 'CAA — Сертифікати',
    },
    enterDomain: 'Введіть домен',
    checking: 'Запитуємо DNS...',
    lookupFailed: 'Не вдалося отримати DNS-записи',
    serverDown: 'DNS-сервер недоступний',
    notFound: 'Домен не знайдено',
    recordsFor: (d) => 'Записи для ' + d,
    noRecords: (t) => 'Записи' + (t !== 'ALL' ? ' типу ' + t : '') + ' не знайдено для цього домену',
    copied: 'Скопійовано!',
    ttlSec: 'с', ttlMin: 'хв', ttlHour: 'год', ttlDay: 'д',
  },
};
const L_DNS = (typeof SOLVLY_LANG !== 'undefined' && T_DNS[SOLVLY_LANG]) ? SOLVLY_LANG : 'ru';
function t_dns(key) {
  const v = T_DNS[L_DNS][key];
  return v !== undefined ? v : T_DNS.ru[key];
}

const TYPE_INFO = {
  A:     { icon: '🌐', name: t_dns('typeNames').A },
  AAAA:  { icon: '🌐', name: t_dns('typeNames').AAAA },
  MX:    { icon: '📧', name: t_dns('typeNames').MX },
  CNAME: { icon: '🔗', name: t_dns('typeNames').CNAME },
  NS:    { icon: '🖥', name: t_dns('typeNames').NS },
  TXT:   { icon: '📝', name: t_dns('typeNames').TXT },
  SOA:   { icon: 'ℹ️', name: t_dns('typeNames').SOA },
  CAA:   { icon: '🔒', name: t_dns('typeNames').CAA },
};

// Выбор типа
document.querySelectorAll('.dns-type-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.dns-type-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentType = btn.dataset.type;
    if (domainInput.value.trim()) lookup();
  });
});

document.getElementById('btn-lookup').addEventListener('click', lookup);
domainInput.addEventListener('keydown', e => { if (e.key === 'Enter') lookup(); });

// ============================================================
// Основной запрос
// ============================================================
async function lookup() {
  let domain = domainInput.value.trim().toLowerCase();
  if (!domain) { showToast(t_dns('enterDomain')); return; }

  // Чистим от протокола и путей
  domain = domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');

  loading.style.display = 'flex';
  errorEl.style.display = 'none';
  results.style.display = 'none';

  const types = currentType === 'ALL'
    ? ['A', 'AAAA', 'MX', 'CNAME', 'NS', 'TXT', 'SOA', 'CAA']
    : [currentType];

  try {
    const allResults = {};
    await Promise.all(types.map(async type => {
      const data = await queryDNS(domain, type);
      allResults[type] = data;
    }));

    renderResults(domain, allResults, types);

  } catch(e) {
    loading.style.display = 'none';
    errorEl.style.display = 'block';
    errorEl.textContent = '❌ ' + (e.message || t_dns('lookupFailed'));
  }
}

// Запрос к Google DNS-over-HTTPS
async function queryDNS(domain, type) {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${type}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(t_dns('serverDown'));
  const data = await resp.json();

  // Status 3 = NXDOMAIN (домен не существует)
  if (data.Status === 3) throw new Error(t_dns('notFound'));

  return (data.Answer || []).filter(a => TYPE_CODES[a.type] === type);
}

// ============================================================
// Рендер
// ============================================================
function renderResults(domain, allResults, types) {
  loading.style.display = 'none';
  results.style.display = 'block';

  let html = `<div class="dns-domain-header">${t_dns('recordsFor')('<strong>' + escHtml(domain) + '</strong>')}</div>`;

  let hasAny = false;

  types.forEach(type => {
    const records = allResults[type] || [];
    if (!records.length) return;
    hasAny = true;

    const info = TYPE_INFO[type];
    html += `<div class="dns-section">
      <div class="dns-section-head">
        <span class="dns-section-icon">${info.icon}</span>
        <span class="dns-section-name">${info.name}</span>
        <span class="dns-section-count">${records.length}</span>
      </div>
      <div class="dns-records">`;

    records.forEach(r => {
      html += renderRecord(type, r);
    });

    html += `</div></div>`;
  });

  if (!hasAny) {
    html += `<div class="dns-empty">${t_dns('noRecords')(currentType)}</div>`;
  }

  results.innerHTML = html;

  // Копирование по клику на значение
  results.querySelectorAll('.dns-value-copy').forEach(el => {
    el.addEventListener('click', () => {
      navigator.clipboard.writeText(el.dataset.copy).then(() => showToast(t_dns('copied')));
    });
  });
}

function renderRecord(type, r) {
  const ttl = r.TTL ? `<span class="dns-ttl">TTL ${formatTTL(r.TTL)}</span>` : '';
  let value = r.data || '';

  // MX — разбираем приоритет и сервер
  if (type === 'MX') {
    const parts = value.split(/\s+/);
    const priority = parts[0];
    const server = parts.slice(1).join(' ').replace(/\.$/, '');
    return `<div class="dns-record">
      <span class="dns-mx-priority">${priority}</span>
      <span class="dns-value dns-value-copy" data-copy="${escAttr(server)}">${escHtml(server)}</span>
      ${ttl}
    </div>`;
  }

  // TXT — убираем внешние кавычки
  if (type === 'TXT') {
    value = value.replace(/^"|"$/g, '');
    return `<div class="dns-record">
      <span class="dns-value dns-value-copy dns-txt" data-copy="${escAttr(value)}">${escHtml(value)}</span>
      ${ttl}
    </div>`;
  }

  // SOA — форматируем
  if (type === 'SOA') {
    return `<div class="dns-record">
      <span class="dns-value dns-soa">${escHtml(value.replace(/\.$/, ''))}</span>
      ${ttl}
    </div>`;
  }

  // Остальные — убираем финальную точку
  value = value.replace(/\.$/, '');
  return `<div class="dns-record">
    <span class="dns-value dns-value-copy" data-copy="${escAttr(value)}">${escHtml(value)}</span>
    ${ttl}
  </div>`;
}

function formatTTL(sec) {
  if (sec < 60) return sec + t_dns('ttlSec');
  if (sec < 3600) return Math.round(sec/60) + t_dns('ttlMin');
  if (sec < 86400) return Math.round(sec/3600) + t_dns('ttlHour');
  return Math.round(sec/86400) + t_dns('ttlDay');
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function escAttr(s) {
  return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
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
  lookup();
}
