// 세금미리보기 계산 엔진 (기능정의서 Core.* 함수) — 화면과 분리된 순수 함수
import { RATE_TABLE_2025, EXPENSE_ITEMS } from "./rates2025.mjs";

const won = (n) => Math.floor(Math.max(0, Number(n) || 0));
const floor10 = (n) => Math.floor(n / 10) * 10;
// 경비율(%)은 소수 첫째 자리까지라 1000분율 정수로 계산해 부동소수점 오차를 없앤다
const pct = (amount, ratePct) => Math.floor((amount * Math.round(ratePct * 10)) / 1000);

export function loadRateTable(year = 2025) {
  if (year !== 2025) throw new Error("RATE_TABLE_NOT_FOUND");
  return RATE_TABLE_2025;
}

export function listIndustries(rt = RATE_TABLE_2025) {
  return rt.industries.map(([code, name, group, simple, simpleOver, standard]) => ({ code, name, group, simple, simpleOver, standard }));
}

export function pickIndustry(code, rt = RATE_TABLE_2025) {
  return listIndustries(rt).find((i) => i.code === code) || null;
}

export const emptySim = () => ({
  year: null, // 비우면 taxCase.defaultYear: 1~5월=작년, 6~12월=올해
  industry: "",
  revenue: null,
  prevRevenue: null,
  isNew: false,
  withheld: null, // 3.3% 떼인 금액 합계
  expenses: Object.fromEntries(EXPENSE_ITEMS.map((e) => [e.key, { amount: null, evidence: "card" }])),
  deductions: { people: 1, pension: null, umbrella: null },
});

// 입력 검사 — 칸별 이유를 전부 돌려준다 (VALIDATION_FAILED 형태)
export function validate(sim) {
  const f = {};
  if (!sim.industry) f.industry = "업종을 골라 주세요";
  if (sim.revenue == null || sim.revenue === "" || !(Number(sim.revenue) >= 0)) f.revenue = "연 매출을 숫자로 넣어 주세요";
  if (!sim.isNew && sim.prevRevenue != null && Number(sim.prevRevenue) < 0) f.prevRevenue = "작년 매출을 확인해 주세요";
  const wh = Number(sim.withheldIncome || 0) + Number(sim.withheldLocal || 0) + (sim.withheldIncome == null && sim.withheldLocal == null ? Number(sim.withheld || 0) : 0);
  if (wh > Number(sim.revenue || 0)) f.withheld = "떼인 세금이 매출보다 클 수 없어요";
  for (const [k, v] of Object.entries(sim.expenses || {})) {
    if (v.amount != null && v.amount !== "" && !(Number(v.amount) >= 0)) f["expense." + k] = "경비 금액을 확인해 주세요";
  }
  const p = Number(sim.deductions?.people);
  if (!(p >= 1 && p <= 20)) f.people = "공제받는 사람 수를 확인해 주세요(본인 포함 1명 이상)";
  return f;
}

export function expenseSummary(sim) {
  let total = 0, main = 0, noEvidence = 0;
  const blanks = [];
  for (const item of EXPENSE_ITEMS) {
    const v = sim.expenses?.[item.key];
    if (!v || v.amount == null || v.amount === "") { blanks.push(item.label); continue; }
    const a = won(v.amount);
    total += a;
    if (item.main) main += a;
    if (v.evidence === "none") noEvidence += a;
  }
  return { total, main, noEvidence, blanks };
}

// 어떤 경비율이 적용되는지, 장부 의무가 무엇인지 판정
export function classify(sim, rt = RATE_TABLE_2025) {
  const ind = pickIndustry(sim.industry, rt);
  if (!ind) return null;
  const g = rt.groups[ind.group];
  const isPersonal = ind.code.startsWith("940");
  const prev = sim.isNew ? null : sim.prevRevenue == null || sim.prevRevenue === "" ? null : won(sim.prevRevenue);
  const rev = won(sim.revenue);
  const prevLimit = isPersonal ? rt.personalServicePrevLimit : g.simplePrev;
  const notes = [];
  let simpleOk;
  if (sim.isNew) simpleOk = rev < g.doubleEntry;
  else if (prev == null) { simpleOk = rev < g.doubleEntry; notes.push("작년 매출을 넣지 않아 단순경비율로 가정했어요"); }
  else simpleOk = prev < prevLimit && rev < g.doubleEntry;
  const doubleEntry = !sim.isNew && prev != null && prev >= g.doubleEntry;
  const penaltyApplies = !sim.isNew && prev != null && prev >= rt.noBookPenalty.exemptPrevBelow;
  return { ind, group: g, isPersonal, simpleOk, doubleEntry, penaltyApplies, prevLimit, notes };
}

export function progressiveTax(base, rt = RATE_TABLE_2025) {
  const b = won(base);
  for (const [limit, rate, ded] of rt.brackets) {
    if (b <= limit) return { tax: Math.max(0, Math.floor(b * rate - ded)), rate };
  }
}

function umbrellaLimit(bizIncome, rt) {
  for (const [lim, cap] of rt.yellowUmbrella) if (bizIncome <= lim) return cap;
}

// 소득금액 → 결정세액 → 지방소득세 → 원천세 차감 (두 방식 공통)
function finish(sim, income, extra, rt) {
  const d = sim.deductions || {};
  const people = Math.max(1, Math.floor(Number(d.people) || 1));
  const personal = people * rt.personalDeduction;
  const pension = won(d.pension);
  const umbrellaPaid = won(d.umbrella);
  const umbrella = Math.min(umbrellaPaid, umbrellaLimit(income, rt));
  const deductTotal = Math.min(income, personal + pension + umbrella);
  const base = income - deductTotal;
  const { tax: computed, rate } = progressiveTax(base, rt);
  const credit = Math.min(computed, rt.standardTaxCredit);
  const penalty = extra.penalty ? Math.floor(computed * rt.noBookPenalty.rate) : 0;
  const decided = computed - credit + penalty;
  const local = floor10(decided * rt.localTaxRate);
  const total = decided + local;
  const withheld = won(sim.withheld);
  const toPay = total - withheld; // 음수면 돌려받을 돈
  return { income, personal, pension, umbrella, umbrellaPaid, deductTotal, base, rate, computed, credit, penalty, decided, local, total, withheld, toPay };
}

export function calcBookkeeping(sim, rt = RATE_TABLE_2025) {
  const rev = won(sim.revenue);
  const ex = expenseSummary(sim);
  const income = Math.max(0, rev - ex.total);
  return { method: "book", label: "장부 신고", revenue: rev, expenses: ex.total, ...finish(sim, income, {}, rt) };
}

export function simpleIncome(rev, c) {
  const { ind, isPersonal } = c;
  let exp;
  if (isPersonal) {
    const tier = RATE_TABLE_2025.personalServiceTier;
    exp = pct(Math.min(rev, tier), ind.simple) + pct(Math.max(0, rev - tier), ind.simpleOver);
  } else exp = pct(rev, ind.simple);
  return { expenses: Math.floor(exp), income: Math.max(0, rev - Math.floor(exp)) };
}

export function calcExpenseRate(sim, rt = RATE_TABLE_2025) {
  const c = classify(sim, rt);
  if (!c) return null;
  const rev = won(sim.revenue);
  const s = simpleIncome(rev, c);
  let income, expenses, kind, cap = null;
  if (c.simpleOk) {
    kind = "단순경비율"; income = s.income; expenses = s.expenses;
  } else {
    kind = "기준경비율";
    const ex = expenseSummary(sim);
    const std = Math.max(0, rev - ex.main - pct(rev, c.ind.standard));
    cap = Math.floor(s.income * (c.doubleEntry ? rt.capMultiplier.double : rt.capMultiplier.simple));
    income = Math.min(std, cap);
    expenses = rev - income;
  }
  const out = finish(sim, income, { penalty: c.penaltyApplies }, rt);
  return { method: "rate", label: kind + " 신고", kind, revenue: rev, expenses, cap, classify: c, ...out };
}

export function addLocalTax(decided, rt = RATE_TABLE_2025) {
  return floor10(won(decided) * rt.localTaxRate);
}

export function netWithholding(total, withheld) {
  return won(total) - won(withheld);
}

export function compare(sim, rt = RATE_TABLE_2025) {
  const errors = validate(sim);
  if (Object.keys(errors).length) return { ok: false, errors };
  const book = calcBookkeeping(sim, rt);
  const rate = calcExpenseRate(sim, rt);
  const ex = expenseSummary(sim);
  const better = book.total <= rate.total ? "book" : "rate";
  const warnings = [];
  if (ex.blanks.length) warnings.push(`비어 있는 경비 ${ex.blanks.length}개는 0으로 계산했어요`);
  if (ex.noEvidence) warnings.push("증빙 없는 경비는 장부 신고 때 인정받기 어려울 수 있어요");
  if (rate.classify.doubleEntry) warnings.push("작년 매출이 복식부기 기준 이상이라 장부(복식부기) 신고가 필요해요");
  if (rate.penalty) warnings.push("장부 없이 신고하면 무기장가산세(산출세액의 20%)가 붙어요");
  warnings.push(...rate.classify.notes);
  return { ok: true, book, rate, better, diff: Math.abs(book.total - rate.total), warnings, blanks: ex.blanks };
}

// 계산 과정 6단계 (선택한 방식 기준)
export function explainSteps(r) {
  return [
    { label: "총수입", value: r.revenue, note: "입력한 1년 매출" },
    { label: "필요경비", value: -r.expenses, note: r.method === "book" ? "입력한 경비 합계" : r.kind + "로 계산" },
    { label: "소득금액", value: r.income, note: "총수입 − 필요경비" },
    { label: "소득공제", value: -r.deductTotal, note: "인적·국민연금·노란우산" },
    { label: "과세표준", value: r.base, note: `세율 ${Math.round(r.rate * 100)}% 구간` },
    { label: "결정세액+지방소득세", value: r.total, note: `소득세 ${r.decided.toLocaleString()} + 지방소득세 10%` },
  ];
}

export function fmtMan(n) {
  const v = Math.round(n / 10_000);
  return v.toLocaleString("ko-KR") + "만 원";
}
