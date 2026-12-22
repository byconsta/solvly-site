const JW_LANG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
const JW_L = ({
  ru: { loc:'ru-RU', chars:' символов', paste:'Вставьте токен', pasteFail:'Не удалось вставить', copied:'Скопировано!',
        bad:'Некорректный формат JWT. Токен должен состоять из 3 частей разделённых точками.', decFail:'Не удалось декодировать токен: ',
        exp:'Истекает (exp)', iat:'Выпущен (iat)', nbf:'Действителен с (nbf)', iss:'Издатель (iss)', sub:'Субъект (sub)', aud:'Аудитория (aud)',
        expired:'⛔ Токен истёк', valid:'✅ Действителен' },
  uk: { loc:'uk-UA', chars:' символів', paste:'Вставте токен', pasteFail:'Не вдалося вставити', copied:'Скопійовано!',
        bad:'Некоректний формат JWT. Токен має складатися з 3 частин, розділених крапками.', decFail:'Не вдалося декодувати токен: ',
        exp:'Спливає (exp)', iat:'Випущено (iat)', nbf:'Дійсний з (nbf)', iss:'Видавець (iss)', sub:'Суб’єкт (sub)', aud:'Аудиторія (aud)',
        expired:'⛔ Токен прострочений', valid:'✅ Дійсний' },
  en: { loc:'en-US', chars:' characters', paste:'Paste a token', pasteFail:'Could not paste', copied:'Copied!',
        bad:'Invalid JWT format. A token must consist of 3 parts separated by dots.', decFail:'Could not decode the token: ',
        exp:'Expires (exp)', iat:'Issued at (iat)', nbf:'Valid from (nbf)', iss:'Issuer (iss)', sub:'Subject (sub)', aud:'Audience (aud)',
        expired:'⛔ Token expired', valid:'✅ Valid' },
  es: { loc:'es-ES', chars:' caracteres', paste:'Pega un token', pasteFail:'No se pudo pegar', copied:'¡Copiado!',
        bad:'Formato JWT no válido. El token debe constar de 3 partes separadas por puntos.', decFail:'No se pudo decodificar el token: ',
        exp:'Caduca (exp)', iat:'Emitido (iat)', nbf:'Válido desde (nbf)', iss:'Emisor (iss)', sub:'Sujeto (sub)', aud:'Audiencia (aud)',
        expired:'⛔ Token caducado', valid:'✅ Válido' },
})[JW_LANG] || null;
const input     = document.getElementById('jwt-input');
const hint      = document.getElementById('jwt-hint');
const errorEl   = document.getElementById('jwt-error');
const resultEl  = document.getElementById('jwt-result');
const toast     = document.getElementById('toast');

let lastDecoded = null;

input.addEventListener('input', () => {
  hint.textContent = input.value.length.toLocaleString(JW_L.loc) + JW_L.chars;
  decode();
});

document.getElementById('btn-clear').addEventListener('click', () => {
  input.value = '';
  hint.textContent = JW_L.paste;
  resultEl.style.display = 'none';
  errorEl.style.display = 'none';
});

document.getElementById('btn-paste').addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    input.value = text.trim();
    hint.textContent = input.value.length.toLocaleString(JW_L.loc) + JW_L.chars;
    decode();
  } catch { showToast(JW_L.pasteFail); }
});

document.getElementById('btn-sample').addEventListener('click', () => {
  input.value = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6ItCa0LjRgNC40LvQuyIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjoxNzgwMDAwMDAwfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  hint.textContent = input.value.length.toLocaleString(JW_L.loc) + JW_L.chars;
  decode();
});

// ============================================================
// Декодирование
// ============================================================
function decode() {
  const token = input.value.trim();

  if (!token) {
    resultEl.style.display = 'none';
    errorEl.style.display = 'none';
    return;
  }

  const parts = token.split('.');

  if (parts.length !== 3) {
    showError(JW_L.bad);
    return;
  }

  let header, payload;
  try {
    header  = JSON.parse(base64UrlDecode(parts[0]));
    payload = JSON.parse(base64UrlDecode(parts[1]));
  } catch(e) {
    showError(JW_L.decFail + e.message);
    return;
  }

  errorEl.style.display = 'none';
  resultEl.style.display = 'block';

  lastDecoded = { header, payload };

  renderColoredToken(parts);
  renderJSON('jwt-header-output', header);
  renderJSON('jwt-payload-output', payload);
  renderClaimsInfo(payload);
}

function base64UrlDecode(str) {
  // base64url -> base64
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const decoded = atob(str);
  // UTF-8 декодирование
  try {
    return decodeURIComponent(
      [...decoded].map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
    );
  } catch {
    return decoded;
  }
}

function showError(msg) {
  errorEl.style.display = 'block';
  errorEl.textContent = '❌ ' + msg;
  resultEl.style.display = 'none';
}

// ============================================================
// Цветной токен
// ============================================================
function renderColoredToken(parts) {
  const el = document.getElementById('jwt-colored-token');
  el.innerHTML =
    `<span class="jwt-part header-color">${escHtml(parts[0])}</span>` +
    `<span class="jwt-dot">.</span>` +
    `<span class="jwt-part payload-color">${escHtml(parts[1])}</span>` +
    `<span class="jwt-dot">.</span>` +
    `<span class="jwt-part signature-color">${escHtml(parts[2])}</span>`;
}

// ============================================================
// JSON вывод с подсветкой
// ============================================================
function renderJSON(elId, obj) {
  const formatted = JSON.stringify(obj, null, 2);
  document.getElementById(elId).innerHTML = syntaxHighlight(formatted);
}

function syntaxHighlight(json) {
  return escHtml(json).replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    match => {
      let cls = 'json-num';
      if (/^"/.test(match)) cls = /:$/.test(match) ? 'json-key' : 'json-str';
      else if (/true|false/.test(match)) cls = 'json-bool';
      else if (/null/.test(match)) cls = 'json-null';
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

// ============================================================
// Информация о claims (exp, iat и т.д.)
// ============================================================
function renderClaimsInfo(payload) {
  const el = document.getElementById('jwt-claims-info');
  const items = [];

  if (payload.exp) {
    const expDate = new Date(payload.exp * 1000);
    const isExpired = expDate < new Date();
    items.push({
      label: JW_L.exp,
      value: expDate.toLocaleString(JW_L.loc),
      status: isExpired ? 'expired' : 'valid',
      statusText: isExpired ? JW_L.expired : JW_L.valid,
    });
  }

  if (payload.iat) {
    items.push({
      label: JW_L.iat,
      value: new Date(payload.iat * 1000).toLocaleString(JW_L.loc),
    });
  }

  if (payload.nbf) {
    items.push({
      label: JW_L.nbf,
      value: new Date(payload.nbf * 1000).toLocaleString(JW_L.loc),
    });
  }

  if (payload.iss) items.push({ label: JW_L.iss, value: String(payload.iss) });
  if (payload.sub) items.push({ label: JW_L.sub, value: String(payload.sub) });
  if (payload.aud) items.push({ label: JW_L.aud, value: String(payload.aud) });

  if (!items.length) {
    el.innerHTML = '';
    return;
  }

  el.innerHTML = items.map(item => `
    <div class="jwt-claim-row">
      <span class="jwt-claim-label">${escHtml(item.label)}</span>
      <span class="jwt-claim-value">${escHtml(item.value)}</span>
      ${item.statusText ? `<span class="jwt-claim-status ${item.status}">${item.statusText}</span>` : ''}
    </div>
  `).join('');
}

// ============================================================
// Копирование
// ============================================================
document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!lastDecoded) return;
    const type = btn.dataset.copy;
    const text = JSON.stringify(lastDecoded[type], null, 2);
    navigator.clipboard.writeText(text).then(() => showToast(JW_L.copied));
  });
});

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// FAQ handled via onclick in HTML
