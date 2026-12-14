// 모든 화면이 같은 숫자를 보이도록 하는 "계산 기준" 하나.
// 규칙: 계산할 해(sim.year)의 홈택스 지급 자료(올해 집계)가 있으면 그 금액·떼인 세금으로 계산하고,
//       그 해가 아직 진행 중이면 연말까지 같은 속도로 예상. 사용자가 '직접 입력으로 계산'을 고르면 입력값 사용.
//       업종·경비·공제·가족은 항상 '계산' 화면 입력값을 씀.
import { summarizeCurrent, simFromCurrent } from "./records.mjs";
export function defaultYear(today = new Date()) { return today.getMonth() + 1 <= 5 ? today.getFullYear() - 1 : today.getFullYear(); }
export function taxCase(sim, today = new Date()) {
  const year = Number(sim.year) || defaultYear(today);
  const cur = sim.records?.current;
  const s = summarizeCurrent(cur, today);
  const hasRecords = !!cur && Number(cur.year) === year && s.total > 0;
  const fromRecords = hasRecords && !sim.useManual;
  const running = year === today.getFullYear() && s.monthsSoFar < 12;
  const eff = fromRecords ? { ...simFromCurrent(sim, cur, { projected: running }), industry: sim.industry || null } : { ...sim, year };
  const ready = !!eff.industry && eff.revenue != null && eff.revenue !== "" && Number(eff.revenue) >= 0;
  const basis = fromRecords
    ? `${year}년 홈택스 지급 자료 ${s.count}건${running ? ` · ${s.monthsSoFar}개월치로 연말까지 예상` : ""}`
    : "‘계산’ 화면에 직접 넣은 숫자";
  return { year, sim: eff, ready, source: fromRecords ? "records" : "manual", hasRecords, projected: fromRecords && running, months: s.monthsSoFar, basis, summary: s };
}
