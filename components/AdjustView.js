"use client";
import BannerSlot from "./BannerSlot";
import { useState } from "react";
import Link from "next/link";
import { useRecords } from "../lib/store";
import { simFromCurrent, whatIf, refundCheck, summarizeCurrent } from "../lib/records.mjs";
import { fmtMan } from "../lib/core.mjs";
import Money from "./forms/Money";

export default function AdjustView() {
  const [rec, , sim] = useRecords();
  const [x, setX] = useState({ umbrella: null, pensionSavings: null, irp: null, extraExpense: null });
  const hasCur = summarizeCurrent(rec.current).total > 0;
  const base = hasCur ? simFromCurrent(sim, rec.current, { projected: true }) : sim;
  const ready = base.industry && base.revenue;
  const w = ready ? whatIf(base, sim.profile, x) : null;
  const refunds = (rec.filed || []).map((f) => ({ f, c: refundCheck(f, sim.profile) })).filter((r) => r.c.worth);
  return (<>
    <h2 style={{ marginTop: 8 }}>올해 연말 전 조정</h2>
    {!ready ? <div className="info">올해 받은 소득을 먼저 넣어 주세요. <Link href="/current" style={{ textDecoration: "underline" }}>올해 집계</Link></div> : (<>
      <p className="muted small">{hasCur ? "올해 받은 소득을 연말까지 같은 속도로 가정했어요." : "계산 화면에 넣은 숫자 기준이에요."} 12월 31일까지 넣거나 쓴 금액만 올해 공제돼요.</p>
      <div className="card">
        <Money id="w-um" label="노란우산 추가 납입" value={x.umbrella} onChange={(v) => setX({ ...x, umbrella: v })} />
        <Money id="w-ps" label="연금저축 추가 납입" value={x.pensionSavings} onChange={(v) => setX({ ...x, pensionSavings: v })} />
        <Money id="w-irp" label="IRP 추가 납입" value={x.irp} onChange={(v) => setX({ ...x, irp: v })} />
        <Money id="w-ex" label="빠뜨린 사업 경비(장부 신고 때)" value={x.extraExpense} onChange={(v) => setX({ ...x, extraExpense: v })} hint="증빙(카드·현금영수증·세금계산서)이 있는 것만" />
      </div>
      <div className="calc">
        <div className="small" style={{ color: "var(--calcsub)" }}>5월에 낼 돈(소득세+지방소득세, {w.after.best.label})</div>
        <div className="nums"><span className="n">지금 {w.before.best.r.pay < 0 ? "환급 " : ""}{fmtMan(Math.abs(w.before.best.r.pay))}</span><span className="arrow">→</span><span className="n after">조정 후 {w.after.best.r.pay < 0 ? "환급 " : ""}{fmtMan(Math.abs(w.after.best.r.pay))}</span></div>
        <div className="small" style={{ color: "var(--calcsub)", marginTop: 8 }}>{w.saved > 0 ? `세금 약 ${fmtMan(w.saved)} 줄어요` : "아직 줄어드는 세금이 없어요"}{w.spent ? ` · 넣는 돈 ${fmtMan(w.spent)} (연금은 나중에 받을 때 과세)` : ""}</div>
      </div>
      <div className="card"><b>신고 방식별</b>
        {w.after.methods.map((m) => <p key={m.key} className="small" style={{ margin: "6px 0 0" }}>{m.key === w.after.best.key ? "✓ " : ""}{m.label}: {m.r.pay < 0 ? "환급 " : "납부 "}{fmtMan(Math.abs(m.r.pay))}{m.allowed ? "" : " (불가)"}</p>)}
      </div>
    </>)}
    <Link className="btn sec" href="/partner">세무사에게 이 결과로 상담하기</Link>
    <BannerSlot page="adjust" slot="mid" />
    <h2>지난해 더 낸 세금 (경정청구)</h2>
    {refunds.length ? refunds.map(({ f, c }) => (
      <div className="card" key={f.year}>
        <b>{f.year}년 귀속 · 약 {fmtMan(c.over)} 돌려받을 수 있어 보여요</b>
        <p className="muted small">신고 결정세액 {Number(f.decided).toLocaleString()}원 → 다시 계산 {c.recalc.decided.toLocaleString()}원 · 기한 {c.deadline}</p>
        <p className="small">홈택스 → 세금신고 → 종합소득세 신고 → <b>경정청구</b>에서 빠진 공제를 넣어 신청해요. 증빙(가족관계증명서·납입증명서 등)을 준비하세요.</p>
      </div>
    )) : <p className="muted small">지금 입력한 공제 기준으로는 더 낸 세금이 보이지 않아요. 가족·연금·기부금을 ‘계산 → 공제’에 넣으면 다시 확인해요.</p>}
    <p className="muted small">모의계산이에요. 실제 신청 전에는 홈택스 화면이나 세무사와 한 번 더 확인하세요.</p>
  </>);
}
