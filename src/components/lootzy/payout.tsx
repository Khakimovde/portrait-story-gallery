import { useEffect, useState } from "react";
import { ArrowLeft, Calculator, CheckCircle2, CreditCard, Loader2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cloudCall } from "@/lib/lootzy-cloud";
import { formatSom } from "@/lib/lootzy-currency";
import { formatSomPlain, maskCard } from "@/lib/lootzy-spin-rules";
import { PAYOUT_MAX_SOM, PAYOUT_MIN_SOM, PAYOUT_NAME, cleanCard, groupCard, type PayoutState } from "@/lib/lootzy-payout-rules";

/** One-time bonus: the server draws the amount once, the user saves a card, the admin gets the request. No payment is asked. */
export default function PayoutS({ initData, balanceCents, back }: { initData: string; balanceCents: number; back: () => void }) {
  const [state, setState] = useState<PayoutState>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);
  const [card, setCard] = useState("");
  const run = async (action: "payout" | "payout_calc" | "payout_claim", value?: string) => {
    setBusy(true); setError("");
    try {
      const d = await cloudCall(initData, { action, ...(value ? { card: value } : {}) });
      setState(d.payout ?? { amount: null, card: null });
    } catch (e) { setError(e instanceof Error ? e.message : "Xizmatga ulanib bo‘lmadi"); }
    finally { setBusy(false); }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void run("payout"); }, []);
  const save = () => {
    let digits: string;
    try { digits = cleanCard(card); } catch (e) { setError(e instanceof Error ? e.message : "Karta raqamini tekshiring"); return; }
    void run("payout_claim", digits);
  };
  const amount = state?.amount ?? null;
  return (
    <div className="app-light min-h-screen pb-6">
      <div className="flex items-center gap-3 px-4 pb-3 pt-5">
        <Button variant="ghost" aria-label="Orqaga" onClick={asking && !state?.card ? () => { setAsking(false); setError(""); } : back}><ArrowLeft size={24} /></Button>
        <h1 className="home-title min-w-0 flex-1 truncate text-xl">{PAYOUT_NAME}</h1>
        <span className="home-pill shrink-0 rounded-full px-3 py-1 text-sm font-extrabold">{formatSom(balanceCents)}</span>
      </div>
      <div className="space-y-4 px-4">
        {!state && !error && <div className="grid place-items-center py-16"><Loader2 className="animate-spin k-blue" size={36} /></div>}
        {state && amount === null && (
          <div className="promo-red rounded-3xl p-6 text-center">
            <span className="payout-coin mx-auto grid h-20 w-20 place-items-center rounded-full"><Wallet size={42} strokeWidth={2.4} /></span>
            <div className="gift-amount mt-3 text-3xl">Sizning bonusingiz</div>
            <p className="mt-3 text-sm opacity-95">Har bir foydalanuvchiga {formatSomPlain(PAYOUT_MIN_SOM)} dan {formatSomPlain(PAYOUT_MAX_SOM)} gacha bonus hisoblanadi. Tugmani bosing va o‘zingiznikini bilib oling.</p>
            <Button disabled={busy} onClick={() => void run("payout_calc")} className="mt-5 h-auto w-full rounded-full bg-card py-3 text-lg font-extrabold text-card-foreground hover:bg-card">
              {busy ? <><Loader2 className="animate-spin" />Hisoblanmoqda...</> : <><Calculator />Mening pullarimni hisoblash</>}
            </Button>
          </div>
        )}
        {state && amount !== null && (
          <div className="promo-red rounded-3xl p-6 text-center">
            <div className="text-sm font-bold opacity-90">Sizga hisoblangan bonus</div>
            <div className="home-title mt-1 text-5xl tabular-nums">{formatSomPlain(amount)}</div>
            <p className="mt-3 text-sm opacity-95">Siz shu pulni to‘g‘ridan to‘g‘ri kartangizga yechishingiz mumkin.</p>
          </div>
        )}
        {state && amount !== null && !state.card && !asking && (
          <Button onClick={() => setAsking(true)} className="btn-red h-auto w-full rounded-full py-3 text-lg font-extrabold"><CreditCard />Yechib olish</Button>
        )}
        {state && amount !== null && !state.card && asking && (
          <div className="promo-white rounded-3xl p-5">
            <label htmlFor="payout-card" className="text-base font-extrabold">Karta raqamingizni kiriting</label>
            <p className="mt-1 text-sm text-muted-foreground">Bonus shu kartaga o‘tkaziladi. Karta bir marta saqlanadi, shuning uchun raqamni tekshirib kiriting.</p>
            <Input id="payout-card" inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" value={card} onChange={e => { setCard(groupCard(e.target.value)); setError(""); }} className="mt-3 h-12 text-center text-lg font-bold tracking-wider tabular-nums" />
            <Button disabled={busy} onClick={save} className="btn-red mt-4 h-auto w-full rounded-full py-3 text-lg font-extrabold">
              {busy ? <><Loader2 className="animate-spin" />Saqlanmoqda...</> : "Saqlash"}
            </Button>
          </div>
        )}
        {state?.card && amount !== null && (
          <div className="promo-white rounded-3xl p-6 text-center" role="status">
            <CheckCircle2 className="mx-auto k-green" size={48} />
            <h2 className="home-title mt-3 text-2xl">So‘rov yuborildi!</h2>
            <p className="mt-2 text-sm">Karta saqlandi: <b className="tabular-nums">{maskCard(state.card)}</b></p>
            <p className="mt-2 text-sm text-muted-foreground">So‘rovingiz adminga yetib bordi. Admin ko‘rib chiqqach, <b>{formatSomPlain(amount)}</b> shu kartaga o‘tkaziladi. Hech qanday to‘lov talab qilinmaydi.</p>
            <Button className="btn-blue mt-5 w-full rounded-full" onClick={back}>Bosh sahifaga qaytish</Button>
          </div>
        )}
        {error && <p role="alert" className="rounded-2xl bg-red-soft p-3 text-center text-sm font-bold">{error}</p>}
      </div>
    </div>
  );
}
