import fs from "node:fs";
import path from "node:path";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

// Load env from .env.local if present, else fall back to default .env
try {
  if (fs.existsSync(path.resolve(process.cwd(), ".env.local"))) {
    config({ path: ".env.local" });
  } else {
    config();
  }
} catch {
  // no-op; rely on process env
}

const runMigrate = async () => {
  if (!process.env.POSTGRES_URL) {
    throw new Error("POSTGRES_URL is not defined");
  }

  const connection = postgres(process.env.POSTGRES_URL, { max: 1 });
  const db = drizzle(connection);

  console.log("⏳ Running migrations...");

  const start = Date.now();

  const migrationsFolder = path.resolve(process.cwd(), "lib/db/migrations");
  const metaJournal = path.join(migrationsFolder, "meta", "_journal.json");

  if (!fs.existsSync(metaJournal)) {
    console.warn(
      "⚠️  Drizzle meta/_journal.json not found; skipping migrations. If this is first deploy, run 'pnpm drizzle-kit generate' locally and commit SQL migrations.",
    );
  } else {
    await migrate(db, { migrationsFolder });
  }
  const end = Date.now();

  console.log("✅ Migrations completed in", end - start, "ms");
  process.exit(0);
};

runMigrate().catch((err) => {
  console.error("❌ Migration failed");
  console.error(err);
  process.exit(1);
});
