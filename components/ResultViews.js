"use client";
import { useState } from "react";
import Link from "next/link";
import { useSim } from "../lib/store";
import { taxCase } from "../lib/taxCase.mjs";
import { compareAll, rulesFor } from "../lib/engine.mjs";
import { fmtMan, pickIndustry } from "../lib/core.mjs";
import { RATE_TABLE_2025 } from "../lib/rates2025.mjs";
import Term from "./Term";

const eok = (n) => (n >= 1e8 ? `${n / 1e8}억` : `${(n / 1e4).toLocaleString("ko-KR")}만`);
const won = (n) => `${Math.round(Number(n) || 0).toLocaleString("ko-KR")}원`;
function useCase() { const [sim] = useSim(); const tc = taxCase(sim); return { sim, tc, all: tc.ready ? compareAll(tc.sim, sim.profile) : null }; }
function Empty() {
  return (<div className="card"><h3>업종과 매출을 먼저 넣어 주세요</h3><p className="muted small">두 가지만 있으면 예상 세금이 나와요.</p><Link className="btn" href="/input">계산 화면으로</Link></div>);
}
const PAY = (r) => (r.pay < 0 ? `돌려받을 돈 ${fmtMan(-r.pay)}` : `더 낼 돈 ${fmtMan(r.pay)}`);

export function ResultView() {
  const { tc, all } = useCase();
  if (!all) return <Empty />;
  const b = all.best.r;
  return (<>
    <div className="hero">
      <p>{tc.year}년 소득{tc.projected ? "(연말 예상)" : ""} → {tc.year + 1}년 5월 · {all.best.label} 기준</p>
      <div className="big">{b.pay < 0 ? "환급 " : ""}{fmtMan(Math.abs(b.pay)).replace(" 원", "")}<small>원</small></div>
      <p>계산 기준: {tc.basis}</p>
    </div>
    <div className="card"><dl className="kv">
      <dt><Term k="결정세액">1년 세금</Term></dt><dd>{won(b.decided + b.local)}</dd>
      <dt><Term k="기납부세액">이미 낸 세금</Term></dt><dd>{won(b.prepaid + (b.local - b.payLocal))}</dd>
      <dt>{b.pay < 0 ? "돌려받을 돈" : "5월에 낼 돈"}</dt><dd><b>{won(Math.abs(b.pay))}</b></dd>
    </dl><p className="muted small" style={{ margin: "8px 0 0" }}>모두 소득세 + <Term k="지방소득세" /> 합계예요.</p></div>
    <div className="grid2"><Link className="btn" href="/result/compare">신고 방식 비교</Link><Link className="btn sec" href="/result/steps">계산 과정 보기</Link></div>
    <p className="muted small">입력한 숫자로 계산한 모의 계산이에요. 실제 신고 결과와 다를 수 있어요.</p>
  </>);
}

const WHY = {
  simple: ["실제 쓴 경비를 간편장부에 적어 신고", "경비 증빙(카드·영수증)이 충분하면 유리"],
  double: ["정식 장부(복식부기)로 신고", "기장세액공제 20%(최대 100만 원), 보통 세무사 도움 필요"],
  estimate: ["장부 없이 업종별 경비율로 신고", "준비가 간단하지만 실제 경비가 많으면 불리할 수 있음"],
};
export function CompareView() {
  const { tc, all } = useCase();
  if (!all) return <Empty />;
  const max = Math.max(...all.methods.map((m) => Math.abs(m.r.pay)), 1);
  const ok = all.methods.filter((m) => m.allowed);
  const worst = ok.reduce((a, m) => (m.r.pay > a.r.pay ? m : a), ok[0]);
  return (<>
    <div className="calc">
      <div className="small" style={{ color: "var(--calcsub)" }}>가장 유리한 방식</div>
      <div className="nums"><span className="n after">{all.best.label}</span></div>
      <div className="small" style={{ color: "var(--calcsub)", marginTop: 8 }}>{worst.key !== all.best.key ? `${worst.label}보다 약 ${fmtMan(worst.r.pay - all.best.r.pay)} 유리해요` : "선택할 수 있는 방식이 하나예요"} · 기준: {tc.basis}</div>
    </div>
    {all.methods.map((m) => (<div key={m.key} className={`card ${m.key === all.best.key ? "ready" : ""}`}>
      <div className="row between"><b>{m.label}</b>{m.key === all.best.key ? <span className="sev ok">가장 유리</span> : !m.allowed ? <span className="sev high">불가</span> : null}</div>
      <div className="hbar"><span style={{ width: `${Math.round(Math.abs(m.r.pay) / max * 100)}%` }} /></div>
      <p style={{ margin: "8px 0 4px", fontWeight: 800 }}>{PAY(m.r)}</p>
      <p className="muted small" style={{ margin: 0 }}>{WHY[m.key][0]} · {WHY[m.key][1]}</p>
      <p className="muted small" style={{ margin: "4px 0 0" }}>{m.why}{m.r.penalty ? ` · 가산세 ${won(m.r.penalty)} 포함` : ""}</p>
    </div>))}
    <div className="info">장부 신고 금액은 <b>계산 화면에 넣은 경비</b>로 계산해요. 경비를 안 넣었으면 장부 신고가 실제보다 불리하게 보여요. <Link href="/input/expenses" style={{ textDecoration: "underline" }}>경비 넣기</Link></div>
    <Link className="btn sec" href="/result/steps">계산 과정 보기</Link>
  </>);
}

export function StepsView() {
  const { sim, tc, all } = useCase();
  const [k, setK] = useState(null);
  if (!all) return <Empty />;
  const m = all.methods.find((x) => x.key === (k || all.best.key)) || all.best;
  const r = m.r;
  const steps = [
    ["총수입금액", r.lines.find((l) => l.label === "사업 총수입금액")?.value, "1년 동안 받은 돈"],
    ["필요경비", r.lines.find((l) => l.label === "필요경비")?.value, r.lines.find((l) => l.label === "필요경비")?.note],
    ["소득금액", r.total, "총수입 − 경비(+ 근로소득)"],
    ["소득공제", -r.ded, "본인·가족·노란우산 등"],
    ["과세표준", r.base, `세율 ${Math.round(r.rate * 100)}% 구간`],
    ["산출세액", r.T, "과세표준 × 세율 − 누진공제"],
    ["세액공제", -(r.credits || []).reduce((a, c) => a + c.value, 0) - (r.reduce || 0), (r.credits || []).map((c) => c.label).join(", ") || "표준세액공제 등"],
    ["결정세액", r.decided, r.penalty ? `가산세 ${won(r.penalty)} 포함` : "1년 소득세"],
    ["기납부세액", -r.prepaid, "3.3% 떼인 소득세 + 중간예납"],
    ["지방소득세", r.payLocal, "결정세액의 10% − 이미 낸 지방소득세"],
  ];
  return (<>
    <div className="seg" role="tablist">{all.methods.map((x) => <button key={x.key} role="tab" aria-selected={x.key === m.key} className={x.key === m.key ? "on" : ""} onClick={() => setK(x.key)}>{x.label}</button>)}</div>
    <p className="muted small">신고서 순서대로 계산해요. 용어 옆 <b>?</b>를 누르면 풀이가 나와요. 기준: {tc.basis}</p>
    <div className="card steps-list">{steps.map(([t, v, note], i) => (
      <div className="srow" key={t}><span className="snum">{i + 1}</span><div className="stx"><Term k={t} /><small>{note}</small></div><b className={Number(v) < 0 ? "neg" : ""}>{v == null ? "-" : `${Number(v) < 0 ? "−" : ""}${Math.abs(Math.round(v)).toLocaleString("ko-KR")}`}</b></div>
    ))}
      <div className="srow total"><span className="snum">=</span><div className="stx"><b>{r.pay < 0 ? "돌려받을 돈" : "5월에 낼 돈"}</b><small>소득세 + 지방소득세</small></div><b>{Math.abs(r.pay).toLocaleString("ko-KR")}</b></div>
    </div>
    <Link className="btn sec" href="/rates">세율·경비율 기준표</Link>
  </>);
}

export function RatesView() {
  const [sim] = useSim();
  const tc = taxCase(sim);
  const R = rulesFor(tc.year);
  const ind = pickIndustry(tc.sim.industry);
  const rt = RATE_TABLE_2025;
  return (<>
    <h2>종합소득세 세율</h2>
    <div className="card tbl"><table><thead><tr><th>과세표준</th><th>세율 · 누진공제</th></tr></thead><tbody>
      {rt.brackets.map(([max, rate, d], i) => { const min = i ? rt.brackets[i - 1][0] : 0; return (<tr key={i}><td>{Number.isFinite(max) ? `${eok(max)} 원 이하` : `${eok(min)} 원 초과`}</td><td>{Math.round(rate * 100)}% · 누진공제 {d ? eok(d) : "0"}</td></tr>); })}
    </tbody></table></div>
    <p className="muted small">지방소득세는 소득세의 10%를 더 내요. 앱은 {tc.year}년 소득도 이 세율로 계산해요.</p>
    <h2>내 업종 경비율</h2>
    {ind ? (<div className="card"><dl className="kv">
      <dt>업종</dt><dd>{ind.name} ({ind.code})</dd>
      <dt><Term k="단순경비율" /></dt><dd>{ind.simple}%{ind.simpleOver ? ` (4천만 원 초과분 ${ind.simpleOver}%)` : ""}</dd>
      <dt><Term k="기준경비율" /></dt><dd>{ind.standard}%</dd>
      <dt>원천징수</dt><dd>{R.y?.withholdRate ? `${Math.round(R.y.withholdRate * 1000) / 10}%` : "3%"} + 지방소득세 10%</dd>
    </dl></div>) : <div className="info">업종을 고르면 내 업종 경비율이 보여요. <Link href="/input" style={{ textDecoration: "underline" }}>업종 고르기</Link></div>}
    <h2>근거</h2>
    <div className="card"><ul className="small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>{rt.source.map((s) => <li key={s}>{s}</li>)}</ul>
      <p className="muted small" style={{ margin: "8px 0 0" }}>마지막 확인: {rt.checkedAt}</p></div>
  </>);
}
