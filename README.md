# Solvly — репозиторий сайта

Исходники https://solvly.xyz (статические страницы инструментов, 4 языка).

## Что здесь есть

```
site/              — полное содержимое public_html на сервере
minify.sh          — минифицирует общие JS/CSS в *.min.* и переписывает ссылки
bump-version.sh    — поднимает версию статики (?v=ДАТА) во всех html
deploy.sh          — bump + commit + бэкап на сервере + заливка

Вход на сервер: `ssh solvly` (ключ ~/.ssh/id_solvly, алиас в ~/.ssh/config).
```

## Структура сайта

| Что | Где |
|---|---|
| RU-страницы (оригинал) | `site/*.html` |
| EN / ES / UK | `site/en/`, `site/es/`, `site/uk/` |
| Общие стили | `site/css/style.css` (там же `@font-face` Inter), `site/css/tool-base.css` |
| Стили инструментов | `site/css/tools/*.css` |
| Скрипты инструментов | `site/js/*.js` |
| Тяжёлые wasm-модули | `site/js/bgremoval/`, `site/js/7z/`, `site/js/sass/` |
| Шрифты (self-hosted Inter) | `site/fonts/inter/*.woff2` |
| PHP-эндпоинты | `site/*.php` (прокси, счётчик, whois, ssl-check…) |
| Приватные данные | **вне** `public_html`: `~/private-data/` (clicks.json, subscribers.json, csp-reports.log) |
| Отчёты CSP | `site/csp-report.php` → `~/private-data/csp-reports.log` |
| sitemap | `site/sitemap-main.xml`, `site/sitemap.xml` (генерируется, lastmod = mtime) |

## Минификация (важно!)

Общие файлы грузятся на каждой странице, поэтому они минифицируются:

| исходник (правим его) | отдаётся браузеру |
|---|---|
| `site/js/main.js` | `main.min.js` |
| `site/js/components.js` | `components.min.js` |
| `site/js/i18n.js` | `i18n.min.js` |
| `site/js/dropzone.js` | `dropzone.min.js` |
| `site/css/style.css` | `style.min.css` |
| `site/css/tool-base.css` | `tool-base.min.css` |

Правило: **правим исходник, потом `./minify.sh`** (или просто `./deploy.sh` — он
делает это сам). Страницы ссылаются на `*.min.*`, на сервер уезжают оба варианта.
Эффект: −20…28 % веса страницы в gzip (Brotli на хостинге нет).

## Как добавить/поправить инструмент

1. Правим `site/<slug>.html` + `site/js/<slug>.js` + `site/css/tools/<slug>.css`.
2. То же для `en/`, `es/`, `uk/` (переводы — отдельные файлы).
3. Если страница новая — добавить slug в `site/js/i18n.js`:
   - `SOLVLY_TRANSLATED_PAGES` — для en/es;
   - `SOLVLY_TRANSLATED_PAGES_UK` — отдельно для uk.
4. Если инструмент на ffmpeg.wasm — дописать имя файла в `<FilesMatch>` в `site/.htaccess`
   (иначе упадёт `SharedArrayBuffer is not defined`).
5. Добавить `<url>` в sitemap.
6. `./deploy.sh "добавил инструмент X"`.

## Правила, которые уже вшиты в .htaccess

- http → https и www → без www (301).
- HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy.
- CSP — **блокирующий** с `report-uri /csp-report.php`. Список внешних хостов
  собран по фактическим загрузкам (jsdelivr, cdnjs, dns.google, cloud-api.yandex.net,
  speller.yandex.net, api.languagetool.org, ipwho.is, freeipapi.com, api.country.is,
  rdap.org, staticimgly.com, mc.yandex.ru). Нарушения копятся в
  `~/private-data/csp-reports.log` (вне public_html, ротация 2 МБ).
  **Новый внешний сервис в инструменте = дописать хост в CSP**, иначе он не загрузится.
- COEP/COOP — только на 6 ffmpeg-страницах, перечислены вручную.
- Запрет отдачи `.sql/.zip/.log/.bak/.env` (вторая линия защиты, первую даёт nginx).

## Деплой

```sh
./deploy.sh "правка описания на 2048"
```

Скрипт сам поднимет `?v=` у css/js (иначе браузеры 3 месяца будут показывать старое),
сделает tar-бэкап текущего состояния в `~/backups/` на сервере и зальёт `site/`.

## Важно

- Бэкапы **никогда** не кладём в `public_html` — только в `~/backups` или локально/в облако.
- Секреты (`wp-config.php`, дампы БД) в репозиторий не попадают.

## Сжатие (важно)

- Статику (html/css/js) сжимает **nginx** — только gzip, Brotli у хостинга не включён.
- PHP-ответы LiteSpeed не сжимает вообще (`mod_deflate` не загружен), поэтому
  `json-proxy.php` жмёт ответ сам через `gzencode`.
- Включение Brotli — только через хостинг (ngx_brotli для статики + compression
  в LiteSpeed для динамики). Без этого максимум — gzip.
