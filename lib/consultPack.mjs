// 세무사 상담 자료(글) 만들기 — 사용자가 고른 항목만 넣음. 서버로 보내지 않고 사용자가 직접 전달
import { compareAll } from "./engine.mjs";
import { expenseSummary } from "./core.mjs";
import { summarizeCurrent, simFromCurrent, refundCheck } from "./records.mjs";
const w = (n) => `${Math.round(Number(n) || 0).toLocaleString("ko-KR")}원`;
export function buildPack(sim, pick = {}, contact = {}, today = new Date()) {
  const L = ["[세금미리보기 상담 자료]", `만든 날: ${today.toLocaleDateString("sv-SE")}`, "※ 입력한 숫자로 계산한 모의 계산이에요. 실제 신고 전 확인을 부탁드려요.", ""];
  const rec = sim.records || {};
  const cur = summarizeCurrent(rec.current, today);
  if (pick.contact) {
    L.push("■ 연락처");
    if (contact.name) L.push(`이름: ${contact.name}`);
    if (contact.phone) L.push(`전화: ${contact.phone}`);
    if (contact.email) L.push(`이메일: ${contact.email}`);
    if (contact.memo) L.push(`문의 내용: ${contact.memo}`);
    L.push("");
  }
  if (pick.summary) {
    L.push("■ 예상 세액·신고 방식");
    const base = cur.total > 0 ? simFromCurrent(sim, rec.current, { projected: true }) : sim;
    const all = base.industry && base.revenue ? compareAll(base, sim.profile) : null;
    if (!all) L.push("업종·매출이 아직 없어 계산하지 못했어요.");
    else {
      L.push(`업종 코드: ${base.industry} · ${base.year || ""}년 귀속${cur.total > 0 ? " (올해 소득을 연말까지 같은 속도로 가정)" : ""}`);
      L.push(`매출(수입금액): ${w(base.revenue)}`);
      const ex = expenseSummary(base); if (ex.total) L.push(`입력한 경비 합계: ${w(ex.total)}`);
      for (const m of all.methods) L.push(`- ${m.label}${m.key === all.best.key ? " ★가장 유리" : ""}${m.allowed ? "" : " (불가)"}: ${m.r.pay < 0 ? "환급" : "납부"} ${w(Math.abs(m.r.pay))} (결정세액 ${w(m.r.decided)})`);
    }
    L.push("");
  }
  if (pick.records) {
    L.push("■ 연도별 신고 내역");
    if (!(rec.filed || []).length) L.push("없음");
    for (const f of [...(rec.filed || [])].sort((a, b) => b.year - a.year)) L.push(`- ${f.year}년 귀속: 수입 ${w(f.revenue)} · 결정세액 ${w(f.decided)} · ${Number(f.pay) < 0 ? "환급" : "납부"} ${w(Math.abs(f.pay))}`);
    L.push("", `■ ${rec.current?.year || today.getFullYear()}년 받은 소득 집계`);
    if (!cur.count) L.push("없음");
    else {
      L.push(`합계 ${w(cur.total)} (${cur.count}건 · 거래처 ${cur.payers.length}곳) · 떼인 소득세 ${w(cur.withheldIncome)} · 지방소득세 ${w(cur.withheldLocal)}`);
      for (const m of cur.byMonth.filter((m) => m.count)) L.push(`- ${m.month}월 ${w(m.amount)}`);
    }
    L.push("");
  }
  if (pick.checklist) {
    L.push("■ 절세 체크 결과");
    const ex = expenseSummary(sim);
    if (ex.blanks.length) L.push(`- 아직 비어 있는 경비 ${ex.blanks.length}개: ${ex.blanks.join(", ")}`);
    if (ex.noEvidence) L.push(`- 증빙 없는 경비 ${w(ex.noEvidence)}`);
    if (sim.profile?.pay?.nationalPension == null) L.push("- 국민연금 납부액 미입력");
    const ref = (rec.filed || []).map((f) => ({ f, c: refundCheck(f, sim.profile, today) })).filter((r) => r.c.worth);
    for (const { f, c } of ref) L.push(`- ${f.year}년 경정청구 검토: 약 ${w(c.over)} (기한 ${c.deadline})`);
    if (L[L.length - 1] === "■ 절세 체크 결과") L.push("- 특별히 확인할 항목이 없어요");
    L.push("");
  }
  if (L.length <= 4) L.push("(넘길 항목을 하나 이상 골라 주세요)");
  return L.join("\n").trim() + "\n";
}
