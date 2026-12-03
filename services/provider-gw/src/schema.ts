import { integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export type PaymentStatus = "pending" | "succeeded" | "declined";

export const payments = pgTable(
  "payments",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity({ startWith: 500001 }),
    billId: text("bill_id").notNull(),
    amountKop: integer("amount_kop").notNull(),
    status: text("status").$type<PaymentStatus>().notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("payments_idempotency_key_idx").on(t.idempotencyKey)],
);
