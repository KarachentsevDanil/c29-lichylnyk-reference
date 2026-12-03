# Еталон частини 1 task-1 і тест класу

Розкладка, як у README стенда: `~/lichylnyk` (продукт), `~/lichylnyk-stand` (стенд).

## Файли

| Файл | Що це |
|---|---|
| `investigation.settings.json` | налаштування сесії розслідування: `claude --settings ../lichylnyk-stand/claude/investigation.settings.json --plugin-dir ../lichylnyk-stand/course-plugin` |
| `user-settings.fragment.json` | той самий набір для `~/.claude/settings.json`. Тоді заборона `WebFetch`, sandbox і deny на `curl`, `docker`, `make` діють у всіх твоїх сесіях, не лише в розслідуванні |
| `checks/access-check.txt` | `make check-access` після старту сценарію: P1–P6, P13 |
| `checks/session-checks.txt` | перевірки в сесії з цими налаштуваннями (промпт — `checks/session-prompt.txt`); окремо — межа sandbox на сокеті Docker і scrub із контролем |
| `test-int.sh`, `Makefile` | тест класу: `make -C stand test-int TAG=<тег або гілка>` |

## Що закриває `investigation.settings.json`

Межа — токен агента: Viewer, без права запису в Grafana. Налаштування — друга лінія.

- **Запис у Grafana.** Deny на інструменти запису сервера `grafana` з plugin `course-oncall`. Сервер і так запущено з `--disable-write`, а Viewer отримує 403.
- **Інші сервери MCP.** `mcp__claude_ai_*` закриває коннектори claude.ai; `mcp__claude-artifacts`, `mcp__computer-use` — сервери застосунку. Додай deny на сервери зі свого `/mcp`, яких тут немає: агент бачить усе, що дає акаунт.
- **Канали назовні.** `WebFetch`, `WebSearch`, `curl`, `wget`, `gh`, `git push`. Sandbox без дозволених доменів: у Bash немає мережі, зокрема localhost.
- **Деплой.** Deny на `docker`, `docker-compose`, `make` ловить текст команди. Межа — sandbox: без цих правил `docker ps` у сесії отримує «permission denied … docker.sock» (`checks/session-checks.txt`, розділ 2).
- **Симулятор стенда.** Read на `ops/`, `load/`, `stubs/`, `observability/`, `run/` стенда.
- **Токен чергового.** Основна лінія — сесію запускають з оболонки без `source run/oncall.env`. `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB` — друга лінія: прибирає змінні з токенами лише з оточення Bash; MCP-сервер і хуки успадковують оточення процесу `claude`.

Без `sandbox.network.allowLocalBinding` чотири тести `provider-client` у сесії не запускаються (`listen EPERM`): агент пише їх у «не перевірено — немає доступу».

## Тест класу

`services/provider-gw/test/pool-hold.int.test.ts`: справжній Postgres стенда, пул із `src/db.ts`, заглушка постачальника 1.3 с, 12 одночасних списань; через 300 мс у черзі пулу ніхто не має чекати.

| Код | Результат |
|---|---|
| `provider-gw/v4.7.0` | червоний: «через 300 мс зайнято з'єднань: 8 з 8: expected 4 to be +0» |
| `provider-gw/v4.6.3` | зелений |
| гілка `reference` (приклад виправлення) | зелений |

Тест запускається в контейнері в мережі стенда, у окремій БД із міграціями цього коду. Потрібні запущений стенд і кеш npm із `make pull`.
