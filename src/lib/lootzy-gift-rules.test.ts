import { describe, expect, it } from "vitest";
import { GIFT_NAME, GIFT_PRICE_SOM, giftBonusSom, receiptSource } from "./lootzy-gift-rules";
import { receiptCaption } from "./lootzy-bot";

describe("Aynan siz uchun pul", () => {
  it("claiming costs 20 000 so'm", () => expect(GIFT_PRICE_SOM).toBe(20000));
  it("every bonus is between 100 000 and 299 000 so'm", () => {
    for (let id = 1; id < 20000; id += 7) { const b = giftBonusSom(id * 104729); expect(b).toBeGreaterThanOrEqual(100000); expect(b).toBeLessThanOrEqual(299000); }
  });
  it("users get different amounts, but one user always sees the same one", () => {
    const seen = new Set(Array.from({ length: 500 }, (_, i) => giftBonusSom(5326022510 + i)));
    expect(seen.size).toBeGreaterThan(100);
    expect(giftBonusSom(5326022510)).toBe(giftBonusSom(5326022510));
  });
  it("admin receipt names this section and the bonus to add", () => {
    const text = receiptCaption({ id: 777, first_name: "Ali" }, 0, "gift");
    expect(text).toContain(GIFT_NAME);
    expect(text).toContain(String(giftBonusSom(777)).replace(/\B(?=(\d{3})+(?!\d))/g, " "));
    expect(text).toContain("20 000");
    expect(receiptCaption({ id: 777, first_name: "Ali" }, 0, "wheel")).not.toContain(GIFT_NAME);
  });
  it("unknown receipt sources fall back to the wheel", () => expect(receiptSource("x")).toBe("wheel"));
});
