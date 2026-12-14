// 연도별 신고 내역·올해 집계·조정 계산 (화면과 분리된 순수 함수)
import { emptySim } from "./core.mjs";
import { emptyProfile, bestReturn, compareAll } from "./engine.mjs";

const n = (x) => Math.floor(Number(x) || 0);

// 올해 집계: 달마다 합계 + 지금 속도로 연말까지 예상
export function summarizeCurrent(cur, today = new Date()) {
  const pays = cur?.payments || [];
  const byMonth = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, amount: 0, withheldIncome: 0, withheldLocal: 0, count: 0 }));
  for (const p of pays) {
    const m = byMonth[(n(p.month) || 1) - 1];
    m.amount += n(p.amount); m.withheldIncome += n(p.withheldIncome); m.withheldLocal += n(p.withheldLocal); m.count++;
  }
  const total = byMonth.reduce((s, m) => s + m.amount, 0);
  const wi = byMonth.reduce((s, m) => s + m.withheldIncome, 0);
  const wl = byMonth.reduce((s, m) => s + m.withheldLocal, 0);
  const sameYear = Number(cur?.year) === today.getFullYear();
  // 지급명세서는 한 달 늦게 올라오므로: 자료가 있는 마지막 달과 '지난달' 중 큰 쪽까지를 지난 기간으로 봄
  const lastData = byMonth.reduce((a, m) => (m.count ? m.month : a), 0);
  const monthsSoFar = sameYear ? Math.min(12, Math.max(1, lastData, today.getMonth())) : 12;
  const projected = monthsSoFar ? Math.round(total / monthsSoFar * 12) : total;
  const payers = [...new Set(pays.map((p) => p.payer).filter(Boolean))];
  return { byMonth, total, withheldIncome: wi, withheldLocal: wl, monthsSoFar, projected: sameYear ? projected : total, payers, count: pays.length };
}

// 올해 집계 → 계산 엔진 입력으로 (projected=true면 연말까지 예상치)
export function simFromCurrent(base, cur, { projected = true, industry } = {}) {
  const s = summarizeCurrent(cur);
  const ratio = projected && s.total ? s.projected / s.total : 1;
  return { ...base, year: Number(cur.year) || base.year, industry: industry || base.industry || cur.payments?.[0]?.industry || null, revenue: Math.round(s.total * ratio), withheldIncome: Math.round(s.withheldIncome * ratio), withheldLocal: Math.round(s.withheldLocal * ratio), withheld: null };
}

// 연말 전 조정: 추가 납입·추가 경비를 넣었을 때 세금이 얼마나 줄어드는지
export function whatIf(sim, profile, { umbrella = 0, pensionSavings = 0, irp = 0, extraExpense = 0 } = {}) {
  const before = compareAll(sim, profile);
  const p2 = structuredClone(profile);
  p2.pay.umbrella = n(p2.pay.umbrella) + n(umbrella);
  p2.pay.pensionSavings = n(p2.pay.pensionSavings) + n(pensionSavings);
  p2.pay.irp = n(p2.pay.irp) + n(irp);
  const s2 = structuredClone(sim);
  const cur = s2.expenses.etc || { amount: 0, evidence: "card" };
  s2.expenses.etc = { ...cur, amount: n(cur.amount) + n(extraExpense) };
  const after = compareAll(s2, p2);
  return { before, after, saved: before.best.r.pay - after.best.r.pay, spent: n(umbrella) + n(pensionSavings) + n(irp) + n(extraExpense) };
}

// 지난해 경정청구 확인: 신고한 결정세액 vs 지금 입력한 공제로 다시 계산한 결정세액
const METHOD_KEY = { simple: "simple", double: "double", "estimate-simple": "estimate", "estimate-standard": "estimate" };
export function refundCheck(filed, profile, today = new Date()) {
  const sim = { ...emptySim(), year: filed.year, industry: filed.industry || "940909", revenue: n(filed.revenue), prevRevenue: n(filed.prevRevenue) || null, isNew: !filed.prevRevenue && filed.prevRevenue !== 0 ? false : false };
  if (METHOD_KEY[filed.method] !== "estimate" && filed.expenses != null) sim.expenses = { ...sim.expenses, etc: { amount: n(filed.expenses), evidence: "card" } };
  const r = bestReturn(METHOD_KEY[filed.method] || "estimate", sim, profile || emptyProfile());
  const deadline = new Date(Number(filed.year) + 1 + 5, 4, 31); // 법정신고기한(다음해 5/31)부터 5년
  const open = today <= deadline;
  const over = n(filed.decided) - r.decided; // +면 더 낸 것
  return { recalc: r, over, open, deadline: `${deadline.getFullYear()}.5.31`, worth: open && over >= 10_000 };
}
