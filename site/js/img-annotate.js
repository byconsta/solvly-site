// ============================================================
// Пометки на картинке: стрелки, рамки, текст, карандаш, замазывание.
//
// Всё хранится как СПИСОК ФИГУР, а не пишется сразу в пиксели. Из-за этого
// работает отмена на любую глубину, а сама картинка перерисовывается с нуля
// при каждом изменении. Иначе «отменить» пришлось бы делать снимками холста,
// и на большом снимке память улетала бы в сотни мегабайт.
//
// Замазывание берёт пиксели из ОТДЕЛЬНОГО холста с исходником: если брать
// с рабочего, повторное наложение размывало бы уже нарисованные стрелки.
// ============================================================

(function () {
  'use strict';

  var T_ANNOTATE = {
    ru: { needImage: 'Нужна картинка', openFail: 'Не удалось открыть изображение', saveFail: 'Не удалось сохранить', suffix: '-с-пометками' },
    en: { needImage: 'An image is required', openFail: 'Could not open the image', saveFail: 'Could not save', suffix: '-annotated' },
    es: { needImage: 'Se necesita una imagen', openFail: 'No se pudo abrir la imagen', saveFail: 'No se pudo guardar', suffix: '-anotada' },
    uk: { needImage: 'Потрібна картинка', openFail: 'Не вдалося відкрити зображення', saveFail: 'Не вдалося зберегти', suffix: '-з-позначками' },
  };
  var L_ANNOTATE = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
  function t_annotate(k) { return (T_ANNOTATE[L_ANNOTATE] || T_ANNOTATE.ru)[k]; }

  var dropzone  = document.getElementById('dropzone');
  var fileInput = document.getElementById('file-input');
  var stage     = document.getElementById('an-stage');
  var canvas    = document.getElementById('an-canvas');
  var wrap      = document.getElementById('an-wrap');
  var textInput = document.getElementById('an-text');
  var toolsEl   = document.getElementById('an-tools');
  var colorEl   = document.getElementById('an-color');
  var sizeEl    = document.getElementById('an-size');
  var btnUndo   = document.getElementById('btn-undo');
  var btnRedo   = document.getElementById('btn-redo');
  var btnClear  = document.getElementById('btn-clear');
  var btnSave   = document.getElementById('btn-save');
  var btnNew    = document.getElementById('btn-new');
  var selFormat = document.getElementById('sel-format');
  var toast     = document.getElementById('toast');

  var MAX_SIDE = 4000;          // выше этого перерисовка начинает тормозить

  var img = null;
  var base = document.createElement('canvas');   // только исходник, для замазывания
  var ctx = canvas.getContext('2d');
  var shapes = [];
  var redo = [];
  var tool = 'arrow';
  var color = '#EF4444';
  var lineWidth = 4;
  var drawing = null;
  var baseName = 'image';

  // ---------- загрузка ----------
  dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); dropzone.classList.remove('drag-over');
    load(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', function () { load(fileInput.files[0]); fileInput.value = ''; });
  btnNew.addEventListener('click', function () { fileInput.click(); });

  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') === 0) { load(items[i].getAsFile()); e.preventDefault(); return; }
    }
  });

  function load(file) {
    if (!file) return;
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|bmp|gif)$/i.test(file.name || '')) {
      showToast(t_annotate('needImage')); return;
    }
    baseName = (file.name || 'image').replace(/\.[^.]+$/, '');
    var im = new Image();
    im.onload = function () {
      var scale = Math.min(1, MAX_SIDE / Math.max(im.naturalWidth, im.naturalHeight));
      canvas.width = Math.round(im.naturalWidth * scale);
      canvas.height = Math.round(im.naturalHeight * scale);
      base.width = canvas.width; base.height = canvas.height;
      base.getContext('2d').drawImage(im, 0, 0, base.width, base.height);
      img = im;
      shapes = []; redo = [];
      stage.classList.add('show');
      dropzone.style.display = 'none';
      render();
    };
    im.onerror = function () { showToast(t_annotate('openFail')); };
    im.src = URL.createObjectURL(file);
  }

  // ---------- инструменты ----------
  toolsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.an-tool');
    if (!b) return;
    tool = b.dataset.tool;
    toolsEl.querySelectorAll('.an-tool').forEach(function (x) { x.classList.toggle('is-on', x === b); });
    canvas.style.cursor = tool === 'text' ? 'text' : 'crosshair';
  });

  colorEl.addEventListener('input', function () { color = colorEl.value; });
  sizeEl.addEventListener('input', function () { lineWidth = parseInt(sizeEl.value, 10); });

  document.querySelectorAll('.an-swatch').forEach(function (s) {
    s.addEventListener('click', function () {
      color = s.dataset.color;
      colorEl.value = color;
    });
  });

  // ---------- рисование ----------
  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height)
    };
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (!img) return;
    if (tool === 'text') { startText(pos(e), e); return; }
    canvas.setPointerCapture(e.pointerId);
    var p = pos(e);
    drawing = { type: tool, color: color, w: lineWidth, x1: p.x, y1: p.y, x2: p.x, y2: p.y, pts: [p] };
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!drawing) return;
    var p = pos(e);
    drawing.x2 = p.x; drawing.y2 = p.y;
    if (drawing.type === 'pen') drawing.pts.push(p);
    render(drawing);
  });

  ['pointerup', 'pointercancel'].forEach(function (ev) {
    canvas.addEventListener(ev, function () {
      if (!drawing) return;
      var d = drawing; drawing = null;
      var moved = Math.abs(d.x2 - d.x1) > 3 || Math.abs(d.y2 - d.y1) > 3 || d.pts.length > 3;
      if (moved) { shapes.push(d); redo = []; }
      render();
      updateButtons();
    });
  });

  // ---------- текст ----------
  function startText(p, e) {
    var r = canvas.getBoundingClientRect();
    var k = r.width / canvas.width;
    textInput.style.display = 'block';
    textInput.style.left = (e.clientX - r.left) + 'px';
    textInput.style.top = (e.clientY - r.top - 12) + 'px';
    textInput.style.color = color;
    textInput.style.fontSize = Math.max(12, lineWidth * 6 * k) + 'px';
    textInput.value = '';
    textInput.focus();

    function commit() {
      var v = textInput.value.trim();
      textInput.style.display = 'none';
      textInput.removeEventListener('blur', commit);
      textInput.removeEventListener('keydown', onKey);
      if (!v) return;
      shapes.push({ type: 'text', color: color, w: lineWidth, x1: p.x, y1: p.y, text: v });
      redo = [];
      render(); updateButtons();
    }
    function onKey(ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
      if (ev.key === 'Escape') { textInput.style.display = 'none'; }
    }
    textInput.addEventListener('blur', commit);
    textInput.addEventListener('keydown', onKey);
  }

  // ---------- отрисовка ----------
  function render(preview) {
    if (!img) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(base, 0, 0);
    shapes.forEach(function (s) { paint(s); });
    if (preview) paint(preview);
  }

  function paint(s) {
    ctx.save();
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (s.type === 'arrow') arrow(s);
    else if (s.type === 'line') { ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke(); }
    else if (s.type === 'rect') { ctx.strokeRect(s.x1, s.y1, s.x2 - s.x1, s.y2 - s.y1); }
    else if (s.type === 'ellipse') {
      ctx.beginPath();
      ctx.ellipse((s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2,
        Math.abs(s.x2 - s.x1) / 2, Math.abs(s.y2 - s.y1) / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    else if (s.type === 'pen') {
      ctx.beginPath();
      s.pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
      ctx.stroke();
    }
    else if (s.type === 'marker') {
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = s.w * 4;
      ctx.beginPath();
      s.pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
      ctx.stroke();
    }
    else if (s.type === 'text') {
      ctx.font = '700 ' + Math.max(12, s.w * 6) + 'px Inter, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(2, s.w);
      ctx.strokeStyle = '#fff';                 // белая обводка, чтобы читалось на любом фоне
      ctx.lineJoin = 'round';
      ctx.strokeText(s.text, s.x1, s.y1);
      ctx.fillText(s.text, s.x1, s.y1);
    }
    else if (s.type === 'blur') pixelate(s);

    ctx.restore();
  }

  function arrow(s) {
    var dx = s.x2 - s.x1, dy = s.y2 - s.y1;
    var len = Math.hypot(dx, dy);
    if (len < 1) return;
    var head = Math.max(s.w * 3.2, 12);
    var a = Math.atan2(dy, dx);
    // линию не доводим до конца: иначе она торчит из наконечника
    var ex = s.x2 - Math.cos(a) * head * 0.75;
    var ey = s.y2 - Math.sin(a) * head * 0.75;
    ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s.x2, s.y2);
    ctx.lineTo(s.x2 - Math.cos(a - 0.42) * head, s.y2 - Math.sin(a - 0.42) * head);
    ctx.lineTo(s.x2 - Math.cos(a + 0.42) * head, s.y2 - Math.sin(a + 0.42) * head);
    ctx.closePath();
    ctx.fill();
  }

  // Замазывание — именно пикселизация, а не размытие: размытый текст иногда
  // восстанавливают, а крупные квадраты уничтожают информацию безвозвратно.
  function pixelate(s) {
    var x = Math.min(s.x1, s.x2), y = Math.min(s.y1, s.y2);
    var w = Math.abs(s.x2 - s.x1), h = Math.abs(s.y2 - s.y1);
    if (w < 2 || h < 2) return;
    var block = Math.max(6, Math.round(Math.min(w, h) / 8));
    var sw = Math.max(1, Math.round(w / block)), sh = Math.max(1, Math.round(h / block));
    var tmp = document.createElement('canvas');
    tmp.width = sw; tmp.height = sh;
    var tctx = tmp.getContext('2d');
    tctx.imageSmoothingEnabled = true;
    tctx.drawImage(base, x, y, w, h, 0, 0, sw, sh);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, sw, sh, x, y, w, h);
    ctx.imageSmoothingEnabled = true;
  }

  // ---------- отмена и сохранение ----------
  btnUndo.addEventListener('click', undo);
  btnRedo.addEventListener('click', function () {
    if (!redo.length) return;
    shapes.push(redo.pop());
    render(); updateButtons();
  });
  btnClear.addEventListener('click', function () {
    if (!shapes.length) return;
    redo = shapes.slice().reverse().concat(redo);
    shapes = [];
    render(); updateButtons();
  });

  function undo() {
    if (!shapes.length) return;
    redo.push(shapes.pop());
    render(); updateButtons();
  }

  document.addEventListener('keydown', function (e) {
    if (textInput.style.display === 'block') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) btnRedo.click(); else undo();
    }
  });

  function updateButtons() {
    btnUndo.disabled = !shapes.length;
    btnRedo.disabled = !redo.length;
    btnClear.disabled = !shapes.length;
    btnSave.disabled = !img;
  }

  btnSave.addEventListener('click', function () {
    if (!img) return;
    var fmt = selFormat.value;
    var mime = fmt === 'jpg' ? 'image/jpeg' : 'image/png';
    if (fmt === 'jpg') {
      // JPEG не умеет прозрачность — подкладываем белое, иначе фон почернеет
      var out = document.createElement('canvas');
      out.width = canvas.width; out.height = canvas.height;
      var octx = out.getContext('2d');
      octx.fillStyle = '#fff';
      octx.fillRect(0, 0, out.width, out.height);
      octx.drawImage(canvas, 0, 0);
      out.toBlob(function (b) { save(b, 'jpg'); }, mime, 0.92);
    } else {
      canvas.toBlob(function (b) { save(b, 'png'); }, mime);
    }
  });

  function save(blob, ext) {
    if (!blob) { showToast(t_annotate('saveFail')); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = baseName + t_annotate('suffix') + '.' + ext;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3000);
  }

  updateButtons();
})();
