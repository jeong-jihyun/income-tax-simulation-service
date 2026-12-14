import { test } from "node:test";
import assert from "node:assert/strict";
import { BANNERS, pickBanner } from "../lib/banners.js";
test("화면 자신으로 가는 배너는 안 나옴", () => {
  for (let s = 0; s < 20; s++) { const b = pickBanner("adjust", "mid", new Date("2026-12-15"), s); assert.ok(b && b.href !== "/adjust"); }
});
test("12월엔 연말 공제 팁, 5월엔 신고 팁", () => {
  assert.equal(pickBanner("home", "mid", new Date("2026-12-15"), 0).id, "tip-dec");
  assert.equal(pickBanner("home", "mid", new Date("2027-05-10"), 0).id, "tip-may");
});
test("아래 자리는 공식 사이트·광고만, 공식은 https", () => {
  for (let s = 0; s < 8; s++) assert.ok(["official", "ad"].includes(pickBanner("home", "bottom", new Date(), s).kind));
  for (const b of BANNERS.filter((b) => b.kind === "official")) assert.match(b.href, /^https:\/\//);
});
