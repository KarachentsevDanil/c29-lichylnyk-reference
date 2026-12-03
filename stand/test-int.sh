#!/bin/sh
# Тест класу на коді тегу проти Postgres стенда: make -C stand test-int TAG=provider-gw/v4.7.0
# Код тегу береться git archive, тест класу — з цієї гілки; усе виконується в контейнері в мережі стенда.
set -u
TAG="${1:?Вкажи тег: make -C stand test-int TAG=provider-gw/v4.7.0}"
ROOT=$(git rev-parse --show-toplevel)
TEST=services/provider-gw/test/pool-hold.int.test.ts
git -C "$ROOT" rev-parse -q --verify "refs/tags/$TAG" >/dev/null || { echo "Тегу $TAG немає"; exit 1; }
docker network inspect lichylnyk_default >/dev/null 2>&1 || { echo "Стенд не запущено: make up у lichylnyk-stand"; exit 1; }
echo "Тест класу на $TAG ($(git -C "$ROOT" rev-parse --short "$TAG^{commit}"))"
git -C "$ROOT" archive "$TAG" | docker run --rm -i --network lichylnyk_default \
  -v lichylnyk-ci-npm-cache:/npm-cache -v "$ROOT/$TEST:/overlay/pool-hold.int.test.ts:ro" \
  -e PGHOST=postgres -e PGPORT=5432 -e PGUSER=lichylnyk -e PGPASSWORD=lichylnyk -e PGDATABASE=provider_gw \
  node:22-slim sh -c '
    mkdir /src && tar -x -C /src && cd /src
    cp /overlay/pool-hold.int.test.ts services/provider-gw/test/
    npm ci --cache /npm-cache --prefer-offline --no-audit --no-fund >/tmp/ci.log 2>&1 || { tail -20 /tmp/ci.log; exit 1; }
    npx vitest run services/provider-gw/test/pool-hold.int.test.ts
  '
