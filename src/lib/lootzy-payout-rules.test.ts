import { describe, expect, it } from "vitest";
import { PAYOUT_MAX_SOM, PAYOUT_MIN_SOM, PAYOUT_NAME, cleanCard, groupCard } from "./lootzy-payout-rules";
import { payoutRequestText } from "./lootzy-bot";

describe("Pullarni kartaga tushurish", () => {
  it("bonus is between 99 000 and 249 000 so'm", () => { expect(PAYOUT_MIN_SOM).toBe(99000); expect(PAYOUT_MAX_SOM).toBe(249000); });
  it("accepts only a full 16-digit card", () => {
    expect(cleanCard("8600 1234 1234 1234")).toBe("8600123412341234");
    expect(() => cleanCard("8600 1234")).toThrow();
    expect(() => cleanCard("")).toThrow();
  });
  it("groups the card by four digits", () => expect(groupCard("86001234123412349999")).toBe("8600 1234 1234 1234"));
  it("admin notice names the section, the user, the card and the amount, and asks for no payment", () => {
    const text = payoutRequestText({ id: 777, first_name: "Ali" }, 150000, "8600123412341234");
    expect(text).toContain(PAYOUT_NAME);
    expect(text).toContain("777");
    expect(text).toContain("8600123412341234");
    expect(text).toContain("150 000");
    expect(text).not.toContain("22 000");
  });
});
