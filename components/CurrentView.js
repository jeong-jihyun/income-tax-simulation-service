"use client";
import BannerSlot from "./BannerSlot";
import { useState } from "react";
import Link from "next/link";
import { useRecords } from "../lib/store";
import { summarizeCurrent, simFromCurrent } from "../lib/records.mjs";
import { compareAll } from "../lib/engine.mjs";
import { taxCase } from "../lib/taxCase.mjs";
import { fmtMan } from "../lib/core.mjs";
import Money from "./forms/Money";

export default function CurrentView() {
  const [rec, setRecords, sim] = useRecords();
  const cur = rec.current;
  const s = summarizeCurrent(cur);
  const [add, setAdd] = useState({ month: new Date().getMonth() + 1, payer: "", amount: null, withheldIncome: null });
  const tc = taxCase({ ...sim, year: Number(cur.year) || sim.year });
  const proj = s.total && tc.ready ? compareAll(tc.sim, sim.profile) : null;
  const max = Math.max(1, ...s.byMonth.map((m) => m.amount));
  const rate = Number(cur.year) >= 2027 ? 0.02 : 0.03;
  return (<>
    {rec.sample && <span className="sev mid">예시 자료</span>}
    <div className="hero">
      <p>{cur.year}년 지금까지 받은 소득 ({s.monthsSoFar}개월치)</p>
      <div className="big">{fmtMan(s.total).replace(" 원", "")}<small>원</small></div>
      <p>떼인 세금 소득세 {s.withheldIncome.toLocaleString()} · 지방 {s.withheldLocal.toLocaleString()}원 {tc.projected ? ` · 이 속도면 연말 약 ${fmtMan(s.projected)}` : ""}</p>
    </div>
    {s.total > 0 && !tc.ready && <Link href="/input" className="card"><span className="sev high">업종</span><h3>업종을 고르면 예상 세금이 나와요</h3><p className="muted small" style={{ margin: "6px 0 0" }}>업종마다 인정되는 경비율이 달라서 꼭 필요해요 → 계산 화면</p></Link>}
    {proj && (
      <Link href="/adjust" className="card ready">
        <span className="sev ok">예상</span>
        <h3>이대로면 {Number(cur.year) + 1}년 5월에 {proj.best.r.pay < 0 ? "돌려받을" : "더 낼"} 돈 약 {fmtMan(Math.abs(proj.best.r.pay))}</h3>
        <p className="muted small" style={{ margin: "6px 0 0" }}>{proj.best.label} 기준 · {tc.source === "records" ? "떼인 세금 반영 · " : ""}연말 전 조정해 보기 →</p>
      </Link>
    )}
    <BannerSlot page="current" slot="mid" />
    <h2>달별 소득</h2>
    <div className="card bars" role="img" aria-label="달별 받은 소득 막대">
      {s.byMonth.map((m) => (
        <div className="bar" key={m.month}><span style={{ height: `${Math.round((m.amount / max) * 100)}%` }} className={m.amount ? "" : "empty"} /><small>{m.month}</small></div>
      ))}
    </div>
    <div className="card tbl"><table>
      <thead><tr><th>달 · 준 곳</th><th>금액 · 떼인 소득세</th></tr></thead>
      <tbody>{(cur.payments || []).slice().sort((a, b) => b.month - a.month).map((p, i) => (
        <tr key={i}><td>{p.month}월 · {p.payer || "-"}</td><td>{Number(p.amount).toLocaleString()} · {Number(p.withheldIncome || 0).toLocaleString()}</td></tr>
      ))}{!cur.payments?.length && <tr><td colSpan={2} className="muted">아직 없어요. 홈택스 연계로 가져오거나 아래에서 직접 넣어 주세요.</td></tr>}</tbody>
    </table></div>
    <h2>직접 한 줄 넣기</h2>
    <div className="card">
      <div className="field"><label htmlFor="a-m">받은 달</label><select id="a-m" value={add.month} onChange={(e) => setAdd({ ...add, month: Number(e.target.value) })}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}월</option>)}</select></div>
      <div className="field"><label htmlFor="a-p">준 곳</label><div className="money"><input id="a-p" style={{ textAlign: "left" }} value={add.payer} onChange={(e) => setAdd({ ...add, payer: e.target.value })} placeholder="예: ○○ 스튜디오" /></div></div>
      <Money id="a-amt" label="받기로 한 금액(떼기 전)" value={add.amount} onChange={(v) => setAdd({ ...add, amount: v, withheldIncome: v == null ? null : Math.floor(v * rate) })} />
      <Money id="a-wi" label="떼인 소득세" value={add.withheldIncome} hint={`보통 금액의 ${rate * 100}% (지방소득세는 그 10%로 자동)`} onChange={(v) => setAdd({ ...add, withheldIncome: v })} />
      <button type="button" className="btn" disabled={!add.amount} onClick={() => { setRecords((x) => ({ ...x, current: { ...x.current, payments: [...(x.current.payments || []), { ...add, withheldLocal: Math.floor((add.withheldIncome || 0) * 0.1) }] } })); setAdd({ ...add, payer: "", amount: null, withheldIncome: null }); }}>추가</button>
    </div>
    <Link className="btn sec" href="/connect">홈택스에서 가져오기</Link>
  </>);
}
