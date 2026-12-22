// ============================================================
// Генератор команды yt-dlp.
// Сайт ничего не скачивает — он только собирает строку для терминала.
// ============================================================

const T_YTDLP = {
  ru: {
    subsNoAudio: 'Субтитры нельзя вшить в звуковой файл — они сохранятся отдельными файлами.',
    badSectionTime: 'Время отрезка указано непонятно. Пишите как 1:30 или 01:02:03.',
    endBeforeStart: 'Конец отрезка должен быть позже начала.',
    urlPlaceholder: 'ССЫЛКА',
    urlMustStart: 'Ссылка должна начинаться с http:// или https://',
    instagramNoLogin: 'Instagram без входа не отдаёт ничего. Вернитесь к шагу 3 и выберите браузер.',
    noBrowserChosen: 'Браузер не выбран. Часть роликов скачается, но на закрытых и возрастных будет отказ — выберите браузер в шаге 3.',
    playlistDetected: 'В ссылке есть плейлист. Выберите явно: одно видео или весь список — иначе yt-dlp решит сам.',
    cmdCopied: 'Команда скопирована', copyFailed: 'Не удалось скопировать — выделите текст вручную',
    copied: 'Скопировано', copyLineFailed: 'Не удалось скопировать — выделите строку вручную',
  },
  en: {
    subsNoAudio: "Subtitles can't be embedded into an audio-only file — they'll be saved as separate files.",
    badSectionTime: 'The section time is unclear. Use a format like 1:30 or 01:02:03.',
    endBeforeStart: 'The end of the section must be later than the start.',
    urlPlaceholder: 'URL',
    urlMustStart: 'The URL must start with http:// or https://',
    instagramNoLogin: "Instagram won't serve anything without being logged in. Go back to step 3 and pick a browser.",
    noBrowserChosen: "No browser selected. Some videos will download, but age-restricted or private ones will fail — pick a browser in step 3.",
    playlistDetected: 'The link contains a playlist. Choose explicitly: single video or the whole list — otherwise yt-dlp decides on its own.',
    cmdCopied: 'Command copied', copyFailed: 'Could not copy — select the text manually',
    copied: 'Copied', copyLineFailed: 'Could not copy — select the line manually',
  },
  es: {
    subsNoAudio: 'Los subtítulos no se pueden incrustar en un archivo de solo audio — se guardarán como archivos aparte.',
    badSectionTime: 'La hora del fragmento no está clara. Usa un formato como 1:30 o 01:02:03.',
    endBeforeStart: 'El final del fragmento debe ser posterior al inicio.',
    urlPlaceholder: 'ENLACE',
    urlMustStart: 'El enlace debe empezar con http:// o https://',
    instagramNoLogin: 'Instagram no entrega nada sin haber iniciado sesión. Vuelve al paso 3 y elige un navegador.',
    noBrowserChosen: 'No se eligió navegador. Algunos videos se descargarán, pero los privados o con restricción de edad fallarán — elige un navegador en el paso 3.',
    playlistDetected: 'El enlace contiene una lista de reproducción. Elige explícitamente: un solo video o toda la lista — si no, yt-dlp decidirá por su cuenta.',
    cmdCopied: 'Comando copiado', copyFailed: 'No se pudo copiar — selecciona el texto manualmente',
    copied: 'Copiado', copyLineFailed: 'No se pudo copiar — selecciona la línea manualmente',
  },
    uk: {
    subsNoAudio: 'Субтитри не можна вшити в звуковий файл — вони збережуться окремими файлами.',
    badSectionTime: 'Час відрізка вказано незрозуміло. Пишіть як 1:30 або 01:02:03.',
    endBeforeStart: 'Кінець відрізка має бути пізніше за початок.',
    urlPlaceholder: 'ПОСИЛАННЯ',
    urlMustStart: 'Посилання має починатися з http:// або https://',
    instagramNoLogin: 'Instagram без входу нічого не віддає. Поверніться до кроку 3 і виберіть браузер.',
    noBrowserChosen: 'Браузер не вибрано. Частина роликів завантажиться, але на закритих і вікових буде відмова — виберіть браузер у кроці 3.',
    playlistDetected: 'У посиланні є плейлист. Виберіть явно: одне відео чи весь список — інакше yt-dlp вирішить сам.',
    cmdCopied: 'Команду скопійовано', copyFailed: 'Не вдалося скопіювати — виділіть текст вручну',
    copied: 'Скопійовано', copyLineFailed: 'Не вдалося скопіювати — виділіть рядок вручну',
  },
};
const L_YTDLP = (typeof SOLVLY_LANG !== 'undefined') ? SOLVLY_LANG : 'ru';
function t_ytdlp(k) { return (T_YTDLP[L_YTDLP] || T_YTDLP.ru)[k]; }

const urlInput   = document.getElementById('yd-url');
const cmdOut     = document.getElementById('yd-command');
const btnCopy    = document.getElementById('btn-copy');
const warnBox    = document.getElementById('yd-warn');
const secFrom    = document.getElementById('sec-from');
const secTo      = document.getElementById('sec-to');
const secRow     = document.getElementById('sec-row');
const subsRow    = document.getElementById('subs-row');
const toast      = document.getElementById('toast');

// Всё, что влияет на команду, — в одном списке: так пересборка вешается
// на них одним циклом и не забудется при добавлении новой настройки.
const INPUTS = ['yd-url','mode','quality','container','audio-format','cookies',
                'use-subs','sub-langs','embed-subs','use-section','sec-from','sec-to',
                'playlist','use-thumb','use-sponsor','out-name','out-dir','limit-rate'];

function val(id) {
  const el = document.getElementById(id);
  if (!el) return '';
  return el.type === 'checkbox' ? el.checked : el.value.trim();
}

// В командной строке аргумент со скобками, амперсандом или пробелом
// обязан быть в кавычках — у ссылок YouTube это как раз частый случай.
// Двойную кавычку внутри экранируем, иначе строка развалится.
function q(s) {
  return '"' + String(s).replace(/"/g, '\\"') + '"';
}

function buildCommand() {
  const url = val('yd-url');
  const mode = val('mode');
  const parts = ['yt-dlp'];
  const warns = [];

  // --- куки ---
  const cookies = val('cookies');
  if (cookies) parts.push('--cookies-from-browser', cookies);

  // --- что качать ---
  if (mode === 'audio') {
    const af = val('audio-format');
    parts.push('-x', '--audio-format', af);
    if (af === 'mp3') parts.push('--audio-quality', '0');
  } else {
    const h = val('quality');
    if (h === 'best') {
      parts.push('-f', q('bv*+ba/b'));
    } else {
      // Запасной вариант через «/» обязателен: если раздельных потоков
      // нужной высоты нет, иначе yt-dlp просто ничего не найдёт.
      parts.push('-f', q('bv*[height<=' + h + ']+ba/b[height<=' + h + ']'));
    }
    parts.push('--merge-output-format', val('container'));
  }

  // --- субтитры ---
  if (val('use-subs')) {
    const langs = val('sub-langs') || 'ru,en';
    parts.push('--write-subs', '--write-auto-subs', '--sub-langs', q(langs));
    if (val('embed-subs')) {
      if (mode === 'audio') warns.push(t_ytdlp('subsNoAudio'));
      else parts.push('--embed-subs');
    }
  }

  // --- отрезок ---
  if (val('use-section')) {
    const a = normTime(val('sec-from')), b = normTime(val('sec-to'));
    if (a === null || b === null) {
      warns.push(t_ytdlp('badSectionTime'));
    } else if (toSec(b) <= toSec(a)) {
      warns.push(t_ytdlp('endBeforeStart'));
    } else {
      parts.push('--download-sections', q('*' + a + '-' + b));
      // Без этого рез идёт по ближайшему ключевому кадру и уезжает.
      parts.push('--force-keyframes-at-cuts');
    }
  }

  // --- плейлист ---
  const pl = val('playlist');
  if (pl === 'no') parts.push('--no-playlist');
  else if (pl === 'yes') parts.push('--yes-playlist');

  // --- обложка и метки ---
  if (val('use-thumb')) parts.push('--embed-thumbnail', '--embed-metadata');

  // --- спонсорские вставки ---
  if (val('use-sponsor')) parts.push('--sponsorblock-remove', 'sponsor,selfpromo');

  // --- ограничение скорости ---
  const rate = val('limit-rate');
  if (rate) parts.push('-r', rate);

  // --- имя и папка ---
  const name = val('out-name');
  if (name) parts.push('-o', q(name));
  const dir = val('out-dir');
  if (dir) parts.push('-P', q(dir));

  // --- ссылка ---
  parts.push(url ? q(url) : q(t_ytdlp('urlPlaceholder')));

  // --- предупреждения по содержанию ссылки ---
  if (url) {
    if (!/^https?:\/\//i.test(url)) warns.push(t_ytdlp('urlMustStart'));
    if (!cookies) {
      // Это самая частая причина «у меня не качает», поэтому говорим прямо
      // и для любой ссылки, а не только для Instagram.
      warns.push(/instagram\.com/i.test(url)
        ? t_ytdlp('instagramNoLogin')
        : t_ytdlp('noBrowserChosen'));
    }
    if (/list=/.test(url) && pl === 'auto') {
      warns.push(t_ytdlp('playlistDetected'));
    }
  }

  return { cmd: parts.join(' '), warns: warns };
}

// "1:30" или "01:02:03" или "90" → "00:01:30"
function normTime(s) {
  if (!s) return null;
  s = s.replace(',', '.').trim();
  if (/^\d+(\.\d+)?$/.test(s)) return fmt(parseFloat(s));
  const m = s.match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/);
  if (!m) return null;
  const h = +(m[1] || 0), mi = +m[2], se = parseFloat(m[3]);
  if (mi > 59 || se >= 60) return null;
  return fmt(h * 3600 + mi * 60 + se);
}

function fmt(total) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = n => (n < 10 ? '0' : '') + n;
  const sec = Number.isInteger(s) ? pad(s) : (s < 10 ? '0' : '') + s.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  return pad(h) + ':' + pad(m) + ':' + sec;
}

function toSec(t) {
  const p = t.split(':').map(parseFloat);
  return p[0] * 3600 + p[1] * 60 + p[2];
}

// ============================================================
// Отрисовка
// ============================================================
function update() {
  // Поля, которые не к месту, прячем — лишние настройки только путают.
  const audio = val('mode') === 'audio';
  document.getElementById('video-opts').style.display = audio ? 'none' : 'block';
  document.getElementById('audio-opts').style.display = audio ? 'block' : 'none';
  subsRow.style.display = val('use-subs') ? 'flex' : 'none';
  secRow.style.display  = val('use-section') ? 'flex' : 'none';

  const r = buildCommand();
  cmdOut.textContent = r.cmd;

  if (r.warns.length) {
    warnBox.innerHTML = r.warns.map(w => '<div class="yd-warn-item">⚠️ ' + escapeHtml(w) + '</div>').join('');
    warnBox.style.display = 'block';
  } else {
    // Чистим содержимое, а не только прячем: иначе устаревшие сообщения
    // остаются в разметке и всплывают при чтении со стороны.
    warnBox.innerHTML = '';
    warnBox.style.display = 'none';
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

INPUTS.forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('input', update);
  el.addEventListener('change', update);
});

btnCopy.addEventListener('click', () => {
  navigator.clipboard.writeText(cmdOut.textContent)
    .then(() => showToast(t_ytdlp('cmdCopied')))
    .catch(() => showToast(t_ytdlp('copyFailed')));
});

// Готовые наборы: чаще всего нужно одно из трёх.
document.querySelectorAll('.yd-preset').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.preset;
    if (p === 'video') {
      document.getElementById('mode').value = 'video';
      document.getElementById('quality').value = '1080';
      document.getElementById('container').value = 'mp4';
    } else if (p === 'audio') {
      document.getElementById('mode').value = 'audio';
      document.getElementById('audio-format').value = 'mp3';
    } else if (p === 'best') {
      document.getElementById('mode').value = 'video';
      document.getElementById('quality').value = 'best';
      document.getElementById('container').value = 'mkv';
    }
    update();
  });
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

update();

// ============================================================
// Шаг 1: выбор системы и копирование строк установки
// ============================================================
document.querySelectorAll('#os-tabs .yd-os-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#os-tabs .yd-os-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.querySelectorAll('[data-os-body]').forEach(b => {
      b.style.display = b.dataset.osBody === tab.dataset.os ? 'block' : 'none';
    });
  });
});

// Кнопка берёт текст из соседнего <code>, а не из своего атрибута:
// так строка установки живёт в одном месте и не разъедется с подписью.
document.querySelectorAll('.yd-copy-line').forEach(btn => {
  btn.addEventListener('click', () => {
    const code = btn.parentNode.querySelector('code');
    if (!code) return;
    navigator.clipboard.writeText(code.textContent)
      .then(() => showToast(t_ytdlp('copied')))
      .catch(() => showToast(t_ytdlp('copyLineFailed')));
  });
});

// Подсказка системы по строке браузера: человеку не нужно гадать,
// какая вкладка его. Ошибиться не страшно — вкладки переключаются руками.
(function guessOS() {
  const ua = navigator.userAgent || '';
  const os = /Windows/i.test(ua) ? 'win' : /Mac OS X|Macintosh/i.test(ua) ? 'mac'
           : /Linux|X11/i.test(ua) ? 'linux' : null;
  if (!os || os === 'win') return; // Windows и так открыт по умолчанию
  const tab = document.querySelector('#os-tabs .yd-os-tab[data-os="' + os + '"]');
  if (tab) tab.click();
})();
