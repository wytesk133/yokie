import { blob, integer, primaryKey, snakeCase, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const users = snakeCase.table("users", {
  uuid: blob({ mode: "buffer" }).$type<Uint8Array>().primaryKey().notNull(),
  name: text().notNull(),
  isAdmin: integer({ mode: "boolean" }).notNull().default(false),
  createdAt: integer({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
  updatedAt: integer({ mode: "timestamp_ms" })
    .notNull()
    .$onUpdate(() => sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
});

export const userCredentials = snakeCase.table(
  "user_credentials",
  {
    userId: blob({ mode: "buffer" })
      .$type<Uint8Array>()
      .notNull()
      .references(() => users.uuid, { onDelete: "cascade" }),
    credentialId: blob({ mode: "buffer" }).$type<Uint8Array>().notNull(),
    type: text({ enum: ["es256"] }).notNull(),
    payload: blob({ mode: "buffer" }).$type<Uint8Array>().notNull(),
    createdAt: integer({ mode: "timestamp_ms" })
      .notNull()
      .default(sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
  },
  (table) => [primaryKey({ columns: [table.userId, table.credentialId] })],
);

export const userAuthChallenges = snakeCase.table("user_auth_challenges", {
  challenge: blob({ mode: "buffer" }).$type<Uint8Array>().primaryKey().notNull(),
  userId: blob({ mode: "buffer" })
    .$type<Uint8Array>()
    .references(() => users.uuid, { onDelete: "cascade" }),
  createdAt: integer({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
});
