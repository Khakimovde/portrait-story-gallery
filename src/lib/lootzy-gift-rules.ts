// "Aynan siz uchun pul": every user sees their own fixed bonus; it is claimed with a paid receipt checked by the admin.
// The amount is derived from the Telegram ID on both the client and the server, so the browser cannot choose it.
export const GIFT_NAME = "Aynan siz uchun pul";
export const GIFT_PRICE_SOM = 20_000;
export const GIFT_MIN_SOM = 100_000;
export const GIFT_MAX_SOM = 299_000;
/** Stable per-user bonus in whole thousands of so'm, 100 000..299 000. */
export function giftBonusSom(telegramId: number) {
  let h = Math.floor(telegramId % 4294967296) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return GIFT_MIN_SOM + (h % ((GIFT_MAX_SOM - GIFT_MIN_SOM) / 1000 + 1)) * 1000;
}
export type ReceiptSource = "wheel" | "gift";
export function receiptSource(raw: unknown): ReceiptSource { return raw === "gift" ? "gift" : "wheel"; }
