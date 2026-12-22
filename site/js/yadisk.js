const urlInput    = document.getElementById('yadisk-url');
const btnLoad     = document.getElementById('btn-load');
const loading     = document.getElementById('yadisk-loading');
const errorEl     = document.getElementById('yadisk-error');
const resultEl    = document.getElementById('yadisk-result');
const filesEl     = document.getElementById('yadisk-files');
const countEl     = document.getElementById('yadisk-count');
const breadcrumb  = document.getElementById('yadisk-breadcrumb');
const btnDlAll    = document.getElementById('btn-dl-all');
const toast       = document.getElementById('toast');

const L_YD = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_YD = {
  ru: {
    pasteLink: 'Вставьте ссылку на Яндекс Диск',
    notFound: 'Файл или папка не найдены. Проверьте ссылку.',
    forbidden: 'Доступ запрещён. Убедитесь что ссылка публичная.',
    apiError: code => 'Ошибка API: ' + code,
    itemsWord: pluralRu,
    emptyFolder: 'Папка пуста',
    root: '🏠 Корень',
    openArrow: 'Открыть →',
    noLink: 'Нет ссылки',
    downloadError: msg => 'Ошибка скачивания: ' + msg,
    locale: 'ru',
    sizeB: 'Б', sizeKb: 'КБ', sizeMb: 'МБ', sizeGb: 'ГБ',
  },
  en: {
    pasteLink: 'Paste a Yandex Disk link',
    notFound: 'File or folder not found. Check the link.',
    forbidden: 'Access denied. Make sure the link is public.',
    apiError: code => 'API error: ' + code,
    itemsWord: n => (n === 1 ? 'item' : 'items'),
    emptyFolder: 'The folder is empty',
    root: '🏠 Root',
    openArrow: 'Open →',
    noLink: 'No link available',
    downloadError: msg => 'Download error: ' + msg,
    locale: 'en-US',
    sizeB: 'B', sizeKb: 'KB', sizeMb: 'MB', sizeGb: 'GB',
  },
  es: {
    pasteLink: 'Pega un enlace de Yandex Disk',
    notFound: 'No se encontró el archivo o la carpeta. Comprueba el enlace.',
    forbidden: 'Acceso denegado. Asegúrate de que el enlace sea público.',
    apiError: code => 'Error de la API: ' + code,
    itemsWord: n => (n === 1 ? 'elemento' : 'elementos'),
    emptyFolder: 'La carpeta está vacía',
    root: '🏠 Raíz',
    openArrow: 'Abrir →',
    noLink: 'No hay enlace disponible',
    downloadError: msg => 'Error de descarga: ' + msg,
    locale: 'es-ES',
    sizeB: 'B', sizeKb: 'KB', sizeMb: 'MB', sizeGb: 'GB',
  },
  uk: {
    pasteLink: 'Вставте посилання на Яндекс Диск',
    notFound: 'Файл або папку не знайдено. Перевірте посилання.',
    forbidden: 'Доступ заборонено. Переконайтеся, що посилання публічне.',
    apiError: code => 'Помилка API: ' + code,
    itemsWord: pluralUk,
    emptyFolder: 'Папка порожня',
    root: '🏠 Корінь',
    openArrow: 'Відкрити →',
    noLink: 'Немає посилання',
    downloadError: msg => 'Помилка завантаження: ' + msg,
    locale: 'uk',
    sizeB: 'Б', sizeKb: 'КБ', sizeMb: 'МБ', sizeGb: 'ГБ',
  },
};
function t_yd(key) {
  const dict = T_YD[L_YD] || T_YD.ru;
  const v = dict[key];
  return v !== undefined ? v : T_YD.ru[key];
}
function pluralRu(n) {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'элемент';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'элемента';
  return 'элементов';
}
function pluralUk(n) {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'елемент';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'елементи';
  return 'елементів';
}

// Стек для навигации по папкам
let navStack = [];
let currentPublicKey = '';

btnLoad.addEventListener('click', () => load());
urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') load(); });

async function load(path = '', isSubfolder = false) {
  const url = urlInput.value.trim();
  if (!url) { showToast(t_yd('pasteLink')); return; }

  if (!isSubfolder) {
    navStack = [];
    currentPublicKey = url;
  }

  showLoading();

  try {
    // Яндекс Диск публичное API
    let apiUrl = 'https://cloud-api.yandex.net/v1/disk/public/resources?public_key='
      + encodeURIComponent(currentPublicKey)
      + '&limit=100&sort=name';

    if (path) apiUrl += '&path=' + encodeURIComponent(path);

    const resp = await fetch(apiUrl);

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      if (resp.status === 404) throw new Error(t_yd('notFound'));
      if (resp.status === 403) throw new Error(t_yd('forbidden'));
      throw new Error(err.message || t_yd('apiError')(resp.status));
    }

    const data = await resp.json();
    renderResult(data, path);

  } catch(e) {
    showError(e.message);
  }
}

function renderResult(data, currentPath) {
  loading.style.display = 'none';
  errorEl.style.display = 'none';
  resultEl.style.display = 'block';

  const isDir = data.type === 'dir';
  const items = isDir ? (data._embedded?.items || []) : [data];
  const total = isDir ? (data._embedded?.total || 0) : 1;

  // Хлебные крошки
  renderBreadcrumb(data.name, currentPath);

  // Счётчик
  countEl.textContent = isDir
    ? `${total} ${t_yd('itemsWord')(total)}`
    : '';

  // Кнопка скачать всё — только для папок
  if (isDir && data.public_url) {
    btnDlAll.style.display = 'block';
    btnDlAll.onclick = () => {
      window.open(
        'https://cloud-api.yandex.net/v1/disk/public/resources/download?public_key='
        + encodeURIComponent(currentPublicKey)
        + (currentPath ? '&path=' + encodeURIComponent(currentPath) : ''),
        '_blank'
      );
    };
  } else {
    btnDlAll.style.display = 'none';
  }

  if (!isDir) {
    // Одиночный файл
    filesEl.innerHTML = renderFileItem(data);
  } else if (items.length === 0) {
    filesEl.innerHTML = `<div class="yadisk-empty">${t_yd('emptyFolder')}</div>`;
  } else {
    // Сортируем: папки вперёд, потом файлы
    const sorted = [...items].sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name, 'ru');
      return a.type === 'dir' ? -1 : 1;
    });
    filesEl.innerHTML = sorted.map(item => renderFileItem(item)).join('');
  }

  // Обработчики
  document.querySelectorAll('.yadisk-folder-link').forEach(el => {
    el.addEventListener('click', () => {
      const path = el.dataset.path;
      const name = el.dataset.name;
      navStack.push({ path: currentPath, name: data.name });
      load(path, true);
    });
  });

  document.querySelectorAll('.yadisk-dl-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.key;
      const name = btn.dataset.name;
      btn.textContent = '⏳';
      btn.disabled = true;
      try {
        const resp = await fetch(
          'https://cloud-api.yandex.net/v1/disk/public/resources/download?public_key='
          + encodeURIComponent(currentPublicKey)
          + '&path=' + encodeURIComponent(key)
        );
        const data = await resp.json();
        if (data.href) {
          const a = document.createElement('a');
          a.href = data.href;
          a.download = name;
          a.click();
          btn.textContent = '✓';
          setTimeout(() => { btn.textContent = '⬇'; btn.disabled = false; }, 2000);
        } else {
          throw new Error(t_yd('noLink'));
        }
      } catch(e) {
        btn.textContent = '❌';
        btn.disabled = false;
        showToast(t_yd('downloadError')(e.message));
      }
    });
  });
}

function renderFileItem(item) {
  const isDir = item.type === 'dir';
  const icon = isDir ? '📁' : getFileIcon(item.name);
  const size = item.size ? formatSize(item.size) : '';
  const modified = item.modified ? new Date(item.modified).toLocaleDateString(t_yd('locale')) : '';
  const path = item.path || '';

  return `
    <div class="yadisk-file-item${isDir ? ' is-dir' : ''}">
      <div class="yadisk-file-icon">${icon}</div>
      <div class="yadisk-file-info">
        ${isDir
          ? `<div class="yadisk-file-name yadisk-folder-link" data-path="${escHtml(path)}" data-name="${escHtml(item.name)}">${escHtml(item.name)}</div>`
          : `<div class="yadisk-file-name">${escHtml(item.name)}</div>`
        }
        <div class="yadisk-file-meta">
          ${size ? `<span>${size}</span>` : ''}
          ${modified ? `<span>${modified}</span>` : ''}
          ${item.mime_type ? `<span>${item.mime_type}</span>` : ''}
        </div>
      </div>
      <div class="yadisk-file-actions">
        ${isDir
          ? `<button class="btn-action-outline yadisk-folder-link" data-path="${escHtml(path)}" data-name="${escHtml(item.name)}">${t_yd('openArrow')}</button>`
          : `<button class="yadisk-dl-btn btn-action" data-key="${escHtml(path)}" data-name="${escHtml(item.name)}">⬇</button>`
        }
      </div>
    </div>
  `;
}

function renderBreadcrumb(currentName, currentPath) {
  const crumbs = [{ name: t_yd('root'), path: '' }];
  navStack.forEach(n => crumbs.push(n));
  crumbs.push({ name: currentName, path: currentPath });

  breadcrumb.innerHTML = crumbs.map((c, i) => {
    if (i === crumbs.length - 1) return `<span class="yadisk-bc-current">${escHtml(c.name)}</span>`;
    return `<span class="yadisk-bc-link" data-path="${escHtml(c.path)}" data-idx="${i}">${escHtml(c.name)}</span><span class="yadisk-bc-sep">›</span>`;
  }).join('');

  breadcrumb.querySelectorAll('.yadisk-bc-link').forEach(el => {
    el.addEventListener('click', () => {
      const idx = +el.dataset.idx;
      const path = el.dataset.path;
      navStack = navStack.slice(0, idx);
      load(path, true);
    });
  });
}

function getFileIcon(name) {
  const ext = name.split('.').pop().toLowerCase();
  const icons = {
    pdf: '📄', doc: '📝', docx: '📝', txt: '📄', rtf: '📄',
    xls: '📊', xlsx: '📊', csv: '📊',
    ppt: '📊', pptx: '📊',
    jpg: '🖼️', jpeg: '🖼️', png: '🖼️', gif: '🖼️', webp: '🖼️', svg: '🖼️', bmp: '🖼️',
    mp3: '🎵', wav: '🎵', flac: '🎵', aac: '🎵', ogg: '🎵',
    mp4: '🎬', avi: '🎬', mkv: '🎬', mov: '🎬', webm: '🎬',
    zip: '📦', rar: '📦', '7z': '📦', tar: '📦', gz: '📦',
    js: '💻', ts: '💻', py: '💻', php: '💻', html: '💻', css: '💻',
    json: '💻', xml: '💻', sql: '💻',
    exe: '⚙️', dmg: '⚙️', apk: '⚙️',
  };
  return icons[ext] || '📄';
}

function showLoading() {
  loading.style.display = 'flex';
  errorEl.style.display = 'none';
  resultEl.style.display = 'none';
}

function showError(msg) {
  loading.style.display = 'none';
  errorEl.style.display = 'block';
  errorEl.innerHTML = `❌ ${escHtml(msg)}`;
  resultEl.style.display = 'none';
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' ' + t_yd('sizeB');
  if (bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' ' + t_yd('sizeKb');
  if (bytes < 1024*1024*1024) return (bytes/1024/1024).toFixed(1) + ' ' + t_yd('sizeMb');
  return (bytes/1024/1024/1024).toFixed(2) + ' ' + t_yd('sizeGb');
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
