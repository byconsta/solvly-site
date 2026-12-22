// ============================================================
// Состояние
// ============================================================
let parsedData = null; // { headers: [], rows: [[]] }
let chartInstance = null;
let currentChartType = 'bar';
const toast = document.getElementById('toast');

const L_DV = (typeof SOLVLY_LANG !== 'undefined' ? SOLVLY_LANG : 'ru');

const T_DV = {
  ru: {
    readError: msg => 'Ошибка чтения файла: ' + msg,
    pasteData: 'Вставьте данные',
    pastedData: 'вставленные данные',
    enterUrl: 'Введите URL',
    loadError: msg => 'Ошибка загрузки: ' + msg,
    parseFailed: 'Не удалось распознать данные',
    parseError: msg => 'Ошибка парсинга: ' + msg,
    rowsInfo: (name, rows, cols) => `${name} · ${rows} строк · ${cols} столбцов`,
    moreRows: n => `... ещё ${n} строк`,
  },
  en: {
    readError: msg => 'Error reading file: ' + msg,
    pasteData: 'Paste some data',
    pastedData: 'pasted data',
    enterUrl: 'Enter a URL',
    loadError: msg => 'Error loading: ' + msg,
    parseFailed: "Couldn't recognize the data",
    parseError: msg => 'Parse error: ' + msg,
    rowsInfo: (name, rows, cols) => `${name} · ${rows} rows · ${cols} columns`,
    moreRows: n => `... ${n} more rows`,
  },
  es: {
    readError: msg => 'Error al leer el archivo: ' + msg,
    pasteData: 'Pega algunos datos',
    pastedData: 'datos pegados',
    enterUrl: 'Introduce una URL',
    loadError: msg => 'Error al cargar: ' + msg,
    parseFailed: 'No se pudieron reconocer los datos',
    parseError: msg => 'Error de análisis: ' + msg,
    rowsInfo: (name, rows, cols) => `${name} · ${rows} filas · ${cols} columnas`,
    moreRows: n => `... ${n} filas más`,
  },
    uk: {
    readError: msg => 'Помилка читання файлу: ' + msg,
    pasteData: 'Вставте дані',
    pastedData: 'вставлені дані',
    enterUrl: 'Введіть URL',
    loadError: msg => 'Помилка завантаження: ' + msg,
    parseFailed: 'Не вдалося розпізнати дані',
    parseError: msg => 'Помилка парсингу: ' + msg,
    rowsInfo: (name, rows, cols) => `${name} · ${rows} рядків · ${cols} стовпців`,
    moreRows: n => `... ще ${n} рядків`,
  },
};
function t_dv(key) {
  const dict = T_DV[L_DV] || T_DV.ru;
  const v = dict[key];
  return v !== undefined ? v : T_DV.ru[key];
}

// ============================================================
// Примеры данных
// ============================================================
const SAMPLES_BY_LANG = {
  ru: {
    sales: `Месяц,Продажи,Расходы,Прибыль
Январь,120000,80000,40000
Февраль,150000,90000,60000
Март,200000,110000,90000
Апрель,180000,95000,85000
Май,220000,120000,100000
Июнь,260000,130000,130000`,

    budget: `Статья,Сумма
Маркетинг,450000
Разработка,1200000
Операции,380000
Поддержка,220000
HR,310000
Прочее,140000`,

    population: `Город,Население (млн)
Москва,12.6
Санкт-Петербург,5.6
Новосибирск,1.6
Екатеринбург,1.5
Казань,1.3
Нижний Новгород,1.2
Челябинск,1.1
Самара,1.1`,

    temperature: `День,Температура
1 июня,18
2 июня,20
3 июня,23
4 июня,25
5 июня,22
6 июня,19
7 июня,17
8 июня,21
9 июня,26
10 июня,28`,
  },
  en: {
    sales: `Month,Sales,Expenses,Profit
January,120000,80000,40000
February,150000,90000,60000
March,200000,110000,90000
April,180000,95000,85000
May,220000,120000,100000
June,260000,130000,130000`,

    budget: `Category,Amount
Marketing,450000
Development,1200000
Operations,380000
Support,220000
HR,310000
Other,140000`,

    population: `City,Population (millions)
New York,8.5
Los Angeles,3.9
Chicago,2.7
Houston,2.3
Phoenix,1.7
Philadelphia,1.6
San Antonio,1.5
San Diego,1.4`,

    temperature: `Day,Temperature
June 1,18
June 2,20
June 3,23
June 4,25
June 5,22
June 6,19
June 7,17
June 8,21
June 9,26
June 10,28`,
  },
  es: {
    sales: `Mes,Ventas,Gastos,Beneficio
Enero,120000,80000,40000
Febrero,150000,90000,60000
Marzo,200000,110000,90000
Abril,180000,95000,85000
Mayo,220000,120000,100000
Junio,260000,130000,130000`,

    budget: `Categoría,Importe
Marketing,450000
Desarrollo,1200000
Operaciones,380000
Soporte,220000
RRHH,310000
Otros,140000`,

    population: `Ciudad,Población (millones)
Madrid,3.3
Barcelona,1.6
Valencia,0.8
Sevilla,0.7
Zaragoza,0.7
Málaga,0.6
Murcia,0.5
Palma,0.4`,

    temperature: `Día,Temperatura
1 de junio,18
2 de junio,20
3 de junio,23
4 de junio,25
5 de junio,22
6 de junio,19
7 de junio,17
8 de junio,21
9 de junio,26
10 de junio,28`,
  },
    uk: {
    sales: `Місяць,Продажі,Витрати,Прибуток
Січень,120000,80000,40000
Лютий,150000,90000,60000
Березень,200000,110000,90000
Квітень,180000,95000,85000
Травень,220000,120000,100000
Червень,260000,130000,130000`,

    budget: `Стаття,Сума
Маркетинг,450000
Розробка,1200000
Операції,380000
Підтримка,220000
HR,310000
Інше,140000`,

    population: `Місто,Населення (млн)
Київ,2.9
Харків,1.4
Одеса,1.0
Дніпро,0.97
Львів,0.72
Запоріжжя,0.7
Кривий Ріг,0.6
Миколаїв,0.47`,

    temperature: `День,Температура
1 червня,18
2 червня,20
3 червня,23
4 червня,25
5 червня,22
6 червня,19
7 червня,17
8 червня,21
9 червня,26
10 червня,28`,
  },
};
function SAMPLES() {
  return SAMPLES_BY_LANG[L_DV] || SAMPLES_BY_LANG.ru;
}

// ============================================================
// Вкладки источника
// ============================================================
document.querySelectorAll('.viz-source-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.viz-source-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.viz-source-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.source).classList.add('active');
  });
});

// ============================================================
// Загрузка файла
// ============================================================
const dropzone = document.getElementById('viz-dropzone');
const fileInput = document.getElementById('viz-file-input');

dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

async function handleFile(file) {
  if (!file) return;
  const ext = file.name.split('.').pop().toLowerCase();

  try {
    let text;
    if (ext === 'xlsx' || ext === 'xls') {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      text = XLSX.utils.sheet_to_csv(ws);
    } else {
      text = await file.text();
    }
    parseAndShow(text, file.name);
  } catch(e) {
    showToast(t_dv('readError')(e.message));
  }
}

// Вставка текста
document.getElementById('btn-parse-paste').addEventListener('click', () => {
  const text = document.getElementById('viz-paste').value.trim();
  if (!text) { showToast(t_dv('pasteData')); return; }
  parseAndShow(text, t_dv('pastedData'));
});

// Загрузка по URL
document.getElementById('btn-load-url').addEventListener('click', async () => {
  const url = document.getElementById('viz-url').value.trim();
  if (!url) { showToast(t_dv('enterUrl')); return; }
  try {
    const resp = await fetch('/json-proxy.php?url=' + encodeURIComponent(url));
    const text = await resp.text();
    parseAndShow(text, url.split('/').pop());
  } catch(e) {
    showToast(t_dv('loadError')(e.message));
  }
});

// Примеры
document.querySelectorAll('.viz-sample-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const csv = SAMPLES()[btn.dataset.sample];
    parseAndShow(csv, btn.textContent.trim());
  });
});

// ============================================================
// Парсинг
// ============================================================
function parseAndShow(text, name) {
  try {
    let data;

    // JSON?
    if (text.trim().startsWith('[') || text.trim().startsWith('{')) {
      data = parseJSON(text);
    } else {
      data = parseCSV(text);
    }

    if (!data || !data.headers.length || !data.rows.length) {
      showToast(t_dv('parseFailed'));
      return;
    }

    parsedData = data;
    showPreview(name);
    showChartSettings();

  } catch(e) {
    showToast(t_dv('parseError')(e.message));
  }
}

function parseCSV(text) {
  // Определяем разделитель
  const firstLine = text.split('\n')[0];
  const sep = firstLine.includes(';') ? ';' : firstLine.includes('\t') ? '\t' : ',';

  const lines = text.trim().split('\n').filter(l => l.trim());
  const headers = lines[0].split(sep).map(h => h.trim().replace(/^["']|["']$/g, ''));
  const rows = lines.slice(1).map(line => {
    return line.split(sep).map(cell => {
      cell = cell.trim().replace(/^["']|["']$/g, '');
      const num = parseFloat(cell.replace(/\s/g, '').replace(',', '.'));
      return isNaN(num) ? cell : num;
    });
  }).filter(row => row.some(cell => cell !== ''));

  return { headers, rows };
}

function parseJSON(text) {
  let json = JSON.parse(text);
  if (!Array.isArray(json)) {
    // Пробуем найти массив внутри
    const vals = Object.values(json);
    const arr = vals.find(v => Array.isArray(v));
    if (arr) json = arr;
    else json = [json];
  }
  if (!json.length) return null;
  const headers = Object.keys(json[0]);
  const rows = json.map(obj => headers.map(h => obj[h] ?? ''));
  return { headers, rows };
}

// ============================================================
// Предпросмотр таблицы
// ============================================================
function showPreview(name) {
  document.getElementById('step-source').style.display = 'none';
  const preview = document.getElementById('step-preview');
  preview.style.display = 'block';

  const { headers, rows } = parsedData;
  document.getElementById('viz-data-info').textContent =
    t_dv('rowsInfo')(name, rows.length, headers.length);

  const maxRows = Math.min(rows.length, 8);
  let html = '<table class="viz-table"><thead><tr>';
  headers.forEach(h => html += `<th>${escHtml(String(h))}</th>`);
  html += '</tr></thead><tbody>';
  for (let i = 0; i < maxRows; i++) {
    html += '<tr>';
    rows[i].forEach(cell => html += `<td>${escHtml(String(cell))}</td>`);
    html += '</tr>';
  }
  if (rows.length > maxRows) html += `<tr><td colspan="${headers.length}" style="text-align:center;color:var(--muted);font-size:12px;">${t_dv('moreRows')(rows.length - maxRows)}</td></tr>`;
  html += '</tbody></table>';
  document.getElementById('viz-table-wrap').innerHTML = html;
}

document.getElementById('btn-change-source').addEventListener('click', () => {
  document.getElementById('step-source').style.display = 'block';
  document.getElementById('step-preview').style.display = 'none';
  document.getElementById('step-chart').style.display = 'none';
  document.getElementById('step-result').style.display = 'none';
});

// ============================================================
// Настройки графика
// ============================================================
function showChartSettings() {
  const step = document.getElementById('step-chart');
  step.style.display = 'block';

  const { headers } = parsedData;

  // Заполняем выпадающие списки
  const selX = document.getElementById('viz-col-x');
  const selY = document.getElementById('viz-col-y');
  selX.innerHTML = headers.map((h, i) => `<option value="${i}">${escHtml(h)}</option>`).join('');
  selY.innerHTML = headers.map((h, i) => `<option value="${i}" ${i > 0 ? 'selected' : ''}>${escHtml(h)}</option>`).join('');
}

// Тип графика
document.querySelectorAll('.viz-chart-type').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.viz-chart-type').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentChartType = btn.dataset.type;
    // Скрываем ось Y для круговых
    const isPie = currentChartType === 'pie' || currentChartType === 'doughnut';
    document.getElementById('viz-y-group').style.opacity = isPie ? '0.5' : '1';
  });
});

// ============================================================
// Построение графика
// ============================================================
document.getElementById('btn-build-chart').addEventListener('click', buildChart);

function buildChart() {
  if (!parsedData) return;

  const { headers, rows } = parsedData;
  const colX = +document.getElementById('viz-col-x').value;
  const colYOptions = document.getElementById('viz-col-y').options;
  const colsY = [...colYOptions].filter(o => o.selected).map(o => +o.value);
  const title = document.getElementById('viz-title').value.trim();

  const labels = rows.map(r => String(r[colX]));

  const COLORS = [
    '#2563EB','#16A34A','#DC2626','#D97706','#7C3AED',
    '#0891B2','#DB2777','#059669','#EA580C','#4F46E5'
  ];

  let datasets;

  const isPie = currentChartType === 'pie' || currentChartType === 'doughnut';

  if (isPie) {
    // Для круговых — берём первый числовой столбец
    const yCol = colsY[0] || 1;
    const values = rows.map(r => +r[yCol] || 0);
    datasets = [{
      data: values,
      backgroundColor: labels.map((_, i) => COLORS[i % COLORS.length]),
      borderWidth: 2,
      borderColor: '#fff',
    }];
  } else {
    datasets = colsY.filter(c => c !== colX).map((c, idx) => ({
      label: headers[c],
      data: rows.map(r => typeof r[c] === 'number' ? r[c] : parseFloat(String(r[c]).replace(',', '.')) || 0),
      backgroundColor: currentChartType === 'line' || currentChartType === 'area'
        ? COLORS[idx % COLORS.length] + '33'
        : COLORS[idx % COLORS.length],
      borderColor: COLORS[idx % COLORS.length],
      borderWidth: 2,
      fill: currentChartType === 'area',
      tension: 0.4,
      pointRadius: 4,
    }));
  }

  // Уничтожаем старый график
  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }

  const canvas = document.getElementById('viz-chart');
  const type = currentChartType === 'area' ? 'line' : currentChartType;

  chartInstance = new Chart(canvas, {
    type,
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        title: {
          display: !!title,
          text: title,
          font: { size: 18, weight: '700', family: 'Inter' },
          padding: { bottom: 20 },
        },
        legend: {
          display: !isPie || datasets[0].data.length <= 12,
          position: isPie ? 'right' : 'top',
        },
        tooltip: { mode: 'index', intersect: false },
      },
      scales: isPie ? {} : {
        x: { grid: { color: 'rgba(0,0,0,0.05)' } },
        y: { grid: { color: 'rgba(0,0,0,0.05)' }, beginAtZero: true },
      },
    },
  });

  document.getElementById('step-result').style.display = 'block';
  document.getElementById('step-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Скачать PNG
document.getElementById('btn-dl-png').addEventListener('click', () => {
  if (!chartInstance) return;
  const a = document.createElement('a');
  a.href = chartInstance.toBase64Image('image/png', 1);
  a.download = 'chart.png';
  a.click();
});

document.getElementById('btn-rebuild').addEventListener('click', () => {
  document.getElementById('step-result').style.display = 'none';
});

// ============================================================
// Helpers
// ============================================================
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
