#!/bin/sh
# ============================================================
# Минификация общих JS/CSS (без Brotli на хостинге это наш
# эквивалент −15…20 % к размеру).
#
# Берём только файлы, которые грузятся на КАЖДОЙ странице:
#   js/main.js, js/components.js, js/i18n.js, js/dropzone.js
#   css/style.css, css/tool-base.css
# Исходники остаются рядом (*.js / *.css) — их правим руками,
# рядом появляются *.min.js / *.min.css, на них ссылаются страницы.
#
# Запуск: ./minify.sh   (deploy.sh вызывает сам)
# ============================================================
set -e
cd "$(dirname "$0")/site"

JS="js/main.js js/components.js js/i18n.js js/dropzone.js"
CSS="css/style.css css/tool-base.css"

command -v npx >/dev/null 2>&1 || { echo "нужен npx (Node.js)"; exit 1; }

echo "== JS =="
for f in $JS; do
  out="${f%.js}.min.js"
  npx --yes terser@5 "$f" -c -m --comments false -o "$out"
  printf "  %-22s %7d -> %7d байт\n" "$f" "$(wc -c < "$f")" "$(wc -c < "$out")"
done

echo "== CSS =="
for f in $CSS; do
  out="${f%.css}.min.css"
  npx --yes lightningcss-cli@1 --minify --targets ">= 0.25%" -o "$out" "$f"
  printf "  %-22s %7d -> %7d байт\n" "$f" "$(wc -c < "$f")" "$(wc -c < "$out")"
done

echo "== переписываю ссылки в html =="
find . -name "*.html" -print0 | xargs -0 sed -i -E \
  "s#(/js/(main|components|i18n|dropzone))\.js#\1.min.js#g; s#(/css/(style|tool-base))\.css#\1.min.css#g"

echo "готово: $(grep -rl 'main.min.js\|style.min.css' --include='*.html' . | wc -l) страниц ссылаются на минифицированные файлы"
