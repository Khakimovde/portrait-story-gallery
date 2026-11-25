import { useState } from "react";
import { ArrowLeft, Banknote, CreditCard, PartyPopper, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatSom } from "@/lib/lootzy-currency";
import { formatSomPlain } from "@/lib/lootzy-spin-rules";
import { GIFT_NAME, GIFT_PRICE_SOM, giftBonusSom } from "@/lib/lootzy-gift-rules";
import { Pay, UploadReceipt } from "./discounts";

type View = "offer" | "pay" | "upload" | "sent";

/** Personal bonus offer: the user pays, uploads the receipt, and the admin adds the bonus after checking it. */
export default function GiftS({ initData, telegramId, balanceCents, back }: { initData: string; telegramId: number; balanceCents: number; back: () => void }) {
  const [view, setView] = useState<View>("offer");
  const bonus = formatSomPlain(giftBonusSom(telegramId));
  const price = formatSomPlain(GIFT_PRICE_SOM);
  return (
    <div className="app-light min-h-screen pb-6">
      <div className="flex items-center gap-3 px-4 pb-3 pt-5">
        <Button variant="ghost" aria-label="Orqaga" onClick={view === "offer" ? back : () => setView("offer")}><ArrowLeft size={24} /></Button>
        <h1 className="home-title flex-1 text-2xl">{GIFT_NAME}</h1>
        <span className="home-pill rounded-full px-3 py-1 text-sm font-extrabold">{formatSom(balanceCents)}</span>
      </div>
      {view === "offer" && (
        <div className="space-y-4 px-4">
          <div className="promo-pink rounded-3xl p-6 text-center">
            <span className="gift-coin mx-auto grid h-20 w-20 place-items-center rounded-full"><Banknote size={42} strokeWidth={2.4} /></span>
            <div className="mt-3 flex items-center justify-center gap-1 text-sm font-bold opacity-95"><Sparkles size={16} />Sizning shaxsiy bonusingiz</div>
            <div className="gift-amount mt-2 text-5xl">{bonus}</div>
            <p className="mt-3 text-sm opacity-95">Bu summa faqat sizga tegishli — har bir foydalanuvchida boshqacha.</p>
          </div>
          <div className="promo-white rounded-3xl p-5 text-sm">
            <b className="text-base">Bonusni qanday olaman?</b>
            <ol className="mt-3 space-y-2">
              <li><b>1.</b> «To‘lov qilish»ni bosib, kartaga <b>{price}</b> o‘tkazing.</li>
              <li><b>2.</b> To‘lov chekining skrinshotini yuboring.</li>
              <li><b>3.</b> Admin tekshiradi va <b>{bonus}</b> balansingizga qo‘shiladi.</li>
            </ol>
          </div>
          <Button onClick={() => setView("pay")} className="btn-red h-auto w-full flex-col rounded-full py-3 text-lg font-extrabold">
            <span className="flex items-center gap-2"><CreditCard />To‘lov qilish — {price}</span>
          </Button>
        </div>
      )}
      {view === "pay" && <Pay sent={() => setView("upload")} note={<>Bonusni olish uchun <b>{price}</b> o‘tkazing. O‘tkazgach, chek skrinshotini yuboring: admin tekshirib, <b>{bonus}</b> bonusni balansingizga qo‘shadi.</>} />}
      {view === "upload" && <UploadReceipt initData={initData} source="gift" done={() => setView("sent")} />}
      {view === "sent" && (
        <div className="promo-white mx-4 rounded-3xl p-6 text-center">
          <PartyPopper className="mx-auto k-green" size={48} />
          <h2 className="home-title mt-3 text-2xl">Chek yuborildi!</h2>
          <p className="mt-2 text-sm">Admin to‘lovni tekshirib, <b>{bonus}</b> bonusni balansingizga qo‘shadi.</p>
          <Button className="btn-blue mt-5 w-full rounded-full" onClick={back}>Bosh sahifaga qaytish</Button>
        </div>
      )}
    </div>
  );
}
