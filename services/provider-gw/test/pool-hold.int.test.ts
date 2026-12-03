// Тест класу «зовнішній виклик тримає з'єднання з пулу».
// Справжній Postgres стенда, пул provider-gw із src/db.ts (max 8 за замовчуванням), заглушка постачальника 1.3 с,
// 12 одночасних списань. Через 300 мс, посеред виклику постачальника, у черзі пулу ніхто не має чекати.
// Запуск: make -C stand test-int TAG=<тег> (стенд піднято). Без PGHOST тест пропускається.
import { afterAll, describe, expect, it } from "vitest";
import { charge } from "../src/charge";
import { db, pool } from "../src/db";
import type { ProviderClient } from "../src/provider-client";
import { paymentsRepo } from "../src/repo";

const PROVIDER_MS = 1300;
const CALLS = 12;
const POOL_MAX = Number(process.env.PG_POOL_MAX ?? 8);

const provider: ProviderClient = {
  async charge(payment) {
    await new Promise((resolve) => setTimeout(resolve, PROVIDER_MS));
    return { paymentId: payment.id, status: "succeeded", providerMs: PROVIDER_MS };
  },
};

describe.skipIf(!process.env.PGHOST)("пул provider-gw під час виклику постачальника", () => {
  afterAll(() => pool.end());

  it(`${CALLS} одночасних списань при max ${POOL_MAX} і постачальнику ${PROVIDER_MS} мс не чекають на з'єднання`, async () => {
    const repo = paymentsRepo(db);
    const run = Date.now();
    const all = Promise.all(
      Array.from({ length: CALLS }, (_, i) =>
        charge({ billId: `pool-hold-${run}`, amountKop: 100, idempotencyKey: `pool-hold-${run}-${i}` }, { db: repo, providerClient: provider }),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 300));
    const waiting = pool.waitingCount;
    const busy = pool.totalCount - pool.idleCount;
    await all;
    expect(waiting, `через 300 мс зайнято з'єднань: ${busy} з ${POOL_MAX}`).toBe(0);
  }, 15_000);
});
