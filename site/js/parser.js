// ============================================================
// Парсер сайтов.
//
// Запрос уходит на parse.php: браузеру читать чужие сайты не дают правила
// безопасности. Здесь — ввод, готовые режимы, показ результата и выгрузка.
//
// Что заложено в подачу:
//  - готовые режимы (ссылки, картинки, почта, телефоны, таблица) для тех,
//    кто про CSS-селекторы не знает вовсе. Селектор — для тех, кто знает.
//  - результат сразу отдаётся в CSV, JSON и списком: парсят обычно не ради
//    посмотреть, а ради выгрузить.
//  - честное объяснение, почему на части сайтов будет пусто. Это не поломка,
//    а особенность: содержимое подгружается скриптами уже после загрузки
//    страницы, и в исходном HTML его нет.
// ============================================================

(function () {
  'use strict';

  var L_PP = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var T_PP = {
    ru: {
      fileWarning: '<b>Страница открыта как файл с диска.</b> Парсер работает только на сайте: за страницей ходит серверный скрипт parse.php, а он выполняется лишь на хостинге. Откройте инструмент на solvly.xyz.',
      enterUrl: 'Введите адрес страницы',
      enterSelector: 'Укажите CSS-селектор или выберите готовый режим',
      parseFailed: 'Не удалось разобрать страницу',
      fileFetchFail: '<b>Не работает при открытии файлом с диска.</b> Нужен сайт: разбор делает серверный скрипт, который локально не запускается.',
      serverNoResponse: '<b>Сервер не ответил.</b> Проверьте подключение к интернету. Если проблема повторяется, возможно, на сайте не установлен файл parse.php или сервер отключил нужные расширения PHP — напишите нам.',
      unexpectedResponse: '<b>Сервер вернул не то, что ожидалось.</b> Обычно это значит, что parse.php отсутствует или в нём произошла ошибка.',
      requestFailed: 'Не удалось выполнить запрос',
      noTitle: 'Без заголовка',
      nothingFound: '<b>Ничего не найдено.</b> Проверьте селектор — возможно, на странице другая вёрстка. Если сайт подгружает содержимое скриптами, в исходном HTML его нет: такие страницы этим способом разобрать нельзя.',
      cappedNote: 'Показаны первые 500 совпадений — дальше разбор остановлен, чтобы не грузить страницу.',
      copyList: 'Копировать список',
      downloadCsv: 'Скачать CSV',
      downloadJson: 'Скачать JSON',
      copied: n => 'Скопировано: ' + n + ' строк',
      copyFailed: 'Не удалось скопировать',
    },
    en: {
      fileWarning: '<b>The page is open as a local file.</b> The parser only works on the live site: it relies on a server-side script (parse.php) that only runs on hosting. Open the tool at solvly.xyz.',
      enterUrl: 'Enter the page address',
      enterSelector: 'Enter a CSS selector or pick a ready-made mode',
      parseFailed: 'Could not parse the page',
      fileFetchFail: "<b>Doesn't work when opened as a local file.</b> A live site is needed: the parsing is done by a server-side script that can't run locally.",
      serverNoResponse: "<b>The server didn't respond.</b> Check your internet connection. If this keeps happening, the site may be missing parse.php, or the server may have disabled needed PHP extensions — let us know.",
      unexpectedResponse: '<b>The server returned something unexpected.</b> This usually means parse.php is missing or an error occurred in it.',
      requestFailed: 'Could not complete the request',
      noTitle: 'No title',
      nothingFound: "<b>Nothing found.</b> Check the selector — the page may use different markup. If the site loads content via scripts, it won't be in the source HTML: such pages can't be parsed this way.",
      cappedNote: 'The first 500 matches are shown — parsing stopped after that to avoid overloading the page.',
      copyList: 'Copy list',
      downloadCsv: 'Download CSV',
      downloadJson: 'Download JSON',
      copied: n => 'Copied: ' + n + ' rows',
      copyFailed: 'Could not copy',
    },
    es: {
      fileWarning: '<b>La página está abierta como un archivo local.</b> El analizador solo funciona en el sitio en vivo: depende de un script del servidor (parse.php) que solo se ejecuta en el hosting. Abre la herramienta en solvly.xyz.',
      enterUrl: 'Introduce la dirección de la página',
      enterSelector: 'Indica un selector CSS o elige un modo predefinido',
      parseFailed: 'No se pudo analizar la página',
      fileFetchFail: '<b>No funciona al abrirlo como archivo local.</b> Se necesita un sitio en vivo: el análisis lo hace un script del servidor que no se puede ejecutar localmente.',
      serverNoResponse: '<b>El servidor no respondió.</b> Comprueba tu conexión a internet. Si el problema persiste, puede que el sitio no tenga instalado parse.php o que el servidor haya desactivado las extensiones PHP necesarias — escríbenos.',
      unexpectedResponse: '<b>El servidor devolvió algo inesperado.</b> Normalmente significa que parse.php no existe o que ocurrió un error en él.',
      requestFailed: 'No se pudo completar la solicitud',
      noTitle: 'Sin título',
      nothingFound: '<b>No se encontró nada.</b> Revisa el selector — puede que la página tenga una estructura distinta. Si el sitio carga el contenido mediante scripts, no estará en el HTML de origen: esas páginas no se pueden analizar de esta forma.',
      cappedNote: 'Se muestran las primeras 500 coincidencias — el análisis se detuvo después de eso para no sobrecargar la página.',
      copyList: 'Copiar lista',
      downloadCsv: 'Descargar CSV',
      downloadJson: 'Descargar JSON',
      copied: n => 'Copiado: ' + n + ' filas',
      copyFailed: 'No se pudo copiar',
    },
    uk: {
      fileWarning: '<b>Сторінку відкрито як файл із диска.</b> Парсер працює лише на сайті: за сторінкою ходить серверний скрипт parse.php, а він виконується лише на хостингу. Відкрийте інструмент на solvly.xyz.',
      enterUrl: 'Введіть адресу сторінки',
      enterSelector: 'Вкажіть CSS-селектор або виберіть готовий режим',
      parseFailed: 'Не вдалося розібрати сторінку',
      fileFetchFail: '<b>Не працює під час відкриття файлом із диска.</b> Потрібен сайт: розбір робить серверний скрипт, який локально не запускається.',
      serverNoResponse: '<b>Сервер не відповів.</b> Перевірте підключення до інтернету. Якщо проблема повторюється, можливо, на сайті не встановлено файл parse.php або сервер вимкнув потрібні розширення PHP — напишіть нам.',
      unexpectedResponse: '<b>Сервер повернув не те, що очікувалося.</b> Зазвичай це означає, що parse.php відсутній або в ньому сталася помилка.',
      requestFailed: 'Не вдалося виконати запит',
      noTitle: 'Без заголовка',
      nothingFound: '<b>Нічого не знайдено.</b> Перевірте селектор — можливо, на сторінці інша верстка. Якщо сайт підвантажує вміст скриптами, у вихідному HTML його немає: такі сторінки цим способом розібрати не можна.',
      cappedNote: 'Показано перші 500 збігів — далі розбір зупинено, щоб не вантажити сторінку.',
      copyList: 'Копіювати список',
      downloadCsv: 'Завантажити CSV',
      downloadJson: 'Завантажити JSON',
      copied: n => 'Скопійовано: ' + n + ' рядків',
      copyFailed: 'Не вдалося скопіювати',
    },
  };
  function t_pp(key) {
    var dict = T_PP[L_PP] || T_PP.ru;
    var v = dict[key];
    return v !== undefined ? v : T_PP.ru[key];
  }

  var urlEl    = document.getElementById('pp-url');
  var selEl    = document.getElementById('pp-sel');
  var attrEl   = document.getElementById('pp-attr');
  var btnGo    = document.getElementById('pp-go');
  var modesEl  = document.getElementById('pp-modes');
  var selWrap  = document.getElementById('pp-selwrap');
  var errEl    = document.getElementById('pp-error');
  var loadEl   = document.getElementById('pp-loading');
  var resEl    = document.getElementById('pp-result');
  var toast    = document.getElementById('toast');

  var mode = 'select';
  var lastData = null;

  // PHP выполняется только на сервере. При открытии страницы файлом с диска
  // запрос к parse.php возвращает исходник скрипта или вовсе ничего, и
  // браузер отдаёт невнятное «Failed to fetch». Предупреждаем заранее.
  var isFile = location.protocol === 'file:';
  if (isFile) {
    errEl.innerHTML = t_pp('fileWarning');
    errEl.classList.add('show');
  }

  // ---------- режимы ----------
  modesEl.addEventListener('click', function (e) {
    var b = e.target.closest('.pp-mode');
    if (!b) return;
    mode = b.dataset.mode;
    modesEl.querySelectorAll('.pp-mode').forEach(function (x) {
      x.classList.toggle('is-on', x === b);
    });
    selWrap.style.display = mode === 'select' ? '' : 'none';
  });

  // ---------- готовые селекторы ----------
  document.querySelectorAll('.pp-preset').forEach(function (b) {
    b.addEventListener('click', function () {
      selEl.value = b.dataset.sel;
      if (b.dataset.attr) attrEl.value = b.dataset.attr;
    });
  });

  // ---------- запуск ----------
  btnGo.addEventListener('click', run);
  urlEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
  selEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });

  function run() {
    var url = urlEl.value.trim();
    if (!url) { showToast(t_pp('enterUrl')); return; }
    if (mode === 'select' && !selEl.value.trim()) {
      showToast(t_pp('enterSelector'));
      return;
    }

    errEl.classList.remove('show');
    resEl.classList.remove('show');
    loadEl.classList.add('show');
    btnGo.disabled = true;

    var q = 'parse.php?url=' + encodeURIComponent(url) + '&mode=' + encodeURIComponent(mode);
    if (mode === 'select') {
      q += '&sel=' + encodeURIComponent(selEl.value.trim());
      q += '&attr=' + encodeURIComponent(attrEl.value);
    }

    fetch(q)
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || res.d.error) throw new Error(res.d.error || t_pp('parseFailed'));
        lastData = res.d;
        show(res.d);
      })
      .catch(function (e) {
        errEl.innerHTML = explain(e);
        errEl.classList.add('show');
      })
      .then(function () {
        loadEl.classList.remove('show');
        btnGo.disabled = false;
      });
  }

  // Переводим сбой связи в понятную причину: «Failed to fetch» означает,
  // что ответа не было вовсе, а не что сайт не разобрался.
  function explain(e) {
    var msg = (e && e.message) || '';
    if (/failed to fetch|networkerror|load failed/i.test(msg)) {
      if (isFile) {
        return t_pp('fileFetchFail');
      }
      return t_pp('serverNoResponse');
    }
    if (/unexpected token|json/i.test(msg)) {
      return t_pp('unexpectedResponse');
    }
    return esc(msg) || t_pp('requestFailed');
  }

  // ---------- вывод ----------
  function show(d) {
    var html = '<div class="pp-head">' +
      '<div class="pp-head-l">' +
        '<div class="pp-title">' + esc(d.title || t_pp('noTitle')) + '</div>' +
        '<div class="pp-url">' + esc(d.url) + '</div>' +
      '</div>' +
      '<div class="pp-count">' + d.count + '</div>' +
    '</div>';

    if (d.table) {
      html += renderTable(d.table);
    } else if (!d.count) {
      html += '<div class="pp-empty">' + t_pp('nothingFound') + '</div>';
    } else {
      html += '<div class="pp-list">' + d.items.map(function (it, i) {
        var isLink = /^https?:\/\//.test(it.value);
        return '<div class="pp-row">' +
          '<span class="pp-n">' + (i + 1) + '</span>' +
          '<div class="pp-v">' +
            (isLink
              ? '<a href="' + esc(it.value) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(it.value) + '</a>'
              : esc(it.value)) +
            (it.text && it.text !== it.value ? '<span class="pp-t">' + esc(it.text) + '</span>' : '') +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    }

    if (d.capped) {
      html += '<div class="pp-note">' + t_pp('cappedNote') + '</div>';
    }

    if (d.count) {
      html += '<div class="pp-actions">' +
        '<button class="pp-btn" data-a="copy" type="button">' + t_pp('copyList') + '</button>' +
        '<button class="pp-btn" data-a="csv" type="button">' + t_pp('downloadCsv') + '</button>' +
        '<button class="pp-btn" data-a="json" type="button">' + t_pp('downloadJson') + '</button>' +
        '</div>';
    }

    resEl.innerHTML = html;
    resEl.classList.add('show');
    resEl.querySelectorAll('.pp-btn').forEach(function (b) {
      b.addEventListener('click', function () { exportAs(b.dataset.a); });
    });
  }

  function renderTable(rows) {
    return '<div class="pp-tablewrap"><table class="pp-table">' +
      rows.map(function (r, i) {
        var tag = i === 0 ? 'th' : 'td';
        return '<tr>' + r.map(function (c) {
          return '<' + tag + '>' + esc(c) + '</' + tag + '>';
        }).join('') + '</tr>';
      }).join('') + '</table></div>';
  }

  // ---------- выгрузка ----------
  function exportAs(kind) {
    if (!lastData) return;
    var rows = lastData.table || lastData.items.map(function (i) { return [i.value, i.text]; });

    if (kind === 'copy') {
      var text = lastData.table
        ? rows.map(function (r) { return r.join('\t'); }).join('\n')
        : lastData.items.map(function (i) { return i.value; }).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { showToast(t_pp('copied')(lastData.count)); },
          function () { showToast(t_pp('copyFailed')); });
      }
      return;
    }

    if (kind === 'json') {
      save(JSON.stringify(lastData.table || lastData.items, null, 2), 'parse.json', 'application/json');
      return;
    }

    // CSV с BOM — иначе Excel открывает кириллицу кракозябрами
    var csv = rows.map(function (r) {
      return r.map(function (c) {
        var v = String(c == null ? '' : c);
        return '"' + v.replace(/"/g, '""') + '"';
      }).join(';');
    }).join('\r\n');
    save('﻿' + csv, 'parse.csv', 'text/csv');
  }

  function save(text, name, type) {
    var blob = new Blob([text], { type: type + ';charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }
})();
