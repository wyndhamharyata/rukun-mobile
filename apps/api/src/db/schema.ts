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
  /** Rukun Plus: when the subscription started, null without one. */
  plusSince: integer("plus_since"),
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
    display: text("display", { enum: ["standard", "simple"] }).notNull(),
    fontSize: integer("font_size").notNull().default(1),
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
    voice: integer("voice", { mode: "boolean" }).notNull().default(false),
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

export const tasks = sqliteTable(
  "tasks",
  {
    id: text("id").primaryKey(),
    familyId: familyId(),
    messageId: text("message_id")
      .notNull()
      .references(() => messages.id),
    roomId: text("room_id")
      .notNull()
      .references(() => rooms.id),
    title: text("title").notNull(),
    assigneeId: text("assignee_id")
      .notNull()
      .references(() => members.id),
    createdBy: text("created_by")
      .notNull()
      .references(() => members.id),
    /** YYYY-MM-DD, the family's local date. */
    dueOn: text("due_on").notNull(),
    notify: integer("notify", { mode: "boolean" }).notNull(),
    /** Rukun Plus: remind the assignee on WhatsApp. */
    whatsapp: integer("whatsapp", { mode: "boolean" }).notNull().default(false),
    /** When the day-before reminder went out (8.2c), so it goes out once. */
    remindedAt: integer("reminded_at"),
    doneAt: integer("done_at"),
    doneBy: text("done_by").references(() => members.id),
    version: integer("version").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("tasks_family_version").on(t.familyId, t.version), index("tasks_message").on(t.messageId)],
);

export const pushTokens = sqliteTable(
  "push_tokens",
  {
    token: text("token").primaryKey(),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id),
    createdAt: createdAt(),
  },
  (t) => [index("push_tokens_member").on(t.memberId)],
);

export const events = sqliteTable(
  "events",
  {
    id: text("id").primaryKey(),
    familyId: familyId(),
    messageId: text("message_id")
      .notNull()
      .references(() => messages.id),
    roomId: text("room_id")
      .notNull()
      .references(() => rooms.id),
    title: text("title").notNull(),
    /** YYYY-MM-DD, the family's local date. */
    startsOn: text("starts_on").notNull(),
    /** HH:MM, or null for an event without a time. */
    startsAt: text("starts_at"),
    place: text("place"),
    createdBy: text("created_by")
      .notNull()
      .references(() => members.id),
    version: integer("version").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("events_family_version").on(t.familyId, t.version)],
);

// A recording the laptop transcriber could not take live. The laptop drains these when it comes back.
export const voiceJobs = sqliteTable("voice_jobs", {
  id: text("id").primaryKey(),
  familyId: familyId(),
  memberId: text("member_id")
    .notNull()
    .references(() => members.id),
  audio: text("audio"),
  text: text("text"),
  createdAt: createdAt(),
});

/** A WhatsApp number Rukun talks to. Business-initiated messages need the number's opt-in. */
export const waNumbers = sqliteTable("wa_numbers", {
  phone: text("phone").primaryKey(),
  optedInAt: integer("opted_in_at"),
  /** Simulation only: the number cannot be reached, so sends fail. */
  unreachable: integer("unreachable", { mode: "boolean" }).notNull().default(false),
});

/** Every WhatsApp message in or out. `taskId` ties a reminder (and its SELESAI button) to its task. */
export const waMessages = sqliteTable(
  "wa_messages",
  {
    id: text("id").primaryKey(),
    phone: text("phone").notNull(),
    direction: text("direction", { enum: ["out", "in"] }).notNull(),
    kind: text("kind", { enum: ["login", "task", "reminder", "reply", "optin"] }).notNull(),
    body: text("body").notNull(),
    taskId: text("task_id").references(() => tasks.id),
    status: text("status", { enum: ["queued", "sent", "failed", "no_optin", "received"] }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("wa_messages_phone_created").on(t.phone, t.createdAt)],
);
