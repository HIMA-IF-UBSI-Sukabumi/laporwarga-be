import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { defineRelations } from "drizzle-orm";
import { reports, reportStatusEnum } from "./reports.schema.js";
import { users } from "./users.schema.js";

export const reportUpdates = pgTable("report_updates", {
  id: uuid("id").primaryKey().defaultRandom(),

  reportId: uuid("report_id")
    .notNull()
    .references(() => reports.id, { onDelete: "cascade" }),

  adminId: uuid("admin_id")
    .references(() => users.id, { onDelete: "set null" }),

  oldStatus: reportStatusEnum("old_status"),
  newStatus: reportStatusEnum("new_status"),

  note: text("note"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const reportUpdatesRelations = defineRelations({ reports, users, reportUpdates }, (r) => ({
  reportUpdates: {
    report: r.one.reports({
      from: r.reportUpdates.reportId,
      to: r.reports.id,
    }),
    admin: r.one.users({
      from: r.reportUpdates.adminId,
      to: r.users.id,
    }),
  },
  reports: {
    updates: r.many.reportUpdates(),
  },
  users: {
    reportUpdates: r.many.reportUpdates(),
  },
}));

export type ReportUpdatesRecord = typeof reportUpdates.$inferSelect
export type NewReportUpdatesRecord = typeof reportUpdates.$inferInsert