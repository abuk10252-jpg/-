import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto";
import { Api, TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { createTelegramTask, getTelegramAccount, getTelegramSources, upsertStudyDocument, upsertTelegramAccount, upsertTelegramSource } from "./db";
import { storagePut } from "./storage";
import { ENV } from "./_core/env";

type PendingLogin = { client: TelegramClient; phoneNumber: string; phoneCodeHash: string; ownerOpenId: string; expiresAt: number };
type SourceInput = { chatId: string; title: string; type: string; enabled: boolean; keywords: string; includeFiles: boolean; includeMessages: boolean };
const pendingLogins = new Map<string, PendingLogin>();
const apiCredentials = () => ({ apiId: Number(ENV.telegramApiId), apiHash: ENV.telegramApiHash });
const encryptionKey = () => createHash("sha256").update(ENV.cookieSecret || ENV.telegramApiHash || "wasel-telegram-session").digest();

export function encryptSession(session: string) { const iv = randomBytes(12); const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv); const encrypted = Buffer.concat([cipher.update(session, "utf8"), cipher.final()]); return `${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${encrypted.toString("base64url")}`; }
export function decryptSession(value: string) { const [ivText, tagText, dataText] = value.split("."); if (!ivText || !tagText || !dataText) throw new Error("Invalid Telegram session"); const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivText, "base64url")); decipher.setAuthTag(Buffer.from(tagText, "base64url")); return Buffer.concat([decipher.update(Buffer.from(dataText, "base64url")), decipher.final()]).toString("utf8"); }
function ensureApiCredentials() { const credentials = apiCredentials(); if (!Number.isInteger(credentials.apiId) || !credentials.apiId || !credentials.apiHash) throw new Error("Telegram client credentials are not configured"); }
function cleanupPending() { const now = Date.now(); for (const [id, pending] of pendingLogins) if (pending.expiresAt < now) { void pending.client.disconnect(); pendingLogins.delete(id); } }
function displayName(user: unknown) { const identity = user as { firstName?: string; lastName?: string }; return [identity.firstName, identity.lastName].filter(Boolean).join(" ") || undefined; }
function sessionOf(client: TelegramClient) { return (client.session as StringSession).save(); }

export async function getTelegramAccountStatus(ownerOpenId: string) { const account = await getTelegramAccount(ownerOpenId); return account ? { connected: Boolean(account.connected), phoneNumber: account.phoneNumber, displayName: account.displayName } : { connected: false, phoneNumber: "", displayName: "" }; }
export async function beginTelegramLogin(ownerOpenId: string, phoneNumber: string) { ensureApiCredentials(); cleanupPending(); const client = new TelegramClient(new StringSession(""), apiCredentials().apiId, apiCredentials().apiHash, { connectionRetries: 2 }); await client.connect(); const sent = await client.sendCode(apiCredentials(), phoneNumber.trim(), false); const requestId = randomUUID(); pendingLogins.set(requestId, { client, phoneNumber: phoneNumber.trim(), phoneCodeHash: sent.phoneCodeHash, ownerOpenId, expiresAt: Date.now() + 10 * 60 * 1000 }); return { requestId, isCodeViaApp: sent.isCodeViaApp }; }
export async function verifyTelegramCode(requestId: string, code: string) { cleanupPending(); const pending = pendingLogins.get(requestId); if (!pending) throw new Error("Login request expired; start again"); try { const user = await pending.client.invoke(new Api.auth.SignIn({ phoneNumber: pending.phoneNumber, phoneCodeHash: pending.phoneCodeHash, phoneCode: code.trim() })); const session = sessionOf(pending.client); const name = displayName(user); await upsertTelegramAccount({ ownerOpenId: pending.ownerOpenId, phoneNumber: pending.phoneNumber, displayName: name, sessionCiphertext: encryptSession(session), connected: true }); await pending.client.disconnect(); pendingLogins.delete(requestId); return { connected: true, needsPassword: false, displayName: name }; } catch (error) { if (error instanceof Error && /SESSION_PASSWORD_NEEDED/i.test(error.message)) return { connected: false, needsPassword: true }; throw error; } }
export async function verifyTelegramPassword(requestId: string, password: string) { cleanupPending(); const pending = pendingLogins.get(requestId); if (!pending) throw new Error("Login request expired; start again"); const user = await pending.client.signInWithPassword(apiCredentials(), { password: async () => password, onError: () => {} }); const session = sessionOf(pending.client); const name = displayName(user); await upsertTelegramAccount({ ownerOpenId: pending.ownerOpenId, phoneNumber: pending.phoneNumber, displayName: name, sessionCiphertext: encryptSession(session), connected: true }); await pending.client.disconnect(); pendingLogins.delete(requestId); return { connected: true, needsPassword: false, displayName: name }; }

export async function withTelegramClient<T>(ownerOpenId: string, callback: (client: TelegramClient) => Promise<T>) { ensureApiCredentials(); const account = await getTelegramAccount(ownerOpenId); if (!account?.connected) throw new Error("Telegram account is not connected"); const client = new TelegramClient(new StringSession(decryptSession(account.sessionCiphertext)), apiCredentials().apiId, apiCredentials().apiHash, { connectionRetries: 2 }); await client.connect(); try { if (!(await client.checkAuthorization())) throw new Error("Telegram session expired; connect again"); return await callback(client); } finally { await client.disconnect(); } }
export async function getTelegramDialogs(ownerOpenId: string) { return withTelegramClient(ownerOpenId, async (client) => { const dialogs = await client.getDialogs({ limit: 500 }); return dialogs.map((dialog) => ({ chatId: dialog.id?.toString() ?? "", title: dialog.title ?? dialog.name ?? "بدون اسم", type: dialog.isChannel ? "channel" : dialog.isGroup ? "group" : dialog.isUser ? "private" : "other" })).filter((dialog) => dialog.chatId && dialog.type !== "other"); }); }
export async function saveTelegramSourceSelection(ownerOpenId: string, sources: SourceInput[]) { for (const source of sources) await upsertTelegramSource({ ownerOpenId, chatId: source.chatId, title: source.title, type: source.type, enabled: source.enabled, keywords: source.keywords, includeFiles: source.includeFiles, includeMessages: source.includeMessages }); return getTelegramSources(ownerOpenId); }

function matchesKeywords(text: string, keywords: string | null) { const list = (keywords ?? "").split(/[,،\n]/).map((item) => item.trim().toLocaleLowerCase()).filter(Boolean); return list.length === 0 || list.some((keyword) => text.toLocaleLowerCase().includes(keyword)); }
function messagePriority(text: string): "عاجل" | "مهم" | "عادي" { return /#?(عاجل|urgent)/i.test(text) ? "عاجل" : /#?(مهم|important)/i.test(text) ? "مهم" : "عادي"; }
function messageDue(text: string) { return text.match(/(?:موعد|due)\s*:\s*(.{1,120})$/i)?.[1]?.trim() ?? ""; }
function fileName(message: { document?: { attributes?: unknown[] }; id?: number }, chatId: string) { const attributes = (message.document?.attributes ?? []) as Array<{ fileName?: string }>; const attribute = attributes.find((item) => item.fileName); return attribute?.fileName ?? `telegram-${chatId}-${message.id ?? "file"}.pdf`; }

export async function syncTelegramSources(ownerOpenId: string) {
  const sources = (await getTelegramSources(ownerOpenId)).filter((source) => source.enabled);
  if (!sources.length) return { sources: 0, messages: 0, files: 0, tasks: 0 };
  return withTelegramClient(ownerOpenId, async (client) => {
    const dialogs = await client.getDialogs({ limit: 500 });
    const byId = new Map(dialogs.map((dialog) => [dialog.id?.toString() ?? "", dialog]));
    let messages = 0; let files = 0; let tasks = 0;
    for (const source of sources) {
      const dialog = byId.get(source.chatId); if (!dialog) continue;
      const entity = dialog.entity ?? dialog.inputEntity; if (!entity) continue;
      for await (const message of client.iterMessages(entity, { limit: 40 })) {
        const text = (message.text ?? "").trim(); const hasDocument = Boolean(message.document);
        if (!matchesKeywords(text, source.keywords) && !(hasDocument && (source.keywords ?? "") === "")) continue;
        messages += 1;
        if (hasDocument && source.includeFiles) {
          const mimeType = message.document?.mimeType ?? "application/pdf";
          const name = fileName(message, source.chatId);
          const media = await message.downloadMedia({});
          let storageUrl: string | undefined;
          if (Buffer.isBuffer(media) && media.length <= 25 * 1024 * 1024 && ENV.forgeApiUrl && ENV.forgeApiKey) storageUrl = (await storagePut(`telegram/${source.chatId}/${message.id}-${name}`, media, mimeType)).url;
          await upsertStudyDocument({ ownerOpenId, externalId: `telegram:${source.chatId}:${message.id}`, source: "تيليجرام", name, mimeType, storageUrl, pagesRead: 0, totalPages: 0 });
          files += 1;
          await createTelegramTask({ ownerOpenId, messageKey: `telegram-file:${source.chatId}:${message.id}`, chatId: source.chatId, messageId: message.id, source: "تيليجرام", title: `قراءة ملف: ${name}`, priority: "مهم", due: "", done: false });
          tasks += 1;
        }
        if (source.includeMessages && text) { await createTelegramTask({ ownerOpenId, messageKey: `telegram-message:${source.chatId}:${message.id}`, chatId: source.chatId, messageId: message.id, source: "تيليجرام", title: text.slice(0, 500), priority: messagePriority(text), due: messageDue(text), done: false }); tasks += 1; }
      }
    }
    return { sources: sources.length, messages, files, tasks };
  });
}
