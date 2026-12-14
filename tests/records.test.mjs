import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeCurrent, simFromCurrent, whatIf, refundCheck } from "../lib/records.mjs";
import { emptySim } from "../lib/core.mjs";
import { emptyProfile } from "../lib/engine.mjs";

test("올해 집계: 달별 합계와 연말 예상", () => {
  const cur = { year: 2026, payments: [{ month: 1, amount: 3_000_000, withheldIncome: 90_000, withheldLocal: 9_000 }, { month: 2, amount: 2_000_000, withheldIncome: 60_000, withheldLocal: 6_000 }] };
  const s = summarizeCurrent(cur, new Date(2026, 1, 20)); // 2월
  assert.equal(s.total, 5_000_000);
  assert.equal(s.withheldIncome, 150_000);
  assert.equal(s.projected, 30_000_000);
  const sim = simFromCurrent(emptySim(), cur, { projected: false });
  assert.equal(sim.revenue, 5_000_000);
});

test("연말 조정: 노란우산을 더 넣으면 세금이 줄어듦", () => {
  const sim = { ...emptySim(), year: 2026, industry: "940909", revenue: 60_000_000, prevRevenue: 50_000_000 };
  const p = emptyProfile(); p.me.eFiling = false;
  const w = whatIf(sim, p, { umbrella: 3_000_000 });
  assert.ok(w.saved > 0);
});

test("경정청구 확인: 신고 때 빠진 공제가 있으면 더 낸 금액·기한", () => {
  const filed = { year: 2025, method: "estimate-simple", industry: "940909", revenue: 30_000_000, prevRevenue: 20_000_000, decided: 486_200 };
  const p = emptyProfile(); p.me.eFiling = false; p.family = [{ rel: "parent", age: 72, incomeOk: true }];
  const r = refundCheck(filed, p, new Date(2026, 11, 14));
  assert.ok(r.over > 0);
  assert.equal(r.open, true);
  assert.equal(r.deadline, "2031.5.31");
});
