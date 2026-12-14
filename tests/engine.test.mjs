import { test } from "node:test";
import assert from "node:assert/strict";
import { emptySim } from "../lib/core.mjs";
import { emptyProfile, wageDeduction, wageCreditCap, wageCredit, cardDeduction, fileReturn, bestReturn, compareAll, personal } from "../lib/engine.mjs";

const sim = (o = {}) => ({ ...emptySim(), industry: "940909", ...o });
const prof = (f = (p) => p) => { const p = emptyProfile(); p.me.eFiling = false; return f(p); };

test("근로소득공제 구간(소득세법 제47조)", () => {
  assert.equal(wageDeduction(5_000_000), 3_500_000);
  assert.equal(wageDeduction(45_000_000), 12_000_000);
  assert.equal(wageDeduction(100_000_000), 14_750_000);
  assert.equal(wageDeduction(200_000_000), 16_750_000);
  assert.equal(wageDeduction(500_000_000), 20_000_000); // 한도 2,000만
});

test("근로소득세액공제 55%/30%와 총급여별 한도(제59조)", () => {
  assert.equal(wageCreditCap(33_000_000), 740_000);
  assert.equal(wageCreditCap(50_000_000), 660_000);
  assert.equal(wageCreditCap(80_000_000), 500_000);
  assert.equal(wageCreditCap(200_000_000), 200_000);
  assert.equal(wageCredit(1_000_000, 30_000_000), 550_000);
  assert.equal(wageCredit(2_000_000, 30_000_000), 740_000);
});

test("신용카드 등 소득공제 — 25% 문턱·공제율·추가한도", () => {
  assert.equal(cardDeduction({ credit: 15_000_000, debit: 5_000_000 }, 40_000_000).amount, 2_250_000);
  assert.equal(cardDeduction({ credit: 15_000_000, debit: 5_000_000, market: 2_000_000 }, 40_000_000).amount, 3_050_000);
  assert.equal(cardDeduction({ credit: 5_000_000 }, 40_000_000).amount, 0);
  assert.equal(cardDeduction({ credit: 50_000_000 }, 0).amount, 0); // 근로소득 없으면 불가
});

test("사업소득만(940909 단순경비율 3,000만) — 공개 예시와 일치, 표준세액공제 7만", () => {
  const r = bestReturn("estimate", sim({ revenue: 30_000_000, prevRevenue: 20_000_000, withheld: 990_000 }), prof());
  assert.equal(r.T, 556_200);
  assert.equal(r.decided, 486_200);
  assert.equal(r.local, 48_620);
  assert.equal(r.pay, 486_200 + 48_620 - 990_000);
});

test("근로+사업 합산: 근로소득세액공제는 근로소득분 산출세액 기준, 표준세액공제 13만", () => {
  const p = prof((p) => { p.wage = { has: true, gross: 40_000_000, insurance: null, paidTax: 0 }; return p; });
  const r = bestReturn("estimate", sim({ revenue: 20_000_000, prevRevenue: 10_000_000 }), p);
  assert.equal(r.total, 28_750_000 + 7_180_000);
  assert.equal(r.T, 3_904_500);
  assert.equal(r.credits.find((c) => c.label === "근로소득세액공제").value, 684_000);
  assert.equal(r.credits.find((c) => c.label === "표준세액공제").value, 130_000);
  assert.equal(r.decided, 3_904_500 - 684_000 - 130_000);
});

test("인적공제·경로우대·자녀세액공제(2025: 1명 25만)", () => {
  const p = prof((p) => { p.family = [{ rel: "child", age: 10, incomeOk: true }, { rel: "parent", age: 72, incomeOk: true }, { rel: "parent", age: 65, incomeOk: false }]; return p; });
  const per = personal(p, 30_000_000);
  assert.equal(per.basic, 4_500_000);
  assert.equal(per.extra, 1_000_000);
  assert.equal(per.excluded, 1);
  const r = fileReturn("simple", sim({ revenue: 60_000_000, prevRevenue: 20_000_000 }), p);
  assert.equal(r.credits.find((c) => c.label === "자녀세액공제").value, 250_000);
});

test("간편장부대상자가 복식부기로 신고하면 기장세액공제 20%(100만 한도)", () => {
  const s = sim({ revenue: 60_000_000, prevRevenue: 40_000_000 });
  const d = fileReturn("double", s, prof()), e = fileReturn("simple", s, prof());
  const bc = d.credits.find((c) => c.label === "기장세액공제").value;
  assert.equal(bc, Math.min(Math.floor(d.T * 0.2), 1_000_000));
  assert.ok(!e.credits.find((c) => c.label === "기장세액공제"));
});

test("복식부기의무자 추계는 기준경비율 1/2 + 무신고·무기장 가산세 중 큰 금액, 비교에서 제외", () => {
  const s = sim({ revenue: 90_000_000, prevRevenue: 80_000_000 });
  const all = compareAll(s, prof());
  const est = all.methods.find((m) => m.key === "estimate");
  assert.equal(est.allowed, false);
  assert.ok(est.r.penalty >= Math.floor(90_000_000 * 0.0007));
  assert.ok(all.methods.find((m) => m.key === "double").allowed);
  assert.ok(!all.methods.find((m) => m.key === "simple"));
});

test("이월결손금은 장부 신고만 공제", () => {
  const p = prof((p) => { p.biz.carryLoss = 5_000_000; return p; });
  const s = sim({ revenue: 40_000_000, prevRevenue: 30_000_000 });
  assert.equal(fileReturn("simple", s, p).total, 35_000_000);
  assert.equal(fileReturn("estimate", s, p).total, fileReturn("estimate", s, prof()).total);
});

test("창업중소기업 감면(청년·과밀억제권역 외 100%)은 사업소득분만", () => {
  const p = prof((p) => { p.biz.startup = { on: true, youth: true, outsideMetro: true }; return p; });
  const r = fileReturn("simple", sim({ revenue: 50_000_000, isNew: true }), p);
  assert.equal(r.reduce, r.T);
  assert.equal(r.decided, 0);
});

test("[검토 반영] 노란우산 4구간: 사업소득 4천만~6천만이면 500만 한도", () => {
  const p = prof((p) => { p.pay.umbrella = 6_000_000; return p; });
  const r = fileReturn("simple", sim({ revenue: 50_000_000, prevRevenue: 30_000_000 }), p);
  assert.ok(r.lines.find((l) => l.label === "소득공제").note.includes("노란우산 5,000,000"));
});

test("[검토 반영] 2025년 귀속 특례·일반기부금은 3천만 초과도 30%", () => {
  const p = prof((p) => { p.wage = { has: true, gross: 300_000_000, insurance: 0, paidTax: 0 }; p.donation.special = 40_000_000; return p; });
  const r = fileReturn("simple", sim({ revenue: 10_000_000, prevRevenue: 10_000_000 }), p);
  const d = r.credits.find((c) => c.label === "기부금 세액공제").value;
  assert.equal(d, 1_500_000 + 6_000_000 + 3_000_000);
});

test("[검토 반영] 생계형 창업(비청년·밖·매출 8천만 이하) 100%, 초과면 50%", () => {
  const p = prof((p) => { p.biz.startup = { on: true, youth: false, outsideMetro: true }; return p; });
  const a = fileReturn("simple", sim({ revenue: 70_000_000, isNew: true }), p);
  const b = fileReturn("simple", sim({ revenue: 90_000_000, isNew: true }), p);
  assert.equal(a.reduce, a.T);
  assert.equal(b.reduce, Math.floor(b.T * 0.5));
});

test("[검토 반영] 복식부기의무자 추계는 전자신고세액공제 없음", () => {
  const all = compareAll(sim({ revenue: 90_000_000, prevRevenue: 80_000_000 }), (() => { const p = emptyProfile(); p.me.eFiling = true; return p; })());
  assert.ok(!all.methods.find((m) => m.key === "estimate").r.credits.find((c) => c.label === "전자신고세액공제"));
});

test("[검토 반영] 21세 이상 장애인 자녀도 자녀세액공제", () => {
  const p = prof((p) => { p.family = [{ rel: "child", age: 25, incomeOk: true, disabled: true }]; return p; });
  const r = fileReturn("simple", sim({ revenue: 60_000_000, prevRevenue: 20_000_000 }), p);
  assert.equal(r.credits.find((c) => c.label === "자녀세액공제").value, 250_000);
});

// ===== 연도별 =====
test("[연도] 2026년 귀속: 2017년생(만 9세)은 자녀세액공제 제외, 2016년생은 포함", () => {
  const p = prof((p) => { p.family = [{ rel: "child", age: 9, incomeOk: true }, { rel: "child", age: 10, incomeOk: true }]; return p; });
  const r = fileReturn("simple", sim({ year: 2026, revenue: 60_000_000, prevRevenue: 20_000_000 }), p);
  assert.equal(r.credits.find((c) => c.label === "자녀세액공제").value, 250_000);
});

test("[연도] 2026년 귀속: 자녀 2명이면 카드 기본한도 +100만", () => {
  const p = prof((p) => { p.family = [{ rel: "child", age: 3, incomeOk: true }, { rel: "child", age: 5, incomeOk: true }]; return p; });
  // 직접 cardDeduction 호출은 R 상태에 의존하므로 fileReturn 결과로 확인
  p.wage = { has: true, gross: 40_000_000, insurance: 0, paidTax: 0 };
  p.card = { credit: 40_000_000, debit: 10_000_000 };
  const r25 = fileReturn("simple", sim({ year: 2025, revenue: 10_000_000, prevRevenue: 10_000_000 }), p);
  const r26 = fileReturn("simple", sim({ year: 2026, revenue: 10_000_000, prevRevenue: 10_000_000 }), p);
  assert.equal(r25.card.amount, 3_000_000);
  assert.equal(r26.card.amount, 4_000_000);
});

test("[연도] 2026년 귀속 고향사랑 20만 원 = 90,909 + 40,000", () => {
  const p = prof((p) => { p.donation.hometown = 200_000; return p; });
  const r = fileReturn("simple", sim({ year: 2026, revenue: 60_000_000, prevRevenue: 20_000_000 }), p);
  assert.equal(r.credits.find((c) => c.label === "기부금 세액공제").value, 90_909 + 40_000);
});

test("[연도] 2027년 귀속: 결혼세액공제 없음", () => {
  const p = prof((p) => { p.life.marriedThisYear = true; return p; });
  const r = fileReturn("simple", sim({ year: 2027, revenue: 60_000_000, prevRevenue: 20_000_000 }), p);
  assert.ok(!r.credits.find((c) => c.label === "혼인세액공제"));
});

test("[원천세] 소득세·지방소득세 따로 넣으면 그대로 기납부 처리 (2.2%)", () => {
  const r = fileReturn("estimate", sim({ year: 2027, revenue: 30_000_000, prevRevenue: 20_000_000, withheldIncome: 600_000, withheldLocal: 60_000 }), prof());
  assert.equal(r.prepaid, 600_000);
  assert.equal(r.payLocal, r.local - 60_000);
});
