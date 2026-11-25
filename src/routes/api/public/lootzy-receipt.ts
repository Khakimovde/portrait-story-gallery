import { createFileRoute } from "@tanstack/react-router";
import { verifyTelegramProfile } from "@/lib/telegram";
import { receiptCaption, sendReceiptPhoto } from "@/lib/lootzy-bot";
import { RECEIPT_MAX_BYTES } from "@/lib/lootzy-spin-rules";
import { receiptSource } from "@/lib/lootzy-gift-rules";

const cors = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };
const ALLOWED = /^image\/(jpeg|png|webp|heic|heif|gif)$/;

// Payment screenshots: Telegram-verified sender, size/type checked, throttled, then forwarded to admins.
export const Route = createFileRoute("/api/public/lootzy-receipt")({ server: { handlers: {
  OPTIONS: () => new Response(null, { status: 204, headers: { ...cors, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS" } }),
  POST: async ({ request }) => {
    let form: FormData;
    try { form = await request.formData(); } catch { return Response.json({ error: "Rasmni qayta yuklang" }, { status: 400, headers: cors }); }
    const initData = form.get("initData");
    const photo = form.get("photo");
    let profile;
    try {
      if (typeof initData !== "string" || initData.length > 16384) throw new Error();
      profile = await verifyTelegramProfile(initData);
    } catch { return Response.json({ error: "Telegram orqali qayta kiring" }, { status: 401, headers: cors }); }
    if (!(photo instanceof File) || photo.size === 0) return Response.json({ error: "Skrinshotni tanlang" }, { status: 400, headers: cors });
    if (!ALLOWED.test(photo.type)) return Response.json({ error: "Faqat rasm (JPG, PNG) yuboring" }, { status: 400, headers: cors });
    if (photo.size > RECEIPT_MAX_BYTES) return Response.json({ error: "Rasm 10 MB dan oshmasin" }, { status: 400, headers: cors });
    try {
      const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
      const account = await db.from("lootzy_accounts").select("balance_cents").eq("telegram_id", profile.id).maybeSingle();
      if (account.error) throw new Error(account.error.message);
      if (!account.data) return Response.json({ error: "Avval botga /start bosing" }, { status: 400, headers: cors });
      const recent = await db.from("lootzy_receipts").select("created_at").eq("telegram_id", profile.id).gte("created_at", new Date(Date.now() - 86400000).toISOString()).order("created_at", { ascending: false });
      if (recent.error) throw new Error(recent.error.message);
      if (recent.data[0] && Date.now() - Date.parse(recent.data[0].created_at) < 60000) return Response.json({ error: "Bir daqiqadan keyin qayta yuboring" }, { status: 429, headers: cors });
      if (recent.data.length >= 10) return Response.json({ error: "Bugun juda ko‘p chek yuborildi, ertaga urinib ko‘ring" }, { status: 429, headers: cors });
      const admins = await db.from("lootzy_roles").select("telegram_id").eq("role", "admin");
      if (admins.error) throw new Error(admins.error.message);
      if (!admins.data.length) throw new Error("Admin topilmadi");
      const caption = receiptCaption(profile, account.data.balance_cents, receiptSource(form.get("source")));
      let delivered = 0;
      for (const a of admins.data) { try { await sendReceiptPhoto(a.telegram_id, photo, caption); delivered++; } catch { /* try the next admin */ } }
      if (!delivered) throw new Error("Chekni adminga yuborib bo‘lmadi, birozdan keyin qayta urinib ko‘ring");
      const saved = await db.from("lootzy_receipts").insert({ telegram_id: profile.id });
      if (saved.error) console.error("Receipt log failed", saved.error.message);
      return Response.json({ ok: true }, { headers: cors });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "Xizmat xatosi" }, { status: 400, headers: cors });
    }
  },
} } });
