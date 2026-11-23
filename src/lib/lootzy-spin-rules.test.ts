import { describe, expect, it } from "vitest";
import { SPIN_SECTORS, SPIN_PRICE_CENTS, SPIN_PRICE_SOM, SPIN_OLD_PRICE_SOM, canSpin, spinsLeftToday, SPIN_DAILY_LIMIT, maskCard, paymentTimeLeft, PAYMENT_CARD } from "./lootzy-spin-rules";
import { centsToSom } from "./lootzy-currency";

describe("discount wheel", () => {
  it("one spin costs 15 000 so'm, old price 150 000", () => { expect(SPIN_PRICE_SOM).toBe(15000); expect(SPIN_OLD_PRICE_SOM).toBe(150000); expect(centsToSom(SPIN_PRICE_CENTS)).toBe(15000); });
  it("can spin only with at least 15 000 so'm", () => { expect(canSpin(125)).toBe(true); expect(canSpin(124)).toBe(false); });
  it("prizes are 30 000-90 000 so'm plus one 200 000 so'm", () => {
    const soms = SPIN_SECTORS.map(s => s.som);
    expect(soms.filter(s => s !== 200000).every(s => s >= 30000 && s <= 90000)).toBe(true);
    expect(soms.filter(s => s === 200000)).toHaveLength(1);
  });
  it("200 000 so'm is the rarest prize", () => {
    const big = SPIN_SECTORS.find(s => s.som === 200000)!;
    for (const s of SPIN_SECTORS) if (s !== big) expect(big.weight).toBeLessThan(s.weight);
  });
  it("credited cents match the shown prize within one cent", () => { for (const s of SPIN_SECTORS) expect(Math.abs(centsToSom(s.cents) - s.som)).toBeLessThanOrEqual(60); });
});
describe("daily spin limit", () => {
  it("one spin per day", () => { expect(SPIN_DAILY_LIMIT).toBe(1); expect(spinsLeftToday(0)).toBe(1); expect(spinsLeftToday(1)).toBe(0); expect(spinsLeftToday(3)).toBe(0); });
});
describe("payment", () => {
  it("card is hidden except first and last 4 digits", () => { expect(maskCard(PAYMENT_CARD)).toBe("5614 **** **** 9929"); expect(maskCard(PAYMENT_CARD)).not.toContain("6851"); });
  it("gives 20 minutes to transfer", () => { expect(paymentTimeLeft(0, 0)).toBe(1_200_000); expect(paymentTimeLeft(0, 1_200_000)).toBe(0); });
});
