const domainInput = document.getElementById('up-domain');
const loading  = document.getElementById('up-loading');
const errorEl  = document.getElementById('up-error');
const resultEl = document.getElementById('up-result');
const toast    = document.getElementById('toast');

const L_UP = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_UP = {
  ru: {
    enterDomain: 'Введите домен',
    checkFailed: 'Не удалось проверить сайт',
    siteUp: 'Сайт работает',
    siteDown: 'Сайт недоступен',
    respMs: ms => `отклик ${ms} мс`,
    serverNoResponse: 'Сервер не отвечает',
    msUnit: 'мс',
    stageDns: 'DNS',
    stageTcp: 'TCP connect',
    stageTls: 'TLS',
    stageServer: 'Ответ сервера',
    stageTotal: 'Итого (TTFB)',
    timingsUnavailable: 'Тайминги недоступны — сервер не ответил по HTTP',
    pingAvg: 'среднее, мс',
    pingMin: 'минимум, мс',
    pingMax: 'максимум, мс',
    pingLoss: 'потери',
    pingDetail: (recv, sent) => `${recv} из ${sent} пакетов дошло`,
    pingBlocked: 'Сервер не отвечает на ICMP-пинг (часто заблокирован намеренно — это нормально)',
    traceFailed: 'Не удалось построить маршрут',
    traceNone: 'Маршрут не построен',
    traceTarget: (domain, ip) => `Маршрут до ${domain} (${ip})`,
    traceTimeout: '* * * запрос превысил интервал',
    traceTarget2: 'цель',
  },
  en: {
    enterDomain: 'Enter a domain',
    checkFailed: 'Could not check the site',
    siteUp: 'The site is up',
    siteDown: 'The site is unreachable',
    respMs: ms => `response ${ms} ms`,
    serverNoResponse: 'The server is not responding',
    msUnit: 'ms',
    stageDns: 'DNS',
    stageTcp: 'TCP connect',
    stageTls: 'TLS',
    stageServer: 'Server response',
    stageTotal: 'Total (TTFB)',
    timingsUnavailable: 'Timings unavailable — the server did not respond over HTTP',
    pingAvg: 'average, ms',
    pingMin: 'minimum, ms',
    pingMax: 'maximum, ms',
    pingLoss: 'loss',
    pingDetail: (recv, sent) => `${recv} of ${sent} packets received`,
    pingBlocked: 'The server does not respond to ICMP ping (often blocked deliberately — that\'s normal)',
    traceFailed: 'Could not trace the route',
    traceNone: 'No route was traced',
    traceTarget: (domain, ip) => `Route to ${domain} (${ip})`,
    traceTimeout: '* * * request timed out',
    traceTarget2: 'target',
  },
  es: {
    enterDomain: 'Introduce un dominio',
    checkFailed: 'No se pudo verificar el sitio',
    siteUp: 'El sitio funciona',
    siteDown: 'El sitio no está disponible',
    respMs: ms => `respuesta ${ms} ms`,
    serverNoResponse: 'El servidor no responde',
    msUnit: 'ms',
    stageDns: 'DNS',
    stageTcp: 'Conexión TCP',
    stageTls: 'TLS',
    stageServer: 'Respuesta del servidor',
    stageTotal: 'Total (TTFB)',
    timingsUnavailable: 'Tiempos no disponibles — el servidor no respondió por HTTP',
    pingAvg: 'promedio, ms',
    pingMin: 'mínimo, ms',
    pingMax: 'máximo, ms',
    pingLoss: 'pérdida',
    pingDetail: (recv, sent) => `${recv} de ${sent} paquetes recibidos`,
    pingBlocked: 'El servidor no responde al ping ICMP (a menudo bloqueado a propósito — es normal)',
    traceFailed: 'No se pudo trazar la ruta',
    traceNone: 'No se trazó ninguna ruta',
    traceTarget: (domain, ip) => `Ruta hasta ${domain} (${ip})`,
    traceTimeout: '* * * la solicitud superó el tiempo de espera',
    traceTarget2: 'destino',
  },
    uk: {
    enterDomain: 'Введіть домен',
    checkFailed: 'Не вдалося перевірити сайт',
    siteUp: 'Сайт працює',
    siteDown: 'Сайт недоступний',
    respMs: ms => `відгук ${ms} мс`,
    serverNoResponse: 'Сервер не відповідає',
    msUnit: 'мс',
    stageDns: 'DNS',
    stageTcp: 'TCP connect',
    stageTls: 'TLS',
    stageServer: 'Відповідь сервера',
    stageTotal: 'Разом (TTFB)',
    timingsUnavailable: 'Таймінги недоступні — сервер не відповів по HTTP',
    pingAvg: 'середнє, мс',
    pingMin: 'мінімум, мс',
    pingMax: 'максимум, мс',
    pingLoss: 'втрати',
    pingDetail: (recv, sent) => `${recv} із ${sent} пакетів дійшло`,
    pingBlocked: 'Сервер не відповідає на ICMP-пінг (часто заблокований навмисно — це нормально)',
    traceFailed: 'Не вдалося побудувати маршрут',
    traceNone: 'Маршрут не побудовано',
    traceTarget: (domain, ip) => `Маршрут до ${domain} (${ip})`,
    traceTimeout: '* * * запит перевищив інтервал',
    traceTarget2: 'ціль',
  },
};
function t_up(key) {
  const dict = T_UP[L_UP] || T_UP.ru;
  const v = dict[key];
  return v !== undefined ? v : T_UP.ru[key];
}

let currentDomain = '';

document.getElementById('btn-check').addEventListener('click', check);
domainInput.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });

async function check() {
  let domain = domainInput.value.trim();
  if (!domain) { showToast(t_up('enterDomain')); return; }

  loading.style.display = 'flex';
  errorEl.style.display = 'none';
  resultEl.style.display = 'none';
  document.getElementById('up-trace').innerHTML = '';
  document.getElementById('btn-trace').style.display = 'inline-flex';

  try {
    const resp = await fetch('/uptime.php?domain=' + encodeURIComponent(domain));
    const data = await resp.json();
    if (data.error) throw new Error(data.error);
    currentDomain = data.domain;
    render(data);
  } catch(e) {
    loading.style.display = 'none';
    errorEl.style.display = 'block';
    errorEl.textContent = '❌ ' + (e.message || t_up('checkFailed'));
  }
}

function render(d) {
  loading.style.display = 'none';
  resultEl.style.display = 'block';

  // Статус
  const card = document.getElementById('up-status-card');
  const icon = document.getElementById('up-status-icon');
  const title = document.getElementById('up-status-title');
  const sub = document.getElementById('up-status-sub');
  card.className = 'up-status-card';

  const http = d.http || {};
  if (d.up) {
    card.classList.add('up');
    icon.textContent = '✅';
    title.textContent = t_up('siteUp');
    const codeInfo = http.code ? `HTTP ${http.code}` : '';
    const speed = http.total_ms ? t_up('respMs')(http.total_ms) : '';
    sub.textContent = [codeInfo, speed].filter(Boolean).join(' · ') || `IP ${d.ip}`;
  } else {
    card.classList.add('down');
    icon.textContent = '⛔';
    title.textContent = t_up('siteDown');
    sub.textContent = http.error || t_up('serverNoResponse');
  }

  // Тайминги
  const tw = document.getElementById('up-timings');
  const msUnit = t_up('msUnit');
  if (http.total_ms) {
    const stages = [
      { label: t_up('stageDns'), val: http.dns_ms },
      { label: t_up('stageTcp'), val: round(http.connect_ms - http.dns_ms) },
      { label: t_up('stageTls'), val: http.tls_ms > 0 ? round(http.tls_ms - http.connect_ms) : 0 },
      { label: t_up('stageServer'), val: round(http.ttfb_ms - (http.tls_ms > 0 ? http.tls_ms : http.connect_ms)) },
    ];
    const max = http.ttfb_ms || 1;
    tw.innerHTML = `
      <div class="up-timing-bar">
        ${stages.map(s => s.val > 0 ? `
          <div class="up-timing-seg" style="flex:${Math.max(s.val, 0.5)}" title="${s.label}: ${s.val} ${msUnit}"></div>
        ` : '').join('')}
      </div>
      <div class="up-timing-list">
        ${stages.map(s => `
          <div class="up-timing-item">
            <span class="up-timing-dot"></span>
            <span class="up-timing-label">${s.label}</span>
            <span class="up-timing-val">${s.val} ${msUnit}</span>
          </div>`).join('')}
        <div class="up-timing-item total">
          <span class="up-timing-label">${t_up('stageTotal')}</span>
          <span class="up-timing-val">${http.ttfb_ms} ${msUnit}</span>
        </div>
      </div>`;
  } else {
    tw.innerHTML = `<div class="up-empty">${t_up('timingsUnavailable')}</div>`;
  }

  // Пинг
  const pw = document.getElementById('up-ping');
  const ping = d.ping;
  if (ping && ping.transmitted > 0) {
    const lossClass = ping.loss === 0 ? 'ok' : ping.loss < 100 ? 'warn' : 'bad';
    pw.innerHTML = `
      <div class="up-ping-cards">
        <div class="up-ping-card">
          <div class="up-ping-num">${ping.avg ?? '—'}</div>
          <div class="up-ping-label">${t_up('pingAvg')}</div>
        </div>
        <div class="up-ping-card">
          <div class="up-ping-num">${ping.min ?? '—'}</div>
          <div class="up-ping-label">${t_up('pingMin')}</div>
        </div>
        <div class="up-ping-card">
          <div class="up-ping-num">${ping.max ?? '—'}</div>
          <div class="up-ping-label">${t_up('pingMax')}</div>
        </div>
        <div class="up-ping-card ${lossClass}">
          <div class="up-ping-num">${ping.loss}%</div>
          <div class="up-ping-label">${t_up('pingLoss')}</div>
        </div>
      </div>
      <div class="up-ping-detail">${t_up('pingDetail')(ping.received, ping.transmitted)}</div>`;
  } else {
    pw.innerHTML = `<div class="up-empty">${t_up('pingBlocked')}</div>`;
  }
}

// ============================================================
// Трассировка
// ============================================================
document.getElementById('btn-trace').addEventListener('click', async () => {
  if (!currentDomain) return;
  const btn = document.getElementById('btn-trace');
  const tl = document.getElementById('up-trace-loading');
  const tw = document.getElementById('up-trace');

  btn.style.display = 'none';
  tl.style.display = 'flex';
  tw.innerHTML = '';

  try {
    const resp = await fetch('/uptime.php?action=trace&domain=' + encodeURIComponent(currentDomain));
    const data = await resp.json();
    tl.style.display = 'none';

    if (data.error) { tw.innerHTML = `<div class="up-empty">${escHtml(data.error)}</div>`; return; }
    renderTrace(data);
  } catch(e) {
    tl.style.display = 'none';
    tw.innerHTML = `<div class="up-empty">${t_up('traceFailed')}</div>`;
  }
});

function renderTrace(d) {
  const tw = document.getElementById('up-trace');
  if (!d.hops || !d.hops.length) {
    tw.innerHTML = `<div class="up-empty">${t_up('traceNone')}</div>`;
    return;
  }

  const msUnit = t_up('msUnit');
  tw.innerHTML = `
    <div class="up-trace-target">${escHtml(t_up('traceTarget')(d.domain, d.target_ip))}</div>
    <div class="up-hops">
      ${d.hops.map(h => `
        <div class="up-hop ${h.reached ? 'reached' : ''} ${!h.ip ? 'timeout' : ''}">
          <span class="up-hop-ttl">${h.ttl}</span>
          <div class="up-hop-info">
            ${h.ip
              ? `<span class="up-hop-ip">${escHtml(h.ip)}</span>${h.host ? `<span class="up-hop-host">${escHtml(h.host)}</span>` : ''}`
              : `<span class="up-hop-star">${t_up('traceTimeout')}</span>`}
          </div>
          ${h.ms != null ? `<span class="up-hop-ms">${h.ms} ${msUnit}</span>` : ''}
          ${h.reached ? `<span class="up-hop-flag">${t_up('traceTarget2')}</span>` : ''}
        </div>`).join('')}
    </div>`;
}

// ============================================================
function round(n) { return Math.round(n * 10) / 10; }

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// Автозапуск из ?domain=
const initDomain = new URLSearchParams(location.search).get('domain');
if (initDomain) { domainInput.value = initDomain; check(); }
