// "Pullarni kartaga tushurish": a one-time bonus the server draws once per account; no payment is asked for it.
// The database function lootzy_card_payout holds the same range; keep them in sync.
export const PAYOUT_NAME = "Pullarni kartaga tushurish";
export const PAYOUT_MIN_SOM = 99_000;
export const PAYOUT_MAX_SOM = 249_000;
export type PayoutState = { amount: number | null; card: string | null; requestedAt?: string | null; fresh?: boolean };
/** Keeps digits only and requires a full 16-digit card number. */
export function cleanCard(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 16) throw new Error("Karta raqami 16 ta raqamdan iborat bo‘lsin");
  return digits;
}
/** 8600123412341234 -> 8600 1234 1234 1234 while typing. */
export function groupCard(raw: string) {
  return raw.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
}
