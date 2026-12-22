// ============================================================
  // i18n
  // ============================================================
  const T_HS = {
    ru: {
      chars0: '0 символов',
      charsCount: (n) => `${n} символов`,
      encodeError: 'Ошибка кодирования',
      invalidBase64: '⚠ Некорректная Base64 строка',
      labelMd5: 'MD5 хеш (128 бит, 32 символа)',
      labelSha1: 'SHA-1 хеш (160 бит, 40 символов)',
      labelSha256: 'SHA-256 хеш (256 бит, 64 символа)',
      labelSha512: 'SHA-512 хеш (512 бит, 128 символов)',
      labelBase64enc: 'Base64 кодирование',
      labelBase64dec: 'Base64 декодирование',
      placeholderEmpty: 'Введите текст выше...',
      computeError: '⚠ Ошибка вычисления',
      copyBtn: 'Копировать',
      copiedBtn: '✓ Скопировано',
      localeCode: 'ru',
    },
    en: {
      chars0: '0 characters',
      charsCount: (n) => `${n} characters`,
      encodeError: 'Encoding error',
      invalidBase64: '⚠ Invalid Base64 string',
      labelMd5: 'MD5 hash (128 bit, 32 characters)',
      labelSha1: 'SHA-1 hash (160 bit, 40 characters)',
      labelSha256: 'SHA-256 hash (256 bit, 64 characters)',
      labelSha512: 'SHA-512 hash (512 bit, 128 characters)',
      labelBase64enc: 'Base64 encode',
      labelBase64dec: 'Base64 decode',
      placeholderEmpty: 'Enter text above...',
      computeError: '⚠ Computation error',
      copyBtn: 'Copy',
      copiedBtn: '✓ Copied',
      localeCode: 'en',
    },
    es: {
      chars0: '0 caracteres',
      charsCount: (n) => `${n} caracteres`,
      encodeError: 'Error de codificación',
      invalidBase64: '⚠ Cadena Base64 no válida',
      labelMd5: 'Hash MD5 (128 bits, 32 caracteres)',
      labelSha1: 'Hash SHA-1 (160 bits, 40 caracteres)',
      labelSha256: 'Hash SHA-256 (256 bits, 64 caracteres)',
      labelSha512: 'Hash SHA-512 (512 bits, 128 caracteres)',
      labelBase64enc: 'Codificar Base64',
      labelBase64dec: 'Decodificar Base64',
      placeholderEmpty: 'Escribe el texto arriba...',
      computeError: '⚠ Error de cálculo',
      copyBtn: 'Copiar',
      copiedBtn: '✓ Copiado',
      localeCode: 'es',
    },
    uk: {
      chars0: '0 символів',
      charsCount: (n) => `${n} символів`,
      encodeError: 'Помилка кодування',
      invalidBase64: '⚠ Некоректний рядок Base64',
      labelMd5: 'MD5 хеш (128 біт, 32 символи)',
      labelSha1: 'SHA-1 хеш (160 біт, 40 символів)',
      labelSha256: 'SHA-256 хеш (256 біт, 64 символи)',
      labelSha512: 'SHA-512 хеш (512 біт, 128 символів)',
      labelBase64enc: 'Base64 кодування',
      labelBase64dec: 'Base64 декодування',
      placeholderEmpty: 'Введіть текст вище...',
      computeError: '⚠ Помилка обчислення',
      copyBtn: 'Копіювати',
      copiedBtn: '✓ Скопійовано',
      localeCode: 'uk',
    },
  };
  const L_HS = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  function t_hs(key, ...args) {
    const entry = (T_HS[L_HS] && T_HS[L_HS][key] !== undefined) ? T_HS[L_HS][key] : T_HS.ru[key];
    return typeof entry === 'function' ? entry(...args) : entry;
  }

  // ============================================================
  // MD5 (pure JS — Web Crypto не поддерживает MD5)
  // ============================================================
  function md5(str) {
    function safeAdd(x, y) { const lsw=(x&0xFFFF)+(y&0xFFFF); return (((x>>16)+(y>>16)+(lsw>>16))<<16)|(lsw&0xFFFF); }
    function bitRotateLeft(num, cnt) { return (num<<cnt)|(num>>>(32-cnt)); }
    function md5cmn(q,a,b,x,s,t) { return safeAdd(bitRotateLeft(safeAdd(safeAdd(a,q),safeAdd(x,t)),s),b); }
    function md5ff(a,b,c,d,x,s,t) { return md5cmn((b&c)|((~b)&d),a,b,x,s,t); }
    function md5gg(a,b,c,d,x,s,t) { return md5cmn((b&d)|(c&(~d)),a,b,x,s,t); }
    function md5hh(a,b,c,d,x,s,t) { return md5cmn(b^c^d,a,b,x,s,t); }
    function md5ii(a,b,c,d,x,s,t) { return md5cmn(c^(b|(~d)),a,b,x,s,t); }

    const bs = [];
    for (let i=0;i<str.length*8;i+=8) { bs[i>>5]|=(str.charCodeAt(i/8)&0xFF)<<(i%32); }
    bs[str.length>>2]|=0x80<<((str.length%4)*8);
    bs[((str.length+64>>>9)<<4)+14]=str.length*8;

    let a=1732584193,b=-271733879,c=-1732584194,d=271733878;
    for (let i=0;i<bs.length;i+=16) {
      const [oa,ob,oc,od]=[a,b,c,d];
      a=md5ff(a,b,c,d,bs[i+0],7,-680876936);d=md5ff(d,a,b,c,bs[i+1],12,-389564586);c=md5ff(c,d,a,b,bs[i+2],17,606105819);b=md5ff(b,c,d,a,bs[i+3],22,-1044525330);
      a=md5ff(a,b,c,d,bs[i+4],7,-176418897);d=md5ff(d,a,b,c,bs[i+5],12,1200080426);c=md5ff(c,d,a,b,bs[i+6],17,-1473231341);b=md5ff(b,c,d,a,bs[i+7],22,-45705983);
      a=md5ff(a,b,c,d,bs[i+8],7,1770035416);d=md5ff(d,a,b,c,bs[i+9],12,-1958414417);c=md5ff(c,d,a,b,bs[i+10],17,-42063);b=md5ff(b,c,d,a,bs[i+11],22,-1990404162);
      a=md5ff(a,b,c,d,bs[i+12],7,1804603682);d=md5ff(d,a,b,c,bs[i+13],12,-40341101);c=md5ff(c,d,a,b,bs[i+14],17,-1502002290);b=md5ff(b,c,d,a,bs[i+15],22,1236535329);
      a=md5gg(a,b,c,d,bs[i+1],5,-165796510);d=md5gg(d,a,b,c,bs[i+6],9,-1069501632);c=md5gg(c,d,a,b,bs[i+11],14,643717713);b=md5gg(b,c,d,a,bs[i+0],20,-373897302);
      a=md5gg(a,b,c,d,bs[i+5],5,-701558691);d=md5gg(d,a,b,c,bs[i+10],9,38016083);c=md5gg(c,d,a,b,bs[i+15],14,-660478335);b=md5gg(b,c,d,a,bs[i+4],20,-405537848);
      a=md5gg(a,b,c,d,bs[i+9],5,568446438);d=md5gg(d,a,b,c,bs[i+14],9,-1019803690);c=md5gg(c,d,a,b,bs[i+3],14,-187363961);b=md5gg(b,c,d,a,bs[i+8],20,1163531501);
      a=md5gg(a,b,c,d,bs[i+13],5,-1444681467);d=md5gg(d,a,b,c,bs[i+2],9,-51403784);c=md5gg(c,d,a,b,bs[i+7],14,1735328473);b=md5gg(b,c,d,a,bs[i+12],20,-1926607734);
      a=md5hh(a,b,c,d,bs[i+5],4,-378558);d=md5hh(d,a,b,c,bs[i+8],11,-2022574463);c=md5hh(c,d,a,b,bs[i+11],16,1839030562);b=md5hh(b,c,d,a,bs[i+14],23,-35309556);
      a=md5hh(a,b,c,d,bs[i+1],4,-1530992060);d=md5hh(d,a,b,c,bs[i+4],11,1272893353);c=md5hh(c,d,a,b,bs[i+7],16,-155497632);b=md5hh(b,c,d,a,bs[i+10],23,-1094730640);
      a=md5hh(a,b,c,d,bs[i+13],4,681279174);d=md5hh(d,a,b,c,bs[i+0],11,-358537222);c=md5hh(c,d,a,b,bs[i+3],16,-722521979);b=md5hh(b,c,d,a,bs[i+6],23,76029189);
      a=md5hh(a,b,c,d,bs[i+9],4,-640364487);d=md5hh(d,a,b,c,bs[i+12],11,-421815835);c=md5hh(c,d,a,b,bs[i+15],16,530742520);b=md5hh(b,c,d,a,bs[i+2],23,-995338651);
      a=md5ii(a,b,c,d,bs[i+0],6,-198630844);d=md5ii(d,a,b,c,bs[i+7],10,1126891415);c=md5ii(c,d,a,b,bs[i+14],15,-1416354905);b=md5ii(b,c,d,a,bs[i+5],21,-57434055);
      a=md5ii(a,b,c,d,bs[i+12],6,1700485571);d=md5ii(d,a,b,c,bs[i+3],10,-1894986606);c=md5ii(c,d,a,b,bs[i+10],15,-1051523);b=md5ii(b,c,d,a,bs[i+1],21,-2054922799);
      a=md5ii(a,b,c,d,bs[i+8],6,1873313359);d=md5ii(d,a,b,c,bs[i+15],10,-30611744);c=md5ii(c,d,a,b,bs[i+6],15,-1560198380);b=md5ii(b,c,d,a,bs[i+13],21,1309151649);
      a=md5ii(a,b,c,d,bs[i+4],6,-145523070);d=md5ii(d,a,b,c,bs[i+11],10,-1120210379);c=md5ii(c,d,a,b,bs[i+2],15,718787259);b=md5ii(b,c,d,a,bs[i+9],21,-343485551);
      a=safeAdd(a,oa);b=safeAdd(b,ob);c=safeAdd(c,oc);d=safeAdd(d,od);
    }

    const hex=[];
    for (let i=0;i<4;i++) {
      const n=[a,b,c,d][i];
      for (let j=0;j<4;j++) hex.push(((n>>>(j*8+4))&0xF).toString(16), ((n>>>(j*8))&0xF).toString(16));
    }
    return hex.join('');
  }

  // ============================================================
  // SHA через Web Crypto API
  // ============================================================
  async function sha(algo, str) {
    const algoMap = { sha1:'SHA-1', sha256:'SHA-256', sha512:'SHA-512' };
    const buf = await crypto.subtle.digest(algoMap[algo], new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }

  // ============================================================
  // Base64
  // ============================================================
  function base64encode(str) {
    try { return btoa(unescape(encodeURIComponent(str))); }
    catch(e) { return t_hs('encodeError'); }
  }

  function base64decode(str) {
    try { return decodeURIComponent(escape(atob(str.trim()))); }
    catch(e) { return t_hs('invalidBase64'); }
  }

  // ============================================================
  // DOM
  // ============================================================
  const input      = document.getElementById('hash-input');
  const hint       = document.getElementById('hash-hint');
  const clearBtn   = document.getElementById('hash-clear');
  const copyBtn    = document.getElementById('hash-copy');
  const resultText = document.getElementById('hash-result-text');
  const resultLabel= document.getElementById('hash-result-label');
  const resultMeta = document.getElementById('hash-result-meta');
  const allWrap    = document.getElementById('hash-all-wrap');
  const allList    = document.getElementById('hash-all-list');
  const toast      = document.getElementById('toast');

  let currentAlgo = 'md5';

  const LABELS = {
    md5: t_hs('labelMd5'),
    sha1: t_hs('labelSha1'),
    sha256: t_hs('labelSha256'),
    sha512: t_hs('labelSha512'),
    base64enc: t_hs('labelBase64enc'),
    base64dec: t_hs('labelBase64dec'),
  };

  // Табы
  document.querySelectorAll('.hash-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.hash-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentAlgo = tab.dataset.algo;
      resultLabel.textContent = LABELS[currentAlgo];
      compute();
    });
  });

  input.addEventListener('input', () => {
    hint.textContent = t_hs('charsCount', input.value.length.toLocaleString(t_hs('localeCode')));
    compute();
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    hint.textContent = t_hs('chars0');
    resultText.textContent = t_hs('placeholderEmpty');
    resultText.className = 'hash-result-text empty';
    resultMeta.textContent = '';
    allWrap.style.display = 'none';
    input.focus();
  });

  async function compute() {
    const str = input.value;
    if (!str) {
      resultText.textContent = t_hs('placeholderEmpty');
      resultText.className = 'hash-result-text empty';
      resultMeta.textContent = '';
      allWrap.style.display = 'none';
      return;
    }

    let result = '';
    try {
      if (currentAlgo === 'md5') result = md5(str);
      else if (currentAlgo === 'sha1') result = await sha('sha1', str);
      else if (currentAlgo === 'sha256') result = await sha('sha256', str);
      else if (currentAlgo === 'sha512') result = await sha('sha512', str);
      else if (currentAlgo === 'base64enc') result = base64encode(str);
      else if (currentAlgo === 'base64dec') result = base64decode(str);
    } catch(e) {
      result = t_hs('computeError');
    }

    resultText.textContent = result;
    resultText.className = 'hash-result-text';
    resultMeta.textContent = result.startsWith('⚠') ? '' : t_hs('charsCount', result.length);

    // Все хеши сразу (только для хеш-режимов)
    if (!currentAlgo.startsWith('base64')) {
      allWrap.style.display = 'block';
      renderAllHashes(str);
    } else {
      allWrap.style.display = 'none';
    }
  }

  async function renderAllHashes(str) {
    const algos = [
      { key: 'md5', label: 'MD5', fn: () => md5(str) },
      { key: 'sha1', label: 'SHA-1', fn: () => sha('sha1', str) },
      { key: 'sha256', label: 'SHA-256', fn: () => sha('sha256', str) },
      { key: 'sha512', label: 'SHA-512', fn: () => sha('sha512', str) },
    ];

    allList.innerHTML = '';
    for (const algo of algos) {
      const row = document.createElement('div');
      row.className = 'hash-all-row';
      row.innerHTML = `
        <span class="hash-all-label">${algo.label}</span>
        <span class="hash-all-value" id="hall-${algo.key}">...</span>
        <button class="format-copy" data-hall="${algo.key}">${t_hs('copyBtn')}</button>
      `;
      allList.appendChild(row);

      const val = await algo.fn();
      row.querySelector('#hall-' + algo.key).textContent = val;
      row.querySelector('[data-hall]').addEventListener('click', function() {
        copyText(val, this);
      });
    }
  }

  copyBtn.addEventListener('click', () => copyText(resultText.textContent, copyBtn));

  function copyText(text, btn) {
    if (!text || text === t_hs('placeholderEmpty')) return;
    navigator.clipboard.writeText(text).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    });
    const orig = btn.textContent;
    btn.textContent = t_hs('copiedBtn');
    btn.classList.add('copied');
    showToast(text.length > 40 ? text.slice(0,40) + '...' : text);
    setTimeout(() => { btn.textContent = orig; btn.classList.remove('copied'); }, 2000);
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  }
