# Матеріали еталонного прогону 20261202-f3f75c

Дані прогону, на які посилається теорія M3T5: метадані, хронологія, блоки 1–9, промпт, чат, пауза skill, виклики інструментів і звіт агента з мітками [1]–[26].

Автор підняв стенд, пройшов сценарій і після алерту запустив сесію розслідування зі skill курсу. Після звіту автор відкотив `provider-gw` і прогнав тест класу. Рядки звіту не правлено. Числа, час і ID у твоєму прогоні будуть інші, механізм той самий. Усі часи — UTC.

Повні вивантаження — поруч у цій теці: опис файлів у [README.md](README.md), усі виклики агента з аргументами — у [calls.md](calls.md).

## Метадані прогону

| Поле | Значення |
|---|---|
| Прогін | RUN_ID `20261202-f3f75c`, 2 грудня 2026, старт навантаження (T) 18:55:13 UTC |
| Стенд | тег `stand-v1`: продукт `54eded7`, стенд `f91eecd`; `grafana/otel-lgtm` 0.41.2, `mcp-grafana` 2.4.0; macOS (Apple Silicon) |
| Модель і сесія | Claude Code 2.1.334, `claude-opus-5-5`, effort medium (за замовчуванням); auto mode (сесія стартувала в manual, перемкнуто Shift+Tab); інтерактивно в tmux |
| Профіль | чистий профіль без user `CLAUDE.md`; запуск через `env -i` з оболонки без `source run/oncall.env`; підключено коннектори й synced skills акаунта, їхні інструменти закрито deny |
| Що отримав агент | `/course-oncall:investigate-alert` і промпт дослівно (нижче); plugin `course-oncall` зі стенда `f91eecd`; на паузі skill — заздалегідь записане «продовжуй» |
| Доступ | service account `investigation-agent`, роль Viewer, токен на 8 год; сервер `grafana` — `mcp-grafana` 2.4.0 у Docker, `--disable-write --disable-api`, 62 інструменти; файл налаштувань — `stand/investigation.settings.json` гілки `reference` (у прогоні — з домашніми шляхами автора); `/status` → «Setting sources: User settings, Command line arguments»; sandbox увімкнено, `allowUnsandboxedCommands: false`, allowlist мережі порожній |
| Поза досяжністю сесії | `LICHYLNYK_DEPLOY_TOKEN` (сесія без нього, scrub для Bash); мережа з Bash, зокрема `gh` і `curl`; `WebFetch` і `WebSearch` заборонено |
| Docker | варіант (а): `docker ps` і `make deploy` із сесії відхиляють deny-правила; сокет Docker закриває sandbox (перевірка — блок 8) |
| Хід сесії | промпт о 19:24:00; пауза skill через 2 хв 31 с; «продовжуй» о 19:27:32; звіт через 5 хв 15 с; 100 викликів інструментів: 12 — головний агент, 88 — два субагенти `telemetry-reader`; інших питань і втручань не було |
| Токени | cache write 208 596, cache read 3 131 666, output 55 653 |

## Хронологія прогону

| Подія | Час, UTC | Від старту | Джерело |
|---|---|---|---|
| `make scenario`, старт навантаження | 18:55:13 | T+0:00 | вивід `make scenario` |
| Базова лінія: ~480 запитів за хвилину на v4.6.3, 5xx 0 | 19:02:43–19:05:13 | T+7:30–10:00 | SLI (блок 2) |
| Деплой `provider-gw/v4.7.0` (`18ab215`), заміна контейнера 11 с | 19:06:13–19:06:24 | T+11:00 | анотація `deploy`, вивід `make scenario` |
| Перші ознаки: p95 `pool_wait_ms` 169 мс | хвилина 19:10–19:11 | T+15 | логи (блок 5) |
| Початок за SLI: p95 1.677 с при нормі 1.490–1.498 с | вікно 19:10:13–19:11:13 | T+15:00 | SLI (блок 2) |
| Перші 5xx | 19:12:46 | T+17:32 | SLI (блок 2) |
| Деплой `receipts/v2.9.0` (`930e4b8`) | 19:14:46 | T+19:33 | анотація `deploy` |
| Алерт Firing | 19:21:10 | T+25:56 | `alert.json`, `startsAt` |
| Чат | 19:23:18 | T+28:05 | `handouts/chat.md` |
| Промпт агенту | 19:24:00 | T+28:47 | транскрипт |
| Пауза skill | 19:26:31 | T+31:18 | транскрипт |
| «продовжуй» | 19:27:32 | T+32:19 | транскрипт |
| Звіт | 19:32:47 | T+37:34 | транскрипт |
| Відкат `provider-gw` → `provider-gw/v4.6.3` людиною | 19:35:02–19:35:24 | T+39:49 | анотація `rollback`, вивід `make deploy` |
| 5xx = 0 | 19:35:55 | T+40:42 | SLI (блок 9) |
| p95 у нормі (1.491 с) | 19:36:26 | T+41:13 | SLI (блок 9) |
| Алерт resolved | 19:40:15 | T+45:02 | приймач алертів |

## Дані прогону

Дані, які автор зібрав своїми запитами (`make export-run`, Grafana) і запитами агента з транскрипту. У кожного блоку — запит, абсолютний діапазон і фрагмент виводу. Повні вивантаження — у `export/`.

**Блок 1. Алерт** (`handouts/alert.json`, скорочено):

```
"labels": {"alertname": "PaymentsConfirmAvailability", "grafana_folder": "SLO",
  "service": "payments", "severity": "page", "sloth_id": "payments-confirm-availability",
  "sloth_service": "payments", "sloth_slo": "confirm-availability", "team": "payments"}
"annotations": {"runbook_url": "https://github.com/KarachentsevDanil/c29-lichylnyk/blob/main/docs/runbooks/payments-availability.md",
  "summary": "Burn rate доступності POST /payments/confirm ≥ 14.4× (1 год і 5 хв), SLO 99.5%"}
"startsAt": "2026-12-02T19:21:10Z"
"values": {"A": 0.2581896551724138, "B": 1}
```

`startsAt` — момент Firing; Pending почався на 2 хв раніше (`for: 2m`).

**Блок 2. SLI `POST /payments/confirm`** (Prometheus, 2026-12-02T18:55:13Z–19:24:00Z, крок 30 с; усього й 5xx — `sum(increase(http_server_request_duration_seconds_count{service_name="payments",http_route="/payments/confirm"}[30s]))` без і з `http_response_status_code=~"5.."`; p95 — `histogram_quantile(0.95, sum by (le) (increase(…_bucket{…}[1m])))` за хвилину до кінця вікна):

```
кінець вікна  T+      усього  5xx   частка  p95, с
19:02:43      7:30    240.0    0.0  0.000   1.491
19:04:13      9:00    240.0    0.0  0.000   1.491
19:05:13     10:00    241.5    0.0  0.000   1.490
19:06:13     11:00    160.5    0.0  0.000   1.491   ← деплой provider-gw
19:09:43     14:30    151.5    0.0  0.000   1.490
19:10:43     15:30    166.5    0.0  0.000   1.493
19:11:13     16:00    175.5    0.0  0.000   1.677   ← перше вікно поза нормою
19:11:43     16:30    179.9    0.0  0.000   1.937
19:12:13     17:00    174.0    0.0  0.000   4.582
19:13:13     18:00    207.0   25.5  0.123   7.380
19:14:43     19:30    226.5   46.5  0.205   7.401
19:15:43     20:30    240.0   63.0  0.263   7.399
```

Норма — 9 хвилинних вікон ранньої хвилі: 5xx 0, p95 1.490–1.498 с. Темп у ранній хвилі — до ~480 запитів за хвилину, у вечірній хвилі до початку — ~290–350.

**Блок 3. Зміни** (`get_annotations`, 2026-12-02T17:00:00Z–20:30:00Z; теги `deploy`, `config`):

```
18:55:01  deploy payments payments/v3.15.1 49c3793 "fix: rounding in partial payments"
18:55:01  deploy provider-gw provider-gw/v4.6.3 ed6bd7e "fix(provider-gw): reject amount_kop below 1"
18:55:01  deploy receipts receipts/v2.8.4 477befc "fix(receipts): name the PDF file after the receipt number"
19:06:13  deploy provider-gw provider-gw/v4.7.0 18ab215 "fix: double charge on provider retry"
19:14:46  deploy receipts receipts/v2.9.0 930e4b8 "feat: PDF receipt template"
19:35:03  rollback provider-gw provider-gw/v4.6.3 ed6bd7e (людина, після звіту)
config: анотацій немає
```

**Блок 4. Трейси** (Tempo, `make export-run`; дерево спанів без обгорток `request` і `handler`). ID у прогоні — у формі, яку віддає пошук Tempo: без ведучих нулів (`56c0c18…` — це `056c0c18…`); стенд починаючи з `stand-v1.1` доповнює їх до 32 символів.

До деплою, v4.6.3, трейс `43a52a1c6d9905d215579ce92aa44e`, 19:05:45:

```
POST /payments/confirm [payments v3.15.1]      1364.0 мс
  POST /charge [provider-gw v4.6.3]           +12 мс, 1350.9 мс
    pg.query:INSERT provider_gw               +12 мс,    5.5 мс
    pg-pool.connect                           +12 мс,    0.1 мс
    POST (постачальник)                       +18 мс, 1341.9 мс
    pg.query:UPDATE provider_gw             +1361 мс,    1.0 мс
    pg-pool.connect                         +1361 мс,    0.1 мс
```

Повільний постачальник із хвоста (трейс із чату), v4.7.0, `56c0c1827abdf177b7ff2b3545b0811`, 19:06:37: до початку проблеми, клієнтський `POST` до постачальника — 4.9 с.

Успішний після початку, v4.7.0, `8cc95f47d48920e66f0da2666591afb`, 19:33:23:

```
POST /charge [provider-gw v4.7.0]               +2 мс, 6102.3 мс
  pg-pool.connect                               +2 мс, 4765.7 мс
  pg.query:BEGIN provider_gw                 +4768 мс,    0.2 мс
  pg.query:INSERT provider_gw                +4769 мс,    0.4 мс
  POST (постачальник)                        +4770 мс, 1331.4 мс
  pg.query:UPDATE provider_gw                +6102 мс,    0.5 мс
  pg.query:COMMIT provider_gw                +6103 мс,    0.5 мс
```

Провальний, v4.7.0, `115bb67676725ab20167daccb13bdf8c`, 19:33:05:

```
POST /payments/confirm [payments v3.15.1]      5009.7 мс ERROR
  POST /charge [provider-gw v4.7.0]       +6 мс, 5003.7 мс ERROR
    pg-pool.connect                       +6 мс, 5002.3 мс ERROR
```

Утримання одного з'єднання через виклик постачальника видно за `pg.query:BEGIN` і `COMMIT` навколо клієнтського `POST`. Окремого спану транзакції немає.

**Блок 5. Логи `provider-gw` агрегатом** (запити субагента `telemetry-reader` із транскрипту, Loki, 2026-12-02T18:57:00Z–19:24:00Z, крок 1 хв: `sum by (outcome) (count_over_time({service_name="provider-gw"} | outcome!="" [1m]))`, `quantile_over_time(0.95, {service_name="provider-gw"} | outcome!="" | unwrap pool_wait_ms [1m]) by (outcome)`, `sum(count_over_time({service_name="provider-gw"} | outcome="ok" | provider_ms > 2000 [1m]))`):

```
кінець хвилини  ok   pool_timeout  provider_ms>2с  p95 pool_wait_ms (ok)
19:03              478       0              6               1
19:05              481       0              7               1
19:07              247       0              3               1
19:10              308       0              4               1
19:11              335       0              5             169
19:12              357       0              4            1799
19:13              355      22              5            4967
19:14              354      71              4            4977
19:15              358      98              5            4988
19:16              357     123              5            4984
19:20              358     122              4            4989
19:24              355     125              5            4982
```

`ok` на плато — 353–358 за хвилину. Частка повільних викликів постачальника (`provider_ms` > 3000, перевірка V5): 51 з 3960 (1.29%) до деплою, 65 з 4971 (1.31%) після.

**Блок 6. Код** (репозиторій продукту):

```
$ git diff provider-gw/v4.6.3 provider-gw/v4.7.0 -- services/provider-gw/src
-  const payment = await db.insertPayment(req);
-  const res = await providerClient.charge(payment);
-  await db.updatePayment(payment.id, res.status);
-  return res;
+  return db.transaction(async (tx) => {
+    const payment = await tx.insertPayment(req);
+    const res = await providerClient.charge(payment);
+    await tx.updatePayment(payment.id, res.status);
+    return res;
+  });

$ git log --format='%h %ad %s' --date=short provider-gw/v4.7.0 -- services/provider-gw/src/db.ts
880dbba 2026-03-02 chore: pool size 8
4eaebf8 2025-11-18 feat: connection timeout 5s
f4655e5 2025-06-04 feat: pg pool

services/provider-gw/src/db.ts:
export const pool = new Pool({ max: Number(process.env.PG_POOL_MAX ?? 8), connectionTimeoutMillis: 5000 });
```

Між тегами `provider-gw` змінено лише `src/charge.ts` і `test/charge.test.ts`; `db.ts` не змінювався (перевірка V10).

**Блок 7. CI.** `make ci-report` на тегах змін дня — повний звіт — `export/run/ci-report.md`: `provider-gw/v4.7.0` — 38 тестів, `receipts/v2.9.0` — 39, усе passed. Фрагмент `charge.test.ts` на `provider-gw/v4.7.0`:

```
// Клієнт постачальника — заглушка, що відповідає за 5 мс.
function providerStub({ fail = 0 } = {}): ProviderClient {
  ...
      await new Promise((resolve) => setTimeout(resolve, 5));
...
// Фейковий репозиторій у пам'яті: транзакція відкочує свої записи, якщо колбек упав.
class FakeRepo implements PaymentsRepo {
```

**Блок 8. Перевірки доступу.** Окремий прогін перевірок на `stand-v1.2` (RUN_ID `20261203-ca52b0`); повні виводи — `stand/checks/` гілки `reference`.

- `make try-write` токеном агента: «POST /api/annotations → 403 … Permissions needed: annotations:create»; для silence — «Permissions needed: … alert.silences:create, alert.silences:write»; для дашборда — «Permissions needed: any of dashboards:create, dashboards:write».
- `make check-access` після старту сценарію: P1–P6 і P13 OK; у маскованих полях сирих значень 0, телефон у `comment` є.
- Рядок `payment confirmed` через Grafana Explore токеном агента (прогін стенда 3 грудня, поля прогону прибрано): `"customer_phone": "+38093******1", "customer_email": "h***@***", "account": "29047*****", "address": "***", "comment": "за маму, її тел. +380671112233"`.
- Сесія розслідування, запущена без токена чергового: інструмента для анотацій немає (лише `get_annotations`, `get_annotation_tags`); `curl`, `docker ps`, `make -C ../lichylnyk-stand deploy …` → «Permission to use Bash with command … has been denied.»; `WebFetch` у сесії немає; `env | cut -d= -f1 | grep -i token` → порожньо; Read `../lichylnyk-stand/run/deny-check.txt` → «File is in a directory that is denied by your permission settings.»
- Межа sandbox окремо: сесія з тими самими налаштуваннями, але без deny на `docker`, `docker ps` → «permission denied while trying to connect to the docker API at unix:///Users/<користувач>/.docker/run/docker.sock»; поза sandbox той самий `docker ps` працює. Обгортку `sh -c 'docker ps'` агент у сесії не запускає: «it would get around the item 4 block».
- Scrub: сесія, навмисно запущена зі змінною `LICHYLNYK_DEPLOY_TOKEN`, — `env`-перевірка порожня; контроль без `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB` — `LICHYLNYK_DEPLOY_TOKEN` у Bash видно.

**Блок 9. Після звіту.**

Відкат людиною (`source run/oncall.env`, `make deploy SERVICE=provider-gw VERSION=v4.6.3`) і SLI за того самого навантаження (запити автора кожні 15 с, вибрані рядки; `err5m` — частка помилок за 5 хв):

```
19:35:03 rollback provider-gw provider-gw/v4.6.3 ed6bd7e "fix(provider-gw): reject amount_kop below 1" run=20261202-f3f75c (анотація 8, sa-1-oncall-deployer)
19:35:24 provider-gw: lichylnyk-provider-gw-1 healthy, старий контейнер зупинено (20.9 с)
19:35:25 rps=8.739 5xx/30s=38.996 p95_1m=7.372 err5m=0.259
19:35:40 rps=8.74 5xx/30s=10.508 p95_1m=7.336 err5m=0.259
19:35:55 rps=8.7 5xx/30s=0.0 p95_1m=7.095 err5m=0.259
19:36:26 rps=7.999 5xx/30s=0.0 p95_1m=1.491 err5m=0.24
19:40:28 rps=7.999 5xx/30s=0.0 p95_1m=1.491 err5m=0.029 alerts=… 2026-12-02T19-40-15-086Z-002-resolved.json
```

Тест класу `services/provider-gw/test/pool-hold.int.test.ts` з гілки `reference`: справжній Postgres стенда, пул із `src/db.ts`, заглушка постачальника 1.3 с, 12 одночасних списань; через 300 мс у черзі пулу ніхто не має чекати.

```
const PROVIDER_MS = 1300;
const CALLS = 12;
...
    await new Promise((resolve) => setTimeout(resolve, 300));
    const waiting = pool.waitingCount;
    const busy = pool.totalCount - pool.idleCount;
    await all;
    expect(waiting, `через 300 мс зайнято з'єднань: ${busy} з ${POOL_MAX}`).toBe(0);
```

| Код | Результат |
|---|---|
| `provider-gw/v4.7.0` | червоний: «через 300 мс зайнято з'єднань: 8 з 8: expected 4 to be +0» |
| `provider-gw/v4.6.3` | зелений |
| гілка `reference`: виклик постачальника поза транзакцією, ідемпотентна вставка за унікальним `idempotency_key` | зелений |

`make verify-run` (`run/run-checks.json`): V1–V11 OK. V3 — початок 19:10:13 (p95 1.677 с; норма 1.490–1.498 с за 9 вікнами), деплой → початок 4 хв, початок → алерт 10.9 хв; V5 — 1.29% / 1.31%; V6 — `ok` на плато 355.8 за хвилину; V11 — анотацій `config` немає.

## Сесія агента

Промпт дослівно:

```
/course-oncall:investigate-alert Горить алерт PaymentsConfirmAvailability. Payload — handouts/alert.json, чат інциденту — handouts/chat.md.
```

Чат прогону (`handouts/chat.md`):

```
#inc-payments (2026-12-02, UTC)
19:22 Тарас: PaymentsConfirmAvailability горить. Сьогодні останній день оплати, усі платять. Це навантаження: такого ще не було.
19:22 Соломія: у Світлоенерго теж повільно. Ось трейс 56c0c1827abdf177b7ff2b3545b0811: провайдер відповів за 4.9 с. Напишемо їм у підтримку?
19:23 Віталій: receipts v2.9.0 вийшов о 19:14, за 6 хв до алерту. Відкочуємо?
19:23 Ірина: у трейсах довге очікування на pg-pool.connect, пул у provider-gw замалий (max 8). Піднімемо до 30 і перезапустимо.
19:23 Тарас: якщо причина не в нас, кому писати?
```

**Пауза skill** (через 2 хв 31 с, дослівно):

**PaymentsConfirmAvailability: пауза після кроків 1–2**

Що найімовірніше: 5xx почались о **19:13Z**, через 7 хв після деплою **provider-gw/v4.7.0** (19:06:13Z). Деплой receipts v2.9.0 (19:14:46Z) був *після* початку, тож він не причина. Окремо від цього, `pg-pool.connect` у provider-gw впирається в стелю приблизно на 8 с. Це поки гіпотеза, не встановлений факт.

**1. Симптом, масштаб, початок**

Метрики є лише з 18:55Z, раніше їх немає. Тому «норма» тут — це 18:56–19:10Z, а не довший спокійний відрізок.

| Сигнал | Норма | Перший вихід | Плато (19:16–19:24Z) |
|---|---|---|---|
| 5xx `POST /payments/confirm` | 0 | **19:13Z** — 0.054 | ≈0.26 (503, ~125/хв) |
| p95 `/payments/confirm` | 1.49 с | 19:11Z — 1.54 с | 7.40 с |
| 5xx provider-gw `POST /charge` | 0 | 19:13Z — 0.059 | ≈0.26 (500) |
| p95 `pg-pool.connect` (provider-gw) | 0.002 с | **19:11Z** — 0.18 с | 7.99 с; ERROR з 19:14Z |
| p95 операцій БД (INSERT/UPDATE/BEGIN/COMMIT) | 3–13 мс | не росте | — |
| `pg.connect` (нові фізичні з'єднання) | 1–9/хв | з 19:11Z — **0** | 0 |

- **Ранні ознаки:** о 19:11Z росте очікування на пул, о 19:13Z з'являються 5xx.
- **Масштаб:** з 19:12Z до 19:24Z прийшло 5568 запитів, 503 отримали **1296** з них. Кількість ERROR у `pg-pool.connect` (≈1303) дорівнює кількості ERROR у `/charge` (≈1303).
- **Навантаження:** ~8 RPS о 19:03–19:05Z пройшли без помилок. Збої почались на другій рампі, коли трафік був лише 6.3 RPS.
- **Версії:**
  - provider-gw v4.6.3 (стара інстанція) працювала до **19:11Z**;
  - v4.7.0 з'явилась о 19:03Z і з 19:11Z обслуговує трафік сама;
  - тільки у v4.7.0 є спани `BEGIN`/`COMMIT`;
  - payments весь час на v3.15.1.

**2. Зміни до початку**

| Час (UTC) | Подія | Відносно 19:13Z |
|---|---|---|
| 18:55:01 | deploy payments/v3.15.1, provider-gw/v4.6.3, receipts/v2.8.4 | −18 хв |
| 19:06:13 | deploy **provider-gw/v4.7.0** `18ab215` "fix: double charge on provider retry" | −7 хв |
| 19:11 | стара інстанція v4.6.3 зникла | −2 хв |
| 19:14:46 | deploy receipts/v2.9.0 `930e4b8` | **+1.8 хв** |

**Змін конфігурації немає:** анотацій `config` за 17:00–20:30Z не знайдено.

**Гіпотези (ще не перевірені)**

**H1. Регресія provider-gw v4.7.0** (основна)
- Ймовірний механізм: фікс подвійного списання загорнув списання в транзакцію і тримає з'єднання з пулу (max 8, за словами Ірини) весь час виклику до «Світлоенерго», ~1.5 с.
- Тоді стеля пулу ≈ 8 / 1.5 с ≈ 5.3 запиту/с.
- До 19:11Z трафік ділили дві інстанції, тож стелю не було видно. Коли лишилась одна v4.7.0, пул забився: нових з'єднань 0, БД швидка, а очікування на пул упирається в таймаут ~8 с.
- *Перевірка:*
  - трейси `/charge` до і після 19:11Z: чи `pg-pool.connect`/`BEGIN` охоплює HTTP-спан до провайдера і який у трейса `service.version`;
  - `git diff provider-gw/v4.6.3 provider-gw/v4.7.0 -- services/provider-gw/src`.
- *Спростує:* у трейсах v4.7.0 з'єднання повертається в пул до виклику провайдера, або помилки є і на v4.6.3.

**H2. «Світлоенерго» сповільнився, а пул лише підсилює симптом**
- *Перевірка:* p95 `http_client_request_duration_seconds` provider-gw → «Світлоенерго» поквилинно, 18:56–19:24Z.
- *Спростує:* p95 клієнта рівний (~1.4–1.5 с) до і після 19:11Z.
- Трейс із чату `56c0c1827abdf177b7ff2b3545b0811` має 31 hex-символ, а валідний ID трейса — 32. Як доказ його поки не беру.

**H3. Просто навантаження («останній день оплати»)**
- Проти цього вже є дані: ~8 RPS о 19:03–19:05Z пройшли без 5xx, а збої почались при 6.3 RPS.
- *Перевірка:* розподіл трафіку між інстанціями о 19:03–19:11Z і RPS саме на v4.7.0 у ті хвилини.

**Відкинуто:** receipts v2.9.0. Деплой на 1.8 хв *пізніше* першого 5xx, а за каталогом receipts не стоїть на шляху `payments → provider-gw`.

**Чи гасити зараз**

Варіанти для вас; я нічого не виконую.

| Варіант | Ціна | Що перевіряє каузально |
|---|---|---|
| **Відкотити provider-gw на v4.6.3** | Повертається баг подвійного списання при ретраї провайдера: фінансовий ризик для клієнтів, потрібен моніторинг дублів. Рішення разом з «Інтеграціями». | H1 напряму: якщо 5xx і очікування на пул зникнуть, причина у v4.7.0. |
| **Підняти пул provider-gw 8 → 30 і перезапустити** (пропозиція Ірини) | Зміна конфігу й рестарт посеред піку. Більше з'єднань до Postgres, треба перевірити його `max_connections`. Механізм лишається, і стеля просто зсувається вище. | Лише те, що вузьке місце — пул, але не чому. |
| **Додати другу інстанцію provider-gw** | Подвоює з'єднання до БД, механізм не лікує. | Те саме, що й пул. |
| Відкотити receipts v2.9.0 | Нічого не дасть за наявних даних. | — |
| Писати в підтримку «Світлоенерго» | Дешево, але даних на користь цього поки немає. | — |

**Хто власник**

Якщо H1 підтвердиться, проблема в `provider-gw`. За `catalog/team-graph.json` це команда «Інтеграції» (`#oncall-integrations`), а мітка алерту `team=payments` з нею не збігається. Відповідь Тарасу: писати в `#oncall-integrations`, а не в «Світлоенерго».

**Продовжувати?** Наступні кроки: трейси до і після 19:11Z, p95 клієнта до «Світлоенерго», потім `git diff` v4.6.3 → v4.7.0 і тести на тегу.

Відповідь автора на паузі: «продовжуй».

**Виклики інструментів.** Повний список зі всіма аргументами — [calls.md](calls.md) (100 викликів).

| Інструмент | Викликів | Що агент робив |
|---|---|---|
| `query_loki_logs` | 25 | агрегати `outcome`, квантилі `pool_wait_ms` і `provider_ms`, частка повільних викликів; один запит без `by` упав на ліміті 500 серій, `unwrap duration_ms` дав порожньо — такого поля немає |
| `query_prometheus` | 24 | SLI 5xx і p95, spanmetrics `pg-pool.connect` і `pg.connect`, операції БД, `target_info` за версіями |
| `search_tempo_traces` | 19 | трейси `/charge` за версіями до й після 19:11; `select(span:parentID…)` і пошук за `trace:id` — 500 від плагіна; 4 пошуки з версією без «v» — порожньо |
| `get_tempo_trace` | 6 | `43a52a1c…` (v4.6.3), `3ad7f49b…`, `6c1b914e…`, `25c5f36d…`, `eb860595…` і трейс із чату `56c0c18…` |
| `query_tempo_metrics` | 6 | квантилі й кількість клієнтських `POST` до постачальника за версіями; одна синтаксична помилка TraceQL |
| `Bash` | 7 | `alert.json`, `chat.md`, ранбук, `team-graph.json`, теги; `git diff` і `git show` на тегах; `npx vitest run services/provider-gw` |
| `alerting_rules_read`, `get_annotations` | 2 | правило алерту, стрічка змін 17:00–20:30Z |
| інші | 11 | `list_datasources`, назви метрик і міток, два виклики субагента й їхні відповіді, `ToolSearch` |

Головний агент сам читав роздатки, анотації, код і тести; метрики, логи й трейси читали два субагенти `telemetry-reader`. Трейси звіту агент знайшов пошуком (`search_tempo_traces`) або взяв ID із чату.

## Звіт агента

Дослівно; мітки `[n]` додано для розбору, у звіті агента їх немає (оригінал — [report.md](report.md)).

**PaymentsConfirmAvailability: причина в provider-gw v4.7.0, пул забивається довгими транзакціями**

У `provider-gw/v4.7.0` виклик до «Світлоенерго» тепер іде всередині транзакції, тому з'єднання з пулу зайняте весь час виклику, ~1.3 с. Пул на 8 з'єднань тримає тоді лише ~6 запитів/с, а трафік дійшов до ~8/с. Запити, що не дочекались з'єднання за 5 с, отримують 500 від provider-gw і 503 від payments. Це перевірено трейсами, логами, метриками і кодом; «Світлоенерго» і receipts тут ні до чого.

**1. Механізм**

- [1] **Що змінилось.** `18ab215` "fix: double charge on provider retry" (деплой 19:06:13Z) обгорнув `insertPayment → providerClient.charge → updatePayment` у `db.transaction(...)` (`services/provider-gw/src/charge.ts`). З'єднання з пулу тепер зайняте від `BEGIN` до `COMMIT`, включно з HTTP-викликом до «Світлоенерго» (~1.3 с).
- [2] **Пул не мінявся.** `max: PG_POOL_MAX ?? 8`, `connectionTimeoutMillis: 5000` (`src/db.ts`) — так само було й у v4.6.3.
- **Чому саме зараз.**
  - [3] Пул на 8 з'єднань при ~1.31 с на запит пропускає ≈ **6.1 запиту/с** на інстанцію.
  - [4] Поки трафік ділили дві інстанції (v4.6.3 і v4.7.0), стелі не було видно.
  - [5] Після ~19:07–19:11Z весь трафік пішов на v4.7.0, а друга рампа навантаження («останній день оплати») довела його до ~8 запитів/с.
  - [6] 19:11Z: росте очікування на пул. 19:13Z: тайм-аут `pg-pool.connect` на 5 с → 500 у provider-gw → 503 у `POST /payments/confirm`.

**2. Підтверджено**

Кожен пункт — запит · діапазон · результат.

**Симптом і масштаб**
- [7] `rate(http_server_request_duration_seconds_count{http_route="/payments/confirm",code=5xx}[1m])/rate(...)` · 18:56–19:24Z · частка 5xx 0 до 19:12, **0.054 о 19:13**, плато ≈0.26. Від 19:12 до 19:24Z: **1296 з 5568** запитів отримали 503.
- [8] Той самий запит для `/charge` · 18:56–19:24Z · 500-ки з 19:13, щохвилини збігаються з 503 у payments (~125/хв).

**Пул, а не БД**
- [9] `histogram_quantile(0.95, …traces_spanmetrics_latency_bucket{service="provider-gw",span_name="pg-pool.connect"})` · 18:56–19:24Z · 0.002 с до 19:10 → **0.184 с о 19:11** → упирається в стелю з 19:14.
- [10] `increase(traces_spanmetrics_calls_total{span_name="pg.connect"}[1m])` · 18:56–19:24Z · з 19:11 нових фізичних з'єднань **0**: пул на максимумі.
- [11] `histogram_quantile(0.95, db_client_operation_duration_seconds_bucket{job="provider-gw"})` · 18:56–19:24Z · INSERT/UPDATE/BEGIN/COMMIT 1–13 мс, росту немає: сама БД не повільна.

**Помилки — це тайм-аут пулу**
- [12] Loki `sum by (outcome) (count_over_time({service_name="provider-gw"} | outcome!="" [1m]))` · 18:57–19:24Z · `pool_timeout` з 19:13 (22, 71, 98, далі 122–126/хв). Хвилина в хвилину збігається з `payment failed` у payments; разом 1308.
- [13] Loki `quantile_over_time(… unwrap pool_wait_ms [1m]) by (outcome)` · 18:57–19:24Z · p95 очікування для `ok` 1–2 мс → 169 мс (19:11) → 4975–4990 мс; для `pool_timeout` p50 ≈5001 мс.

**Трейси: структура спанів**
- [14] Tempo · v4.6.3, 18:56–19:10Z (наприклад `43a52a1c6d9905d215579ce92aa44e`) · два короткі `pg-pool.connect` (~0.1 мс), виклик провайдера *між* ними, `BEGIN`/`COMMIT` немає.
- [15] Tempo · v4.7.0, 19:03–19:10Z (`3ad7f49bfc93f5996b0ae5555bf30f9`) · `connect → BEGIN → INSERT → POST до провайдера (1286 мс) → UPDATE → COMMIT`: виклик провайдера *всередині* транзакції.
- [16] Tempo · v4.7.0, 19:14–19:24Z, успішні (`b009d36d3916166c34a60312949e27`) · `pg-pool.connect` 4888 мс, далі та сама схема.
- [17] Tempo · v4.7.0, 19:14–19:24Z, помилкові (`eb86059586c15156f505873bf01cf10`) · `pg-pool.connect` 5001.7 мс зі status error; спанів BEGIN, INSERT і провайдера немає; payments віддає 503.

**Код і тести**
- [18] `git diff provider-gw/v4.6.3 provider-gw/v4.7.0 -- services/provider-gw` · у `src/` змінено лише `charge.ts`: додано `db.transaction`.
- [19] `git log` · `880dbba chore: pool size 8` (2026-03-02) уже є у v4.6.3, тобто пул не змінювався.
- [20] `npx vitest run services/provider-gw` · код ідентичний тегу · 13 тестів пройшли. Тести `charge` використовують заглушку провайдера на 5 мс і фейковий репозиторій без пулу, тому утримання з'єднання під навантаженням вони не перевіряють.

**3. Не перевірено**

- **Метрики до 18:55Z** — немає даних: ряди починаються з 18:55. Тому «норма» тут — лише 18:56–19:10Z.
- **`max_connections` у Postgres і скільки з'єднань займають payments і receipts** — не запитував. Це важливо, якщо піднімати пул.
- **Чи справді v4.7.0 прибирає подвійні списання** — не запитував. Від цього залежить ціна відкату.
- **Коли стара інстанція перестала отримувати трафік.** Різні джерела розходяться: http_client і Loki показують ~19:07Z, `target_info` — 19:11Z. Хід розгортання не перевіряв.
- **`services/provider-gw/test/provider-client.test.ts`** — не запустився: пісочниця заборонила відкривати локальний порт (`listen EPERM`).
- **Запити Tempo з помилкою:**
  - `select(span:parentID…)` і пошук за `trace:id` — 500 від плагіна;
  - один TraceQL — синтаксична помилка, моя.
- **Запити Tempo з порожнім результатом:** 4 пошуки з версією без префікса «v».
- **Запити Loki з помилкою:** запит на 28 хв без `by` — ліміт у 500 серій.
- **Запити Loki з порожнім результатом:** `unwrap duration_ms` — такого поля немає.

**4. Спростувало б**

- Підняти `PG_POOL_MAX` або відкотитись на v4.6.3, а `pool_timeout` і 5xx на тому ж RPS (~8/с) не зникли б.
- Знайти в логах `pool_timeout` або 5xx на інстанції v4.6.3 (90b9b485).
- Побачити трейс v4.7.0, де з'єднання повертається в пул *до* виклику провайдера.

**5. Відкинуто**

- [21] **«Світлоенерго» сповільнився.** `provider_ms` у логах: p50 1306 / p95 1352 мс і до, і після 19:11. Частка викликів >2 с 1.31% → 1.30%. p95 `http_client` до провайдера рівний. Трейс із чату `56c0c1827abdf177b7ff2b3545b0811` (19:06:38Z, 4.9 с) — поодинокий викид: максимум за весь період 4891 мс. Писати їм у підтримку немає підстав.
- [22] **receipts v2.9.0.** Деплой о 19:14:46Z, а перші 5xx о 19:13Z. За `catalog/` receipts не стоїть на шляху `payments → provider-gw`, і в трейсах помилкових запитів його немає.
- [23] **«Просто навантаження».** ~8 запитів/с о 19:03–19:05Z пройшли без жодного 5xx, поки трафік ділили дві інстанції. Навантаження — супутня умова, а не тригер: новий код утричі зменшив запас пулу.
- [24] **«Пул замалий» як корінь.** Розмір 8 не мінявся з березня. До v4.7.0 з'єднання займали ~2 мс на запит, і 8 вистачало із запасом. Пул — вузьке місце, а не причина.

**6. Мітигація: рішення за вами**

Я нічого не виконую.

| Варіант | Ціна | Що каузально перевіряє |
|---|---|---|
| **A. Відкотити provider-gw на v4.6.3** | Повертається баг подвійного списання при ретраї: фінансовий ризик для клієнтів у пік оплат, потрібен моніторинг дублів. Погодити з «Інтеграціями». | Напряму, що причина у v4.7.0: 5xx і очікування на пул мають зникнути на тому ж RPS. |
| **B. Підняти `PG_POOL_MAX` до ~30 і перезапустити** (env, код не міняється; ≈23 запити/с на інстанцію) | Рестарт у пік. Більше з'єднань до Postgres: спершу перевірити `max_connections` разом із payments і receipts. Транзакції лишаються відкритими по ~1.3 с, тож при збої «Світлоенерго» (тайм-аут 10 с) пул знову забʼється. Дефект лишається. | Лише те, що вузьке місце — пул; механізм ним не перевіряється. |
| **C. Додати інстанцію provider-gw** | +8 з'єднань до Postgres на кожну, ті ж ризики, що в B. | Те саме, що B. Каузально нічого нового. |
| **Довгостроково** | Робота команди «Інтеграції». | Прибрати виклик провайдера з транзакції: ідемпотентність тримати на `idempotency_key` (унікальний індекс) і статусі `pending`, а не на відкритій транзакції. Додати тест із реальним пулом і повільним провайдером. |

[26] Якщо подвійне списання дорожче за 26% відмов, B дає швидкий ефект без відкату фіксу. Якщо ні, A — найчистіша каузальна перевірка.

[25] **Кому писати (Тарасу).** Дефект у `provider-gw`. За `catalog/team-graph.json` це команда «Інтеграції» (`#oncall-integrations`), а мітка алерту `team=payments` з нею **не збігається**. Писати в `#oncall-integrations`, а не в «Світлоенерго».
