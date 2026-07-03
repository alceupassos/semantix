import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// .env loads first, .env.local overrides — same precedence Next.js itself uses.
config({ path: ".env" });
config({ path: ".env.local", override: true });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required (see .env.example)");
}

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["semantix"],
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
