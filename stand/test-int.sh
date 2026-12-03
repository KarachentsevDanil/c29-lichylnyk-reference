#!/bin/sh
# Тест класу на коді тегу або гілки проти Postgres стенда:
#   make -C stand test-int TAG=provider-gw/v4.7.0   (або provider-gw/v4.6.3, або reference)
# Код береться git archive, тест класу — з цієї гілки. Для кожного запуску — окрема БД
# з міграціями цього коду; після тесту вона видаляється. Дані стенда тест не чіпає.
set -u
REF="${1:?Вкажи тег або гілку: make -C stand test-int TAG=provider-gw/v4.7.0}"
ROOT=$(git rev-parse --show-toplevel)
TEST=services/provider-gw/test/pool-hold.int.test.ts
git -C "$ROOT" rev-parse -q --verify "$REF^{commit}" >/dev/null || { echo "Немає тегу чи гілки $REF"; exit 1; }
docker network inspect lichylnyk_default >/dev/null 2>&1 || { echo "Стенд не запущено: make up у lichylnyk-stand"; exit 1; }
echo "Тест класу на $REF ($(git -C "$ROOT" rev-parse --short "$REF^{commit}"))"
git -C "$ROOT" archive "$REF" | docker run --rm -i --network lichylnyk_default \
  -v lichylnyk-ci-npm-cache:/npm-cache -v "$ROOT/$TEST:/overlay/pool-hold.int.test.ts:ro" \
  -e PGHOST=postgres -e PGPORT=5432 -e PGUSER=lichylnyk -e PGPASSWORD=lichylnyk \
  node:22-slim sh -c '
    mkdir /src && tar -x -C /src && cd /src
    cp /overlay/pool-hold.int.test.ts services/provider-gw/test/
    npm ci --cache /npm-cache --prefer-offline --no-audit --no-fund >/tmp/ci.log 2>&1 || { tail -20 /tmp/ci.log; exit 1; }
    DB=pool_hold_$(date +%s)
    sql() { PGDATABASE=postgres node -e "const { Client } = require(\"pg\"); const c = new Client(); c.connect().then(() => c.query(process.argv[1])).then(() => c.end(), (e) => { console.error(e.message); process.exit(1); })" "$1"; }
    sql "CREATE DATABASE $DB" || exit 1
    PGDATABASE=$DB npx tsx services/provider-gw/src/migrate.ts || { sql "DROP DATABASE $DB"; exit 1; }
    PGDATABASE=$DB npx vitest run services/provider-gw/test/pool-hold.int.test.ts; rc=$?
    sql "DROP DATABASE $DB"
    exit $rc
  '
