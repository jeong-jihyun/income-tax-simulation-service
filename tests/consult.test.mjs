import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPack } from "../lib/consultPack.mjs";
import { emptySim } from "../lib/core.mjs";
import { emptyProfile } from "../lib/engine.mjs";
const sim = { ...emptySim(), industry: "940909", revenue: 30000000, year: 2025, profile: emptyProfile(),
  records: { filed: [{ year: 2025, revenue: 30000000, decided: 466200, pay: -433800 }], current: { year: 2026, payments: [{ month: 3, payer: "A", amount: 1000000, withheldIncome: 30000, withheldLocal: 3000 }] } } };
const d = new Date("2026-12-15");
test("고른 항목만 들어감 — 아무것도 안 고르면 개인정보·숫자 없음", () => {
  const t = buildPack(sim, {}, { name: "홍길동", phone: "010" }, d);
  assert.ok(!t.includes("홍길동") && !t.includes("30,000,000"));
});
test("연락처는 고른 경우에만", () => {
  assert.ok(buildPack(sim, { contact: true }, { name: "홍길동" }, d).includes("이름: 홍길동"));
  assert.ok(!buildPack(sim, { records: true }, { name: "홍길동" }, d).includes("홍길동"));
});
test("요약·내역 내용", () => {
  const t = buildPack(sim, { summary: true, records: true, checklist: true }, {}, d);
  assert.ok(t.includes("가장 유리"));
  assert.ok(t.includes("2025년 귀속: 수입 30,000,000원"));
  assert.ok(t.includes("3월 1,000,000원"));
  assert.ok(t.includes("■ 절세 체크 결과"));
});
