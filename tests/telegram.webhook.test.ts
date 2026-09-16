import { describe, expect, it } from "vitest";
import { parseTelegramTask } from "../server/telegram";

describe("Telegram webhook parsing", () => {
  it("turns a private task message into a normalized task", () => {
    const result = parseTelegramTask({
      update_id: 101,
      message: { message_id: 7, chat: { id: 55, type: "private" }, text: "راجع العرض #مهم موعد: غداً 10 صباحاً" },
    });

    expect(result).toMatchObject({
      messageKey: "55:7",
      chatId: "55",
      messageId: 7,
      title: "راجع العرض #مهم موعد: غداً 10 صباحاً",
      priority: "مهم",
      due: "غداً 10 صباحاً",
    });
  });

  it("accepts group messages and ignores bot help commands", () => {
    expect(parseTelegramTask({ update_id: 1, message: { message_id: 1, chat: { id: 1, type: "group" }, text: "مهمة" } })).toMatchObject({ sourceType: "group", title: "مهمة" });
    expect(parseTelegramTask({ update_id: 2, message: { message_id: 2, chat: { id: 2, type: "private" }, text: "/start" } })).toBeNull();
  });
});
