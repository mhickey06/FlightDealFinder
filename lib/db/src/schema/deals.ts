import { pgTable, serial, text, numeric, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dealsTable = pgTable("deals", {
  id: serial("id").primaryKey(),
  destination: text("destination").notNull(),
  destinationCity: text("destination_city").notNull(),
  destinationCountry: text("destination_country").notNull(),
  region: text("region").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  baselinePrice: numeric("baseline_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: real("discount_percent").notNull(),
  score: text("score").notNull(),
  scoreLabel: text("score_label").notNull(),
  departureDate: text("departure_date").notNull(),
  returnDate: text("return_date").notNull(),
  bookingLink: text("booking_link").notNull(),
  airline: text("airline"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDealSchema = createInsertSchema(dealsTable).omit({ id: true, createdAt: true });
export type InsertDeal = z.infer<typeof insertDealSchema>;
export type Deal = typeof dealsTable.$inferSelect;
