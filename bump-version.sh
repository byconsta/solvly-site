#!/bin/sh
# Поднимает версию статики во всех html: ?v=YYYYMMDD
# Нужно потому, что css/js кешируются на 3 месяца.
set -e
V=$(date +%Y%m%d)
cd "$(dirname "$0")/site"
find . -name "*.html" -print0 | xargs -0 sed -i -E \
  "s#(href=\"/css/[^\"?]+\.css)(\?v=[0-9a-z]+)?#\1?v=$V#g; s#(src=\"/js/[^\"?]+\.js)(\?v=[0-9a-z]+)?#\1?v=$V#g"
echo "версия статики: $V ($(grep -rl "?v=$V" --include='*.html' . | wc -l) файлов)"
