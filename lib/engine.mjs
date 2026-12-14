// 세금미리보기 2.5단계 계산 엔진 — 종합소득세 신고서(소득세법 시행규칙 별지 제40호서식) 세액계산 순서
// 종합소득금액 → 소득공제 → 과세표준 → 산출세액 → 세액감면 → 세액공제 → 결정세액 → 가산세 → 기납부세액 → 납부할 세액 (+지방소득세)
import { RATE_TABLE_2025 as RT, RULES_2025 as R0, YEARS, EXPENSE_ITEMS } from "./rates2025.mjs";

// 연도별 규칙: 2025 기준에 그 해 바뀐 값만 덮어씀
export function rulesFor(year = 2025) {
  const y = YEARS[year] || YEARS[2025];
  const R = structuredClone(R0);
  R.year = year; R.y = y;
  if (y.dependentIncomeMax) { R.dependentIncomeMax = y.dependentIncomeMax; R.dependentWageOnlyMax = y.dependentWageOnlyMax; }
  if (y.rentCap) R.rent.cap = y.rentCap;
  if (y.transitRate) R.card.transit = y.transitRate;
  if (y.startupSmallMax) R.startup.smallRevenueMax = y.startupSmallMax;
  return R;
}
let R = R0;
import { classify, progressiveTax, expenseSummary, simpleIncome } from "./core.mjs";

const w = (n) => Math.floor(Math.max(0, Number(n) || 0));
const f10 = (n) => Math.floor(n / 10) * 10;
const pct = (amount, ratePct) => Math.floor((amount * Math.round(ratePct * 10)) / 1000);
const mul = (a, r) => Math.floor(a * r);

export const emptyProfile = () => ({
  wage: { has: false, gross: null, insurance: null, paidTax: null }, // 총급여, 건강·고용보험(근로자 부담), 연말정산 결정세액
  biz: { midPrepaid: null, carryLoss: null, startup: { on: false, youth: false, outsideMetro: true, small: false } },
  me: { female: false, married: false, single: false, disabled: false, elder: false, faithful: false, eFiling: true },
  family: [], // {rel:'spouse'|'child'|'parent'|'sibling', age, incomeOk, disabled, newborn}
  pay: { nationalPension: null, umbrella: null, pensionSavings: null, irp: null },
  card: { credit: null, debit: null, culture: null, market: null, transit: null },
  special: { insurance: null, disabledInsurance: null, medicalSelf: null, medicalOther: null, medicalPrem: null, medicalIvf: null, eduSelf: null, eduKids: [], rent: null },
  donation: { political: null, hometown: null, special: null, general: null, religious: null },
  life: { marriedThisYear: false, birthOrder: 0 },
});

// 미리 떼인 세금: 소득세·지방소득세 따로 입력(권장). 예전 합계 입력(withheld)은 10/11로 나눔
export function withheldSplit(sim) {
  if (sim.withheldIncome != null || sim.withheldLocal != null) return { income: w(sim.withheldIncome), local: w(sim.withheldLocal) };
  const all = w(sim.withheld);
  const income = Math.floor(all * 10 / 11);
  return { income, local: all - income };
}

// ---------- 근로소득 ----------
export function wageDeduction(gross) {
  const g = w(gross);
  for (const [lim, base, rate, from] of R.wageDeduction) {
    if (g <= lim) return Math.min(R.wageDeductionCap, base + mul(g - from, rate));
  }
}
export function wageCreditCap(gross) {
  const g = w(gross);
  if (g <= 33_000_000) return 740_000;
  if (g <= 70_000_000) return Math.max(660_000, 740_000 - mul(g - 33_000_000, 0.008));
  if (g <= 120_000_000) return Math.max(500_000, 660_000 - mul(g - 70_000_000, 0.5));
  return Math.max(200_000, 500_000 - mul(g - 120_000_000, 0.5));
}
export function wageCredit(wageTax, gross) {
  const t = w(wageTax);
  const c = t <= R.wageCredit.lowTax ? mul(t, R.wageCredit.lowRate) : R.wageCredit.base + mul(t - R.wageCredit.lowTax, R.wageCredit.highRate);
  return Math.min(c, wageCreditCap(gross));
}

// ---------- 인적공제 ----------
export function personal(p, totalIncome) {
  // 가족 소득요건(R.dependentIncomeMax)은 화면 안내에 쓰고, 판정은 사용자가 체크한 incomeOk로
  const fam = p.family || [];
  const ok = fam.filter((m) => m.incomeOk !== false && (m.disabled || (m.rel === "spouse") || (m.rel === "child" && m.age <= 20) || (m.rel === "parent" && m.age >= 60) || (m.rel === "sibling" && (m.age <= 20 || m.age >= 60))));
  const basic = (1 + ok.length) * RT.personalDeduction;
  let extra = 0;
  const lines = [];
  const people = [{ ...p.me, self: true }, ...ok];
  for (const m of people) {
    if (m.elder || (m.age >= 70)) { extra += R.extra.elder; lines.push("경로우대"); }
    if (m.disabled) { extra += R.extra.disabled; lines.push("장애인"); }
  }
  const hasSpouse = ok.some((m) => m.rel === "spouse") || p.me.married;
  if (p.me.single && !hasSpouse && ok.some((m) => m.rel === "child")) { extra += R.extra.single; lines.push("한부모"); }
  else if (p.me.female && totalIncome <= R.extra.womanIncomeMax && (p.me.married || ok.length > 0)) { extra += R.extra.woman; lines.push("부녀자"); }
  const yr = R.year || 2025;
  const kids8 = ok.filter((m) => m.rel === "child" && (m.age <= 20 || m.disabled) && (R.y?.childBornMax ? yr - m.age <= R.y.childBornMax : m.age >= 8)).length;
  const kidsAll = ok.filter((m) => m.rel === "child" && m.age <= 20).length;
  return { count: 1 + ok.length, basic, extra, lines, excluded: fam.length - ok.length, kids8, kidsAll };
}

// ---------- 신용카드 등 소득공제 (근로자만) ----------
export function cardDeduction(c, gross, kids = 0) {
  const g = w(gross);
  if (!g) return { amount: 0, note: "근로소득이 없으면 받을 수 없어요" };
  const low = g <= R.card.cultureWageMax ? 0 : 1;
  let credit = w(c.credit), debit = w(c.debit), culture = w(c.culture);
  const market = w(c.market), transit = w(c.transit);
  if (low) { credit += culture; culture = 0; } // 7천만 원 초과자는 문화비 별도 공제 없음
  const min = mul(g, R.card.thresholdRate);
  const total = credit + debit + culture + market + transit;
  if (total <= min) return { amount: 0, min, total, note: `총급여의 25%(${min.toLocaleString()}원)를 넘게 써야 공제돼요` };
  let excl;
  if (min <= credit) excl = mul(min, R.card.credit);
  else if (min <= credit + debit + culture) excl = mul(credit, R.card.credit) + mul(min - credit, R.card.debit);
  else excl = mul(credit, R.card.credit) + mul(debit + culture, R.card.debit) + mul(min - credit - debit - culture, R.card.market);
  const possible = mul(credit, R.card.credit) + mul(debit, R.card.debit) + mul(culture, R.card.culture) + mul(market, R.card.market) + mul(transit, R.card.transit) - excl;
  let baseCap = R.card.baseCap[low];
  if (R.y?.cardKidAdd && kids) baseCap += Math.min(kids * R.y.cardKidAdd[low], R.y.cardKidAddCap[low]);
  const base = Math.min(possible, baseCap);
  const over = possible - base;
  const extraPool = mul(market, R.card.market) + mul(transit, R.card.transit) + mul(culture, R.card.culture);
  const extra = Math.min(over, extraPool, R.card.extraCap[low]);
  return { amount: base + extra, min, total, base, extra };
}

function umbrellaCap(bizIncome) {
  for (const [lim, cap] of RT.yellowUmbrella) if (bizIncome <= lim) return cap;
}

function hometownCredit(a0) {
  const a = Math.min(a0, R.donation.hometownCap);
  if (!a) return 0;
  const s = Math.min(a, R.donation.hometownSmall);
  let v = Math.floor(s * 100 / 110);
  if (R.y?.hometownMidRate) { const mid = Math.min(Math.max(0, a - 100_000), 100_000); v += mul(mid, R.y.hometownMidRate) + mul(Math.max(0, a - 200_000), R.donation.hometownRate); }
  else v += mul(a - s, R.donation.hometownRate);
  return v;
}

// ---------- 사업소득금액 (신고 방식별) ----------
function bizIncomeFor(method, sim, c) {
  const rev = w(sim.revenue);
  const ex = expenseSummary(sim);
  if (method === "simple" || method === "double") return { income: rev - ex.total, expenses: ex.total, note: "수입 − 장부 경비" };
  const s = simpleIncome(rev, c);
  if (c.simpleOk && !c.doubleEntry) return { income: s.income, expenses: s.expenses, kind: "단순경비율", note: "수입 × 단순경비율" };
  const stdRate = c.doubleEntry ? c.ind.standard / 2 : c.ind.standard; // 복식부기의무자 추계: 기준경비율의 1/2
  const std = rev - ex.main - pct(rev, stdRate);
  const cap = Math.floor(s.income * (c.doubleEntry ? RT.capMultiplier.double : RT.capMultiplier.simple));
  const income = Math.max(0, Math.min(std, cap));
  return { income, expenses: rev - income, kind: "기준경비율", cap, note: c.doubleEntry ? "복식부기의무자는 기준경비율의 1/2만 적용" : "수입 − 주요경비 − 수입×기준경비율 (단순경비율 소득×2.8배 한도)" };
}

// ---------- 한 가지 신고 방식으로 신고서 전체 계산 ----------
export function fileReturn(method, sim, p, useStd = false) {
  R = rulesFor(sim.year);
  const c = classify(sim);
  const lines = []; // 신고서 칸 순서대로 보여 줄 줄
  const add = (label, value, note) => lines.push({ label, value, note });
  const isBook = method !== "estimate";
  const hasWage = p.wage.has && w(p.wage.gross) > 0;

  // 1. 소득금액
  const b = bizIncomeFor(method, sim, c);
  let bizIncome = b.income; // 음수면 결손금
  add("사업 총수입금액", w(sim.revenue));
  add("필요경비", -b.expenses, b.note);
  const gross = hasWage ? w(p.wage.gross) : 0;
  const wd = hasWage ? wageDeduction(gross) : 0;
  let wageIncome = gross - wd;
  if (hasWage) add("근로소득금액", wageIncome, `총급여 ${gross.toLocaleString()} − 근로소득공제 ${wd.toLocaleString()}`);
  // 당해 결손금 통산(장부 신고만): 사업 결손을 근로소득에서 뺌
  if (bizIncome < 0) {
    if (isBook) { const use = Math.min(-bizIncome, wageIncome); wageIncome -= use; add("결손금 통산", -use, "사업 적자를 근로소득에서 뺌"); }
    bizIncome = 0;
  }
  // 이월결손금(장부 신고만, 15년)
  let carry = 0;
  if (isBook && w(p.biz.carryLoss)) {
    const fromBiz = Math.min(w(p.biz.carryLoss), bizIncome); bizIncome -= fromBiz;
    const fromWage = Math.min(w(p.biz.carryLoss) - fromBiz, wageIncome); wageIncome -= fromWage;
    carry = fromBiz + fromWage;
    add("이월결손금 공제", -carry, "장부로 신고할 때만 · 15년 이내 발생분");
  } else if (!isBook && w(p.biz.carryLoss)) add("이월결손금 공제", 0, "추계(경비율) 신고는 이월결손금을 뺄 수 없어요");
  const total = bizIncome + wageIncome; // 종합소득금액
  add("종합소득금액", total);

  // 2. 소득공제
  const per = personal(p, total);
  const pension = w(p.pay.nationalPension);
  const wageIns = hasWage && !useStd ? w(p.wage.insurance) : 0; // 특별소득공제(근로자) — 표준세액공제를 고르면 못 받음
  const card = cardDeduction(p.card, gross, per.kidsAll);
  const umb = Math.min(w(p.pay.umbrella), umbrellaCap(bizIncome), bizIncome);
  const capped = Math.min(card.amount + umb, R.incomeDeductionTotalCap); // 종합한도 대상
  const dedRaw = per.basic + per.extra + pension + wageIns + capped;
  const ded = Math.min(dedRaw, total);
  add("소득공제", -ded, `인적 ${per.count}명 ${(per.basic + per.extra).toLocaleString()} · 연금보험료 ${pension.toLocaleString()}${hasWage ? ` · 건강·고용보험 ${wageIns.toLocaleString()} · 카드 ${card.amount.toLocaleString()}` : ""} · 노란우산 ${umb.toLocaleString()}`);

  // 3. 과세표준·산출세액
  const base = total - ded;
  const { tax: T, rate } = progressiveTax(base);
  add("과세표준", base);
  add("산출세액", T, `세율 ${Math.round(rate * 100)}% 구간`);
  const bizShare = total ? bizIncome / total : 0;
  const wageShare = total ? wageIncome / total : 0;

  // 4. 세액감면: 창업중소기업(조특법 제6조) — 사업소득 비율만큼
  let reduce = 0;
  const st = p.biz.startup;
  if (st.on) {
    const r = R.startup;
    const small = w(sim.revenue) <= r.smallRevenueMax;
    const ratio = st.youth ? (st.outsideMetro ? r.youthOut : r.youthIn) : small ? (st.outsideMetro ? r.smallOut : r.smallIn) : (st.outsideMetro ? r.normalOut : r.normalIn);
    reduce = Math.min(Math.floor(T * bizShare * ratio), r.cap);
    add("세액감면(창업중소기업)", -reduce, `사업소득분 산출세액 × ${Math.round(ratio * 100)}%${!st.youth && small ? " (수입 8천만 원 이하 생계형)" : ""} · 최저한세는 반영 안 함`);
  }

  // 5. 세액공제
  const cr = [];
  const credit = (label, v, note) => { if (v > 0) cr.push({ label, value: v, note }); };
  if (hasWage) credit("근로소득세액공제", wageCredit(Math.floor(T * wageShare), gross), "근로소득분 산출세액 기준, 총급여별 한도");
  const k = per.kids8;
  credit("자녀세액공제", k === 0 ? 0 : k === 1 ? R.child.one : R.child.two + (k - 2) * R.child.eachOver2, `8세 이상 자녀 ${k}명`);
  if (p.life.birthOrder > 0) credit("출산·입양 세액공제", R.birth[Math.min(p.life.birthOrder, 3) - 1], `${p.life.birthOrder}째`);
  // 연금계좌
  const ps = Math.min(w(p.pay.pensionSavings), R.pension.savingsCap);
  const pAll = Math.min(ps + w(p.pay.irp), R.pension.totalCap);
  const pHigh = (!bizIncome && hasWage) ? gross <= R.pension.wageOnlyMax : total <= R.pension.incomeMax;
  credit("연금계좌세액공제", mul(pAll, pHigh ? R.pension.highRate : R.pension.lowRate), `${pHigh ? 15 : 12}% · 연금저축 600만·합산 900만 한도`);
  // 특별세액공제: 근로자 또는 성실사업자(의료·교육·월세)
  const faithful = !!p.me.faithful;
  let special = 0;
  const sp = p.special;
  if (hasWage) special += Math.min(w(sp.insurance), R.insurance.cap) * R.insurance.rate + Math.min(w(sp.disabledInsurance), R.insurance.cap) * R.insurance.disabledRate;
  if (hasWage || faithful) {
    // 의료비: 총급여 3% 문턱(성실사업자는 사업소득금액 기준으로 단순화), 일반 부양가족 700만 한도
    const thr = mul(hasWage ? gross : bizIncome, R.medical.threshold);
    let other = w(sp.medicalOther), self = w(sp.medicalSelf), prem = w(sp.medicalPrem), ivf = w(sp.medicalIvf);
    let rest = thr;
    const cut = (x) => { const u = Math.min(x, rest); rest -= u; return x - u; };
    other = Math.min(cut(other), R.medical.generalCap); self = cut(self); prem = cut(prem); ivf = cut(ivf);
    special += (other + self) * R.medical.rate + prem * R.medical.premRate + ivf * R.medical.ivfRate;
    const kids = (sp.eduKids || []).reduce((s, e) => s + Math.min(w(e.amount), e.college ? R.education.collegeCap : R.education.kidCap), 0);
    special += (w(sp.eduSelf) + kids) * R.education.rate;
  }
  special = Math.floor(special);
  // 월세: 총급여 8천만(종합소득 7천만) 이하 근로자·성실사업자
  let rentC = 0;
  const rentOk = hasWage ? gross <= R.rent.wageMax && total <= R.rent.incomeMax : faithful && total <= R.rent.incomeMax;
  if (rentOk && w(sp.rent)) {
    const high = (hasWage ? gross <= R.rent.highWageMax && total <= R.rent.highIncomeMax : total <= R.rent.highIncomeMax) || (R.y?.rentYouthHigh && p.me.youth);
    rentC = mul(Math.min(w(sp.rent), R.rent.cap), high ? R.rent.highRate : R.rent.rate);
  }
  // 보험·의료·교육·월세 합계는 근로소득분(성실사업자는 사업소득분) 산출세액을 넘지 못함
  const specialCap = Math.floor(T * (hasWage ? wageShare : bizShare));
  // 기부금: 정치자금·고향사랑은 모두, 특례·일반은 근로소득 있으면 세액공제(사업소득만이면 필요경비 대상 → 여기선 제외 안내)
  const d = p.donation;
  const dc = (x, small, overRate, over3Rate) => { const a = w(x); if (!a) return 0; const s = Math.min(a, small); let v = Math.floor(s * 100 / 110) + mul(Math.min(a, R.donation.over3) - s, overRate); if (over3Rate) v += mul(Math.max(0, a - R.donation.over3), over3Rate); return v; };
  let don = dc(d.political, R.donation.politicalSmall, R.donation.politicalOverRate, R.donation.politicalOver3Rate) + hometownCredit(w(d.hometown));
  const spc = Math.min(w(d.special), total);
  const gBase = total - spc; // 일반기부금 한도는 (소득금액 − 특례기부금) 기준
  const genLimit = w(d.religious) ? Math.floor(gBase * 0.1) + Math.min(Math.floor(gBase * 0.2), w(d.general)) : Math.floor(gBase * 0.3);
  const gen = spc + Math.min(w(d.general) + w(d.religious), genLimit);
  const genCredit = hasWage && gen ? mul(Math.min(gen, R.donation.over1), R.donation.rate) + mul(Math.max(0, Math.min(gen, R.donation.over3) - R.donation.over1), R.donation.rate1) + mul(Math.max(0, gen - R.donation.over3), R.donation.rate3) : 0;
  don += genCredit;
  // 표준세액공제(useStd) 또는 특별소득·특별세액·월세 공제 — 둘 중 하나만 (compare에서 두 번 계산해 유리한 쪽 선택)
  const std = hasWage ? R.standardCredit.wage : faithful ? R.standardCredit.faithful : R.standardCredit.biz;
  if (useStd) { credit("표준세액공제", std, hasWage ? "특별공제를 안 받는 근로자 13만 원" : faithful ? "성실사업자 12만 원" : "사업자 7만 원"); don = don - (hasWage && gen ? genCredit : 0); }
  else { credit("특별세액공제(보험·의료·교육)", Math.min(special, specialCap), hasWage ? "근로소득분 산출세액 한도" : "성실사업자"); credit("월세 세액공제", Math.min(rentC, Math.max(0, specialCap - special)), "1,000만 원 한도"); }
  credit("기부금 세액공제", don, hasWage ? "정치자금·고향사랑·특례·일반" : "정치자금·고향사랑 (사업소득만 있으면 특례·일반 기부금은 장부 경비로)");
  if (p.life.marriedThisYear && !R.y?.noMarriage) credit("혼인세액공제", R.marriage, "2024~2026년 혼인신고, 생애 1회");
  if (method === "double" && !c.doubleEntry) credit("기장세액공제", Math.min(Math.floor(T * bizShare * R.bookCredit.rate), R.bookCredit.cap), "간편장부대상자가 복식부기로 신고 · 20%, 100만 원 한도");
  const deemedNoFile = !isBook && c.doubleEntry; // 복식부기의무자 추계 = 무신고
  if (p.me.eFiling && !deemedNoFile) credit("전자신고세액공제", R.eFilingCredit, "홈택스로 직접 신고");
  let room = T - reduce;
  const creditsApplied = cr.map((x) => { const v = Math.min(x.value, room); room -= v; return { ...x, value: v }; }).filter((x) => x.value > 0);
  for (const x of creditsApplied) add(x.label, -x.value, x.note);
  const creditSum = creditsApplied.reduce((s, x) => s + x.value, 0);

  // 6. 결정세액
  const decided = T - reduce - creditSum;
  add("결정세액", decided);

  // 7. 가산세(추계 신고)
  let penalty = 0, penaltyNote = "";
  if (!isBook) {
    const noBook = c.penaltyApplies ? Math.floor(T * bizShare * R.penalty.noBook) : 0;
    if (c.doubleEntry) {
      const prepaidForPenalty = withheldSplit(sim).income + (hasWage ? w(p.wage.paidTax) : 0) + w(p.biz.midPrepaid);
      const noFile = Math.max(Math.floor(Math.max(0, decided - prepaidForPenalty) * R.penalty.noFile), Math.floor(w(sim.revenue) * R.penalty.noFileRevenueRate));
      penalty = Math.max(noBook, noFile);
      penaltyNote = "복식부기의무자의 추계 신고는 무신고로 봐요 — 무신고·무기장 가산세 중 큰 금액";
    } else if (noBook) { penalty = noBook; penaltyNote = "작년 매출 4,800만 원 이상 · 무기장가산세 20%"; }
    if (penalty) add("가산세", penalty, penaltyNote);
  }
  const totalTax = decided + penalty;
  add("총결정세액", totalTax);

  // 8. 기납부세액
  const split = withheldSplit(sim);
  const bizWithheld = split.income, bizWithheldAll = split.income + split.local;
  const wagePaid = hasWage ? w(p.wage.paidTax) : 0;
  const mid = w(p.biz.midPrepaid);
  const prepaid = bizWithheld + wagePaid + mid;
  add("기납부세액", -prepaid, `중간예납 ${mid.toLocaleString()} · 원천징수 소득세 ${bizWithheld.toLocaleString()}${hasWage ? ` · 연말정산 ${wagePaid.toLocaleString()}` : ""}`);
  const payIncome = totalTax - prepaid;
  add(payIncome >= 0 ? "납부할 소득세" : "환급받을 소득세", payIncome);

  // 9. 지방소득세(소득세 결정세액의 10%) — 이미 낸 지방소득세 차감
  const local = f10(totalTax * RT.localTaxRate);
  const localPaid = (bizWithheldAll - bizWithheld) + (hasWage ? Math.floor(wagePaid * 0.1) : 0);
  const payLocal = local - localPaid;
  add("지방소득세", payLocal, `총결정세액의 10% ${local.toLocaleString()} − 이미 낸 ${localPaid.toLocaleString()}`);

  return { method, kind: b.kind, bizIncome: b.income, total, ded, base, rate, T, reduce, credits: creditsApplied, decided, penalty, penaltyNote, totalTax, prepaid, payIncome, local, payLocal, pay: payIncome + payLocal, lines, person: per, card };
}

// 표준세액공제로 계산한 것과 특별공제로 계산한 것 중 세금이 적은 쪽
export function bestReturn(method, sim, p) {
  const a = fileReturn(method, sim, p, false), b = fileReturn(method, sim, p, true);
  return b.pay < a.pay ? { ...b, stdChosen: true } : { ...a, stdChosen: false };
}

// ---------- 가능한 신고 방식 모두 비교 ----------
export function compareAll(sim, p) {
  const c = classify(sim);
  if (!c) return null;
  const methods = [];
  const book = c.doubleEntry
    ? [{ key: "double", label: "복식부기 장부", allowed: true, why: "작년 매출이 복식부기 기준 이상 → 의무" }]
    : [{ key: "simple", label: "간편장부", allowed: true, why: "간편장부대상자" }, { key: "double", label: "복식부기 장부", allowed: true, why: "선택 시 기장세액공제 20%" }];
  for (const m of book) methods.push({ ...m, r: bestReturn(m.key, sim, p) });
  const est = bestReturn("estimate", sim, p);
  methods.push({ key: "estimate", label: (est.kind || "경비율") + " 추계", allowed: !c.doubleEntry, why: c.doubleEntry ? "복식부기의무자는 추계 시 무신고 가산세" : c.simpleOk ? "작년 매출 기준 단순경비율 대상" : "작년 매출 기준 기준경비율 대상", r: est });
  const ok = methods.filter((m) => m.allowed);
  const best = ok.reduce((a, m) => (m.r.pay < a.r.pay ? m : a), ok[0]);
  return { classify: c, methods, best };
}
