import { EVENT_TYPES } from "../types/event";
import { blob, integer, primaryKey, snakeCase, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const users = snakeCase.table("users", {
  id: integer().primaryKey({ autoIncrement: true }).notNull(),
  uuid: blob({ mode: "buffer" }).$type<Uint8Array>().notNull().unique(),
  name: text().notNull(),
  isAdmin: integer({ mode: "boolean" }).notNull().default(false),
  createdAt: integer()
    .notNull()
    .default(sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
  updatedAt: integer()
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
    createdAt: integer()
      .notNull()
      .default(sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
  },
  (table) => [primaryKey({ columns: [table.userId, table.credentialId] })],
);

export const userAuthChallenges = snakeCase.table("user_auth_challenges", {
  challenge: blob({ mode: "buffer" }).$type<Uint8Array>().primaryKey().notNull(),
  userUuid: blob({ mode: "buffer" }).$type<Uint8Array>(),
  createdAt: integer()
    .notNull()
    .default(sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
});

export const events = snakeCase.table("events", {
  id: integer().primaryKey({ autoIncrement: true }).notNull(),
  name: text().notNull(),
  type: text({ enum: EVENT_TYPES }).notNull(),
  organizerId: integer()
    .notNull()
    .references(() => users.id),
  startTime: integer().notNull(),
  endTime: integer().notNull(),
  location: text().notNull(),
  link: text().notNull(),
  price: integer().notNull(),
  capacity: integer().notNull(),
  description: text().notNull(),
  isCanceled: integer({ mode: "boolean" }).notNull().default(false),
  createdAt: integer()
    .notNull()
    .default(sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
  updatedAt: integer()
    .notNull()
    .$onUpdate(() => sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
});

export const eventAttendance = snakeCase.table("event_attendance", {
  id: integer().primaryKey({ autoIncrement: true }).notNull(),
  eventId: integer()
    .notNull()
    .references(() => events.id),
  userId: integer()
    .notNull()
    .references(() => users.id),
  isBooked: integer({ mode: "boolean" }).notNull(),
  isPaid: integer({ mode: "boolean" }).notNull(),
  createdAt: integer()
    .notNull()
    .default(sql`(CAST(unixepoch('now', 'subsec') * 1000 AS INTEGER))`),
});
