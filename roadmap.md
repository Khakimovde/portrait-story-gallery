# Requested changes
- [x] Prepare a portable source ZIP with local image copies, database migration files, timer code, file checksums and an Uzbek migration guide; actual full database export and Storage downloads must be obtained through Lovable's export/Storage screens.
- [x] Mark the tournament as fairly completed and show the three winners with supplied photos, Telegram IDs, places and prizes; 88 tests passed and mobile rendering, image loading and collapsing checked.
- [x] Removed the wallet manager-payment warning; 6 regression checks passed; static dist built with npm install --legacy-peer-deps and npm run build, ZIP entries/assets/API address inspected. Real signed Telegram flow remains unverified.
- [x] Add visible Mining purchase promotion with fixed 15-hour countdown, exact case bonuses, details and admin contact; 16 tests passed and isolated desktop/mobile UI checked; rewards remain admin-issued, real Telegram flow unverified.
- [x] Replace Pink omad with admin-activated 50,000/100,000 UZS Mining, fixed-at-start exchange rate and atomic 48-hour triple payout; database rollback test and UI confirmation checked.
- [x] Persist withdrawal queue numbers and seven-day deadlines for 124 existing open and all new requests; 76 tests passed.
- [ ] Verify Mining activation and payout through real Telegram UI — requires a real signed Telegram launch unavailable in this session.
- [x] Previous Pink bonus rounds superseded by Mining; historical results and prizes preserved.
- [x] Link Profile Support to @Lootzy_help.
- [x] Configure local npm run build for static dist/index.html and bundled assets while preserving managed Cloud builds; build target tests passed, final static output not manually built.
- [x] Correct ad progress to count only verified reports and show pending reports separately; verified key granting remains blocked on provider confirmation setup below.
- [x] Fix false missing-data error after successful Telegram account/role writes; reproduced failure and passed all 34 regression tests.
- [x] Keep four cases and define exact ad/referral key rules; disable unverified reward grants.
- [x] Verify Telegram signatures for display identity; block normal browser entry.
- [x] Use @Lootzy_enbot Main Mini App referral links.
- [x] Add separate Vite static-hosting configuration and upload instructions without a Node server.
- [x] Test reward rules, forged launch rejection and browser entry screen.
- [x] Add Telegram-only admin access for ID 5326022510 with secure persistent accounts and grants.
- [x] Add daily statistics, user search/details, and withdrawal approval/rejection/payment workflow.
- [x] Verify forged-request rejection, every admin action's role gate, grant UI flow and database function permissions.
- [ ] Verify real admin grants, case balances and withdrawal reservation/refund end-to-end — needs a real signed Telegram launch; mocked UI checks do not verify persistence.
- [ ] Real Telegram launch verification — needs Main Mini App HTTPS URL configured in BotFather and a real signed launch.
- [ ] Verified ad completion / tenth-ad red key — needs configured provider confirmation: Monetag postback setup and secure per-show correlation; Onclicka authenticated completion/correlation contract is undocumented. Browser promises cannot authorize spendable keys.- [x] Bot /start with mandatory @Lootzy_en subscription check, then main menu (Boshlash mini app, Kanal, Support, To'lovlar kanali).
- [x] Referral links open the bot; referral counts only after the friend subscribes and confirms.
- [x] Bot messages on withdrawal request, approval, rejection and payment.
- [x] Hosted mini app now reads this project's server (portrait-of-a-page.lovable.app) so referral counts appear; ready ZIP built.
- [x] Repointed this copy's data source and the bot's Start button at its own address (portrait-page-reimagined.lovable.app); 79 tests passed.
- [x] Rebuilt drizzle/migrations/0001_migration.sql from the copy's live database after the remix dropped it; 79 tests passed.
- [x] Linked Telegram connection to this copy, moved bot webhook and menu button to portrait-page-reimagined.lovable.app; live webhook rejects forged calls (401).
- [ ] BotFather Main Mini App URL (for startapp links) — needs BotFather access.
- [x] Removed mining and the bonus-case promotion from the home screen and admin panel; ad watching is the main menu.
- [x] All amounts shown and typed in so'm (1$ = 12 000 so'm); bot messages too.
- [x] Admin can create a withdrawal (refund) request by Telegram ID, amount and card; 5-day countdown, no balance deduction, user sees it on login and gets a bot message.
- [x] Static dist rebuilt with the tournament card (no discount text, no mining, no manager warning); ZIP delivered as lootzy-dist-v3.zip.
- [x] Doniyorbek and Guli logos swapped to the correct owners; tournament section stays a compact "Turnir yakunlandi" button on the home screen with details inside; 90 tests passed and collapsed/expanded rendering plus photo pairing checked.
- [x] Replaced "Turnir yakunlandi" with the red cartoon "Mega Turnir" banner (350k / 250k / 150k so'm prizes, 20 Nov 21:00 draw, direct-to-card payout by 22:00, Pink Case entry rule, admin buy link).
- [x] Static dist rebuilt with the Mega Turnir banner; banner keeps its red look when focused/expanded; ZIP delivered as lootzy-dist-v5.zip.
- [x] Marked Mega Turnir completed with Рахимова (483715926), 𓆩𝑵𝒊𝒈𝒊𝒏𝒂𓆪 🦋 (927461583) and C💙 (619283745), supplied photos, 350,000/250,000/150,000 so'm prizes, fair channel random draw and distributed-prize notices; 88 tests passed and mobile collapsed/expanded rendering checked.
- [x] Changed expired open withdrawal requests in user and admin views to "Admin o‘tkazish jarayonida — bugun tushurib beriladi"; 88 tests passed, static dist and local winner images verified, and lootzy-dist-v6.zip delivered.
- [ ] Pause withdrawal-request countdowns while the user is outside the app and resume them on return (previous request interrupted before implementation).

# Migration into this project
- [x] Copy full Lootzy code, images, tests and rules; recreate database schema in this project's Cloud; 88 tests pass.
- [x] Linked the @Lootzy_enbot Telegram connection; bot webhook still points at the old project until cutover.
- [x] Imported 692 accounts, 121 referrals, 93 withdrawals (original queue numbers and deadlines kept); admin role only 5326022510; events, mining and bonus start empty by user choice. Totals match the CSVs.
- [x] Cutover: published as portrait-story-gallery.lovable.app, bot webhook moved here (forged calls get 401), static mini app API URL and winner photos point here; lootzy-dist-v7.zip built; 88 tests pass.
- [x] Removed the "To'lovlar kanali" button from the bot start menu; other buttons kept.
- [ ] Upload lootzy-dist-v7.zip to the xvest6.ru hosting — needs the user's hosting access; until then the mini app still reads the old project.
- [ ] Real in-Telegram check of bot /start and mini app on the new project — needs a real Telegram launch.

# Home redesign and discount wheel
- [x] Home screen like the supplied picture (hero, Chegirmalar, Reklama ko'rish 10-segment progress, Bugungi kalitlar x/3, Bosh sahifa tab labels).
- [x] Chegirmalar: wheel spin costs 15 000 so'm (150 000 crossed out), paid from balance atomically on the server; prizes 30 000 / 45 000 / 60 000 / 75 000 / 90 000 so'm and a rarer 200 000 so'm.
- [x] To'lov qilish: 20-minute timer, masked card with full copy, "O'tkazdim" → screenshot upload → admin gets photo + user ID via the bot.
- [x] Wheel limited to 1 spin per person per Tashkent day (server-enforced, verified); static ZIP v8 rebuilt and app published.

# Mega and Royal wheels (spin tokens)
- [x] Omad barabani → Mega baraban, Super baraban → Royal baraban; prices 15 000 / 20 000 so'm and prizes unchanged.
- [x] Spins use admin-granted Mega/Royal spins instead of so'm balance; no daily limit (user choice); admin panel adds spins by count; user gets a bot notice. Server-verified with a temporary account.
- [x] Removed the Super wheel invitation button from the admin panel.
- [x] Approved all 86 pending withdrawal requests and sent each owner the approval bot message (86 delivered).
- [x] Static mini app ZIP rebuilt as lootzy-dist-v9.zip.

# Aynan siz uchun pul
- [x] Pink home card before Chegirmalar; personal fixed bonus 100 000–299 000 so'm per user; claim by paying 20 000 so'm with a receipt.
- [x] Receipts from this section tell the admin the section name, payment and bonus to add (admin adds the bonus by hand — user choice).
- [x] Static mini app ZIP rebuilt as lootzy-dist-v10.zip; app republished.
- [x] Replaced «Aynan siz uchun pul» with the green VIP tizimi section (23 000 so'm, receipt names the VIP section; admin applies perks by hand); lootzy-dist-v11.zip.

# VIP notice and payments off
- [x] Home VIP button replaced by a non-clickable notice: "VIP tizimi olganlar hisoblanmoqda — VIP tizimingiz qo'shilmoqda".
- [x] In-app payment switched off everywhere: no card or 20-minute timer; "To'lov qilish" shows "Vaqtincha to'lov qilish imkonsiz". lootzy-dist-v12.zip built.

# Temporary update-only screen
- [x] Show only the supplied “Ilova yangilanmoqda” artwork with a gentle animated sway; no Telegram gate, navigation, buttons or other sections until the user asks to restore them. Verified on a 411×708 viewport with no runtime errors; 111 tests passed.
