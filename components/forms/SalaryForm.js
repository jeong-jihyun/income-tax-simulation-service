"use client";
import Link from "next/link";
import { useProfile } from "../../lib/store";
import { wageDeduction } from "../../lib/engine.mjs";
import Money from "./Money";
import { Toggle } from "./Bits";
import LiveSummary from "./LiveSummary";

export default function SalaryForm() {
  const [p, set] = useProfile();
  const wg = p.wage;
  return (<>
    <div className="card">
      <Toggle label="2025년에 회사에서 받은 월급(근로소득)도 있어요" checked={wg.has} onChange={(v) => set("wage", { has: v })} hint="직장 다니며 부업·프리랜서" />
      {wg.has && (<>
        <Money id="gross" label="총급여 (원천징수영수증 ⑯ 계)" value={wg.gross} onChange={(v) => set("wage", { gross: v })}
          hint={wg.gross ? `근로소득공제 ${wageDeduction(wg.gross).toLocaleString()}원이 빠져요` : "비과세 급여는 빼고 넣어 주세요"} />
        <Money id="ins" label="건강·고용보험료 (근로자 부담분)" value={wg.insurance} onChange={(v) => set("wage", { insurance: v })} hint="원천징수영수증의 건강보험료+장기요양+고용보험료" />
        <Money id="paid" label="연말정산 결정세액 (소득세)" value={wg.paidTax} onChange={(v) => set("wage", { paidTax: v })} hint="원천징수영수증 '결정세액' 소득세 칸 — 이미 낸 세금으로 빼요" />
      </>)}
    </div>
    {wg.has && <div className="info">근로소득이 있으면 카드·보험료·의료비·교육비·월세 공제와 근로소득세액공제를 받을 수 있어요. 다음 화면에서 넣어 주세요.</div>}
    <LiveSummary />
    <Link className="btn" href="/input/deductions">다음: 공제 입력 (선택)</Link>
  </>);
}
