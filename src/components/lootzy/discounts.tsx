import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, Check, Loader2, Upload, Clock, CreditCard, PartyPopper, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import giftImg from "@/assets/home-gift.png.asset.json";
import { cloudCall, sendReceipt, type CloudResult } from "@/lib/lootzy-cloud";
import { formatSom } from "@/lib/lootzy-currency";
import {
  SPIN_SECTORS, SPIN_PRICE_SOM, SPIN_OLD_PRICE_SOM, SUPER_SECTORS, SUPER_PRICE_SOM, SUPER_OLD_PRICE_SOM, PAYMENT_CARD, RECEIPT_MAX_BYTES,
  canSpin, canSpinSuper, spinsLeftToday, maskCard, formatSomPlain, paymentTimeLeft,
} from "@/lib/lootzy-spin-rules";

type WheelConfig = {
  id: "spin" | "spin2"; name: string; sectors: readonly { som: number }[]; price: number; oldPrice: number; top: number;
  enough: (cents: number) => boolean; fills: string[]; inks: string[]; promo: string;
};
const WHEELS: WheelConfig[] = [
  { id: "spin", name: "Omad barabani", sectors: SPIN_SECTORS, price: SPIN_PRICE_SOM, oldPrice: SPIN_OLD_PRICE_SOM, top: 200_000, enough: canSpin,
    fills: ["var(--wheel-1)", "var(--wheel-2)", "var(--wheel-3)"], inks: ["var(--wheel-ink-light)", "var(--wheel-ink-dark)", "var(--wheel-ink-light)"], promo: "promo-red" },
  { id: "spin2", name: "Super baraban", sectors: SUPER_SECTORS, price: SUPER_PRICE_SOM, oldPrice: SUPER_OLD_PRICE_SOM, top: 300_000, enough: canSpinSuper,
    fills: ["var(--wheel-s1)", "var(--wheel-2)", "var(--wheel-s3)"], inks: ["var(--wheel-ink-light)", "var(--wheel-ink-dark)", "var(--wheel-ink-light)"], promo: "promo-super" },
];

type View = "wheel" | "pay" | "upload" | "sent";
const PAY_KEY = "lootzy-pay-started";
const SECTOR_DEG = 360 / SPIN_SECTORS.length;

function sectorPath(i: number) {
  const a0 = (i * SECTOR_DEG - 90) * Math.PI / 180, a1 = ((i + 1) * SECTOR_DEG - 90) * Math.PI / 180;
  return `M100 100 L${100 + 98 * Math.cos(a0)} ${100 + 98 * Math.sin(a0)} A98 98 0 0 1 ${100 + 98 * Math.cos(a1)} ${100 + 98 * Math.sin(a1)} Z`;
}

export default function DiscountsS({ initData, balanceCents, back, applied, startOnPay, spinsToday = 0, spins2Today = 0 }: {
  initData: string; balanceCents: number; back: () => void; applied: (d: CloudResult) => void; startOnPay?: boolean; spinsToday?: number; spins2Today?: number;
}) {
  const [view, setView] = useState<View>(startOnPay ? "pay" : "wheel");
  const [wheel, setWheel] = useState(0);
  const config = WHEELS[wheel] ?? WHEELS[0]!;
  return (
    <div className="app-light min-h-screen pb-6">
      <div className="flex items-center gap-3 px-4 pb-3 pt-5">
        <Button variant="ghost" aria-label="Orqaga" onClick={view === "wheel" ? back : () => setView("wheel")}><ArrowLeft size={24} /></Button>
        <h1 className="home-title flex-1 text-2xl">Chegirmalar</h1>
        <span className="home-pill rounded-full px-3 py-1 text-sm font-extrabold">{formatSom(balanceCents)}</span>
      </div>
      {view === "wheel" && <>
        <div className="mx-4 mb-4 grid grid-cols-2 gap-2 rounded-full bg-muted p-1" role="tablist" aria-label="Barabanlar">
          {WHEELS.map((w, i) => (
            <button key={w.id} type="button" role="tab" aria-selected={wheel === i} onClick={() => setWheel(i)}
              className={`rounded-full px-2 py-2 text-sm font-extrabold transition ${wheel === i ? "bg-background shadow" : "text-muted-foreground"}`}>
              {w.name}<span className="block text-[11px] font-bold opacity-80">{formatSomPlain(w.price)}</span>
            </button>
          ))}
        </div>
        <Wheel key={config.id} config={config} initData={initData} balanceCents={balanceCents} spinsToday={config.id === "spin" ? spinsToday : spins2Today} applied={applied} pay={() => setView("pay")} />
      </>}
      {view === "pay" && <Pay sent={() => setView("upload")} />}
      {view === "upload" && <UploadReceipt initData={initData} done={() => setView("sent")} />}
      {view === "sent" && (
        <div className="promo-white mx-4 rounded-3xl p-6 text-center">
          <PartyPopper className="mx-auto k-green" size={48} />
          <h2 className="home-title mt-3 text-2xl">Chek yuborildi!</h2>
          <p className="mt-2 text-sm">Admin to‘lovni tekshirib, balansingizga qo‘shadi. Shundan so‘ng barabanni aylantirishingiz mumkin.</p>
          <Button className="btn-blue mt-5 w-full rounded-full" onClick={() => setView("wheel")}>Barabanga qaytish</Button>
        </div>
      )}
    </div>
  );
}

function Wheel({ config, initData, balanceCents, spinsToday, applied, pay }: { config: WheelConfig; initData: string; balanceCents: number; spinsToday: number; applied: (d: CloudResult) => void; pay: () => void }) {
  const { sectors, fills, inks } = config;
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: "win" | "error" | "need" } | null>(null);
  const enough = config.enough(balanceCents);
  const left = spinsLeftToday(spinsToday);
  const spin = async () => {
    if (spinning) return;
    if (left === 0) { setMessage({ text: "Bugun bu barabanni aylantirdingiz. Ertaga 00:00 dan keyin yana aylantirasiz.", tone: "error" }); return; }
    if (!enough) { setMessage({ text: `Balansingizda ${formatSomPlain(config.price)} yo‘q. Aylantirish uchun hisobni to‘ldiring.`, tone: "need" }); return; }
    setSpinning(true); setMessage(null);
    let d: CloudResult;
    try { d = await cloudCall(initData, { action: config.id, id: crypto.randomUUID() }); }
    catch (e) { setSpinning(false); setMessage({ text: e instanceof Error ? e.message : "Aylantirib bo‘lmadi", tone: "error" }); return; }
    const sector = d.spin?.sector ?? 0;
    const target = 360 - (sector * SECTOR_DEG + SECTOR_DEG / 2);
    setRotation(r => r + 360 * 6 + ((target - (r % 360)) + 360) % 360);
    setTimeout(() => {
      setSpinning(false); applied(d);
      const prize = sectors[sector];
      setMessage({ text: `Tabriklaymiz! Siz ${formatSomPlain(prize?.som ?? 0)} yutdingiz — balansingizga qo‘shildi.`, tone: "win" });
    }, 5200);
  };
  return (
    <div className="px-4">
      <div className={`${config.promo} flex items-center gap-3 rounded-3xl p-4`}>
        <img src={giftImg.url} alt="" className="h-16 w-16 shrink-0 object-contain" />
        <div className="flex-1">
          <div className="home-title text-xl">{config.name}</div>
          <div className="text-xs font-bold opacity-90">Kuniga 1 marta · bugun {left > 0 ? "1 ta aylantirish bor" : "ishlatildi"}</div>
          <div className="text-sm opacity-95">1 marta aylantirish: <span className="font-bold line-through decoration-2 opacity-80">{formatSomPlain(config.oldPrice)}</span> → <b className="text-lg">{formatSomPlain(config.price)}</b></div>
        </div>
      </div>
      <div className="relative mx-auto mt-6 aspect-square w-full max-w-[320px]">
        <div className="wheel-pointer absolute left-1/2 top-[-6px] z-10 h-0 w-0 -translate-x-1/2" />
        <div className="wheel-rim h-full w-full rounded-full p-3">
          <svg viewBox="0 0 200 200" className="h-full w-full" style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? "transform 5s cubic-bezier(0.15,0.85,0.2,1)" : "none" }} role="img" aria-label={config.name}>
            {sectors.map((s, i) => {
              const mid = i * SECTOR_DEG + SECTOR_DEG / 2;
              return (
                <g key={s.som}>
                  <path d={sectorPath(i)} fill={fills[i % 3]} stroke="var(--wheel-rim)" strokeWidth="1.5" />
                  <g transform={`rotate(${mid} 100 100)`}>
                    <text x="100" y="34" textAnchor="middle" fontSize={s.som >= config.top ? 15 : 13} fontWeight="900" fill={inks[i % 3]} fontFamily="Baloo 2, system-ui">{s.som / 1000}k</text>
                    <text x="100" y="47" textAnchor="middle" fontSize="7" fontWeight="800" fill={inks[i % 3]}>so‘m</text>
                  </g>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="16" fill="var(--wheel-rim)" stroke="var(--wheel-ink-light)" strokeWidth="3" />
          </svg>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button disabled={spinning || left === 0} onClick={() => void spin()} className="btn-red h-auto flex-col rounded-2xl py-3 text-base font-extrabold">
          {spinning ? <><Loader2 className="animate-spin" />Aylanmoqda...</> : left === 0 ? <>Ertaga yana<span className="text-xs font-bold opacity-90">00:00 dan keyin</span></> : <>Aylantirish<span className="text-xs font-bold opacity-90">{formatSomPlain(config.price)}</span></>}
        </Button>
        <Button disabled={spinning} onClick={pay} className={`btn-blue h-auto flex-col rounded-2xl py-3 text-base font-extrabold ${message?.tone === "need" ? "ring-4 ring-primary/40" : ""}`}>
          <CreditCard />To‘lov qilish
        </Button>
      </div>
      {message && <p role="status" className={`mt-4 rounded-2xl p-3 text-center text-sm font-bold ${message.tone === "win" ? "bg-green-soft" : message.tone === "need" ? "bg-gold-soft" : "bg-red-soft"}`}>{message.text}</p>}
      <div className="promo-white mt-4 rounded-2xl p-3 text-xs">
        <b className="text-sm">Sovg‘alar</b>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          {sectors.map(s => <div key={s.som} className={`rounded-xl p-2 font-extrabold ${s.som >= config.top ? "bg-gold-soft" : "bg-blue-soft"}`}>{formatSomPlain(s.som)}</div>)}
        </div>
        <p className="mt-2 text-muted-foreground">Kuniga 1 marta aylantirish mumkin, har kuni 00:00 (Toshkent) da yangilanadi. {formatSomPlain(config.top)} kamroq chiqadi. Yutuq darhol balansga tushadi.</p>
      </div>
    </div>
  );
}

function Pay({ sent }: { sent: () => void }) {
  const [started, setStarted] = useState<number>();
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const saved = Number(localStorage.getItem(PAY_KEY));
    const begin = saved && paymentTimeLeft(saved, Date.now()) > 0 ? saved : Date.now();
    localStorage.setItem(PAY_KEY, String(begin)); setStarted(begin);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = started ? paymentTimeLeft(started, now) : 1;
  const mm = String(Math.floor(left / 60000)).padStart(2, "0"), ss = String(Math.floor(left / 1000) % 60).padStart(2, "0");
  const restart = () => { const t = Date.now(); localStorage.setItem(PAY_KEY, String(t)); setStarted(t); setNow(t); };
  const copy = async () => { try { await navigator.clipboard.writeText(PAYMENT_CARD); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); } };
  return (
    <div className="space-y-4 px-4">
      <div className="promo-blue rounded-3xl p-5 text-center">
        <Clock className="mx-auto" size={28} />
        <div className="mt-1 text-sm opacity-90">Pul o‘tkazish uchun vaqt</div>
        <div className="home-title text-5xl tabular-nums" aria-live="polite">{left > 0 ? `${mm}:${ss}` : "00:00"}</div>
        {left === 0 && <Button onClick={restart} className="mt-3 rounded-full bg-card text-card-foreground hover:bg-card">Vaqt tugadi — qayta boshlash</Button>}
      </div>
      <div className="promo-white rounded-3xl p-5">
        <div className="text-sm font-bold text-muted-foreground">Shu kartaga pul o‘tkazing</div>
        <div className="mt-2 flex items-center gap-2">
          <span className="home-title flex-1 text-2xl tracking-wider tabular-nums">{maskCard(PAYMENT_CARD)}</span>
          <Button onClick={() => void copy()} className="btn-blue rounded-full" aria-label="Karta raqamini nusxalash">{copied ? <Check /> : <Copy />}{copied ? "Nusxalandi" : "Nusxa"}</Button>
        </div>
        <p className="mt-3 text-sm">Omad barabani — <b>{formatSomPlain(SPIN_PRICE_SOM)}</b>, Super baraban — <b>{formatSomPlain(SUPER_PRICE_SOM)}</b>. O‘tkazgach, chek skrinshotini yuboring: admin tekshirib balansingizga qo‘shadi.</p>
      </div>
      <Button disabled={left === 0} onClick={sent} className="btn-red h-auto w-full rounded-full py-3 text-lg font-extrabold"><Check />O‘tkazdim</Button>
    </div>
  );
}

function UploadReceipt({ initData, done }: { initData: string; done: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const pick = (f: File | undefined) => {
    setError("");
    if (!f) return;
    if (!f.type.startsWith("image/")) { setError("Faqat rasm tanlang"); return; }
    if (f.size > RECEIPT_MAX_BYTES) { setError("Rasm 10 MB dan oshmasin"); return; }
    setFile(f); setPreview(URL.createObjectURL(f));
  };
  const send = async () => {
    if (!file || busy) return;
    setBusy(true); setError("");
    try { await sendReceipt(initData, file); done(); }
    catch (e) { setError(e instanceof Error ? e.message : "Chek yuborilmadi"); }
    finally { setBusy(false); }
  };
  return (
    <div className="space-y-4 px-4">
      <div className="promo-white rounded-3xl p-5 text-center">
        <h2 className="home-title text-2xl">Skrinshot yuborish</h2>
        <p className="mt-1 text-sm text-muted-foreground">To‘lov chekining rasmini tanlang. U ID raqamingiz bilan adminga yuboriladi.</p>
        <input ref={input} type="file" accept="image/*" className="hidden" aria-label="Chek rasmi" onChange={e => pick(e.target.files?.[0])} />
        <button type="button" onClick={() => input.current?.click()} className="mt-4 grid min-h-48 w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-blue-soft">
          {preview ? <img src={preview} alt="Tanlangan chek" className="max-h-72 w-full object-contain" /> : <span className="flex flex-col items-center gap-2 p-6 text-sm font-bold k-blue"><ImagePlus size={40} />Rasmni tanlash</span>}
        </button>
      </div>
      {error && <p role="alert" className="text-center text-sm font-bold text-destructive">{error}</p>}
      <Button disabled={!file || busy} onClick={() => void send()} className="btn-red h-auto w-full rounded-full py-3 text-lg font-extrabold">
        {busy ? <><Loader2 className="animate-spin" />Yuborilmoqda...</> : <><Upload />Yuklab yuborish</>}
      </Button>
    </div>
  );
}
