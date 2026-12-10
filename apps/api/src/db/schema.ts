import { sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

const nowMs = sql`(cast(unixepoch('subsecond') * 1000 as integer))`;
const createdAt = () => integer("created_at").notNull().default(nowMs);

export const families = sqliteTable("families", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  inviteCode: text("invite_code").notNull().unique(),
  version: integer("version").notNull().default(1),
  createdAt: createdAt(),
});

const familyId = () =>
  text("family_id")
    .notNull()
    .references(() => families.id);

export const members = sqliteTable(
  "members",
  {
    id: text("id").primaryKey(),
    familyId: familyId(),
    userId: text("user_id")
      .unique()
      .references(() => user.id),
    name: text("name").notNull(),
    initials: text("initials").notNull(),
    color: integer("color").notNull(),
    role: text("role", { enum: ["admin", "member"] }).notNull(),
    display: text("display", { enum: ["standar", "sederhana"] }).notNull(),
    noApp: integer("no_app", { mode: "boolean" }).notNull().default(false),
    whatsapp: text("whatsapp"),
    version: integer("version").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("members_family_version").on(t.familyId, t.version)],
);

export const rooms = sqliteTable(
  "rooms",
  {
    id: text("id").primaryKey(),
    familyId: familyId(),
    name: text("name").notNull(),
    color: integer("color").notNull(),
    version: integer("version").notNull(),
    createdAt: createdAt(),
  },
  (t) => [unique("rooms_family_name").on(t.familyId, t.name), index("rooms_family_version").on(t.familyId, t.version)],
);

export const messages = sqliteTable(
  "messages",
  {
    id: text("id").primaryKey(),
    familyId: familyId(),
    roomId: text("room_id")
      .notNull()
      .references(() => rooms.id),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id),
    body: text("body").notNull(),
    version: integer("version").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("messages_family_version").on(t.familyId, t.version),
    index("messages_room_created").on(t.roomId, t.createdAt),
  ],
);

export const roomReads = sqliteTable(
  "room_reads",
  {
    familyId: familyId(),
    roomId: text("room_id")
      .notNull()
      .references(() => rooms.id),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id),
    readAt: integer("read_at").notNull(),
    version: integer("version").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.roomId, t.memberId] }),
    index("room_reads_family_version").on(t.familyId, t.version),
  ],
);
