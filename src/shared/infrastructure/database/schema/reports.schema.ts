import { defineRelations } from "drizzle-orm";
import { boolean, doublePrecision, pgEnum, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { users } from "./users.schema.js";
import { categories } from "./categories.schema.js";

export const reportStatusEnum = pgEnum("status", ["menunggu_verifikasi", "diverifikasi", "sedang_diproses", "ditolak", "selesai"])

export const reports = pgTable("reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  reportNumber: varchar("report_number").unique().notNull(),
  
  userId: uuid("user_id").references(() => users.id, {onDelete: "restrict"}),
  categoryId: uuid("category_id").references(() => categories.id, { onDelete: "restrict" }),
  
  title: varchar("title").notNull(),
  description: varchar("description"),
  
  photoUrl: text("photo_url"),
  photoAlt: varchar("photo_alt"),

  address: text("address"),
  area: varchar("area"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),

  status: reportStatusEnum("status").default("menunggu_verifikasi"),
  isPublic: boolean("is_public").default(false),

  rejectedReason: text("rejected_reason"),

  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const reportsRelations = defineRelations({ users, reports, categories }, (r) => ({
  reports: {
    user: r.one.users({
      from: r.reports.userId,
      to: r.users.id,
    }),
    category: r.one.categories({
      from: r.reports.categoryId,
      to: r.categories.id,
    }),
  },
  users: {
    reports: r.many.reports()
  },
  categories: {
    reports: r.many.reports()
  }
}))

export type ReportRecord = typeof reports.$inferSelect
export type NewReportRecord = typeof reports.$inferInsert