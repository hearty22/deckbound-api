import "dotenv/config";

import { drizzle } from "drizzle-orm/postgres-js";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema.js";

type Database = PostgresJsDatabase<typeof schema>;

let database: Database | null = null;

export function getDb(): Database {
  if (database) {
    return database;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required");
  }

  const client = postgres(connectionString, {
    max: 1,
    prepare: false,
  });
  database = drizzle(client, { schema });
  return database;
}
