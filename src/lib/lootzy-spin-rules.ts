// Discount wheel ("Chegirmalar"). The server function lootzy_spin holds the same table; keep them in sync.
export const SPIN_OLD_PRICE_SOM = 150_000;
export const SPIN_PRICE_SOM = 15_000;
export const SPIN_PRICE_CENTS = 125;
export const SPIN_SECTORS = [
  { som: 30_000, cents: 250, weight: 30 },
  { som: 45_000, cents: 375, weight: 25 },
  { som: 60_000, cents: 500, weight: 20 },
  { som: 75_000, cents: 625, weight: 13 },
  { som: 90_000, cents: 750, weight: 9 },
  { som: 200_000, cents: 1667, weight: 3 },
] as const;
export const PAYMENT_CARD = "5614685101779929";
export const PAYMENT_MINUTES = 20;
export const RECEIPT_MAX_BYTES = 10 * 1024 * 1024;

/** One spin per person per Tashkent day (resets 00:00). The server function enforces the same limit. */
export const SPIN_DAILY_LIMIT = 1;
export function canSpin(balanceCents: number) { return balanceCents >= SPIN_PRICE_CENTS; }
export function spinsLeftToday(spinsToday: number) { return Math.max(0, SPIN_DAILY_LIMIT - spinsToday); }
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

// Super wheel ("Super baraban"). The server function lootzy_spin2 holds the same table; keep them in sync.
export const SUPER_OLD_PRICE_SOM = 200_000;
export const SUPER_PRICE_SOM = 20_000;
export const SUPER_PRICE_CENTS = 167;
export const SUPER_SECTORS = [
  { som: 50_000, cents: 417, weight: 30 },
  { som: 75_000, cents: 625, weight: 25 },
  { som: 100_000, cents: 833, weight: 20 },
  { som: 125_000, cents: 1042, weight: 13 },
  { som: 150_000, cents: 1250, weight: 9 },
  { som: 300_000, cents: 2500, weight: 3 },
] as const;
export function canSpinSuper(balanceCents: number) { return balanceCents >= SUPER_PRICE_CENTS; }
/** Admin top-ups that count as "added 15 000 so'm": at least 15 000, below 20 000 (server: 125..166 cents). */
export function isFifteenTopUp(cents: number) { return cents >= SPIN_PRICE_CENTS && cents < SUPER_PRICE_CENTS; }
