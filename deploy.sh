#!/bin/sh
# ============================================================
# Деплой сайта на сервер.
# Запуск: ./deploy.sh "что изменили"
#
# Что делает:
#   1. поднимает версию статики (?v=ДАТА) во всех html;
#   2. просит git зафиксировать изменения;
#   3. снимает бэкап текущего состояния на сервере;
#   4. заливает site/ на сервер.
# ============================================================
set -e

HOST="solvly"   # алиас из ~/.ssh/config, вход по ключу ~/.ssh/id_solvly
REMOTE_DIR="~/public_html"
MSG="${1:-deploy}"

echo "== 1. Новая версия статики =="
./bump-version.sh

if [ -d .git ]; then
  echo "== 2. Коммит =="
  git add -A
  git commit -m "$MSG" || echo "  (нечего коммитить)"
else
  echo "== 2. git не инициализирован — пропуск =="
fi

echo "== 3. Бэкап текущего состояния на сервере =="
ssh "$HOST" "mkdir -p ~/backups && tar czf ~/backups/site-\$(date +%F-%H%M).tar.gz -C ~/public_html . && ls -t ~/backups/site-*.tar.gz | tail -n +11 | xargs -r rm -f && ls -lh \$(ls -t ~/backups/site-*.tar.gz | head -1)"

echo "== 4. Заливка =="
tar czf - -C site . | ssh "$HOST" "cd $REMOTE_DIR && tar xzf - && echo залито"

echo "Готово: $MSG"
