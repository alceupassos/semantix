/**
 * One-off helper to add/update a single admin user without re-running the
 * full seed (which would duplicate the mock PMI data rows since only
 * `users`/`agents` have onConflictDoNothing).
 *
 * Usage: node --env-file=.env --env-file=.env.local --import tsx scripts/add-user.ts <email> <password> <name> <role>
 */
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { users } from "../src/lib/db/schema";

async function main() {
  const [email, password, name, role] = process.argv.slice(2);
  if (!email || !password || !name || !role) {
    console.error("Usage: add-user.ts <email> <password> <name> <admin|area_lead|board>");
    process.exit(1);
  }
  const passwordHash = await hash(password, 12);
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    await db
      .update(users)
      .set({ passwordHash, name, role: role as "admin" | "area_lead" | "board", updatedAt: new Date() })
      .where(eq(users.email, email));
    console.log("updated user:", email);
  } else {
    await db.insert(users).values({ email, passwordHash, name, role: role as "admin" | "area_lead" | "board" });
    console.log("created user:", email);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error("FAILED", err);
  process.exit(1);
});
