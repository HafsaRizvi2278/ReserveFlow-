import { readFile } from "node:fs/promises";
import pg from "pg";
if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL in .env");
// const client = new pg.Client({ connectionString: process.env.DATABASE_URL });


const connectionString = process.env.DATABASE_URL;
const client = new pg.Client({
  connectionString,
  ssl:
    connectionString && !connectionString.includes("localhost")
      ? { rejectUnauthorized: false }
      : undefined,
});


try {
  await client.connect();
  await client.query("BEGIN");
  await client.query(
    await readFile(
      new URL("../database/001_initial.sql", import.meta.url),
      "utf8",
    ),
  );
  await client.query("COMMIT");
  console.log("Database migration complete.");
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  await client.end();
}
