import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "./client";
import { scenarios, sessions, type ScenarioRow, type SessionRow } from "./schema";
import type { RoleFamily, ScenarioDef, SessionState } from "@/lib/types";

export interface ScenarioCard {
  id: string;
  title: string;
  role: string;
  company: string;
  oneLiner: string;
  industry: string;
  roleFamily: RoleFamily;
  isReal: boolean;
  origin: string;
}

export function listScenarioCards(): ScenarioCard[] {
  const rows = getDb()
    .select()
    .from(scenarios)
    .orderBy(asc(scenarios.createdAt), asc(scenarios.id))
    .all();
  return rows.map((row) => {
    const p = row.payload;
    return {
      id: row.id,
      title: row.title,
      role: row.role,
      company: row.company,
      oneLiner: p.company.oneLiner,
      industry: p.company.industry,
      roleFamily: row.roleFamily as RoleFamily,
      isReal: p.company.isReal,
      origin: row.origin,
    };
  });
}

export function getScenario(id: string): ScenarioDef | null {
  const row = getDb().select().from(scenarios).where(eq(scenarios.id, id)).get();
  return row ? (row.payload as ScenarioDef) : null;
}

export function getScenarioRow(id: string): ScenarioRow | null {
  return getDb().select().from(scenarios).where(eq(scenarios.id, id)).get() ?? null;
}

/** Idempotent upsert; returns true when the row is new. */
export function upsertScenario(def: ScenarioDef): boolean {
  const db = getDb();
  const existing = db.select({ id: scenarios.id }).from(scenarios).where(eq(scenarios.id, def.id)).get();
  const now = new Date().toISOString();
  const row = {
    id: def.id,
    slug: def.id,
    title: def.title,
    role: def.role,
    company: def.company.name,
    roleFamily: def.roleFamily,
    origin: def.origin ?? "seed",
    payload: def,
    createdAt: existing ? now : now,
  };
  db.insert(scenarios)
    .values(row)
    .onConflictDoUpdate({
      target: scenarios.id,
      set: {
        title: row.title,
        role: row.role,
        company: row.company,
        roleFamily: row.roleFamily,
        origin: row.origin,
        payload: row.payload,
      },
    })
    .run();
  return !existing;
}

export function insertSession(state: SessionState): SessionState {
  const now = new Date().toISOString();
  getDb()
    .insert(sessions)
    .values({
      id: state.sessionId,
      scenarioId: state.scenarioId,
      state,
      createdAt: state.startedAt ?? now,
      updatedAt: now,
      completedAt: state.finished ? (state.finishedAt ?? now) : null,
    })
    .run();
  return state;
}

export function getSession(id: string): { row: SessionRow; state: SessionState } | null {
  const row = getDb().select().from(sessions).where(eq(sessions.id, id)).get();
  if (!row) return null;
  return { row, state: row.state as SessionState };
}

export function saveSession(state: SessionState): void {
  const now = new Date().toISOString();
  getDb()
    .update(sessions)
    .set({
      state,
      updatedAt: now,
      completedAt: state.finished ? (state.finishedAt ?? now) : null,
    })
    .where(eq(sessions.id, state.sessionId))
    .run();
}

export function recentSessions(limit = 10): SessionRow[] {
  return getDb().select().from(sessions).orderBy(desc(sessions.createdAt)).limit(limit).all();
}
