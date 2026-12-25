import { describe, expect, it } from "bun:test";
import { emailAddressSchema } from "./email-address";

describe("email address", () => {
  it("should accept a single address", () => {
    expect(emailAddressSchema.parse("someone@example.com")).toBe("someone@example.com");
  });

  it("should trim whitespace around the address", () => {
    expect(emailAddressSchema.parse("  someone@example.com  ")).toBe("someone@example.com");
  });

  it.each([
    ["a list of addresses", "a@example.com, b@example.com"],
    ["a display name", "Someone <a@example.com>"],
    ["text after the address", "a@example.com extra"],
    ["no domain", "someone"],
    ["an empty string", ""],
    ["missing", undefined],
    ["an array", ["a@example.com", "b@example.com"]]
  ])("should reject %s", (_, value) => {
    expect(emailAddressSchema.safeParse(value).success).toBe(false);
  });
});
