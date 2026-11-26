import { describe, expect, it } from "vitest";
import { VIP_DAILY_GREEN_KEYS, VIP_NAME, VIP_PAYOUT_HOURS, VIP_PRICE_SOM, receiptSource } from "./lootzy-vip-rules";
import { receiptCaption } from "./lootzy-bot";

describe("VIP tizimi", () => {
  it("costs 23 000 so'm", () => expect(VIP_PRICE_SOM).toBe(23000));
  it("pays out within 1 to 3 hours", () => expect([...VIP_PAYOUT_HOURS]).toEqual([1, 3]));
  it("adds one green key per day", () => expect(VIP_DAILY_GREEN_KEYS).toBe(1));
  it("admin receipt names the VIP section and its price", () => {
    const text = receiptCaption({ id: 777, first_name: "Ali" }, 0, "vip");
    expect(text).toContain(VIP_NAME);
    expect(text).toContain("23 000");
    expect(receiptCaption({ id: 777, first_name: "Ali" }, 0, "wheel")).not.toContain(VIP_NAME);
  });
  it("unknown receipt sources fall back to the wheel", () => expect(receiptSource("gift")).toBe("wheel"));
});
