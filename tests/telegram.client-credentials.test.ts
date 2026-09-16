import { describe, expect, it } from "vitest";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { Api } from "telegram";

describe("Telegram MTProto client credentials", () => {
  it("connects to Telegram with the supplied api_id and api_hash without logging in", async () => {
    const apiId = Number(process.env.TELEGRAM_API_ID ?? "");
    const apiHash = process.env.TELEGRAM_API_HASH ?? "";
    expect(Number.isInteger(apiId)).toBe(true);
    expect(apiId).toBeGreaterThan(0);
    expect(apiHash).toMatch(/^[a-f0-9]{32}$/i);

    const client = new TelegramClient(new StringSession(""), apiId, apiHash, { connectionRetries: 2 });
    try {
      await client.connect();
      const config = await client.invoke(new Api.help.GetConfig());
      expect(config).toBeTruthy();
    } finally {
      await client.disconnect();
    }
  }, 30_000);
});
