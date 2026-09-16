import { desc, eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertStudyDocument, InsertTelegramAccount, InsertTelegramSource, InsertTelegramTask, InsertUser, StudyDocument, TelegramAccount, TelegramSource, studyDocuments, telegramAccounts, telegramSources, telegramTasks, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); } catch (error) { console.warn("[Database] Failed to connect:", error); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) { const normalized = user[field] ?? null; values[field] = normalized; updateSet[field] = normalized; }
  }
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (!Object.keys(updateSet).length) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) { const db = await getDb(); if (!db) return undefined; const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1); return result[0]; }

export async function upsertTelegramSource(source: InsertTelegramSource) {
  const db = await getDb();
  if (!db) return { enabled: true } as TelegramSource;
  await db.insert(telegramSources).values(source).onDuplicateKeyUpdate({ set: { title: source.title, type: source.type, enabled: source.enabled, keywords: source.keywords, includeFiles: source.includeFiles, includeMessages: source.includeMessages } });
  const result = await db.select().from(telegramSources).where(and(eq(telegramSources.ownerOpenId, source.ownerOpenId), eq(telegramSources.chatId, source.chatId))).limit(1);
  return result[0];
}
export async function getTelegramSources(ownerOpenId: string) { const db = await getDb(); if (!db) return []; return db.select().from(telegramSources).where(eq(telegramSources.ownerOpenId, ownerOpenId)).orderBy(desc(telegramSources.updatedAt)); }
export async function toggleTelegramSource(ownerOpenId: string, id: number) { const db = await getDb(); if (!db) return undefined; const current = await db.select().from(telegramSources).where(eq(telegramSources.id, id)).limit(1); if (!current[0] || current[0].ownerOpenId !== ownerOpenId) return undefined; await db.update(telegramSources).set({ enabled: !current[0].enabled }).where(eq(telegramSources.id, id)); return (await db.select().from(telegramSources).where(eq(telegramSources.id, id)).limit(1))[0]; }

export async function createTelegramTask(task: InsertTelegramTask) { const db = await getDb(); if (!db) throw new Error("Database is not available"); await db.insert(telegramTasks).values(task).onDuplicateKeyUpdate({ set: { messageKey: task.messageKey } }); return (await db.select().from(telegramTasks).where(eq(telegramTasks.messageKey, task.messageKey)).limit(1))[0]; }
export async function getTelegramTasksForUser(ownerOpenId: string) { const db = await getDb(); if (!db) return []; return db.select().from(telegramTasks).where(eq(telegramTasks.ownerOpenId, ownerOpenId)).orderBy(desc(telegramTasks.createdAt)); }
export async function toggleTelegramTask(ownerOpenId: string, id: number) { const db = await getDb(); if (!db) throw new Error("Database is not available"); const current = await db.select().from(telegramTasks).where(eq(telegramTasks.id, id)).limit(1); if (!current[0] || current[0].ownerOpenId !== ownerOpenId) return undefined; await db.update(telegramTasks).set({ done: !current[0].done }).where(eq(telegramTasks.id, id)); return (await db.select().from(telegramTasks).where(eq(telegramTasks.id, id)).limit(1))[0]; }

export async function upsertStudyDocument(document: InsertStudyDocument) {
  const db = await getDb();
  if (!db) return document as StudyDocument;
  await db.insert(studyDocuments).values(document).onDuplicateKeyUpdate({ set: { name: document.name, mimeType: document.mimeType, storageUrl: document.storageUrl } });
  return (await db.select().from(studyDocuments).where(and(eq(studyDocuments.ownerOpenId, document.ownerOpenId), eq(studyDocuments.externalId, document.externalId))).limit(1))[0];
}
export async function getStudyDocumentsForUser(ownerOpenId: string) { const db = await getDb(); if (!db) return []; return db.select().from(studyDocuments).where(eq(studyDocuments.ownerOpenId, ownerOpenId)).orderBy(desc(studyDocuments.createdAt)); }
export async function updateStudyDocumentProgress(ownerOpenId: string, id: number, pagesRead: number) { const db = await getDb(); if (!db) return undefined; await db.update(studyDocuments).set({ pagesRead: Math.max(0, pagesRead) }).where(and(eq(studyDocuments.id, id), eq(studyDocuments.ownerOpenId, ownerOpenId))); return (await db.select().from(studyDocuments).where(eq(studyDocuments.id, id)).limit(1))[0]; }

export async function getTelegramAccount(ownerOpenId: string) { const db = await getDb(); if (!db) return undefined; return (await db.select().from(telegramAccounts).where(eq(telegramAccounts.ownerOpenId, ownerOpenId)).limit(1))[0]; }
export async function upsertTelegramAccount(account: InsertTelegramAccount) { const db = await getDb(); if (!db) return account as TelegramAccount; await db.insert(telegramAccounts).values(account).onDuplicateKeyUpdate({ set: { phoneNumber: account.phoneNumber, displayName: account.displayName, sessionCiphertext: account.sessionCiphertext, connected: account.connected } }); return getTelegramAccount(account.ownerOpenId); }
export async function disconnectTelegramAccount(ownerOpenId: string) { const db = await getDb(); if (!db) return false; await db.update(telegramAccounts).set({ connected: false, sessionCiphertext: "" }).where(eq(telegramAccounts.ownerOpenId, ownerOpenId)); return true; }
