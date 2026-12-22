// ============================================================
// ДНК, РНК и генетический код.
//
// Считает то, что в задачах делают вручную и долго: комплементарную цепь,
// транскрипцию, трансляцию по всем рамкам считывания, состав и GC-долю.
//
// Таблица кодонов — стандартная (та, что работает у человека и почти всех
// организмов); сверена с эталонной таблицей из биоинформатической библиотеки.
// Отдельно предупреждаем про митохондрии: там код немного другой, и слепо
// применять эту таблицу к митохондриальной ДНК нельзя.
//
// Считывание идёт по трём рамкам прямой цепи и трём обратной — всего шесть.
// Ограничиваться первой рамкой было бы неверно: в задачах ген нередко
// «спрятан» именно в другой рамке или на второй цепи.
// ============================================================

(function () {
  'use strict';

  var L_DNA = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

  var CODONS = {"UUU":"F","UUC":"F","UUA":"L","UUG":"L","UCU":"S","UCC":"S","UCA":"S","UCG":"S","UAU":"Y","UAC":"Y","UGU":"C","UGC":"C","UGG":"W","CUU":"L","CUC":"L","CUA":"L","CUG":"L","CCU":"P","CCC":"P","CCA":"P","CCG":"P","CAU":"H","CAC":"H","CAA":"Q","CAG":"Q","CGU":"R","CGC":"R","CGA":"R","CGG":"R","AUU":"I","AUC":"I","AUA":"I","AUG":"M","ACU":"T","ACC":"T","ACA":"T","ACG":"T","AAU":"N","AAC":"N","AAA":"K","AAG":"K","AGU":"S","AGC":"S","AGA":"R","AGG":"R","GUU":"V","GUC":"V","GUA":"V","GUG":"V","GCU":"A","GCC":"A","GCA":"A","GCG":"A","GAU":"D","GAC":"D","GAA":"E","GAG":"E","GGU":"G","GGC":"G","GGA":"G","GGG":"G","UAA":"*","UAG":"*","UGA":"*"};

  // Трёхбуквенные аббревиатуры аминокислот международные (IUPAC) и одинаковые
  // во всех языках — их же используют испанские и англоязычные учебники.
  // Меняется только полное название.
  var AA_BY_LANG = {
    ru: {"F":["Фен","Фенилаланин"],"L":["Лей","Лейцин"],"S":["Сер","Серин"],"Y":["Тир","Тирозин"],"C":["Цис","Цистеин"],"W":["Трп","Триптофан"],"P":["Про","Пролин"],"H":["Гис","Гистидин"],"Q":["Глн","Глутамин"],"R":["Арг","Аргинин"],"I":["Иле","Изолейцин"],"M":["Мет","Метионин"],"T":["Тре","Треонин"],"N":["Асн","Аспарагин"],"K":["Лиз","Лизин"],"V":["Вал","Валин"],"A":["Ала","Аланин"],"D":["Асп","Аспарагиновая кислота"],"E":["Глу","Глутаминовая кислота"],"G":["Гли","Глицин"],"*":["Стоп","Стоп-кодон"]},
    en: {"F":["Phe","Phenylalanine"],"L":["Leu","Leucine"],"S":["Ser","Serine"],"Y":["Tyr","Tyrosine"],"C":["Cys","Cysteine"],"W":["Trp","Tryptophan"],"P":["Pro","Proline"],"H":["His","Histidine"],"Q":["Gln","Glutamine"],"R":["Arg","Arginine"],"I":["Ile","Isoleucine"],"M":["Met","Methionine"],"T":["Thr","Threonine"],"N":["Asn","Asparagine"],"K":["Lys","Lysine"],"V":["Val","Valine"],"A":["Ala","Alanine"],"D":["Asp","Aspartic acid"],"E":["Glu","Glutamic acid"],"G":["Gly","Glycine"],"*":["Stop","Stop codon"]},
    es: {"F":["Phe","Fenilalanina"],"L":["Leu","Leucina"],"S":["Ser","Serina"],"Y":["Tyr","Tirosina"],"C":["Cys","Cisteína"],"W":["Trp","Triptófano"],"P":["Pro","Prolina"],"H":["His","Histidina"],"Q":["Gln","Glutamina"],"R":["Arg","Arginina"],"I":["Ile","Isoleucina"],"M":["Met","Metionina"],"T":["Thr","Treonina"],"N":["Asn","Asparagina"],"K":["Lys","Lisina"],"V":["Val","Valina"],"A":["Ala","Alanina"],"D":["Asp","Ácido aspártico"],"E":["Glu","Ácido glutámico"],"G":["Gly","Glicina"],"*":["Stop","Codón de parada"]},
    uk: {"F":["Фен","Фенілаланін"],"L":["Лей","Лейцин"],"S":["Сер","Серин"],"Y":["Тир","Тирозин"],"C":["Цис","Цистеїн"],"W":["Трп","Триптофан"],"P":["Про","Пролін"],"H":["Гіс","Гістидин"],"Q":["Глн","Глутамін"],"R":["Арг","Аргінін"],"I":["Іле","Ізолейцин"],"M":["Мет","Метіонін"],"T":["Тре","Треонін"],"N":["Асн","Аспарагін"],"K":["Ліз","Лізин"],"V":["Вал","Валін"],"A":["Ала","Аланін"],"D":["Асп","Аспарагінова кислота"],"E":["Глу","Глутамінова кислота"],"G":["Глі","Гліцин"],"*":["Стоп","Стоп-кодон"]},
  };
  var AA = AA_BY_LANG[L_DNA] || AA_BY_LANG.ru;

  var T_DNA = {
    ru: {
      badChars: function (uniq) { return 'Непонятные символы пропущены: ' + uniq + '. Допустимы только A, T, G, C, U и N.'; },
      lenLabel: 'Длина',
      rnaInputNote: 'на входе РНК',
      dnaInputNote: 'на входе ДНК',
      gcLabel: 'GC-состав',
      gcNote: 'доля гуанина и цитозина',
      atLabel: 'A / T',
      atNote: 'аденин и тимин',
      gcPairLabel: 'G / C',
      gcPairNote: 'гуанин и цитозин',
      codonsLabel: 'Кодонов',
      codonsExtra: function (n) { return ' (+' + n + ' лишних)'; },
      codonsNote: 'при чтении с начала',
      lenPhysNote: 'примерно, для двойной спирали',
      nm: 'нм',
      kbp: 'т.п.н.',
      copy: 'копировать',
      copied: 'Скопировано',
      copyFailed: 'Не удалось скопировать',
      originalChain: 'Исходная цепь (5′→3′)',
      complementaryChain: 'Комплементарная (3′→5′)',
      revCompChain: 'Обратная комплементарная (5′→3′)',
      asRna: 'Как РНК',
      mrnaAfterTranscription: 'мРНК после транскрипции',
      forwardStrand: 'Прямая цепь',
      reverseStrand: 'Обратная цепь',
      frame: function (n) { return 'рамка ' + n; },
      aaCount: function (n) { return n + ' а.к.'; },
      unknownAA: 'неизвестно',
      longestOrf: function (start, len) { return '<b>Самая длинная открытая рамка на прямой цепи:</b> начало с позиции ' + start + ', длина ' + len + ' аминокислот. '; },
      orfsFoundCount: function (count) { return 'Всего найдено рамок длиннее десяти аминокислот: ' + count + '.'; },
      nucleotide: function (n) { return plural(n, 'нуклеотид', 'нуклеотида', 'нуклеотидов'); },
    },
    en: {
      badChars: function (uniq) { return 'Unrecognized characters were dropped: ' + uniq + '. Only A, T, G, C, U, and N are allowed.'; },
      lenLabel: 'Length',
      rnaInputNote: 'input is RNA',
      dnaInputNote: 'input is DNA',
      gcLabel: 'GC content',
      gcNote: 'share of guanine and cytosine',
      atLabel: 'A / T',
      atNote: 'adenine and thymine',
      gcPairLabel: 'G / C',
      gcPairNote: 'guanine and cytosine',
      codonsLabel: 'Codons',
      codonsExtra: function (n) { return ' (+' + n + ' extra)'; },
      codonsNote: 'reading from the start',
      lenPhysNote: 'approximate, for a double helix',
      nm: 'nm',
      kbp: 'kb',
      copy: 'copy',
      copied: 'Copied',
      copyFailed: "Couldn't copy",
      originalChain: 'Original strand (5′→3′)',
      complementaryChain: 'Complementary (3′→5′)',
      revCompChain: 'Reverse complement (5′→3′)',
      asRna: 'As RNA',
      mrnaAfterTranscription: 'mRNA after transcription',
      forwardStrand: 'Forward strand',
      reverseStrand: 'Reverse strand',
      frame: function (n) { return 'frame ' + n; },
      aaCount: function (n) { return n + ' aa'; },
      unknownAA: 'unknown',
      longestOrf: function (start, len) { return '<b>Longest open reading frame on the forward strand:</b> starts at position ' + start + ', length ' + len + ' amino acids. '; },
      orfsFoundCount: function (count) { return 'Total frames longer than ten amino acids found: ' + count + '.'; },
      nucleotide: function (n) { return n === 1 ? 'nucleotide' : 'nucleotides'; },
    },
    es: {
      badChars: function (uniq) { return 'Se omitieron caracteres no reconocidos: ' + uniq + '. Solo se permiten A, T, G, C, U y N.'; },
      lenLabel: 'Longitud',
      rnaInputNote: 'la entrada es ARN',
      dnaInputNote: 'la entrada es ADN',
      gcLabel: 'Contenido GC',
      gcNote: 'proporción de guanina y citosina',
      atLabel: 'A / T',
      atNote: 'adenina y timina',
      gcPairLabel: 'G / C',
      gcPairNote: 'guanina y citosina',
      codonsLabel: 'Codones',
      codonsExtra: function (n) { return ' (+' + n + ' de sobra)'; },
      codonsNote: 'leyendo desde el inicio',
      lenPhysNote: 'aproximado, para una doble hélice',
      nm: 'nm',
      kbp: 'kb',
      copy: 'copiar',
      copied: 'Copiado',
      copyFailed: 'No se pudo copiar',
      originalChain: 'Cadena original (5′→3′)',
      complementaryChain: 'Complementaria (3′→5′)',
      revCompChain: 'Complementaria inversa (5′→3′)',
      asRna: 'Como ARN',
      mrnaAfterTranscription: 'ARNm tras la transcripción',
      forwardStrand: 'Cadena directa',
      reverseStrand: 'Cadena inversa',
      frame: function (n) { return 'marco ' + n; },
      aaCount: function (n) { return n + ' aa'; },
      unknownAA: 'desconocido',
      longestOrf: function (start, len) { return '<b>Marco de lectura abierto más largo en la cadena directa:</b> empieza en la posición ' + start + ', longitud ' + len + ' aminoácidos. '; },
      orfsFoundCount: function (count) { return 'Total de marcos de más de diez aminoácidos encontrados: ' + count + '.'; },
      nucleotide: function (n) { return n === 1 ? 'nucleótido' : 'nucleótidos'; },
    },
    uk: {
      badChars: function (uniq) { return 'Незрозумілі символи пропущено: ' + uniq + '. Допустимі лише A, T, G, C, U і N.'; },
      lenLabel: 'Довжина',
      rnaInputNote: 'на вході РНК',
      dnaInputNote: 'на вході ДНК',
      gcLabel: 'GC-склад',
      gcNote: 'частка гуаніну й цитозину',
      atLabel: 'A / T',
      atNote: 'аденін і тимін',
      gcPairLabel: 'G / C',
      gcPairNote: 'гуанін і цитозин',
      codonsLabel: 'Кодонів',
      codonsExtra: function (n) { return ' (+' + n + ' зайвих)'; },
      codonsNote: 'під час читання з початку',
      lenPhysNote: 'приблизно, для подвійної спіралі',
      nm: 'нм',
      kbp: 'т.п.н.',
      copy: 'копіювати',
      copied: 'Скопійовано',
      copyFailed: 'Не вдалося скопіювати',
      originalChain: 'Вихідний ланцюг (5′→3′)',
      complementaryChain: 'Комплементарний (3′→5′)',
      revCompChain: 'Зворотний комплементарний (5′→3′)',
      asRna: 'Як РНК',
      mrnaAfterTranscription: 'мРНК після транскрипції',
      forwardStrand: 'Прямий ланцюг',
      reverseStrand: 'Зворотний ланцюг',
      frame: function (n) { return 'рамка ' + n; },
      aaCount: function (n) { return n + ' а.к.'; },
      unknownAA: 'невідомо',
      longestOrf: function (start, len) { return '<b>Найдовша відкрита рамка на прямому ланцюгу:</b> початок із позиції ' + start + ', довжина ' + len + ' амінокислот. '; },
      orfsFoundCount: function (count) { return 'Усього знайдено рамок, довших за десять амінокислот: ' + count + '.'; },
      nucleotide: function (n) { return plural(n, 'нуклеотид', 'нуклеотиди', 'нуклеотидів'); },
    },
  };

  function t_dna(key) {
    var dict = T_DNA[L_DNA] || T_DNA.ru;
    var v = dict[key];
    return v !== undefined ? v : T_DNA.ru[key];
  }

  var input    = document.getElementById('dn-input');
  var statsEl  = document.getElementById('dn-stats');
  var chainsEl = document.getElementById('dn-chains');
  var framesEl = document.getElementById('dn-frames');
  var tableEl  = document.getElementById('dn-table');
  var errEl    = document.getElementById('dn-error');
  var examples = document.getElementById('dn-examples');
  var btnClear = document.getElementById('dn-clear');
  var toast    = document.getElementById('toast');

  var COMP_DNA = { A: 'T', T: 'A', G: 'C', C: 'G' };
  var COMP_RNA = { A: 'U', U: 'A', G: 'C', C: 'G' };

  // ---------- чтение последовательности ----------
  function clean(raw) {
    // выбрасываем заголовок FASTA, нумерацию, пробелы и переносы —
    // последовательность обычно копируют прямо из базы или учебника
    var s = String(raw)
      .split('\n')
      .filter(function (l) { return l.trim()[0] !== '>' && l.trim()[0] !== ';'; })
      .join('')
      .toUpperCase()
      .replace(/[\s\d]/g, '');

    var bad = s.replace(/[ATGCUN]/g, '');
    return { seq: s, bad: bad };
  }

  function isRna(s) { return s.indexOf('U') !== -1 && s.indexOf('T') === -1; }

  // ---------- преобразования ----------
  function complement(s, rna) {
    var map = rna ? COMP_RNA : COMP_DNA;
    return s.split('').map(function (c) { return map[c] || 'N'; }).join('');
  }
  function reverse(s) { return s.split('').reverse().join(''); }
  function toRna(s) { return s.replace(/T/g, 'U'); }
  function toDna(s) { return s.replace(/U/g, 'T'); }

  function translate(rna) {
    var out = [];
    for (var i = 0; i + 2 < rna.length; i += 3) {
      var c = rna.substr(i, 3);
      out.push(CODONS[c] || '?');
    }
    return out;
  }

  // ищем открытые рамки: от ATG до стоп-кодона
  function orfs(rna) {
    var res = [];
    for (var f = 0; f < 3; f++) {
      var i = f;
      while (i + 2 < rna.length) {
        if (rna.substr(i, 3) === 'AUG') {
          var j = i, prot = [];
          while (j + 2 < rna.length) {
            var a = CODONS[rna.substr(j, 3)];
            if (a === '*') {
              if (prot.length >= 10) res.push({ start: i, len: prot.length, prot: prot.join('') });
              i = j;
              break;
            }
            prot.push(a || '?');
            j += 3;
          }
          if (j + 2 >= rna.length) break;
        }
        i += 3;
      }
    }
    return res.sort(function (a, b) { return b.len - a.len; });
  }

  // ---------- основной пересчёт ----------
  function run() {
    var raw = input.value;
    var c = clean(raw);
    errEl.classList.remove('show');

    if (!c.seq) {
      statsEl.innerHTML = '';
      chainsEl.innerHTML = '';
      framesEl.innerHTML = '';
      return;
    }
    if (c.bad) {
      var uniq = c.bad.split('').filter(function (x, i, a) { return a.indexOf(x) === i; }).join(' ');
      errEl.textContent = t_dna('badChars')(uniq);
      errEl.classList.add('show');
    }

    var seq = c.seq.replace(/[^ATGCUN]/g, '');
    var rnaInput = isRna(seq);
    var dna = toDna(seq);
    var rna = toRna(seq);

    showStats(dna, rnaInput);
    showChains(dna, rna, rnaInput);
    showFrames(rna);
  }

  function showStats(dna, rnaInput) {
    var n = dna.length;
    var cnt = { A: 0, T: 0, G: 0, C: 0, N: 0 };
    dna.split('').forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; });
    var gc = n ? (cnt.G + cnt.C) / n * 100 : 0;
    // молярную массу двуцепочечной ДНК считают по средней массе пары оснований
    var kb = n / 1000;

    statsEl.innerHTML =
      block(t_dna('lenLabel'), n + ' ' + t_dna('nucleotide')(n),
            rnaInput ? t_dna('rnaInputNote') : t_dna('dnaInputNote')) +
      block(t_dna('gcLabel'), gc.toFixed(1) + ' %', t_dna('gcNote')) +
      block(t_dna('atLabel'), cnt.A + ' / ' + cnt.T, t_dna('atNote')) +
      block(t_dna('gcPairLabel'), cnt.G + ' / ' + cnt.C, t_dna('gcPairNote')) +
      block(t_dna('codonsLabel'), Math.floor(n / 3) + (n % 3 ? t_dna('codonsExtra')(n % 3) : ''), t_dna('codonsNote')) +
      block(t_dna('lenLabel'), kb < 1 ? (n * 0.34).toFixed(1) + ' ' + t_dna('nm') : kb.toFixed(2) + ' ' + t_dna('kbp'),
            t_dna('lenPhysNote'));
  }

  function block(k, v, note) {
    return '<div class="dn-stat"><div class="dn-stat-k">' + k + '</div>' +
      '<div class="dn-stat-v">' + v + '</div>' +
      '<div class="dn-stat-n">' + note + '</div></div>';
  }

  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }

  function showChains(dna, rna, rnaInput) {
    var comp = complement(dna, false);
    var revComp = reverse(comp);
    chainsEl.innerHTML =
      chain(t_dna('originalChain'), dna) +
      chain(t_dna('complementaryChain'), comp) +
      chain(t_dna('revCompChain'), revComp) +
      chain(rnaInput ? t_dna('asRna') : t_dna('mrnaAfterTranscription'), rna);
  }

  function chain(title, s) {
    return '<div class="dn-chain">' +
      '<div class="dn-chain-t">' + title +
        '<button class="dn-copy" type="button" data-s="' + s + '">' + t_dna('copy') + '</button></div>' +
      '<div class="dn-seq">' + colorize(s) + '</div></div>';
  }

  function colorize(s) {
    return s.split('').map(function (c) {
      return '<span class="n-' + c + '">' + c + '</span>';
    }).join('');
  }

  function showFrames(rna) {
    var html = '';
    var rc = toRna(reverse(complement(toDna(rna), false)));

    [[t_dna('forwardStrand'), rna], [t_dna('reverseStrand'), rc]].forEach(function (pair) {
      for (var f = 0; f < 3; f++) {
        var sub = pair[1].slice(f);
        var prot = translate(sub);
        if (!prot.length) continue;
        html += '<div class="dn-frame">' +
          '<div class="dn-frame-t">' + pair[0] + ', ' + t_dna('frame')(f + 1) +
            '<span>' + t_dna('aaCount')(prot.length) + '</span></div>' +
          '<div class="dn-prot">' + prot.map(function (a) {
            return '<span class="dn-aa' + (a === '*' ? ' is-stop' : a === 'M' ? ' is-start' : '') +
              '" title="' + (AA[a] ? AA[a][1] : t_dna('unknownAA')) + '">' +
              (a === '*' ? '■' : a) + '</span>';
          }).join('') + '</div></div>';
      }
    });

    var found = orfs(rna);
    if (found.length) {
      var best = found[0];
      html += '<div class="dn-orf">' + t_dna('longestOrf')(best.start + 1, best.len) +
        t_dna('orfsFoundCount')(found.length) + '</div>';
    }

    framesEl.innerHTML = html;
    framesEl.querySelectorAll('.dn-copy').forEach(bindCopy);
    chainsEl.querySelectorAll('.dn-copy').forEach(bindCopy);
  }

  function bindCopy(b) {
    b.addEventListener('click', function () {
      var v = b.dataset.s;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(v).then(function () { showToast(t_dna('copied')); },
                                              function () { showToast(t_dna('copyFailed')); });
      }
    });
  }

  // ---------- таблица генетического кода ----------
  function buildTable() {
    var bases = ['U', 'C', 'A', 'G'];
    var html = '';
    bases.forEach(function (b1) {
      bases.forEach(function (b2) {
        bases.forEach(function (b3) {
          var c = b1 + b2 + b3;
          var a = CODONS[c];
          html += '<div class="dn-cod' + (a === '*' ? ' is-stop' : c === 'AUG' ? ' is-start' : '') + '">' +
            '<span class="dn-cod-c">' + c + '</span>' +
            '<span class="dn-cod-a">' + (AA[a] ? AA[a][0] : '?') + '</span>' +
            '</div>';
        });
      });
    });
    tableEl.innerHTML = html;
  }

  // ---------- события ----------
  input.addEventListener('input', run);
  btnClear.addEventListener('click', function () { input.value = ''; run(); input.focus(); });
  examples.addEventListener('click', function (e) {
    var b = e.target.closest('.dn-ex');
    if (!b) return;
    input.value = b.dataset.s;
    run();
  });

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }

  buildTable();
  input.value = 'ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG';
  run();
})();
