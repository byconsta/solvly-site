(function () {
  'use strict';

  var PDFLib = window.PDFLib;

  var T_PM = {
    ru: {
      needPdf: 'Нужны файлы формата PDF',
      skipped: 'Часть файлов пропущена — принимаются только PDF',
      encrypted: 'защищён паролем',
      readFailed: 'не удалось прочитать',
      dragHint: 'Перетащите, чтобы изменить порядок',
      up: 'Выше',
      down: 'Ниже',
      reading: 'читаю…',
      page: (n) => n + ' ' + plural(n, 'страница', 'страницы', 'страниц'),
      summary: (count, pages, size) => `Итого: ${count} файл(ов) · ${pages} · ${size}`,
      needTwo: 'Нужно минимум два читаемых PDF-файла',
      merging: 'Объединяю…',
      done: 'Готово — файл скачан',
      mergeFailed: (msg) => 'Не удалось объединить файлы: ' + (msg || 'неизвестная ошибка'),
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
    en: {
      needPdf: 'PDF files are required',
      skipped: 'Some files were skipped — only PDF is accepted',
      encrypted: 'password-protected',
      readFailed: 'could not be read',
      dragHint: 'Drag to reorder',
      up: 'Up',
      down: 'Down',
      reading: 'reading…',
      page: (n) => n + ' ' + (n === 1 ? 'page' : 'pages'),
      summary: (count, pages, size) => `Total: ${count} file(s) · ${pages} · ${size}`,
      needTwo: 'At least two readable PDF files are needed',
      merging: 'Merging…',
      done: 'Done — the file was downloaded',
      mergeFailed: (msg) => 'Could not merge the files: ' + (msg || 'unknown error'),
      b: 'B', kb: 'KB', mb: 'MB',
    },
    es: {
      needPdf: 'Se necesitan archivos PDF',
      skipped: 'Se omitieron algunos archivos — solo se aceptan PDF',
      encrypted: 'protegido con contraseña',
      readFailed: 'no se pudo leer',
      dragHint: 'Arrastra para reordenar',
      up: 'Subir',
      down: 'Bajar',
      reading: 'leyendo…',
      page: (n) => n + ' ' + (n === 1 ? 'página' : 'páginas'),
      summary: (count, pages, size) => `Total: ${count} archivo(s) · ${pages} · ${size}`,
      needTwo: 'Se necesitan al menos dos archivos PDF legibles',
      merging: 'Uniendo…',
      done: 'Listo — el archivo se descargó',
      mergeFailed: (msg) => 'No se pudieron unir los archivos: ' + (msg || 'error desconocido'),
      b: 'B', kb: 'KB', mb: 'MB',
    },
    uk: {
      needPdf: 'Потрібні файли формату PDF',
      skipped: 'Частину файлів пропущено — приймаються лише PDF',
      encrypted: 'захищено паролем',
      readFailed: 'не вдалося прочитати',
      dragHint: 'Перетягніть, щоб змінити порядок',
      up: 'Вище',
      down: 'Нижче',
      reading: 'читаю…',
      page: (n) => n + ' ' + plural(n, 'сторінка', 'сторінки', 'сторінок'),
      summary: (count, pages, size) => `Разом: ${count} файл(ів) · ${pages} · ${size}`,
      needTwo: 'Потрібно щонайменше два читабельні PDF-файли',
      merging: 'Об’єдную…',
      done: 'Готово — файл завантажено',
      mergeFailed: (msg) => 'Не вдалося об’єднати файли: ' + (msg || 'невідома помилка'),
      b: 'Б', kb: 'КБ', mb: 'МБ',
    },
  };
  var L_PM = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  function t_pm(key) {
    var args = Array.prototype.slice.call(arguments, 1);
    var dict = T_PM[L_PM] || T_PM.ru;
    var v = dict[key] !== undefined ? dict[key] : T_PM.ru[key];
    return typeof v === 'function' ? v.apply(null, args) : v;
  }

  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var panel     = document.getElementById('panel');
  var list      = document.getElementById('list');
  var summary   = document.getElementById('summary');
  var notice    = document.getElementById('notice');
  var toast     = document.getElementById('toast');

  var files = [];   // { id, file, name, size, pages, bytes, error }
  var uid = 0;

  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  function showNotice(msg) {
    notice.textContent = '⚠️ ' + msg;
    notice.style.display = 'block';
    setTimeout(function () { notice.style.display = 'none'; }, 6000);
  }

  function fmtSize(b) {
    if (b < 1024) return b + ' ' + t_pm('b');
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' ' + t_pm('kb');
    return (b / 1024 / 1024).toFixed(2) + ' ' + t_pm('mb');
  }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function pluralPages(n) {
    return t_pm('page', n);
  }

  // ---- Приём файлов ----
  function addFiles(fileList) {
    var pdfs = Array.prototype.filter.call(fileList, function (f) {
      return f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    });
    if (!pdfs.length) { showNotice(t_pm('needPdf')); return; }
    if (pdfs.length !== fileList.length) {
      showNotice(t_pm('skipped'));
    }

    var jobs = pdfs.map(function (f) {
      var item = { id: ++uid, file: f, name: f.name, size: f.size, pages: null, bytes: null, error: null };
      files.push(item);
      return f.arrayBuffer().then(function (buf) {
        item.bytes = buf;
        return PDFLib.PDFDocument.load(buf, { ignoreEncryption: false });
      }).then(function (doc) {
        item.pages = doc.getPageCount();
      }).catch(function (e) {
        item.error = /encrypt/i.test(e.message || '') ? t_pm('encrypted') : t_pm('readFailed');
      });
    });

    panel.style.display = 'block';
    render();
    Promise.all(jobs).then(render);
  }

  fileInput.addEventListener('change', function () {
    if (fileInput.files.length) addFiles(fileInput.files);
    fileInput.value = '';
  });
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  });

  // ---- Рендер списка ----
  function render() {
    list.innerHTML = '';

    files.forEach(function (item, idx) {
      var row = document.createElement('div');
      row.className = 'pdfm-row' + (item.error ? ' pdfm-row--err' : '');
      row.draggable = true;
      row.dataset.id = item.id;

      var meta = item.error
        ? '<span class="pdfm-row-err">' + item.error + '</span>'
        : (item.pages === null ? t_pm('reading') : pluralPages(item.pages)) + ' · ' + fmtSize(item.size);

      row.innerHTML =
        '<span class="pdfm-handle" title="' + t_pm('dragHint') + '">⠿</span>' +
        '<span class="pdfm-num">' + (idx + 1) + '</span>' +
        '<span class="pdfm-icon">📄</span>' +
        '<span class="pdfm-info">' +
          '<span class="pdfm-name">' + escapeHtml(item.name) + '</span>' +
          '<span class="pdfm-sub">' + meta + '</span>' +
        '</span>' +
        '<span class="pdfm-move">' +
          '<button class="pdfm-move-btn" data-up="' + item.id + '" title="' + t_pm('up') + '">▲</button>' +
          '<button class="pdfm-move-btn" data-down="' + item.id + '" title="' + t_pm('down') + '">▼</button>' +
        '</span>' +
        '<button class="btn-copy pdfm-del" data-del="' + item.id + '">✕</button>';

      list.appendChild(row);
    });

    // сводка
    var ok = files.filter(function (f) { return !f.error && f.pages !== null; });
    var totalPages = ok.reduce(function (s, f) { return s + f.pages; }, 0);
    var totalSize = ok.reduce(function (s, f) { return s + f.size; }, 0);
    summary.textContent = ok.length
      ? t_pm('summary', ok.length, pluralPages(totalPages), fmtSize(totalSize))
      : '';

    bindRowEvents();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function bindRowEvents() {
    // удаление
    list.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        files = files.filter(function (f) { return f.id !== +b.dataset.del; });
        if (!files.length) panel.style.display = 'none';
        render();
      });
    });
    // кнопки вверх/вниз (для мобильных, где drag неудобен)
    list.querySelectorAll('[data-up]').forEach(function (b) {
      b.addEventListener('click', function () { move(+b.dataset.up, -1); });
    });
    list.querySelectorAll('[data-down]').forEach(function (b) {
      b.addEventListener('click', function () { move(+b.dataset.down, 1); });
    });

    // drag & drop сортировка
    var dragId = null;
    list.querySelectorAll('.pdfm-row').forEach(function (row) {
      row.addEventListener('dragstart', function (e) {
        dragId = +row.dataset.id;
        row.classList.add('pdfm-dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      row.addEventListener('dragend', function () {
        row.classList.remove('pdfm-dragging');
        dragId = null;
      });
      row.addEventListener('dragover', function (e) {
        e.preventDefault();
        row.classList.add('pdfm-over');
      });
      row.addEventListener('dragleave', function () { row.classList.remove('pdfm-over'); });
      row.addEventListener('drop', function (e) {
        e.preventDefault();
        row.classList.remove('pdfm-over');
        var targetId = +row.dataset.id;
        if (dragId === null || dragId === targetId) return;
        var from = files.findIndex(function (f) { return f.id === dragId; });
        var to   = files.findIndex(function (f) { return f.id === targetId; });
        var moved = files.splice(from, 1)[0];
        files.splice(to, 0, moved);
        render();
      });
    });
  }

  function move(id, dir) {
    var i = files.findIndex(function (f) { return f.id === id; });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= files.length) return;
    var tmp = files[i]; files[i] = files[j]; files[j] = tmp;
    render();
  }

  // ---- Кнопки панели ----
  document.getElementById('btn-add-more').addEventListener('click', function () {
    fileInput.click();
  });

  document.getElementById('btn-clear-all').addEventListener('click', function () {
    files = [];
    panel.style.display = 'none';
    render();
  });

  // ---- Склейка ----
  document.getElementById('btn-merge').addEventListener('click', function () {
    var usable = files.filter(function (f) { return !f.error && f.bytes; });
    if (usable.length < 2) {
      showNotice(t_pm('needTwo'));
      return;
    }
    showToast(t_pm('merging'));

    PDFLib.PDFDocument.create().then(function (out) {
      var chain = Promise.resolve();
      usable.forEach(function (item) {
        chain = chain.then(function () {
          return PDFLib.PDFDocument.load(item.bytes).then(function (src) {
            return out.copyPages(src, src.getPageIndices()).then(function (pages) {
              pages.forEach(function (p) { out.addPage(p); });
            });
          });
        });
      });
      return chain.then(function () { return out.save(); });
    }).then(function (bytes) {
      var blob = new Blob([bytes], { type: 'application/pdf' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'merged.pdf';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast(t_pm('done'));
    }).catch(function (e) {
      console.error(e);
      showNotice(t_pm('mergeFailed', e.message));
    });
  });

})();
