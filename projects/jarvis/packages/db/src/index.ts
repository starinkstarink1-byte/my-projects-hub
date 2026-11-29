import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

export function createDatabase(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: "jarvis-api"
  });

  return {
    pool,
    db: drizzle(pool),
    async close() {
      await pool.end();
    }
  };
}
