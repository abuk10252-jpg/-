import { boolean, index, int, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(), openId: varchar("openId", { length: 64 }).notNull().unique(), name: text("name"), email: varchar("email", { length: 320 }), loginMethod: varchar("loginMethod", { length: 64 }), role: varchar("role", { length: 16 }).default("user").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(), lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const telegramSources = mysqlTable("telegramSources", { id: int("id").autoincrement().primaryKey(), ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(), chatId: varchar("chatId", { length: 64 }).notNull(), title: varchar("title", { length: 255 }).notNull(), type: varchar("type", { length: 20 }).notNull(), enabled: boolean("enabled").default(true).notNull(), keywords: text("keywords"), includeFiles: boolean("includeFiles").default(true).notNull(), includeMessages: boolean("includeMessages").default(true).notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull() }, (table) => ({ ownerChatUnique: uniqueIndex("telegramSources_owner_chat_unique").on(table.ownerOpenId, table.chatId), ownerIndex: index("telegramSources_owner_idx").on(table.ownerOpenId) }));
export type TelegramSource = typeof telegramSources.$inferSelect;
export type InsertTelegramSource = typeof telegramSources.$inferInsert;

export const telegramTasks = mysqlTable("telegramTasks", { id: int("id").autoincrement().primaryKey(), ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(), messageKey: varchar("messageKey", { length: 160 }).notNull(), chatId: varchar("chatId", { length: 64 }).notNull(), messageId: int("messageId"), source: varchar("source", { length: 16 }).default("تيليجرام").notNull(), title: text("title").notNull(), priority: varchar("priority", { length: 16 }).default("عادي").notNull(), due: varchar("due", { length: 120 }).default("").notNull(), done: boolean("done").default(false).notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull() }, (table) => ({ messageKeyUnique: uniqueIndex("telegramTasks_messageKey_unique").on(table.messageKey), ownerIndex: index("telegramTasks_owner_idx").on(table.ownerOpenId) }));
export type TelegramTask = typeof telegramTasks.$inferSelect;
export type InsertTelegramTask = typeof telegramTasks.$inferInsert;

export const studyDocuments = mysqlTable("studyDocuments", { id: int("id").autoincrement().primaryKey(), ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(), externalId: varchar("externalId", { length: 180 }).notNull(), source: varchar("source", { length: 16 }).notNull(), name: varchar("name", { length: 255 }).notNull(), mimeType: varchar("mimeType", { length: 120 }).default("application/pdf").notNull(), storageUrl: text("storageUrl"), pagesRead: int("pagesRead").default(0).notNull(), totalPages: int("totalPages").default(0).notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull() }, (table) => ({ externalUnique: uniqueIndex("studyDocuments_external_unique").on(table.ownerOpenId, table.externalId), ownerIndex: index("studyDocuments_owner_idx").on(table.ownerOpenId) }));
export type StudyDocument = typeof studyDocuments.$inferSelect;
export type InsertStudyDocument = typeof studyDocuments.$inferInsert;

export const telegramAccounts = mysqlTable("telegramAccounts", { id: int("id").autoincrement().primaryKey(), ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(), phoneNumber: varchar("phoneNumber", { length: 32 }).notNull(), displayName: varchar("displayName", { length: 255 }), sessionCiphertext: text("sessionCiphertext").notNull(), connected: boolean("connected").default(true).notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull() }, (table) => ({ ownerUnique: uniqueIndex("telegramAccounts_owner_unique").on(table.ownerOpenId) }));
export type TelegramAccount = typeof telegramAccounts.$inferSelect;
export type InsertTelegramAccount = typeof telegramAccounts.$inferInsert;
