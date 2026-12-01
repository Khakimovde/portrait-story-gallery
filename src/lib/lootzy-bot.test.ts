import { describe, expect, it } from "vitest";
import { isSubscribedStatus, menuKeyboard, parseStartReferrer, subscribeKeyboard, withdrawalText } from "./lootzy-bot";

describe("bot referral start", () => {
  it("reads the referrer from /start ref_<id>", () => expect(parseStartReferrer("/start ref_12345")).toBe(12345));
  it("ignores plain /start and malformed payloads", () => {
    expect(parseStartReferrer("/start")).toBeNull();
    expect(parseStartReferrer("/start ref_abc")).toBeNull();
  });
});

describe("channel subscription check", () => {
  it.each(["member", "administrator", "creator"])("%s counts as subscribed", status => expect(isSubscribedStatus({ status })).toBe(true));
  it.each(["left", "kicked"])("%s is not subscribed", status => expect(isSubscribedStatus({ status })).toBe(false));
  it("restricted user counts only while still a member", () => {
    expect(isSubscribedStatus({ status: "restricted", is_member: false })).toBe(false);
    expect(isSubscribedStatus({ status: "restricted", is_member: true })).toBe(true);
  });
});

describe("bot keyboards", () => {
  it("subscribe prompt links @Lootzy_en with a confirm button", () => {
    expect(subscribeKeyboard.inline_keyboard[0]?.[0]).toMatchObject({ url: "https://t.me/Lootzy_en" });
    expect(subscribeKeyboard.inline_keyboard[1]?.[0]).toMatchObject({ callback_data: "check_sub" });
  });
  it("Start opens this project's published mini app with no other actions", () => {
    const rows = menuKeyboard.inline_keyboard;
    expect(rows[0]?.[0]).toMatchObject({ web_app: { url: "https://portrait-story-gallery.lovable.app" } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveLength(1);
  });
});

describe("withdrawal notices", () => {
  it.each(["pending", "approved", "paid", "rejected"])("has a message for %s", status => expect(withdrawalText(status, 500, "visa")).toContain("60 000 so‘m"));
});
