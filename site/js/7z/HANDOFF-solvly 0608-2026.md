# HANDOFF — solvly.xyz (94 инструмента)

Передача контекста для нового чата. Русскоязычный сайт-коллекция бесплатных онлайн-инструментов, всё работает в браузере (PHP только там, где иначе нельзя). Хостинг — shared cPanel, **PHP 7.4**.

## РАБОЧИЙ ПРОЦЕСС МЕЖДУ СЕССИЯМИ
- Контейнер **сбрасывается** между сессиями — просить у пользователя свежий zip сайта.
- Распаковка: `cd /home/claude && rm -rf site && mkdir site && cd site && unzip -q /mnt/user-data/uploads/public_html.zip`. Корень: `/home/claude/site/public_html/`.
- **ВАЖНЫЙ УРОК:** zip и отдельно присланный main.js могут быть рассинхронены. Всегда проверять число инструментов и наличие ключевых (loan, security-check и т.п.) ДО и ПОСЛЕ правок. Работать с самой свежей версией. Просить пользователя присылать zip уже со всеми залитыми правками.
- Отвечать на **русском**.
- Выдача — `present_files` только изменённых файлов, скопированных в `/mnt/user-data/outputs/`.

## СТРУКТУРА
- `index.html` (главная с поиском, фильтрами категорий, блоками «Популярное»/«Недавнее»), `.htaccess`, `sitemap.xml`
- `css/style.css` (токены `:root`, `.section-header/.section-title/.section-line`), `css/tool-base.css` (ОБЩИЕ компоненты — ключевой файл), `css/tools/<tool>.css`
- `js/main.js` (массив tools[] + CATS[], рендер сетки/фильтров/популярного), `js/components.js` (хедер/футер + Яндекс.Метрика), `js/<tool>.js`
- PHP (8 шт): bot.php (Telegram, токен внутри), headers.php, json-proxy.php, port-check.php, ssl-check.php, uptime.php, whois.php, **track.php** (счётчик кликов для «Популярного»)
- Папка `/data/` на хостинге (права на запись 755/775) — там track.php хранит `clicks.json`

## ДИЗАЙН-ТОКЕНЫ (:root в style.css)
`--bg:#FFFFFF --surface:#F1F5F9 --surface-hover:#E2E8F0 --accent:#2563EB (hover #1D4ED8) --accent-light:#EFF6FF --text:#0F172A --muted:#64748B --border:#E2E8F0 --radius:14px`. Шрифт Inter. Успех `#16A34A`/фон `#F0FDF4`/рамка `#BBF7D0`. Ошибка `#EF4444`/`#DC2626`. Предупреждение жёлтое `#FFFBEB`/`#FDE68A`/текст `#92400E`. Светлая тема.

## КОНВЕНЦИИ СТРАНИЦЫ (эталоны: img-convert.html, vat.html)
- Относительные пути CSS (style.css → tool-base.css → tools/<tool>.css), favicon `img/favicon.svg`, один preconnect googleapis, Inter с Google Fonts, breadcrumb `›`.
- Скрипты в конце body: сначала components.js, потом <tool>.js.
- PDF-инструменты: pdf.js 4.0.379 (`import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs'` + worker .mjs) и pdf-lib 1.17.1 (`<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js">`); скрипт инструмента `type="module"`.
- **FAQ только inline**: `onclick="this.closest('.faq-item').classList.toggle('open')"`. НЕ навешивать JS на .faq-q (баг-паттерн №3).
- number-инпуты с суффиксом (₽/%/см): `-moz-appearance:textfield` + `::-webkit-outer/inner-spin-button{appearance:none;margin:0}`, суффикс `right:16px`, паддинг инпута справа ~44-48px. Иначе суффикс наезжает на спиннеры/рамку.
- Каждый новый инструмент: HTML + js/<tool>.js + css/tools/<tool>.css + строка в main.js + запись в sitemap.xml.

## ОБЩИЕ КЛАССЫ (tool-base.css)
`.img-dropzone`, `.img-settings`, `.img-format-tabs/.img-format-tab`, `.vat-mode-tabs/.vat-mode-tab`, `.btn-action/.btn-action-outline/.btn-copy`, `.toast`, `.select-wrap`, `.card` (badge/icon/body/arrow), `.img-file-item/.img-file-info/.img-file-name/.img-file-meta/.img-files-list`, **`.json-output` + подсветка `.json-key/.json-str/.json-num/.json-bool/.json-null`** (тёмный блок вывода — вынесен в tool-base, чтобы работал на всех страницах). `.section-header/.section-title/.section-line` — в style.css.

## БАГ-ПАТТЕРНЫ (проверять при правках)
1. **Двойное центрирование** внутри .converter — визуальный, надёжно не автопроверить.
2. **Класс используется на странице, но CSS определён только в другом инструменте** → голый вид. Решение: выносить общие классы в tool-base.css. (Так чинили `.json-output` — он был только в json-tools.css, из-за чего на jwt-decoder, code-tools, css-gradient, editor, img-to-svg, og-preview текст сливался с фоном.)
3. **FAQ**: только inline onclick, не навешивать JS на .faq-q.
4. **Вертикальные отступы** между тёмными блоками — легко забыть margin, блоки слипаются (чинили в jwt-decoder: margin-bottom у .jwt-colored-token и грид-панелей).
5. **Кэш браузера** — если правка «не видна», подозревать кэш (Ctrl+F5), но всё равно чинить реальную причину и надёжно (дублирующие отступы, рамки как страховка).

## ПРОВЕРКИ ПЕРЕД ВЫДАЧЕЙ
- `node --check` для JS (для модулей `node --input-type=module --check`)
- баланс `{}` в CSS (tr -cd подсчёт)
- все ID из getElementById есть в HTML
- все классы из HTML стилизованы (comm -23 списков)
- main.js `node --check` + подсчёт `grep -oP 'url:\s*"[^"]+\.html"' | wc -l`
- sitemap валидный XML (python3 ET.parse)
- функциональные тесты математики/логики через node

## СТИЛЬ РАБОТЫ (уроки)
- **Иконки/детали вёрстки — НЕ угадывать, спрашивать пользователя.** Для эмодзи: emojipedia.org. Пример выбора пользователя: алко — водка/джин/текила 🥛, ликёр 🍷, шампанское 🥂, пиво🍺 сидр🍏 вино🍷 виски/ром/коньяк🥃 абсент🧪 спирт⚗️. Юбка (clothing-size) — 💃.
- **Визуальные баги по скриншотам — точно локализовать, не отмахиваться.** Крупные скриншоты пользователя — главный источник истины по вёрстке. Была ошибка: чинил горизонтальный зазор, когда слипалось по вертикали — исправил только после крупного скриншота.
- **Не гадать цифры «на глаз» — считать точно.** Была путаница с числом инструментов из-за старого main.js из зипа (взял 88 вместо актуальных 90, чуть не потерял loan+security-check при заливке).
- ask_user_input_v0 для выборов; если пользователь отвечает «давай»/возвращает выбор — брать решение на себя разумно, но по вёрстке/иконкам всё равно уточнять.

## КАТЕГОРИИ И ПОЛНЫЙ СПИСОК (94 инструмента)

**images (13):** crop, Повернуть фото (img-rotate), OCR (img-to-text), апскейл (img-upscale), img→SVG (img-to-svg), удаление фона (bg-remove), конвертор (img-convert), HEIC→JPG (heic-to-jpg), Base64↔картинка (base64-image), favicon (favicon-generator), сжатие (img-compress), водяной знак (img-watermark), изменение размера (img-resize).

**video (5):** конвертор (video-convert), обрезать (video-trim), извлечь звук (video-to-audio), убрать звук (video-mute), видео→GIF (video-to-gif).

**text (11):** diff (text-diff), сортировка строк (sort-lines), перевод раскладки (perevod-raskladki), транслит (translit), стемминг (stemming), регистр (text-case), очистка (text-cleaner), типограф (typograf), редактор (editor), правописание (spellcheck), счётчик (counter).

**numbers (13):** ИМТ (bmi), кредитный (loan), разница дат/возраст (date-diff), календарь/время (calendar), единицы (units), алко (alcohol), обувь (shoe-size), одежда+аксессуары (clothing-size), бюстгальтер (bra-size), пропорции (aspect-ratio), НДС (vat), число прописью (number-to-words), калькулятор (calculator).

**webmaster (17):** Open Graph (og-preview), мета-теги (meta-generator), DNS (dns-lookup), SSL (ssl-check), проверка кода и ссылок (security-check), HTTP-заголовки (http-headers), доступность (uptime), порт (port-check), whois, IP/гео (ip-info), подсети (subnet-calculator), слаги (slug), UTM (utm), robots.txt (robots-generator), sitemap.xml (sitemap-generator), punycode, Яндекс Диск (yadisk).

**dev (15):** Unix timestamp (timestamp), системы счисления (base-convert), JWT (jwt-decoder), regex (regex-tester), визуализация (data-viz), минификатор (code-tools), JSON Explorer (json-explorer), CSV↔JSON (csv-json), URL encode (url-encode), camelCase (case-convert), cron, hash MD5/SHA (hash), архиватор ZIP+7z (archiver), **TTF→WOFF (ttf-to-woff)**, **SCSS→CSS (scss-to-css)**.

**design (4):** CSS градиенты (css-gradient), цвета HEX/RGB (color-converter), палитры (color-palette), контраст (contrast-checker).

**generators (6):** кубик (dice), Lorem Ipsum (lorem), UUID (uuid), QR (qr), генератор паролей (password), проверка пароля (password-strength).

**devices (1):** тест камеры/микрофона (device-test).

**pdf (8):** PDF→текст (pdf-to-text), Сжать PDF (compress-pdf), объединить (pdf-merge), разделить (pdf-split), снять пароль (pdf-unlock), повернуть (pdf-rotate), нумерация (pdf-page-numbers), водяной знак (pdf-watermark).

## КЛЮЧЕВЫЕ ФИЧИ ГЛАВНОЙ
- **Поиск** + фильтры категорий. При активном поиске ИЛИ выборе категории (не «all») блоки «Популярное»/«Недавнее» **прячутся** (toggleExtraBlocks в main.js), чтобы не оттеснять результаты.
- **🔥 Популярное** — общий счётчик кликов через track.php (POST `?tool=slug` → +1 в data/clicks.json атомарно под flock; GET → топ). Показывается при ≥3 инструментах с кликами.
- **🕘 Вы недавно смотрели** — личная история в localStorage('solvly_recent', до 8), свежие первыми. Показывается при наличии истории.
- Трекинг встроен в карточки (trackClick: sendBeacon + localStorage).

## PENDING / ИДЕИ
- **7z для архиватора (этап 2).** Интерфейс уже готов: вкладка формата `.soon`, поле пароля (pass-row), блок загрузки движка (lib-loading). SEO-текст обещает «создание 7z» и «пароль AES-256». Подход: библиотека **7z-wasm** (use-strict) — API как CLI: `SevenZip()` → пишешь файлы в FS (`FS.writeFile`), `callMain(['a','out.7z',...files,'-pПароль','-mhe'])` для создания с шифрованием, `callMain(['x','in.7z','-o/out','-y'])` для распаковки, читаешь результат из FS. Риск: 7z-wasm ~2-3 МБ wasm с CDN (jsdelivr/unpkg могут резаться в РФ — заложить фолбэк-цепочку CDN). Нельзя протестировать wasm в контейнере — только синтаксис/логика, реальную работу проверяет пользователь.
- **bg-remove (удаление фона) в РФ.** Библиотека @imgly/background-removal 1.7.0 локальна, но ДАННЫЕ МОДЕЛИ грузятся с staticimgly.com (режется в РФ → Failed to fetch). npm-данные только до 1.4.5 (модели small/medium, имена не совпадают с 1.7.0 isnet_quint8/fp16/isnet). Решение: пользователь скачивает данные 1.7.0 сам через VPN (11 чанков isnet_quint8 с `staticimgly.com/@imgly/background-removal-data/1.7.0/dist/<hash>`), кладёт в `/js/bgremoval/data/`, ПОТОМ добавить в config перед removeBackground строку `publicPath: '/js/bgremoval/data/'` (со слэшем) + скопировать resources.json в data/. Отложено.
- **Растаможка авто РБ** — финансовый, требует сверки ставок по офиц. источникам (Решение ЕЭК №107, Указы РБ). Ставки устаревают — риск. Структура: пошлина (по возрасту 3-5 лет только объём / иначе MAX(%стоимости, €/см³)) + утильсбор + таможенный сбор + льготы. НЕ начинать без явного запроса и сверки. Отложено дважды.

## РОАДМАП (зарубежные аналоги: footrue.com и др.) — чего ЕЩЁ нет
- Финансы (есть loan, НДС): калькулятор скидки, сложный процент/вклад, инфляция, маржа — чистая браузерная математика.
- PDF: картинки→PDF (JPG to PDF, jsPDF/pdf-lib) — массовый запрос.
- ВНИМАНИЕ перед предложением новинок: СВЕРЯТЬСЯ со списком выше. Уже есть (частые ошибочные предложения-дубли): генератор паролей, проверка пароля, разница дат/возраст, календарь, кредитный калькулятор, поворот фото, сжатие PDF, TTF→WOFF, SCSS→CSS.

## ВРЕДОНОС (справочно)
На другом сайте пользователя (allbaby.by) был вредонос в конце lazysizes.min.js: обфусцированный TDS flareru.live, слал данные посетителей на flareru.live/tds/tds.php через sendBeacon/fetch no-cors, для Windows вставлял полноэкранный iframe flareru.live/flare.html (скам), маскировался куки bp_iframe_seen (до 3 показов). Пользователь почистил. Этот случай стал основой правил инструмента security-check (детектит: обфускацию _0x, atob, eval/Function, iframe-инъекцию, sendBeacon, no-cors, редирект, куки-маскировку, проверку Windows, массивы base64; декодирует base64 и вытаскивает скрытые URL). Прогнан на реальном вредоносе — поймал 8 признаков + вытащил оба URL.
