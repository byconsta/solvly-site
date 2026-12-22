const toast = document.getElementById('toast');

const L_IP = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_IP = {
  ru: {
    copied: 'IP скопирован!',
    notDetermined: 'Не удалось определить',
    unknownBrowser: 'Неизвестный',
    unknownOs: 'Неизвестная',
    yandexBrowser: 'Яндекс Браузер',
  },
  en: {
    copied: 'IP copied!',
    notDetermined: 'Could not determine',
    unknownBrowser: 'Unknown',
    unknownOs: 'Unknown',
    yandexBrowser: 'Yandex Browser',
  },
  es: {
    copied: '¡IP copiada!',
    notDetermined: 'No se pudo determinar',
    unknownBrowser: 'Desconocido',
    unknownOs: 'Desconocido',
    yandexBrowser: 'Yandex Browser',
  },
    uk: {
    copied: 'IP скопійовано!',
    notDetermined: 'Не вдалося визначити',
    unknownBrowser: 'Невідомий',
    unknownOs: 'Невідома',
    yandexBrowser: 'Яндекс Браузер',
  },
};
function t_ip(key) {
  const dict = T_IP[L_IP] || T_IP.ru;
  const v = dict[key];
  return v !== undefined ? v : T_IP.ru[key];
}

async function loadInfo() {
  let ipData = null;

  // Пробуем несколько API по очереди
  const apis = [
    () => fetch('https://ipwho.is/').then(r => r.json()).then(d => ({
      ip: d.ip, country: d.country, city: d.city,
      isp: d.connection?.isp || d.connection?.org || '—',
      region: d.region, timezone: d.timezone?.id,
      lat: d.latitude, lon: d.longitude,
      country_code: d.country_code, version: d.type
    })),
    () => fetch('https://freeipapi.com/api/json').then(r => r.json()).then(d => ({
      ip: d.ipAddress, country: d.countryName, city: d.cityName,
      isp: '—', region: d.regionName, timezone: d.timeZone,
      lat: d.latitude, lon: d.longitude,
      country_code: d.countryCode, version: d.ipVersion === 6 ? 'IPv6' : 'IPv4'
    })),
    () => fetch('https://api.country.is/').then(r => r.json()).then(d => ({
      ip: d.ip, country: d.country, city: '—',
      isp: '—', region: '—', timezone: '—',
      lat: null, lon: null,
      country_code: d.country, version: 'IPv4'
    })),
  ];

  for (const api of apis) {
    try {
      ipData = await api();
      if (ipData && ipData.ip) break;
    } catch {}
  }

  if (ipData && ipData.ip) {
    document.getElementById('ip-address').textContent      = ipData.ip || '—';
    document.getElementById('ip-country').textContent      = ipData.country || '—';
    document.getElementById('ip-city').textContent         = ipData.city || '—';
    document.getElementById('ip-isp').textContent          = ipData.isp || '—';
    document.getElementById('ip-region').textContent       = ipData.region || '—';
    document.getElementById('ip-timezone').textContent     = ipData.timezone || '—';
    document.getElementById('ip-country-code').textContent = ipData.country_code
      ? `${ipData.country_code} ${getFlag(ipData.country_code)}`
      : '—';
    document.getElementById('ip-type').textContent         = ipData.version || 'IPv4';

    if (ipData.lat && ipData.lon) {
      document.getElementById('ip-coords').innerHTML =
        `<a href="https://www.openstreetmap.org/?mlat=${ipData.lat}&mlon=${ipData.lon}&zoom=10" target="_blank" rel="noopener">${(+ipData.lat).toFixed(4)}, ${(+ipData.lon).toFixed(4)}</a>`;
    }
  } else {
    document.getElementById('ip-address').textContent = t_ip('notDetermined');
  }

  // Браузер и система
  const ua = navigator.userAgent;
  document.getElementById('ua-browser').textContent  = getBrowser(ua);
  document.getElementById('ua-os').textContent       = getOS(ua);
  document.getElementById('ua-screen').textContent   = `${screen.width} × ${screen.height} px (${window.devicePixelRatio}x)`;
  document.getElementById('ua-lang').textContent     = navigator.language || navigator.languages?.[0] || '—';

  document.getElementById('ip-loading').style.display = 'none';
  document.getElementById('ip-result').style.display  = 'block';
}

// Копировать IP
document.getElementById('btn-copy-ip').addEventListener('click', () => {
  const ip = document.getElementById('ip-address').textContent;
  if (ip && ip !== '—') {
    navigator.clipboard.writeText(ip).then(() => showToast(t_ip('copied')));
  }
});

document.getElementById('btn-refresh').addEventListener('click', () => {
  document.getElementById('ip-result').style.display  = 'none';
  document.getElementById('ip-loading').style.display = 'flex';
  loadInfo();
});

// Определяем браузер из UA
function getBrowser(ua) {
  if (/Edg\//.test(ua))     return 'Microsoft Edge';
  if (/OPR\//.test(ua))     return 'Opera';
  if (/YaBrowser\//.test(ua)) return t_ip('yandexBrowser');
  if (/Chrome\//.test(ua))  return 'Google Chrome';
  if (/Firefox\//.test(ua)) return 'Mozilla Firefox';
  if (/Safari\//.test(ua))  return 'Safari';
  return t_ip('unknownBrowser');
}

// Определяем ОС из UA
function getOS(ua) {
  if (/Windows NT 10/.test(ua)) return 'Windows 10/11';
  if (/Windows NT 6\.3/.test(ua)) return 'Windows 8.1';
  if (/Windows/.test(ua))       return 'Windows';
  if (/Mac OS X/.test(ua))      return 'macOS';
  if (/Android/.test(ua))       return 'Android';
  if (/iPhone|iPad/.test(ua))   return 'iOS';
  if (/Linux/.test(ua))         return 'Linux';
  return t_ip('unknownOs');
}

// Флаг из кода страны (эмодзи)
function getFlag(code) {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)
  );
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

loadInfo();
