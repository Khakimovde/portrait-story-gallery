// VIP tizimi: bought with a paid receipt; the admin checks it and applies the perks by hand.
export const VIP_NAME = "VIP tizimi";
export const VIP_PRICE_SOM = 23_000;
export const VIP_PAYOUT_HOURS = [1, 3] as const;
export const VIP_DAILY_GREEN_KEYS = 1;
export type ReceiptSource = "wheel" | "vip";
export function receiptSource(raw: unknown): ReceiptSource { return raw === "vip" ? "vip" : "wheel"; }
