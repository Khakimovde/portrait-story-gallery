import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  sendMessage: vi.fn(),
  isChannelMember: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc } }));
vi.mock("@/lib/lootzy-bot", async (original) => ({
  ...await original<typeof import("./lootzy-bot")>(),
  sendMessage: mocks.sendMessage,
  isChannelMember: mocks.isChannelMember,
  webhookSecret: async () => "test-webhook-secret",
}));

import { Route } from "../routes/api/public/telegram/webhook";

describe("Telegram /start", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("TELEGRAM_API_KEY", "test-key");
    mocks.rpc.mockResolvedValue({ data: null, error: null });
    mocks.sendMessage.mockResolvedValue({});
  });

  it.each([false, true])("opens the published app regardless of channel membership (%s)", async (member) => {
    mocks.isChannelMember.mockResolvedValue(member);
    const handler = (Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }).server.handlers.POST;
    const response = await handler({ request: new Request("https://example.test/api/public/telegram/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Telegram-Bot-Api-Secret-Token": "test-webhook-secret" },
      body: JSON.stringify({ update_id: 1, message: { text: "/start", chat: { id: 12345, type: "private" }, from: { id: 12345, first_name: "Test" } } }),
    }) });
    expect(response.status).toBe(200);
    expect(mocks.sendMessage).toHaveBeenCalledExactlyOnceWith(12345, expect.any(String), {
      inline_keyboard: [[{ text: "🚀 Boshlash", web_app: { url: "https://portrait-story-gallery.lovable.app" } }]],
    });
    expect(mocks.rpc.mock.calls.filter(call => call[0] === "lootzy_confirm_subscription")).toHaveLength(member ? 1 : 0);
  });
});