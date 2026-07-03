import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required (see .env.example)");
}

const client = postgres(process.env.DATABASE_URL, {
  max: 10,
  // The 'semantix' schema is created by the first migration; this just makes
  // it the default search path for connections made through this client.
  connection: { search_path: "semantix,public" },
});

export const db = drizzle(client, { schema });
