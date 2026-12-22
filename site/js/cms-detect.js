// ============================================================
// Определение CMS и технологий сайта.
//
// Сама проверка идёт на сервере (cms-detect.php): браузеру чужие сайты
// читать не дают правила безопасности. Здесь — ввод, показ и объяснение.
//
// Главное в подаче: не выдавать догадку за факт. Признаки бывают
// косвенными — «/bitrix/» может остаться в вёрстке после переезда, а
// WordPress легко замаскировать. Поэтому показываем уверенность и список
// улик, по которым сделан вывод, чтобы человек мог судить сам.
//
// ПРИМЕЧАНИЕ: cms-detect.php возвращает confidence как русские слова
// ('высокая'/'средняя'/'низкая') — это внутренний ключ сервера, а не
// текст для показа. Для отображения он переводится через t_cd('confLabel').
// ============================================================

(function () {
  'use strict';

  var L_CD = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_CD = {
    ru: {
      enterUrl: 'Введите адрес сайта',
      checkFailed: 'Не удалось проверить сайт',
      contactFailed: 'Не удалось связаться с сайтом',
      statusSub: (status, kb) => 'код ответа ' + status + ' · страница ' + kb + ' КБ',
      cmsLabel: 'Движок сайта',
      confidencePrefix: 'уверенность ',
      evidenceTitle: 'На чём основан вывод:',
      lowConfWarn: 'Признаков мало — это может быть след старой версии сайта или совпадение. Не считайте вывод точным.',
      alsoFound: 'Также найдены следы:',
      alsoFoundSuffix: '. Так бывает, когда сайт переезжал с одного движка на другой или использует несколько систем.',
      notDetermined: 'Не определился',
      notDeterminedWarn: 'Известных следов не нашлось. Это не значит, что движка нет: сайт может быть самописным, собранным конструктором, статическим — или следы намеренно скрыты, что часто делают из соображений безопасности.',
      generatorMeta: 'Метатег generator',
      techLabel: 'Технологии и библиотеки',
      analyticsLabel: 'Аналитика и виджеты',
      protectionLabel: 'Защита и CDN',
      serverLabel: 'Сервер',
      copyReport: 'Копировать отчёт',
      reportCopied: 'Отчёт скопирован',
      copyFailed: 'Не удалось скопировать',
      reportHeader: url => 'Проверка сайта — ' + url,
      reportTitle: t => 'Заголовок: ' + t,
      reportEngine: (name, conf) => 'Движок: ' + name + ' (уверенность ' + conf + ')',
      reportEvidence: ev => 'Признаки: ' + ev,
      reportEngineNone: 'Движок: не определился',
      reportGenerator: g => 'Generator: ' + g,
      reportTech: t => 'Технологии: ' + t,
      reportAnalytics: a => 'Аналитика: ' + a,
      reportCdn: c => 'CDN: ' + c,
      confLabel: { 'высокая': 'высокая', 'средняя': 'средняя', 'низкая': 'низкая' },
    },
    en: {
      enterUrl: 'Enter the site address',
      checkFailed: 'Could not check the site',
      contactFailed: 'Could not reach the site',
      statusSub: (status, kb) => 'status ' + status + ' · page ' + kb + ' KB',
      cmsLabel: 'Site engine',
      confidencePrefix: 'confidence ',
      evidenceTitle: 'What the conclusion is based on:',
      lowConfWarn: 'Few indicators were found — this could be a trace of an old site version or a coincidence. Don\'t treat this result as exact.',
      alsoFound: 'Traces of other systems were also found:',
      alsoFoundSuffix: '. This happens when a site moved from one engine to another, or uses several systems.',
      notDetermined: 'Not determined',
      notDeterminedWarn: 'No known indicators were found. That doesn\'t mean there\'s no CMS at all: the site could be custom-built, made with a website builder, static — or the indicators may be deliberately hidden, which is often done for security.',
      generatorMeta: 'Generator meta tag',
      techLabel: 'Technologies & libraries',
      analyticsLabel: 'Analytics & widgets',
      protectionLabel: 'Protection & CDN',
      serverLabel: 'Server',
      copyReport: 'Copy report',
      reportCopied: 'Report copied',
      copyFailed: 'Could not copy',
      reportHeader: url => 'Site check — ' + url,
      reportTitle: t => 'Title: ' + t,
      reportEngine: (name, conf) => 'Engine: ' + name + ' (confidence ' + conf + ')',
      reportEvidence: ev => 'Indicators: ' + ev,
      reportEngineNone: 'Engine: not determined',
      reportGenerator: g => 'Generator: ' + g,
      reportTech: t => 'Technologies: ' + t,
      reportAnalytics: a => 'Analytics: ' + a,
      reportCdn: c => 'CDN: ' + c,
      confLabel: { 'высокая': 'high', 'средняя': 'medium', 'низкая': 'low' },
    },
    es: {
      enterUrl: 'Introduce la dirección del sitio',
      checkFailed: 'No se pudo verificar el sitio',
      contactFailed: 'No se pudo contactar con el sitio',
      statusSub: (status, kb) => 'código ' + status + ' · página ' + kb + ' KB',
      cmsLabel: 'Motor del sitio',
      confidencePrefix: 'confianza ',
      evidenceTitle: 'En qué se basa la conclusión:',
      lowConfWarn: 'Se encontraron pocos indicios — puede ser un rastro de una versión antigua del sitio o una coincidencia. No consideres este resultado exacto.',
      alsoFound: 'También se encontraron rastros de:',
      alsoFoundSuffix: '. Esto ocurre cuando un sitio migró de un motor a otro, o usa varios sistemas.',
      notDetermined: 'No determinado',
      notDeterminedWarn: 'No se encontraron indicios conocidos. Esto no significa que no haya un CMS: el sitio puede ser hecho a medida, creado con un constructor de sitios, estático — o los indicios pueden estar ocultos deliberadamente, algo que suele hacerse por seguridad.',
      generatorMeta: 'Metaetiqueta generator',
      techLabel: 'Tecnologías y librerías',
      analyticsLabel: 'Analítica y widgets',
      protectionLabel: 'Protección y CDN',
      serverLabel: 'Servidor',
      copyReport: 'Copiar informe',
      reportCopied: 'Informe copiado',
      copyFailed: 'No se pudo copiar',
      reportHeader: url => 'Verificación del sitio — ' + url,
      reportTitle: t => 'Título: ' + t,
      reportEngine: (name, conf) => 'Motor: ' + name + ' (confianza ' + conf + ')',
      reportEvidence: ev => 'Indicios: ' + ev,
      reportEngineNone: 'Motor: no determinado',
      reportGenerator: g => 'Generator: ' + g,
      reportTech: t => 'Tecnologías: ' + t,
      reportAnalytics: a => 'Analítica: ' + a,
      reportCdn: c => 'CDN: ' + c,
      confLabel: { 'высокая': 'alta', 'средняя': 'media', 'низкая': 'baja' },
    },
    uk: {
      enterUrl: 'Введіть адресу сайту',
      checkFailed: 'Не вдалося перевірити сайт',
      contactFailed: 'Не вдалося звʼязатися із сайтом',
      statusSub: (status, kb) => 'код відповіді ' + status + ' · сторінка ' + kb + ' КБ',
      cmsLabel: 'Рушій сайту',
      confidencePrefix: 'впевненість ',
      evidenceTitle: 'На чому ґрунтується висновок:',
      lowConfWarn: 'Ознак мало — це може бути слід старої версії сайту або збіг. Не вважайте висновок точним.',
      alsoFound: 'Також знайдено сліди:',
      alsoFoundSuffix: '. Так буває, коли сайт переїжджав з одного рушія на інший або використовує кілька систем.',
      notDetermined: 'Не визначився',
      notDeterminedWarn: 'Відомих слідів не знайшлося. Це не означає, що рушія немає: сайт може бути самописним, зібраним конструктором, статичним — або сліди навмисно приховано, що часто роблять з міркувань безпеки.',
      generatorMeta: 'Метатег generator',
      techLabel: 'Технології та бібліотеки',
      analyticsLabel: 'Аналітика й віджети',
      protectionLabel: 'Захист і CDN',
      serverLabel: 'Сервер',
      copyReport: 'Копіювати звіт',
      reportCopied: 'Звіт скопійовано',
      copyFailed: 'Не вдалося скопіювати',
      reportHeader: url => 'Перевірка сайту — ' + url,
      reportTitle: t => 'Заголовок: ' + t,
      reportEngine: (name, conf) => 'Рушій: ' + name + ' (впевненість ' + conf + ')',
      reportEvidence: ev => 'Ознаки: ' + ev,
      reportEngineNone: 'Рушій: не визначився',
      reportGenerator: g => 'Generator: ' + g,
      reportTech: t => 'Технології: ' + t,
      reportAnalytics: a => 'Аналітика: ' + a,
      reportCdn: c => 'CDN: ' + c,
      confLabel: { 'висока': 'висока', 'середня': 'середня', 'низька': 'низька' },
    },
  };
  function t_cd(key) {
    var dict = T_CD[L_CD] || T_CD.ru;
    var v = dict[key];
    return v !== undefined ? v : T_CD.ru[key];
  }
  function confLabel(c) {
    return t_cd('confLabel')[c] || c;
  }

  var input   = document.getElementById('cd-input');
  var btnGo   = document.getElementById('cd-go');
  var resEl   = document.getElementById('cd-result');
  var errEl   = document.getElementById('cd-error');
  var loadEl  = document.getElementById('cd-loading');
  var examples = document.getElementById('cd-examples');
  var toast   = document.getElementById('toast');

  btnGo.addEventListener('click', run);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });

  examples.addEventListener('click', function (e) {
    var b = e.target.closest('.cd-ex');
    if (!b) return;
    input.value = b.dataset.url;
    run();
  });

  function run() {
    var url = input.value.trim();
    if (!url) { showToast(t_cd('enterUrl')); return; }

    errEl.classList.remove('show');
    resEl.classList.remove('show');
    loadEl.classList.add('show');
    btnGo.disabled = true;

    fetch('cms-detect.php?url=' + encodeURIComponent(url))
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res) {
        if (!res.ok || res.data.error) throw new Error(res.data.error || t_cd('checkFailed'));
        show(res.data);
      })
      .catch(function (e) {
        errEl.textContent = e.message || t_cd('contactFailed');
        errEl.classList.add('show');
      })
      .then(function () {
        loadEl.classList.remove('show');
        btnGo.disabled = false;
      });
  }

  function show(d) {
    var html = '';

    // --- шапка с адресом ---
    html += '<div class="cd-head">' +
      '<div class="cd-url">' + esc(d.url || '') + '</div>' +
      (d.title ? '<div class="cd-title">' + esc(d.title) + '</div>' : '') +
      '<div class="cd-sub">' + esc(t_cd('statusSub')(d.status, d.size_kb)) + '</div>' +
      '</div>';

    // --- CMS ---
    if (d.cms && d.cms.length) {
      var top = d.cms[0];
      html += '<div class="cd-card cd-' + confClass(top.confidence) + '">' +
        '<div class="cd-label">' + t_cd('cmsLabel') + '</div>' +
        '<div class="cd-cms">' + esc(top.name) +
          '<span class="cd-conf">' + esc(t_cd('confidencePrefix')) + esc(confLabel(top.confidence)) + '</span></div>' +
        '<div class="cd-ev-t">' + t_cd('evidenceTitle') + '</div>' +
        '<ul class="cd-ev">' + top.evidence.map(function (x) {
          return '<li>' + esc(x) + '</li>';
        }).join('') + '</ul>';

      if (top.confidence === 'низкая') {
        html += '<div class="cd-warn">' + t_cd('lowConfWarn') + '</div>';
      }
      html += '</div>';

      // прочие кандидаты
      var rest = d.cms.slice(1);
      if (rest.length) {
        html += '<div class="cd-also"><b>' + t_cd('alsoFound') + '</b> ' +
          rest.map(function (c) { return esc(c.name) + ' (' + esc(confLabel(c.confidence)) + ')'; }).join(', ') +
          esc(t_cd('alsoFoundSuffix')) + '</div>';
      }
    } else {
      html += '<div class="cd-card cd-none">' +
        '<div class="cd-label">' + t_cd('cmsLabel') + '</div>' +
        '<div class="cd-cms">' + t_cd('notDetermined') + '</div>' +
        '<div class="cd-warn">' + t_cd('notDeterminedWarn') + '</div></div>';
    }

    if (d.generator) {
      html += row(t_cd('generatorMeta'), esc(d.generator));
    }

    // --- технологии ---
    if (d.tech && d.tech.length) {
      html += block(t_cd('techLabel'), d.tech.map(tag).join(''));
    }
    if (d.analytics && d.analytics.length) {
      html += block(t_cd('analyticsLabel'), d.analytics.map(tag).join(''));
    }

    // --- сервер ---
    var srv = d.server || {};
    var srvKeys = Object.keys(srv);
    if (srvKeys.length || d.cdn) {
      var rows = '';
      if (d.cdn) rows += row(t_cd('protectionLabel'), esc(d.cdn));
      srvKeys.forEach(function (k) { rows += row(k, esc(srv[k])); });
      html += '<div class="cd-block"><div class="cd-label">' + t_cd('serverLabel') + '</div>' + rows + '</div>';
    }

    html += '<button class="cd-copy" type="button">' + t_cd('copyReport') + '</button>';

    resEl.innerHTML = html;
    resEl.classList.add('show');
    resEl.querySelector('.cd-copy').addEventListener('click', function () { copy(d); });
  }

  function block(label, inner) {
    return '<div class="cd-block"><div class="cd-label">' + label + '</div>' +
      '<div class="cd-tags">' + inner + '</div></div>';
  }
  function tag(t) { return '<span class="cd-tag">' + esc(t) + '</span>'; }
  function row(k, v) {
    return '<div class="cd-row"><span>' + esc(k) + '</span><b>' + v + '</b></div>';
  }
  function confClass(c) {
    return c === 'высокая' ? 'ok' : c === 'средняя' ? 'mid' : 'low';
  }

  function copy(d) {
    var lines = [t_cd('reportHeader')(d.url || '')];
    if (d.title) lines.push(t_cd('reportTitle')(d.title));
    if (d.cms && d.cms.length) {
      lines.push(t_cd('reportEngine')(d.cms[0].name, confLabel(d.cms[0].confidence)));
      lines.push(t_cd('reportEvidence')(d.cms[0].evidence.join('; ')));
    } else lines.push(t_cd('reportEngineNone'));
    if (d.generator) lines.push(t_cd('reportGenerator')(d.generator));
    if (d.tech && d.tech.length) lines.push(t_cd('reportTech')(d.tech.join(', ')));
    if (d.analytics && d.analytics.length) lines.push(t_cd('reportAnalytics')(d.analytics.join(', ')));
    if (d.cdn) lines.push(t_cd('reportCdn')(d.cdn));
    Object.keys(d.server || {}).forEach(function (k) { lines.push(k + ': ' + d.server[k]); });

    var text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(t_cd('reportCopied')); },
        function () { showToast(t_cd('copyFailed')); });
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3000);
  }
})();
