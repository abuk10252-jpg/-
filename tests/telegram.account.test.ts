import { describe, expect, it } from "vitest";
import { decryptSession, encryptSession } from "../server/telegram-account";

describe("Telegram account session security", () => {
  it("encrypts and decrypts a GramJS session without exposing plaintext", () => {
    const session = "1A2B3C4D5E6F-session-value";
    const encrypted = encryptSession(session);
    expect(encrypted).not.toContain(session);
    expect(encrypted.split(".")).toHaveLength(3);
    expect(decryptSession(encrypted)).toBe(session);
  });

  it("rejects malformed session ciphertext", () => {
    expect(() => decryptSession("not-a-session")).toThrow("Invalid Telegram session");
  });

  it("uses a different ciphertext for the same session on each encryption", () => {
    expect(encryptSession("same-session")).not.toBe(encryptSession("same-session"));
  });
});
