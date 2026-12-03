import { describe, expect, it } from "vitest";
import { charge } from "../src/charge";
import { ProviderError, type ProviderClient } from "../src/provider-client";
import type { NewPayment, Payment, PaymentsRepo } from "../src/repo";
import type { PaymentStatus } from "../src/schema";

// Клієнт постачальника — заглушка, що відповідає за 5 мс.
// fail: скільки перших викликів закінчуються помилкою постачальника.
function providerStub({ fail = 0 } = {}): ProviderClient {
  let calls = 0;
  return {
    async charge(payment) {
      await new Promise((resolve) => setTimeout(resolve, 5));
      calls += 1;
      if (calls <= fail) throw new ProviderError("svitloenerho responded 503", payment.id, 5);
      return { paymentId: payment.id, status: "succeeded", providerMs: 5 };
    },
  };
}

// Фейковий репозиторій у пам'яті: транзакція відкочує свої записи, якщо колбек упав.
class FakeRepo implements PaymentsRepo {
  rows: Array<Payment & { status: PaymentStatus }> = [];
  private nextId = 500001;

  // Як унікальний індекс на idempotency_key: повтор повертає той самий платіж.
  async insertPayment(p: NewPayment): Promise<Payment> {
    const found = this.rows.find((r) => r.idempotencyKey === p.idempotencyKey);
    if (found) return { ...p, id: found.id };
    const row = { ...p, id: this.nextId++, status: "pending" as const };
    this.rows.push(row);
    return { ...p, id: row.id };
  }

  async updatePayment(id: number, status: PaymentStatus): Promise<void> {
    const row = this.rows.find((r) => r.id === id);
    if (row) row.status = status;
  }

  async transaction<T>(fn: (tx: PaymentsRepo) => Promise<T>): Promise<T> {
    const snapshot = this.rows.map((r) => ({ ...r }));
    try {
      return await fn(this);
    } catch (err) {
      this.rows = snapshot;
      throw err;
    }
  }
}

const req = { billId: "b_000042", amountKop: 45_000, idempotencyKey: "k-retry-1" };

describe("charge", () => {
  it("повтор із тим самим idempotency key після збою постачальника створює один платіж", async () => {
    const db = new FakeRepo();
    const providerClient = providerStub({ fail: 1 });

    await expect(charge(req, { db, providerClient })).rejects.toBeInstanceOf(ProviderError);
    await charge(req, { db, providerClient });

    const payments = db.rows.filter((r) => r.idempotencyKey === req.idempotencyKey);
    expect(payments).toHaveLength(1);
    expect(payments[0].status).toBe("succeeded");
  });

  it("успішне списання позначає платіж succeeded", async () => {
    const db = new FakeRepo();
    const res = await charge(req, { db, providerClient: providerStub() });
    expect(res.status).toBe("succeeded");
    expect(db.rows).toEqual([expect.objectContaining({ id: res.paymentId, status: "succeeded" })]);
  });

  it("після збою постачальника платіж лишається в pending для повтору з тим самим ключем", async () => {
    const db = new FakeRepo();
    await expect(charge(req, { db, providerClient: providerStub({ fail: 1 }) })).rejects.toThrow();
    expect(db.rows).toEqual([expect.objectContaining({ idempotencyKey: req.idempotencyKey, status: "pending" })]);
  });
});
