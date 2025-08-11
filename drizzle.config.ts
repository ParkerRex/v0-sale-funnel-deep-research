import fs from "node:fs";
import path from "node:path";
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Load .env.local if present, else fall back to default .env
try {
  if (fs.existsSync(path.resolve(process.cwd(), ".env.local"))) {
    config({ path: ".env.local" });
  } else {
    config();
  }
} catch {}

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    // biome-ignore lint: Forbidden non-null assertion.
    url: process.env.POSTGRES_URL!,
  },
});
