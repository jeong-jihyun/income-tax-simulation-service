"use client";
import Link from "next/link";
import { taxCase } from "../../lib/taxCase.mjs";
import Term from "../Term";
import { useSim, useProfile } from "../../lib/store";
import { Toggle, Section } from "./Bits";
import { listIndustries, validate, classify, fmtMan } from "../../lib/core.mjs";
import { YEARS, WITHHOLD_KEEP_3 } from "../../lib/rates2025.mjs";
import Money from "./Money";
import LiveSummary from "./LiveSummary";

const IND = listIndustries();
export default function IncomeForm() {
  const [sim, patch] = useSim();
  const [p, set] = useProfile();
  const st = p.biz.startup;
  const err = sim.industry || sim.revenue != null ? validate(sim) : {};
  const c = classify(sim);
  const tc = taxCase(sim);
  const Y = tc.year;
  const yi = YEARS[Y];
  const whRate = Y >= 2027 && !WITHHOLD_KEEP_3.includes(sim.industry) ? 0.02 : 0.03;
  return (<>
    <Link className="btn sec" href="/import" style={{ marginTop: 0, marginBottom: 12 }}>홈택스 신고서 PDF로 채우기</Link>
    <div className="card">
      <div className="field">
        <label htmlFor="year">어느 해 소득을 계산할까요?</label>
        <select id="year" value={Y} onChange={(e) => patch({ year: Number(e.target.value) })}>
          {Object.entries(YEARS).map(([y, v]) => <option key={y} value={y}>{v.label} ({v.filing})</option>)}
        </select>
        <p className="hint">{yi.estimatedRates ? "업종별 경비율이 아직 고시 전이라 2025년 값으로 '예상' 계산해요" : "국세청 고시 확정값으로 계산해요"}</p>
      </div>
      {yi.notes.length > 0 && <div className="info"><b>{yi.label}에 달라지는 점</b><ul className="notes">{yi.notes.map((n) => <li key={n}>{n}</li>)}</ul></div>}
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
      {tc.hasRecords && (<div className={`notice ${tc.source === "records" ? "" : "off"}`} style={{ background: "var(--soft)", color: "var(--ink)", marginBottom: 8 }}>i<span>{tc.source === "records"
        ? <>이 해는 <b>{tc.basis}</b> 기준으로 계산하고 있어요. 아래 매출·떼인 세금 칸은 쓰지 않아요. <button type="button" className="linkbtn" onClick={() => patch({ useManual: true })}>직접 넣은 숫자로 계산하기</button></>
        : <>직접 넣은 숫자로 계산하고 있어요. <button type="button" className="linkbtn" onClick={() => patch({ useManual: false })}>홈택스 지급 자료로 계산하기</button></>}</span></div>)}
      <Money id="revenue" label={`${Y}년 1년 매출`} value={sim.revenue} error={err.revenue} onChange={(v) => patch({ revenue: v })} />
      <label className="check"><input type="checkbox" checked={sim.isNew} onChange={(e) => patch({ isNew: e.target.checked })} /><span>{Y}년에 처음 시작했어요 (신규 사업자)</span></label>
      {!sim.isNew && (
        <Money id="prev" label={`${Y - 1}년 1년 매출 (작년)`} value={sim.prevRevenue} error={err.prevRevenue}
          hint="작년 매출로 단순경비율·기준경비율이 정해져요" onChange={(v) => patch({ prevRevenue: v })} />
      )}
      <Money id="whi" label={<>미리 떼인 소득세 (<Term k="원천징수" />)</>} value={sim.withheldIncome ?? null} error={err.withheld}
        hint="지급명세서·원천징수영수증의 '소득세' 합계. 없으면 비워 두세요" onChange={(v) => patch({ withheldIncome: v, withheld: null })} />
      <Money id="whl" label="미리 떼인 지방소득세" value={sim.withheldLocal ?? null}
        hint="보통 소득세의 10%" onChange={(v) => patch({ withheldLocal: v, withheld: null })} />
      {sim.revenue > 0 && sim.withheldIncome == null && (
        <button type="button" className="btn ghost" onClick={() => { const i = Math.floor(sim.revenue * whRate); patch({ withheldIncome: i, withheldLocal: Math.floor(i * 0.1), withheld: null }); }}>
          매출 전부 {whRate === 0.02 ? "2.2%" : "3.3%"} 뗐다면 자동으로 채우기
        </button>
      )}
    </div>
    <Section title="이미 낸 세금·결손금·감면" badge="해당 있으면">
      <Money id="mid" label={<>11월에 낸 <Term k="중간예납" /> 세액</>} value={p.biz.midPrepaid} onChange={(v) => set("biz", { midPrepaid: v })} hint="중간예납 고지서 금액" />
      <Money id="loss" label="이월결손금 (지난 15년 장부상 적자 남은 금액)" value={p.biz.carryLoss} onChange={(v) => set("biz", { carryLoss: v })} hint="장부로 신고할 때만 빠져요" />
      <Toggle label="창업중소기업 세액감면 대상이에요" hint="5년간 · 업종 요건 있음" checked={st.on} onChange={(v) => set("biz", { startup: { ...st, on: v } })} />
      {st.on && (<>
        <Toggle label="창업할 때 만 15~34세였어요 (청년)" checked={st.youth} onChange={(v) => set("biz", { startup: { ...st, youth: v } })} />
        <Toggle label="수도권 과밀억제권역 밖에서 창업했어요" checked={st.outsideMetro} onChange={(v) => set("biz", { startup: { ...st, outsideMetro: v } })} />
        <p className="muted small">2025년 이전 창업 기준: 청년 밖 100%·안 50%, 일반 밖 50%·안 없음. 청년이 아니어도 매출이 생계형 기준({Y >= 2026 ? "1억400만" : "8천만"} 원) 이하면 밖 100%·안 50%로 자동 계산해요. 2026년 이후 창업분 감면율과 최저한세는 반영하지 않아요.</p>
      </>)}
    </Section>
    {c && sim.revenue != null && (
      <div className="info">
        <b>{c.simpleOk ? "단순경비율" : "기준경비율"} 적용 대상으로 보여요.</b>{" "}
        {c.isPersonal ? `인적용역은 작년 매출 ${fmtMan(c.prevLimit)} 미만이면 단순경비율이에요.` : `이 업종은 작년 매출 ${fmtMan(c.prevLimit)} 미만이면 단순경비율이에요.`}
        {c.penaltyApplies && " 장부 없이 신고하면 무기장가산세 대상이에요."}
        {c.doubleEntry && " 복식부기 의무자로 보여요."}
      </div>
    )}
    {sim.industry && sim.revenue != null && !Object.keys(err).length && (
      <Link href="/" className="card ready">
        <span className="sev ok">바로 확인</span>
        <h3>업종과 매출만으로도 예상 세액이 나와요</h3>
        <p className="muted small" style={{ margin: "6px 0 0" }}>경비·직장 소득·가족·카드는 더 정확하게 하고 싶을 때만 넣어도 돼요 → 오늘 화면에서 보기</p>
      </Link>
    )}
    <div className="info">주민등록번호·사업자번호·홈택스 계정은 받지 않아요. 입력한 숫자는 지금 이 기기에만 저장돼요. <Link href="/privacy" style={{ textDecoration: "underline" }}>개인정보는 이렇게 다뤄요</Link></div>
    <LiveSummary />
    <Link className="btn" href="/input/expenses">다음: 경비 입력</Link>
  </>);
}
