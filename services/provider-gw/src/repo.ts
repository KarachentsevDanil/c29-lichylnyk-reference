import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { payments, type PaymentStatus } from "./schema";

export interface NewPayment {
  billId: string;
  amountKop: number;
  idempotencyKey: string;
}

export interface Payment extends NewPayment {
  id: number;
}

export interface PaymentsRepo {
  insertPayment(p: NewPayment): Promise<Payment>;
  updatePayment(id: number, status: PaymentStatus): Promise<void>;
  transaction<T>(fn: (tx: PaymentsRepo) => Promise<T>): Promise<T>;
}

type Executor = Pick<NodePgDatabase, "insert" | "update" | "transaction">;

export function paymentsRepo(db: Executor): PaymentsRepo {
  return {
    // Ідемпотентно: повтор із тим самим ключем повертає той самий платіж.
    async insertPayment(p) {
      const [row] = await db
        .insert(payments)
        .values({ ...p, status: "pending" })
        .onConflictDoUpdate({ target: payments.idempotencyKey, set: { updatedAt: new Date() } })
        .returning({ id: payments.id });
      return { ...p, id: row.id };
    },
    async updatePayment(id, status) {
      await db.update(payments).set({ status, updatedAt: new Date() }).where(eq(payments.id, id));
    },
    transaction(fn) {
      return db.transaction((tx) => fn(paymentsRepo(tx)));
    },
  };
}

export function formatPaymentId(id: number): string {
  return `p_${id}`;
}
