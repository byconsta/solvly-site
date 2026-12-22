(function () {
  'use strict';
  var LG = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');
  var T = {
    ru: { st: 'Слов: %w · Символов: %c', ok: 'HTML скопирован' },
    en: { st: 'Words: %w · Characters: %c', ok: 'HTML copied' },
    es: { st: 'Palabras: %w · Caracteres: %c', ok: 'HTML copiado' },
    uk: { st: 'Слів: %w · Символів: %c', ok: 'HTML скопійовано' }
  }[LG] || {};
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function safeUrl(u) { u = u.trim(); return /^(https?:|mailto:|\/|#|\.)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : '#'; }
  function inline(s) {
    var codes = [];
    s = s.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, a, u) { return '<img alt="' + a + '" src="' + esc(safeUrl(u.replace(/&amp;/g, '&'))) + '">'; });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) { return '<a href="' + esc(safeUrl(u.replace(/&amp;/g, '&'))) + '" target="_blank" rel="noopener noreferrer">' + t + '</a>'; });
    s = s.replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, function (_, a, b) { return '<strong>' + (a || b) + '</strong>'; });
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\*)/g, '$1<em>$2</em>').replace(/(^|[^_\w])_([^_\s][^_]*)_(?![_\w])/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    return s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return '<code>' + esc(codes[+i]) + '</code>'; });
  }
  function isRow(l) { return l.indexOf('|') >= 0; }
  function cells(l) { return l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }); }
  function render(md) {
    var lines = md.replace(/\r\n?/g, '\n').split('\n'), out = [], i = 0;
    function listBlock(start, base) {
      // returns html, advances i; handles nested lists by indent
      var m = lines[start].match(/^(\s*)([-*+]|\d+[.)])\s+/), ord = /\d/.test(m[2]), tag = ord ? 'ol' : 'ul', html = '<' + tag + '>';
      i = start;
      while (i < lines.length) {
        var mm = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
        if (!mm) break;
        var ind = mm[1].replace(/\t/g, '    ').length;
        if (ind < base) break;
        if (ind > base) { html = html.replace(/<\/li>$/, '') + listBlock(i, ind) + '</li>'; continue; }
        html += '<li>' + inline(mm[3]) + '</li>'; i++;
      }
      return html + '</' + tag + '>';
    }
    while (i < lines.length) {
      var l = lines[i], m;
      if (/^\s*$/.test(l)) { i++; continue; }
      if ((m = l.match(/^\s*(```|~~~)\s*([\w-]*)/))) {
        var buf = []; i++;
        while (i < lines.length && !/^\s*(```|~~~)\s*$/.test(lines[i])) buf.push(lines[i++]);
        i++; out.push('<pre><code' + (m[2] ? ' class="lang-' + esc(m[2]) + '"' : '') + '>' + esc(buf.join('\n')) + '</code></pre>'); continue;
      }
      if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) { out.push('<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>'); i++; continue; }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^\s*>/.test(l)) {
        var q = []; while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
        out.push('<blockquote>' + render(q.join('\n')) + '</blockquote>'); continue;
      }
      if (isRow(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1])) {
        var h = cells(l), t = '<table><thead><tr>' + h.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
        i += 2;
        while (i < lines.length && isRow(lines[i]) && !/^\s*$/.test(lines[i])) { t += '<tr>' + cells(lines[i]).map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; i++; }
        out.push(t + '</tbody></table>'); continue;
      }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) { out.push(listBlock(i, l.match(/^(\s*)/)[1].replace(/\t/g, '    ').length)); continue; }
      var p = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#{1,6}\s|\s*>|\s*(```|~~~)|\s*([-*+]|\d+[.)])\s+)/.test(lines[i])) p.push(lines[i++]);
      if (!p.length) { p.push(lines[i++]); }
      out.push('<p>' + p.map(inline).join('<br>') + '</p>');
    }
    return out.join('\n');
  }
  var inp = $('md-in'), outEl = $('md-out');
  function update() {
    var v = inp.value; outEl.innerHTML = render(v);
    var w = (v.trim().match(/\S+/g) || []).length;
    $('md-stat').textContent = (T.st || '').replace('%w', w).replace('%c', v.length);
  }
  function toast(m) { var t = $('toast'); if (!t) return; t.textContent = m; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 1800); }
  $('md-copy').addEventListener('click', function () {
    var h = outEl.innerHTML;
    (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(h) : Promise.reject()).catch(function () {
      var ta = document.createElement('textarea'); ta.value = h; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove();
    }).then(function () { toast(T.ok); }, function () { toast(T.ok); });
  });
  $('md-dl').addEventListener('click', function () {
    var doc = '<!doctype html>\n<html lang="' + LG + '"><head><meta charset="utf-8"><title>Markdown</title></head><body>\n' + outEl.innerHTML + '\n</body></html>';
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([doc], { type: 'text/html' })); a.download = 'document.html';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $('md-clr').addEventListener('click', function () { inp.value = ''; update(); inp.focus(); });
  inp.addEventListener('input', update);
  update();
})();
