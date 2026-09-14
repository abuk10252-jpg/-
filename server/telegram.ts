import { createHash } from "node:crypto";
import type { Express, Request, Response } from "express";
import { createTelegramTask } from "./db";
import { ENV } from "./_core/env";

type TelegramMessage = {
  message_id: number;
  text?: string;
  chat: { id: number; type: string; first_name?: string; username?: string };
};

type TelegramUpdate = { update_id: number; message?: TelegramMessage };

export type ParsedTelegramTask = {
  messageKey: string;
  chatId: string;
  messageId: number;
  title: string;
  priority: "عاجل" | "مهم" | "عادي";
  due: string;
};

export function getTelegramWebhookSecret() {
  if (!ENV.telegramBotToken) return "";
  return createHash("sha256").update(`${ENV.telegramBotToken}:wasel-webhook`).digest("hex");
}

export function parseTelegramTask(update: TelegramUpdate): ParsedTelegramTask | null {
  const message = update.message;
  const rawText = message?.text?.trim();
  if (!message || message.chat.type !== "private" || !rawText) return null;
  if (/^\/(start|help)(?:@\w+)?$/i.test(rawText)) return null;

  const title = rawText.replace(/^\/(task|مهمة)(?:@\w+)?\s*/i, "").trim().slice(0, 500);
  if (!title) return null;
  const priority = /#?(عاجل|urgent)/i.test(rawText) ? "عاجل" : /#?(مهم|important)/i.test(rawText) ? "مهم" : "عادي";
  const dueMatch = rawText.match(/(?:موعد|due)\s*:\s*(.{1,120})$/i);
  const due = dueMatch?.[1]?.trim() ?? "";

  return {
    messageKey: `${message.chat.id}:${message.message_id}`,
    chatId: String(message.chat.id),
    messageId: message.message_id,
    title,
    priority,
    due,
  };
}

async function telegramApi<T>(method: string, body: Record<string, unknown>): Promise<T> {
  if (!ENV.telegramBotToken) throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  const response = await fetch(`https://api.telegram.org/bot${ENV.telegramBotToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as { ok: boolean; result?: T; description?: string };
  if (!response.ok || !payload.ok) throw new Error(payload.description ?? `Telegram ${method} failed`);
  return payload.result as T;
}

export function setTelegramWebhook(url: string) {
  return telegramApi<boolean>("setWebhook", {
    url,
    secret_token: getTelegramWebhookSecret(),
    allowed_updates: ["message"],
    drop_pending_updates: false,
    max_connections: 10,
  });
}

export function getTelegramBotInfo() {
  return telegramApi<{ id: number; is_bot: boolean; username?: string }>("getMe", {});
}

async function sendTelegramMessage(chatId: string, text: string) {
  return telegramApi("sendMessage", { chat_id: chatId, text });
}

function isValidTelegramSecret(value: string | undefined) {
  const expected = getTelegramWebhookSecret();
  return Boolean(expected && value && value.length === expected.length && value === expected);
}

async function handleTelegramWebhook(req: Request, res: Response) {
  const secretHeader = req.header("X-Telegram-Bot-Api-Secret-Token");
  if (!isValidTelegramSecret(secretHeader)) {
    res.status(401).json({ ok: false });
    return;
  }

  const update = req.body as TelegramUpdate;
  const message = update.message;
  if (message?.text && /^\/(start|help)(?:@\w+)?$/i.test(message.text.trim())) {
    await sendTelegramMessage(String(message.chat.id), "أرسل المهمة مباشرة هنا. مثال: مراجعة العرض #مهم موعد: غداً 10 صباحاً");
    res.status(200).json({ ok: true, action: "help" });
    return;
  }

  const parsed = parseTelegramTask(update);
  if (!parsed) {
    res.status(200).json({ ok: true, action: "ignored" });
    return;
  }

  const task = await createTelegramTask({
    ownerOpenId: ENV.ownerOpenId,
    ...parsed,
  });
  await sendTelegramMessage(parsed.chatId, `تمت إضافة المهمة إلى وصل: ${task?.title ?? parsed.title}`);
  res.status(200).json({ ok: true, action: "created" });
}

export function registerTelegramRoutes(app: Express) {
  app.post("/api/telegram/webhook", (req, res) => {
    handleTelegramWebhook(req, res).catch((error) => {
      console.error("[Telegram] webhook failed:", error instanceof Error ? error.message : "unknown error");
      res.status(200).json({ ok: false });
    });
  });
}
