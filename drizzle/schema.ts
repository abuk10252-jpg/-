import { boolean, index, int, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: varchar("role", { length: 16 }).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const telegramTasks = mysqlTable(
  "telegramTasks",
  {
    id: int("id").autoincrement().primaryKey(),
    ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(),
    messageKey: varchar("messageKey", { length: 160 }).notNull(),
    chatId: varchar("chatId", { length: 64 }).notNull(),
    messageId: int("messageId"),
    title: text("title").notNull(),
    priority: varchar("priority", { length: 16 }).default("عادي").notNull(),
    due: varchar("due", { length: 120 }).default("").notNull(),
    done: boolean("done").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    messageKeyUnique: uniqueIndex("telegramTasks_messageKey_unique").on(table.messageKey),
    ownerIndex: index("telegramTasks_owner_idx").on(table.ownerOpenId),
  }),
);

export type TelegramTask = typeof telegramTasks.$inferSelect;
export type InsertTelegramTask = typeof telegramTasks.$inferInsert;
