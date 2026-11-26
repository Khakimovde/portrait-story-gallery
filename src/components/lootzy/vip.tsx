import { useState } from "react";
import { ArrowLeft, Clock, CreditCard, Crown, Flame, Gift, KeyRound, PartyPopper, Rocket, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatSom } from "@/lib/lootzy-currency";
import { formatSomPlain } from "@/lib/lootzy-spin-rules";
import { VIP_DAILY_GREEN_KEYS, VIP_NAME, VIP_PAYOUT_HOURS, VIP_PRICE_SOM } from "@/lib/lootzy-vip-rules";
import { Pay, UploadReceipt } from "./discounts";

type View = "offer" | "pay" | "upload" | "sent";
const hours = `${VIP_PAYOUT_HOURS[0]}–${VIP_PAYOUT_HOURS[1]} soat`;
const PERKS = [
  { icon: Zap, title: `To‘lov ${hours} ichida`, text: "Pul yechish so‘rovingiz navbat kutmaydi — VIP a’zolarga birinchi bo‘lib to‘lab beriladi." },
  { icon: Rocket, title: "Hammadan oldin", text: "Oddiy foydalanuvchilar kunlab kutadi, siz esa pulingizni shu kunning o‘zida olasiz." },
  { icon: KeyRound, title: `Har kuni ${VIP_DAILY_GREEN_KEYS} ta Green key`, text: "Kuniga bitta yashil kalit sovg‘a — Green Case’dan har kuni katta yutuq oching." },
  { icon: Gift, title: "Qo‘shimcha bonuslar", text: "Faqat VIP a’zolar uchun maxsus sovg‘alar va yopiq takliflar." },
  { icon: ShieldCheck, title: "Ustuvor yordam", text: "Savollaringizga birinchi navbatda javob beramiz." },
];

/** VIP offer: the user pays, uploads the receipt, and the admin turns the perks on after checking it. */
export default function VipS({ initData, balanceCents, back }: { initData: string; balanceCents: number; back: () => void }) {
  const [view, setView] = useState<View>("offer");
  const price = formatSomPlain(VIP_PRICE_SOM);
  return (
    <div className="app-light min-h-screen pb-6">
      <div className="flex items-center gap-3 px-4 pb-3 pt-5">
        <Button variant="ghost" aria-label="Orqaga" onClick={view === "offer" ? back : () => setView("offer")}><ArrowLeft size={24} /></Button>
        <h1 className="home-title flex-1 text-2xl">{VIP_NAME}</h1>
        <span className="home-pill rounded-full px-3 py-1 text-sm font-extrabold">{formatSom(balanceCents)}</span>
      </div>
      {view === "offer" && (
        <div className="space-y-4 px-4">
          <div className="promo-green rounded-3xl p-6 text-center">
            <span className="vip-crown mx-auto grid h-20 w-20 place-items-center rounded-full"><Crown size={42} strokeWidth={2.4} /></span>
            <div className="gift-amount mt-3 text-4xl">VIP a’zo bo‘ling</div>
            <p className="mt-3 text-sm opacity-95">Kutish yo‘q. Pulingiz <b>{hours}</b> ichida kartangizda — va har kuni Green key sovg‘a!</p>
          </div>
          <div className="promo-white rounded-3xl p-5">
            <b className="text-base">VIP sizga nima beradi?</b>
            <ul className="mt-3 space-y-3">
              {PERKS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="vip-perk grid h-10 w-10 shrink-0 place-items-center rounded-2xl"><Icon size={20} strokeWidth={2.6} /></span>
                  <span className="text-sm"><b className="block">{title}</b>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="vip-urgent rounded-3xl p-5 text-center">
            <div className="flex items-center justify-center gap-2 text-sm font-extrabold"><Flame size={18} />FAQAT BUGUN · JOYLAR CHEKLANGAN</div>
            <div className="home-title mt-2 text-4xl">{price}</div>
            <p className="mt-2 text-sm">Bu narx faqat bugun va kam sonli odamga beriladi. Ulgurgan ulgurdi — ertaga bunday imkoniyat bo‘lmaydi!</p>
            <div className="mt-2 flex items-center justify-center gap-1 text-xs font-bold opacity-80"><Clock size={14} />Joylar tugashi bilan taklif yopiladi</div>
          </div>
          <Button onClick={() => setView("pay")} className="btn-green h-auto w-full rounded-full py-3 text-lg font-extrabold">
            <CreditCard />VIP sotib olish — {price}
          </Button>
        </div>
      )}
      {view === "pay" && <Pay sent={() => setView("upload")} note={<>VIP tizimini olish uchun <b>{price}</b> o‘tkazing. O‘tkazgach, chek skrinshotini yuboring: admin tekshirib, VIP ni yoqadi.</>} />}
      {view === "upload" && <UploadReceipt initData={initData} source="vip" done={() => setView("sent")} />}
      {view === "sent" && (
        <div className="promo-white mx-4 rounded-3xl p-6 text-center">
          <PartyPopper className="mx-auto k-green" size={48} />
          <h2 className="home-title mt-3 text-2xl">Chek yuborildi!</h2>
          <p className="mt-2 text-sm">Admin to‘lovni tekshirib, VIP tizimini yoqadi. Shundan so‘ng to‘lovlaringiz <b>{hours}</b> ichida tushadi.</p>
          <Button className="btn-blue mt-5 w-full rounded-full" onClick={back}>Bosh sahifaga qaytish</Button>
        </div>
      )}
    </div>
  );
}
