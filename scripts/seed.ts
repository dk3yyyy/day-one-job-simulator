/**
 * Seeds the bundled scenarios into SQLite. Idempotent: safe to run on every dev/build.
 *   npm run seed
 */
import { getDb, closeDb, dbFilePath } from "../src/lib/db/client";
import { scenarios } from "../src/lib/db/schema";
import { seedScenarios } from "../src/lib/scenarios";

async function main() {
  const db = getDb();
  const now = new Date().toISOString();
  let inserted = 0;
  for (const def of seedScenarios) {
    const existing = db
      .select({ id: scenarios.id })
      .from(scenarios)
      .all()
      .find((r) => r.id === def.id);
    db.insert(scenarios)
      .values({
        id: def.id,
        slug: def.id,
        title: def.title,
        role: def.role,
        company: def.company.name,
        roleFamily: def.roleFamily,
        origin: def.origin ?? "seed",
        payload: def,
        createdAt: existing ? now : now,
      })
      .onConflictDoUpdate({
        target: scenarios.id,
        set: {
          title: def.title,
          role: def.role,
          company: def.company.name,
          roleFamily: def.roleFamily,
          origin: def.origin ?? "seed",
          payload: def,
        },
      })
      .run();
    if (!existing) inserted += 1;
  }
  console.log(
    `[seed] ${dbFilePath()}: ${seedScenarios.length} scenarios ready (${inserted} inserted)` +
      ` — ${seedScenarios.map((s) => s.id).join(", ")}`,
  );
  closeDb();
}

main().catch((err) => {
  console.error("[seed] failed:", err);
  process.exitCode = 1;
  try {
    closeDb();
  } catch {
    // ignore
  }
});
