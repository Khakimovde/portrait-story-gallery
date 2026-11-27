import { describe, expect, it } from "vitest";
import { MEGA_SECTORS, MEGA_PRICE_SOM, MEGA_OLD_PRICE_SOM, ROYAL_SECTORS, ROYAL_PRICE_SOM, ROYAL_OLD_PRICE_SOM, WHEEL_NAMES, canSpin, parseSpinCount, maskCard, paymentTimeLeft, PAYMENT_CARD, PAYMENTS_ENABLED, PAYMENTS_OFF_TEXT } from "./lootzy-spin-rules";
import { centsToSom } from "./lootzy-currency";

describe("wheel names", () => {
  it("the two wheels are Mega and Royal", () => { expect(WHEEL_NAMES).toEqual({ mega: "Mega baraban", royal: "Royal baraban" }); });
});
describe("mega wheel", () => {
  it("one spin costs 15 000 so'm, old price 150 000", () => { expect(MEGA_PRICE_SOM).toBe(15000); expect(MEGA_OLD_PRICE_SOM).toBe(150000); });
  it("prizes are 30 000-90 000 so'm plus one 200 000 so'm", () => {
    const soms = MEGA_SECTORS.map(s => s.som);
    expect(soms.filter(s => s !== 200000).every(s => s >= 30000 && s <= 90000)).toBe(true);
    expect(soms.filter(s => s === 200000)).toHaveLength(1);
  });
  it("200 000 so'm is the rarest prize", () => {
    const big = MEGA_SECTORS.find(s => s.som === 200000)!;
    for (const s of MEGA_SECTORS) if (s !== big) expect(big.weight).toBeLessThan(s.weight);
  });
  it("credited cents match the shown prize within one cent", () => { for (const s of MEGA_SECTORS) expect(Math.abs(centsToSom(s.cents) - s.som)).toBeLessThanOrEqual(60); });
});
describe("royal wheel", () => {
  it("one spin costs 20 000 so'm, old price 200 000", () => { expect(ROYAL_PRICE_SOM).toBe(20000); expect(ROYAL_OLD_PRICE_SOM).toBe(200000); });
  it("prizes are 50 000-150 000 so'm plus one 300 000 so'm", () => {
    const soms = ROYAL_SECTORS.map(s => s.som);
    expect(soms.filter(s => s !== 300000).every(s => s >= 50000 && s <= 150000)).toBe(true);
    expect(soms.filter(s => s === 300000)).toHaveLength(1);
  });
  it("300 000 so'm is the rarest prize", () => {
    const big = ROYAL_SECTORS.find(s => s.som === 300000)!;
    for (const s of ROYAL_SECTORS) if (s !== big) expect(big.weight).toBeLessThan(s.weight);
  });
  it("credited cents match the shown prize within one cent", () => { for (const s of ROYAL_SECTORS) expect(Math.abs(centsToSom(s.cents) - s.som)).toBeLessThanOrEqual(60); });
});
describe("spins instead of so'm", () => {
  it("spinning needs a spin added by the admin, not balance", () => { expect(canSpin(0)).toBe(false); expect(canSpin(1)).toBe(true); expect(canSpin(5)).toBe(true); });
  it("admin adds whole spins only", () => {
    expect(parseSpinCount("3")).toBe(3);
    expect(() => parseSpinCount("0")).toThrow();
    expect(() => parseSpinCount("1.5")).toThrow();
    expect(() => parseSpinCount("")).toThrow();
  });
});
describe("payment", () => {
  it("card is hidden except first and last 4 digits", () => { expect(maskCard(PAYMENT_CARD)).toBe("5614 **** **** 9929"); expect(maskCard(PAYMENT_CARD)).not.toContain("6851"); });
  it("gives 20 minutes to transfer", () => { expect(paymentTimeLeft(0, 0)).toBe(1_200_000); expect(paymentTimeLeft(0, 1_200_000)).toBe(0); });
});

describe("in-app payments", () => {
  it("are switched off with the temporary notice", () => { expect(PAYMENTS_ENABLED).toBe(false); expect(PAYMENTS_OFF_TEXT).toBe("Vaqtincha to‘lov qilish imkonsiz"); });
});
