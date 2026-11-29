<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Import bundled profile imagery from `src/assets` so the frontend can serve it without external image dependencies.
- Keep the reusable Lootzy UI independent of TanStack routes so a separate Vite static entry can host the same React application without a Node server.
- Verify raw Telegram initData on every Cloud API request; browser identity is display-only, and separate server-managed Telegram roles authorize admin operations.
- Keep account changes, case openings and withdrawal reservations/refunds atomic in service-role-only database functions so retries and concurrent requests cannot duplicate money or keys.
- Never import browser balances into trusted accounts; ad rewards are granted only by the database trigger with its daily cap and minimum gap, because client reports are untrusted.
- Use the public authenticated-by-Telegram API for the separately hosted Vite entry, preserving route-independent shared UI.
- Select pure static dist output for local npm builds and retain TanStack builds in the managed Lovable environment; static hosting must not discard the separately deployed trusted API.
- Ad progress counts the trigger-verified ad events, so caps live in one server-side place.
- The Telegram bot runs through the gateway webhook at /api/public/telegram/webhook, verified by a secret derived from the connection key; referral confirmation and referral key grants happen only in the service-role database function after a live channel-membership check, so referrals cannot be claimed without a real subscription.
- Bot notices (withdrawals, referrals) are best-effort and must never fail or roll back the money operation that triggered them.
- The static mini app's API URL lives in scripts/api-url.mjs and must be this project's own published URL, because a remix keeps the old URL and silently reads the old project's database.
- Bonus entries and weighted draws use a service-role-only, role-checked database function with a transaction lock, distinct persisted ranks and atomic prize grants; retries must never reroll or award twice.
- Keep bonus UI route-independent and expose its operations through the Telegram-verified API so static hosting uses the same trusted game state.

- Rotate bonus games with independent round IDs and service-role functions; preserve completed rounds and balances so old results cannot enter or pay out again in a new round.
- Mining runs persist their exchange rate and payout at admin activation; service-role-only settlement locks each due run and credits it once, with hourly reconciliation plus settlement on authenticated reads.
- Withdrawal queue numbers are immutable global ticket numbers assigned by an insert trigger; persisted deadlines are independent of payment status and never automatically mark a transfer paid.
- Purchase-promotion UI uses one fixed shared window and server clock offset; contact-only offers never grant rewards from browser clicks and remain independent of TanStack routes for static hosting.
- Lootzy was migrated from the portrait-page-reimagined repository; its schema lives in drizzle/migrations of this project's own Lovable Cloud database, and the static mini app and bot webhook must point at this project's own published URL only after existing records are imported, so users never lose balances during cutover.
- Wheel spins consume admin-granted per-wheel spin counters in one service-role function, never the money balance, so payment confirmation stays a manual admin step and retries cannot spend or add a spin twice.
- Paid offers (wheels, VIP) share one receipt endpoint; the section name and price in the admin caption come from a shared rules module, so the admin sees the same offer the user paid for.
- The card-payout bonus is drawn once and its card saved once by a service-role-only database function; it never asks the user for a payment, because the amount is not backed by an earned balance.
