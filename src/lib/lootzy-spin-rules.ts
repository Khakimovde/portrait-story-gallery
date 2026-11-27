// Discount wheels ("Chegirmalar"). A spin costs one admin-granted spin token, never so'm from the balance.
// The server function lootzy_spin_token holds the same prize tables; keep them in sync.
export const MEGA_OLD_PRICE_SOM = 150_000;
export const MEGA_PRICE_SOM = 15_000;
export const MEGA_SECTORS = [
  { som: 30_000, cents: 250, weight: 30 },
  { som: 45_000, cents: 375, weight: 25 },
  { som: 60_000, cents: 500, weight: 20 },
  { som: 75_000, cents: 625, weight: 13 },
  { som: 90_000, cents: 750, weight: 9 },
  { som: 200_000, cents: 1667, weight: 3 },
] as const;
export const ROYAL_OLD_PRICE_SOM = 200_000;
export const ROYAL_PRICE_SOM = 20_000;
export const ROYAL_SECTORS = [
  { som: 50_000, cents: 417, weight: 30 },
  { som: 75_000, cents: 625, weight: 25 },
  { som: 100_000, cents: 833, weight: 20 },
  { som: 125_000, cents: 1042, weight: 13 },
  { som: 150_000, cents: 1250, weight: 9 },
  { som: 300_000, cents: 2500, weight: 3 },
] as const;
export const WHEEL_NAMES = { mega: "Mega baraban", royal: "Royal baraban" } as const;
export type WheelId = keyof typeof WHEEL_NAMES;
/** A wheel can be spun only with at least one spin the admin added; the so'm balance never counts. */
export function canSpin(spins: number) { return spins >= 1; }
/** Admin adds whole spins, 1..1000 at a time (server enforces the same range). */
export function parseSpinCount(raw: string) {
  const n = Number(raw.trim());
  if (!/^\d+$/.test(raw.trim()) || n < 1 || n > 1000) throw new Error("Aylantirish sonini kiriting (1–1000)");
  return n;
}

export const PAYMENT_CARD = "5614685101779929";
export const PAYMENT_MINUTES = 20;
export const RECEIPT_MAX_BYTES = 10 * 1024 * 1024;
/** Shows only the first 4 and last 4 digits: 5614 **** **** 9929. */
export function maskCard(card: string) {
  const d = card.replace(/\D/g, "");
  return `${d.slice(0, 4)} **** **** ${d.slice(-4)}`;
}
export function formatSomPlain(som: number) { return `${String(som).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} so‘m`; }
/** Milliseconds left of the transfer window that started at `startedAt`. */
export function paymentTimeLeft(startedAt: number, now: number) {
  return Math.max(0, startedAt + PAYMENT_MINUTES * 60_000 - now);
}

// In-app payments are switched off: no card or timer is shown anywhere, only this notice.
export const PAYMENTS_ENABLED: boolean = false;
export const PAYMENTS_OFF_TEXT = "Vaqtincha to‘lov qilish imkonsiz";
