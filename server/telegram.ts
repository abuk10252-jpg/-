import { createHash } from "node:crypto";
import type { Express, Request, Response } from "express";
import { createTelegramTask, disconnectTelegramAccount, upsertTelegramSource } from "./db";
import { ENV } from "./_core/env";

type TelegramMessage = { message_id: number; text?: string; caption?: string; chat: { id: number; type: string; title?: string; username?: string; first_name?: string } };
type TelegramUpdate = { update_id: number; message?: TelegramMessage; channel_post?: TelegramMessage; edited_channel_post?: TelegramMessage };
export type ParsedTelegramTask = { messageKey: string; chatId: string; messageId: number; title: string; priority: "عاجل" | "مهم" | "عادي"; due: string; sourceType: string; sourceTitle: string };

export function getTelegramWebhookSecret() { return ENV.telegramBotToken ? createHash("sha256").update(`${ENV.telegramBotToken}:wasel-webhook`).digest("hex") : ""; }
function getUpdateMessage(update: TelegramUpdate) { return update.message ?? update.channel_post ?? update.edited_channel_post; }
export function parseTelegramTask(update: TelegramUpdate): ParsedTelegramTask | null {
  const message = getUpdateMessage(update); const rawText = (message?.text ?? message?.caption)?.trim();
  if (!message || !rawText || !["private", "group", "supergroup", "channel"].includes(message.chat.type)) return null;
  if (/^\/(start|help)(?:@\w+)?$/i.test(rawText)) return null;
  const title = rawText.replace(/^\/(task|مهمة)(?:@\w+)?\s*/i, "").trim().slice(0, 500);
  if (!title) return null;
  const priority = /#?(عاجل|urgent)/i.test(rawText) ? "عاجل" : /#?(مهم|important)/i.test(rawText) ? "مهم" : "عادي";
  const due = rawText.match(/(?:موعد|due)\s*:\s*(.{1,120})$/i)?.[1]?.trim() ?? "";
  return { messageKey: `${message.chat.id}:${message.message_id}`, chatId: String(message.chat.id), messageId: message.message_id, title, priority, due, sourceType: message.chat.type, sourceTitle: message.chat.title ?? (message.chat.username ? `@${message.chat.username}` : message.chat.first_name ?? String(message.chat.id)) };
}
async function telegramApi<T>(method: string, body: Record<string, unknown>): Promise<T> { if (!ENV.telegramBotToken) throw new Error("TELEGRAM_BOT_TOKEN is not configured"); const response = await fetch(`https://api.telegram.org/bot${ENV.telegramBotToken}/${method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const payload = await response.json() as { ok: boolean; result?: T; description?: string }; if (!response.ok || !payload.ok) throw new Error(payload.description ?? `Telegram ${method} failed`); return payload.result as T; }
export function setTelegramWebhook(url: string) { return telegramApi<boolean>("setWebhook", { url, secret_token: getTelegramWebhookSecret(), allowed_updates: ["message", "channel_post", "edited_channel_post"], drop_pending_updates: false, max_connections: 10 }); }
export function getTelegramBotInfo() { return telegramApi<{ id: number; is_bot: boolean; username?: string }>("getMe", {}); }
async function sendTelegramMessage(chatId: string, text: string) { return telegramApi("sendMessage", { chat_id: chatId, text }); }
function isValidTelegramSecret(value: string | undefined) { const expected = getTelegramWebhookSecret(); return Boolean(expected && value && value.length === expected.length && value === expected); }
async function handleTelegramWebhook(req: Request, res: Response) {
  if (!isValidTelegramSecret(req.header("X-Telegram-Bot-Api-Secret-Token"))) { res.status(401).json({ ok: false }); return; }
  const update = req.body as TelegramUpdate; const message = getUpdateMessage(update);
  if (message?.text && /^\/(start|help)(?:@\w+)?$/i.test(message.text.trim())) { if (message.chat.type === "private") await sendTelegramMessage(String(message.chat.id), "أرسل المهمة مباشرة. مثال: اقرأ الفصل 2 #مهم موعد: غداً 10 صباحاً\nولفصل حساب معين أرسل /disconnect"); res.status(200).json({ ok: true, action: "help" }); return; }
  if (message?.text && /^\/disconnect(?:@\w+)?$/i.test(message.text.trim())) { if (message.chat.type === "private") { await disconnectTelegramAccount(ENV.ownerOpenId); await sendTelegramMessage(String(message.chat.id), "تم فصل حساب Telegram عن معين وحذف جلسة الربط. يمكنك إعادة الربط من التطبيق في أي وقت."); } res.status(200).json({ ok: true, action: "disconnected" }); return; }
  const parsed = parseTelegramTask(update); if (!parsed) { res.status(200).json({ ok: true, action: "ignored" }); return; }
  const source = await upsertTelegramSource({ ownerOpenId: ENV.ownerOpenId, chatId: parsed.chatId, title: parsed.sourceTitle, type: parsed.sourceType, enabled: true });
  if (source && source.enabled === false) { res.status(200).json({ ok: true, action: "disabled_source" }); return; }
  const task = await createTelegramTask({ ownerOpenId: ENV.ownerOpenId, messageKey: parsed.messageKey, chatId: parsed.chatId, messageId: parsed.messageId, title: parsed.title, priority: parsed.priority, due: parsed.due, done: false });
  if (message?.chat.type === "private") await sendTelegramMessage(parsed.chatId, `تمت إضافة المهمة إلى معين: ${task?.title ?? parsed.title}`);
  res.status(200).json({ ok: true, action: "created", source: parsed.sourceTitle });
}
export function registerTelegramRoutes(app: Express) { app.post("/api/telegram/webhook", (req, res) => { handleTelegramWebhook(req, res).catch((error) => { console.error("[Telegram] webhook failed:", error instanceof Error ? error.message : "unknown error"); res.status(200).json({ ok: false }); }); }); }
