import type { SQLiteAsyncDatabase } from "drizzle-orm/sqlite-core";
import { drizzle as drizzleD1 } from "drizzle-orm/d1";
import { drizzle } from "drizzle-orm/node-sqlite";
import { getRequestEvent } from "@solidjs/web";
import { relations } from "../database/relations";

type DatabaseInterface = SQLiteAsyncDatabase<"async" | "sync", any, typeof relations>;

let dbInstance: DatabaseInterface | null = null;
const dbPath = "file:./data/app.sqlite";

export function db(): DatabaseInterface {
  const event = getRequestEvent();
  if (!event) throw new Error("Missing request event");
  const d1 = event.locals.db;
  if (d1) {
    return drizzleD1(d1, { relations });
  }

  dbInstance ??= drizzle(dbPath, { relations });
  return dbInstance;
}
