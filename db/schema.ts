import {
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// Money is stored in whole dollars. Nullable columns are ones a real listing
// may arrive without.
export const properties = pgTable("properties", {
  id: text("id").primaryKey(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),
  propertyType: text("property_type").notNull(),
  beds: integer("beds"),
  baths: numeric("baths", { precision: 3, scale: 1, mode: "number" }),
  sqft: integer("sqft"),
  yearBuilt: integer("year_built"),
  lotSqft: integer("lot_sqft"),
  listPrice: integer("list_price").notNull(),
  arvEstimate: integer("arv_estimate"),
  repairEstimate: integer("repair_estimate"),
  rentEstimateMonthly: integer("rent_estimate_monthly"),
  daysListed: integer("days_listed").notNull(),
  status: text("status").notNull(),
  source: text("source").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Unused until sign-in ships. userId is the Neon Auth user ID; it has no
// foreign key because Neon manages those tables.
export const shortlistItems = pgTable(
  "shortlist_items",
  {
    userId: text("user_id").notNull(),
    propertyId: text("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.propertyId] })],
);

export type Property = typeof properties.$inferSelect;
export type NewProperty = typeof properties.$inferInsert;
