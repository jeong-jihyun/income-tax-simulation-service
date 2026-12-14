import { test } from "node:test";
import assert from "node:assert/strict";
import { emptySim, compare, progressiveTax, calcExpenseRate, calcBookkeeping, validate, classify } from "../lib/core.mjs";

const sim = (o = {}) => ({ ...emptySim(), industry: "940909", ...o });

test("세율 구간 경계값(누진공제)", () => {
  assert.equal(progressiveTax(14_000_000).tax, 840_000);
  assert.equal(progressiveTax(50_000_000).tax, 6_240_000);
  assert.equal(progressiveTax(88_000_000).tax, 15_360_000);
  assert.equal(progressiveTax(150_000_000).tax, 37_060_000);
  assert.equal(progressiveTax(0).tax, 0);
});

test("단순경비율 3,000만 원 프리랜서(940909) — 공개 계산 예시와 일치", () => {
  const r = calcExpenseRate(sim({ revenue: 30_000_000, prevRevenue: 20_000_000, withheld: 990_000 }));
  assert.equal(r.kind, "단순경비율");
  assert.equal(r.expenses, 19_230_000);
  assert.equal(r.income, 10_770_000);
  assert.equal(r.base, 9_270_000);
  assert.equal(r.computed, 556_200);
  assert.equal(r.decided, 486_200);
  assert.equal(r.local, 48_620);
  assert.equal(r.toPay, 534_820 - 990_000);
});

test("인적용역 4천만 원 초과분은 초과율", () => {
  const r = calcExpenseRate(sim({ revenue: 50_000_000, prevRevenue: 30_000_000 }));
  assert.equal(r.expenses, 25_640_000 + 4_970_000);
});

test("직전연도 3,600만 원 이상이면 기준경비율 + 무기장가산세", () => {
  const r = calcExpenseRate(sim({ revenue: 50_000_000, prevRevenue: 50_000_000 }));
  assert.equal(r.kind, "기준경비율");
  assert.equal(r.income, 50_000_000 - 8_700_000);
  assert.ok(r.penalty > 0);
  assert.equal(r.penalty, Math.floor(r.computed * 0.2));
});

test("기준경비율 소득은 단순경비율 소득×2.8배를 넘지 않음", () => {
  const s = sim({ industry: "940302", revenue: 60_000_000, prevRevenue: 40_000_000 }); // 배우 등: 단순 29.0/10.6, 기준 5.9
  const r = calcExpenseRate(s);
  const simpleInc = 60_000_000 - (40_000_000 * 0.29 + 20_000_000 * 0.106);
  assert.ok(r.income <= Math.floor(simpleInc * 2.8));
});

test("장부 신고는 실제 경비, 빈 경비는 경고", () => {
  const s = sim({ revenue: 48_000_000, prevRevenue: 40_000_000 });
  s.expenses.equipment = { amount: 3_200_000, evidence: "card" };
  s.expenses.software = { amount: 960_000, evidence: "card" };
  const b = calcBookkeeping(s);
  assert.equal(b.income, 48_000_000 - 4_160_000);
  const c = compare(s);
  assert.ok(c.ok);
  assert.ok(c.warnings[0].includes("비어 있는 경비"));
});

test("노란우산 한도: 사업소득 4천만 원 이하 600만 원", () => {
  const s = sim({ revenue: 30_000_000, prevRevenue: 10_000_000, deductions: { people: 1, pension: 0, umbrella: 9_000_000 } });
  assert.equal(calcExpenseRate(s).umbrella, 6_000_000);
});

test("입력 검사 메시지", () => {
  const e = validate({ ...emptySim(), revenue: 100, withheld: 200 });
  assert.equal(e.industry, "업종을 골라 주세요");
  assert.equal(e.withheld, "떼인 세금이 매출보다 클 수 없어요");
});

test("신규 사업자는 직전연도 없이 단순경비율", () => {
  assert.equal(classify(sim({ revenue: 60_000_000, isNew: true })).simpleOk, true);
  assert.equal(classify(sim({ revenue: 80_000_000, isNew: true })).simpleOk, false);
});
