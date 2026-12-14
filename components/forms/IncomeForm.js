"use client";
import Link from "next/link";
import { useSim } from "../../lib/store";
import { listIndustries, validate, classify, fmtMan } from "../../lib/core.mjs";
import Money from "./Money";
import LiveSummary from "./LiveSummary";

const IND = listIndustries();
export default function IncomeForm() {
  const [sim, patch] = useSim();
  const err = sim.industry || sim.revenue != null ? validate(sim) : {};
  const c = classify(sim);
  return (<>
    <div className="card">
      <div className={"field" + (err.industry ? " bad" : "")}>
        <label htmlFor="industry">업종</label>
        <select id="industry" value={sim.industry} onChange={(e) => patch({ industry: e.target.value })}>
          <option value="">업종을 골라 주세요</option>
          <optgroup label="프리랜서·인적용역 (3.3% 떼는 일)">
            {IND.filter((i) => i.code.startsWith("940")).map((i) => <option key={i.code} value={i.code}>{i.name} ({i.code})</option>)}
          </optgroup>
          <optgroup label="사업자">
            {IND.filter((i) => !i.code.startsWith("940")).map((i) => <option key={i.code} value={i.code}>{i.name} ({i.code})</option>)}
          </optgroup>
        </select>
        <p className={err.industry ? "err" : "hint"}>{err.industry || "원천징수영수증이나 홈택스 지급명세서의 업종코드 6자리로 찾을 수 있어요"}</p>
      </div>
      <Money id="revenue" label="2025년 1년 매출" value={sim.revenue} error={err.revenue} onChange={(v) => patch({ revenue: v })} />
      <label className="check"><input type="checkbox" checked={sim.isNew} onChange={(e) => patch({ isNew: e.target.checked })} /><span>2025년에 처음 시작했어요 (신규 사업자)</span></label>
      {!sim.isNew && (
        <Money id="prev" label="2024년 1년 매출 (작년)" value={sim.prevRevenue} error={err.prevRevenue}
          hint="작년 매출로 단순경비율·기준경비율이 정해져요" onChange={(v) => patch({ prevRevenue: v })} />
      )}
      <Money id="withheld" label="3.3% 떼인 금액 합계 (원천세)" value={sim.withheld} error={err.withheld}
        hint="지급명세서의 소득세+지방소득세 합계. 없으면 비워 두세요" onChange={(v) => patch({ withheld: v })} />
      {sim.revenue > 0 && sim.withheld == null && (
        <button type="button" className="btn ghost" onClick={() => patch({ withheld: Math.floor(sim.revenue * 0.033) })}>
          매출 전부 3.3% 뗐다면 {fmtMan(sim.revenue * 0.033)}로 채우기
        </button>
      )}
    </div>
    {c && sim.revenue != null && (
      <div className="info">
        <b>{c.simpleOk ? "단순경비율" : "기준경비율"} 적용 대상으로 보여요.</b>{" "}
        {c.isPersonal ? `인적용역은 작년 매출 ${fmtMan(c.prevLimit)} 미만이면 단순경비율이에요.` : `이 업종은 작년 매출 ${fmtMan(c.prevLimit)} 미만이면 단순경비율이에요.`}
        {c.penaltyApplies && " 장부 없이 신고하면 무기장가산세 대상이에요."}
        {c.doubleEntry && " 복식부기 의무자로 보여요."}
      </div>
    )}
    <div className="info">주민등록번호·사업자번호·홈택스 계정은 받지 않아요. 입력한 숫자는 지금 이 기기에만 저장돼요.</div>
    <LiveSummary />
    <Link className="btn" href="/input/expenses">다음: 경비 입력</Link>
  </>);
}
