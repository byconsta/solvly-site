(function () {
  'use strict';

  var ipInput   = document.getElementById('ip-input');
  var maskInput = document.getElementById('mask-input');
  var errorEl   = document.getElementById('error');
  var resultEl  = document.getElementById('result');

  var L_SN = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_SN = {
    ru: {
      badIp: 'Некорректный IP-адрес. Формат: 192.168.1.10',
      badMask: 'Некорректная маска. Укажите префикс (24) или маску (255.255.255.0)',
      onlyAddress: function (ip) { return ip + ' — единственный адрес'; },
      p2p: function (a, b) { return a + ' — ' + b + '  (сеть точка-точка)'; },
      locale: 'ru-RU',
      typePrivate: 'Приватный',
      rangePrivateA: 'диапазон 10.0.0.0/8',
      rangePrivateB: 'диапазон 172.16.0.0/12',
      rangePrivateC: 'диапазон 192.168.0.0/16',
      typeLoopback: 'Loopback',
      rangeLoopback: 'локальная петля 127.0.0.0/8',
      typeLinkLocal: 'Link-local',
      rangeLinkLocal: 'автонастройка 169.254.0.0/16',
      typeCgnat: 'CGNAT',
      rangeCgnat: 'операторский NAT 100.64.0.0/10',
      typeMulticast: 'Multicast',
      rangeMulticast: 'групповая рассылка 224.0.0.0/4',
      typeReserved: 'Зарезервирован',
      rangeReservedHigh: '240.0.0.0/4',
      rangeReservedZero: '0.0.0.0/8',
      typePublic: 'Публичный',
      rangePublic: 'маршрутизируется в интернете',
      classD: 'D — multicast',
      classE: 'E — экспериментальный',
    },
    en: {
      badIp: 'Invalid IP address. Format: 192.168.1.10',
      badMask: 'Invalid mask. Enter a prefix (24) or a mask (255.255.255.0)',
      onlyAddress: function (ip) { return ip + ' — single address'; },
      p2p: function (a, b) { return a + ' — ' + b + '  (point-to-point network)'; },
      locale: 'en-US',
      typePrivate: 'Private',
      rangePrivateA: 'range 10.0.0.0/8',
      rangePrivateB: 'range 172.16.0.0/12',
      rangePrivateC: 'range 192.168.0.0/16',
      typeLoopback: 'Loopback',
      rangeLoopback: 'local loopback 127.0.0.0/8',
      typeLinkLocal: 'Link-local',
      rangeLinkLocal: 'auto-configuration 169.254.0.0/16',
      typeCgnat: 'CGNAT',
      rangeCgnat: 'carrier-grade NAT 100.64.0.0/10',
      typeMulticast: 'Multicast',
      rangeMulticast: 'multicast group range 224.0.0.0/4',
      typeReserved: 'Reserved',
      rangeReservedHigh: '240.0.0.0/4',
      rangeReservedZero: '0.0.0.0/8',
      typePublic: 'Public',
      rangePublic: 'routable on the internet',
      classD: 'D — multicast',
      classE: 'E — experimental',
    },
    es: {
      badIp: 'Dirección IP no válida. Formato: 192.168.1.10',
      badMask: 'Máscara no válida. Indica un prefijo (24) o una máscara (255.255.255.0)',
      onlyAddress: function (ip) { return ip + ' — dirección única'; },
      p2p: function (a, b) { return a + ' — ' + b + '  (red punto a punto)'; },
      locale: 'es-ES',
      typePrivate: 'Privada',
      rangePrivateA: 'rango 10.0.0.0/8',
      rangePrivateB: 'rango 172.16.0.0/12',
      rangePrivateC: 'rango 192.168.0.0/16',
      typeLoopback: 'Loopback',
      rangeLoopback: 'bucle local 127.0.0.0/8',
      typeLinkLocal: 'Link-local',
      rangeLinkLocal: 'autoconfiguración 169.254.0.0/16',
      typeCgnat: 'CGNAT',
      rangeCgnat: 'NAT de operador 100.64.0.0/10',
      typeMulticast: 'Multicast',
      rangeMulticast: 'difusión de grupo 224.0.0.0/4',
      typeReserved: 'Reservada',
      rangeReservedHigh: '240.0.0.0/4',
      rangeReservedZero: '0.0.0.0/8',
      typePublic: 'Pública',
      rangePublic: 'enrutable en internet',
      classD: 'D — multicast',
      classE: 'E — experimental',
    },
    uk: {
      badIp: 'Некоректна IP-адреса. Формат: 192.168.1.10',
      badMask: 'Некоректна маска. Вкажіть префікс (24) або маску (255.255.255.0)',
      onlyAddress: function (ip) { return ip + ' — єдина адреса'; },
      p2p: function (a, b) { return a + ' — ' + b + '  (мережа «точка-точка»)'; },
      locale: 'uk-UA',
      typePrivate: 'Приватна',
      rangePrivateA: 'діапазон 10.0.0.0/8',
      rangePrivateB: 'діапазон 172.16.0.0/12',
      rangePrivateC: 'діапазон 192.168.0.0/16',
      typeLoopback: 'Loopback',
      rangeLoopback: 'локальна петля 127.0.0.0/8',
      typeLinkLocal: 'Link-local',
      rangeLinkLocal: 'автоналаштування 169.254.0.0/16',
      typeCgnat: 'CGNAT',
      rangeCgnat: 'операторський NAT 100.64.0.0/10',
      typeMulticast: 'Multicast',
      rangeMulticast: 'групове розсилання 224.0.0.0/4',
      typeReserved: 'Зарезервована',
      rangeReservedHigh: '240.0.0.0/4',
      rangeReservedZero: '0.0.0.0/8',
      typePublic: 'Публічна',
      rangePublic: 'маршрутизується в інтернеті',
      classD: 'D — multicast',
      classE: 'E — експериментальний',
    },
  };
  function t_sn(key) {
    var dict = T_SN[L_SN] || T_SN.ru;
    var v = dict[key];
    return v !== undefined ? v : T_SN.ru[key];
  }

  // ============================================================
  // Парсинг
  // ============================================================

  // "192.168.1.10" -> 3232235786 (беззнаковое) или null
  function ipToInt(str) {
    var parts = String(str).trim().split('.');
    if (parts.length !== 4) return null;
    var n = 0;
    for (var i = 0; i < 4; i++) {
      if (!/^\d{1,3}$/.test(parts[i])) return null;
      var v = parseInt(parts[i], 10);
      if (v < 0 || v > 255) return null;
      n = (n * 256) + v;   // умножение вместо сдвига — избегаем знакового переполнения
    }
    return n;
  }

  function intToIp(n) {
    n = n >>> 0;
    return [
      Math.floor(n / 16777216) % 256,
      Math.floor(n / 65536) % 256,
      Math.floor(n / 256) % 256,
      n % 256
    ].join('.');
  }

  // Маска -> префикс. Принимает "24" или "255.255.255.0"
  function parseMask(str) {
    var s = String(str).trim();

    // префикс числом
    if (/^\/?\d{1,2}$/.test(s)) {
      var p = parseInt(s.replace('/', ''), 10);
      if (p >= 0 && p <= 32) return p;
      return null;
    }

    // десятичная маска
    var n = ipToInt(s);
    if (n === null) return null;

    // проверяем, что маска валидна: единицы подряд, потом нули
    var bits = (n >>> 0).toString(2).padStart(32, '0');
    if (!/^1*0*$/.test(bits)) return null;
    return (bits.match(/1/g) || []).length;
  }

  function prefixToMaskInt(p) {
    if (p === 0) return 0;
    // через умножение, чтобы не поймать переполнение
    return (Math.pow(2, 32) - Math.pow(2, 32 - p)) >>> 0;
  }

  // ============================================================
  // Классификация
  // ============================================================
  function addrType(n) {
    var a = Math.floor(n / 16777216) % 256;
    var b = Math.floor(n / 65536) % 256;

    if (a === 10) return { t: t_sn('typePrivate'), d: t_sn('rangePrivateA') };
    if (a === 172 && b >= 16 && b <= 31) return { t: t_sn('typePrivate'), d: t_sn('rangePrivateB') };
    if (a === 192 && b === 168) return { t: t_sn('typePrivate'), d: t_sn('rangePrivateC') };
    if (a === 127) return { t: t_sn('typeLoopback'), d: t_sn('rangeLoopback') };
    if (a === 169 && b === 254) return { t: t_sn('typeLinkLocal'), d: t_sn('rangeLinkLocal') };
    if (a === 100 && b >= 64 && b <= 127) return { t: t_sn('typeCgnat'), d: t_sn('rangeCgnat') };
    if (a >= 224 && a <= 239) return { t: t_sn('typeMulticast'), d: t_sn('rangeMulticast') };
    if (a >= 240) return { t: t_sn('typeReserved'), d: t_sn('rangeReservedHigh') };
    if (a === 0) return { t: t_sn('typeReserved'), d: t_sn('rangeReservedZero') };
    return { t: t_sn('typePublic'), d: t_sn('rangePublic') };
  }

  function netClass(n) {
    var a = Math.floor(n / 16777216) % 256;
    if (a < 128) return 'A (1–126)';
    if (a < 192) return 'B (128–191)';
    if (a < 224) return 'C (192–223)';
    if (a < 240) return t_sn('classD');
    return t_sn('classE');
  }

  // ============================================================
  // Расчёт
  // ============================================================
  function calc() {
    var ipRaw = ipInput.value.trim();
    var maskRaw = maskInput.value.trim();

    // CIDR прямо в поле IP
    var slash = ipRaw.indexOf('/');
    if (slash !== -1) {
      maskRaw = ipRaw.slice(slash + 1);
      ipRaw = ipRaw.slice(0, slash);
      maskInput.value = maskRaw;
      ipInput.value = ipRaw;
    }

    var ip = ipToInt(ipRaw);
    var prefix = parseMask(maskRaw);

    if (ip === null) return fail(t_sn('badIp'));
    if (prefix === null) return fail(t_sn('badMask'));

    ok();

    var maskInt = prefixToMaskInt(prefix);
    var wildcardInt = (Math.pow(2, 32) - 1 - maskInt) >>> 0;

    var network = (ip - (ip % Math.pow(2, 32 - prefix)));
    if (prefix === 0) network = 0;
    network = network >>> 0;

    var total = Math.pow(2, 32 - prefix);
    var broadcast = (network + total - 1) >>> 0;

    // Хосты
    var hostCount, firstHost, lastHost, rangeText;
    if (prefix === 32) {
      hostCount = 1;
      rangeText = t_sn('onlyAddress')(intToIp(network));
    } else if (prefix === 31) {
      hostCount = 2;
      rangeText = t_sn('p2p')(intToIp(network), intToIp(broadcast));
    } else {
      hostCount = total - 2;
      firstHost = (network + 1) >>> 0;
      lastHost = (broadcast - 1) >>> 0;
      rangeText = intToIp(firstHost) + '  —  ' + intToIp(lastHost);
    }

    // Вывод
    var locale = t_sn('locale');
    document.getElementById('r-network').textContent = intToIp(network) + '/' + prefix;
    document.getElementById('r-broadcast').textContent = (prefix >= 31) ? '—' : intToIp(broadcast);
    document.getElementById('r-hosts').textContent = hostCount.toLocaleString(locale);
    document.getElementById('r-range').textContent = rangeText;
    document.getElementById('r-mask').textContent = intToIp(maskInt);
    document.getElementById('r-cidr').textContent = '/' + prefix;
    document.getElementById('r-wildcard').textContent = intToIp(wildcardInt);
    document.getElementById('r-total').textContent = total.toLocaleString(locale);

    var t = addrType(ip);
    document.getElementById('r-type').innerHTML =
      '<span class="sn-type">' + t.t + '</span> <span class="sn-type-note">' + t.d + '</span>';
    document.getElementById('r-class').textContent = netClass(ip);

    drawBits(ip, prefix);
  }

  function drawBits(ip, prefix) {
    var bits = (ip >>> 0).toString(2).padStart(32, '0');
    var html = '';
    for (var i = 0; i < 32; i++) {
      var cls = i < prefix ? 'sn-bit sn-bit--net' : 'sn-bit sn-bit--host';
      html += '<span class="' + cls + '">' + bits[i] + '</span>';
      if (i % 8 === 7 && i < 31) html += '<span class="sn-bit-dot">.</span>';
    }
    document.getElementById('r-bits').innerHTML = html;
  }

  function fail(msg) {
    errorEl.textContent = '⚠️ ' + msg;
    errorEl.style.display = 'block';
    resultEl.classList.add('sn-result--dim');
  }

  function ok() {
    errorEl.style.display = 'none';
    resultEl.classList.remove('sn-result--dim');
  }

  // ============================================================
  // События
  // ============================================================
  ipInput.addEventListener('input', calc);
  maskInput.addEventListener('input', calc);

  document.querySelectorAll('[data-cidr]').forEach(function (b) {
    b.addEventListener('click', function () {
      maskInput.value = b.dataset.cidr;
      calc();
    });
  });

  calc();

})();
