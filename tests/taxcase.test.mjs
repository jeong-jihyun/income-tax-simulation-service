import { test } from "node:test";
import assert from "node:assert/strict";
import { taxCase } from "../lib/taxCase.mjs";
import { compareAll } from "../lib/engine.mjs";
import { emptySim } from "../lib/core.mjs";
import { emptyProfile } from "../lib/engine.mjs";
import { buildPack } from "../lib/consultPack.mjs";
import { whatIf } from "../lib/records.mjs";
const pays = Array.from({ length: 11 }, (_, i) => ({ month: i + 1, payer: "A", amount: 2_700_000, withheldIncome: 81_000, withheldLocal: 8_100 }));
const base = { ...emptySim(), year: 2026, industry: "940909", revenue: 29_700_000, withheldIncome: null, profile: emptyProfile(), records: { filed: [], current: { year: 2026, payments: pays } } };
const D = new Date(2026, 11, 15);
test("직접 넣은 매출이 있어도 그 해 홈택스 자료가 있으면 자료 기준 하나로 계산", () => {
  const c = taxCase(base, D);
  assert.equal(c.source, "records");
  assert.equal(c.months, 11); // 12월 중순: 11월치까지 → 11개월
  assert.equal(c.sim.revenue, Math.round(29_700_000 / 11 * 12));
  assert.ok(c.sim.withheldIncome > 0);
});
test("첫 화면·조정·상담 자료가 같은 금액", () => {
  const c = taxCase(base, D); const pay = compareAll(c.sim, base.profile).best.r.pay;
  assert.equal(whatIf(c.sim, base.profile, {}).before.best.r.pay, pay);
  const t = buildPack(base, { summary: true }, {}, D);
  assert.ok(t.includes(Math.abs(pay).toLocaleString("ko-KR")));
});
test("‘직접 입력으로 계산’을 고르면 입력값", () => {
  const c = taxCase({ ...base, useManual: true }, D);
  assert.equal(c.source, "manual"); assert.equal(c.sim.revenue, 29_700_000);
});
test("다른 해를 계산 중이면 올해 자료를 섞지 않음", () => {
  const c = taxCase({ ...base, year: 2025, revenue: 30_000_000 }, D);
  assert.equal(c.source, "manual"); assert.equal(c.sim.revenue, 30_000_000);
});
test("업종을 안 골랐으면 아무 업종으로 계산하지 않음", () => {
  assert.equal(taxCase({ ...base, industry: null }, D).ready, false);
});
