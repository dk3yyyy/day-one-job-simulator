import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import type { ScenarioDef, SessionState } from "@/lib/types";

export const scenarios = sqliteTable("scenarios", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  role: text("role").notNull(),
  company: text("company").notNull(),
  roleFamily: text("role_family").notNull(),
  origin: text("origin").notNull().default("seed"),
  payload: text("payload", { mode: "json" }).$type<ScenarioDef>().notNull(),
  createdAt: text("created_at").notNull(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    scenarioId: text("scenario_id")
      .notNull()
      .references(() => scenarios.id),
    state: text("state", { mode: "json" }).$type<SessionState>().notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    completedAt: text("completed_at"),
  },
  (t) => [index("sessions_scenario_idx").on(t.scenarioId)],
);

export type ScenarioRow = typeof scenarios.$inferSelect;
export type SessionRow = typeof sessions.$inferSelect;
