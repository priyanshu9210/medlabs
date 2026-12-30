import { DatabaseSync } from "node:sqlite";
import fs from "node:fs/promises";
export async function applyMigrations(
  db,
  names = [
    "0000_synthetic_requests",
    "0001_symptom_requests",
    "0002_demo_workflow",
    "0003_disclosure",
  ],
) {
  for (const name of names)
    db.exec(
      await fs.readFile(
        new URL(`../drizzle/${name}.sql`, import.meta.url),
        "utf8",
      ),
    );
}
export function d1Adapter(db) {
  return {
    DB: {
      prepare(sql) {
        const stmt = db.prepare(sql);
        return {
          bind(...args) {
            return {
              all() {
                return { results: stmt.all(...args) };
              },
              first() {
                return stmt.get(...args) ?? null;
              },
              run() {
                return { meta: stmt.run(...args) };
              },
            };
          },
        };
      },
      batch(statements) {
        db.exec("BEGIN");
        try {
          const results = statements.map((s) => s.run());
          db.exec("COMMIT");
          return results;
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
      },
    },
  };
}
export async function localDatabase() {
  const db = new DatabaseSync(":memory:");
  await applyMigrations(db);
  db.exec(
    await fs.readFile(new URL("./fixtures.sql", import.meta.url), "utf8"),
  );
  return d1Adapter(db);
}
