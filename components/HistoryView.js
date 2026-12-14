"use client";
import { Fragment } from "react";
import BannerSlot from "./BannerSlot";
import Link from "next/link";
import { useRecords } from "../lib/store";
import { refundCheck } from "../lib/records.mjs";
import { fmtMan } from "../lib/core.mjs";

const METHOD = { simple: "간편장부", double: "복식부기", "estimate-simple": "단순경비율", "estimate-standard": "기준경비율" };
export default function HistoryView() {
  const [rec, , sim] = useRecords();
  const filed = (rec.filed || []).slice().sort((a, b) => b.year - a.year);
  if (!filed.length) return (<>
    <div className="info">아직 신고 내역이 없어요. 홈택스 연계로 가져오거나, 신고서 PDF·숫자 입력으로 넣을 수 있어요.</div>
    <Link className="btn" href="/connect">홈택스에서 가져오기</Link>
    <Link className="btn sec" href="/import">신고서 PDF·숫자로 넣기</Link>
  </>);
  const maxR = Math.max(...filed.map((f) => f.revenue || 0), 1);
  return (<>
    {rec.sample && <span className="sev mid">예시 자료</span>}
    {filed.map((f, i) => {
      const chk = refundCheck(f, sim.profile);
      return (<Fragment key={f.year}>{i === 1 && <BannerSlot page="history" slot="mid" />}
        <div className="card">
          <div className="row between"><b>{f.year}년 귀속</b><span className="sev soft">{METHOD[f.method] || "신고"}</span></div>
          <div className="hbar"><span style={{ width: `${Math.round((f.revenue / maxR) * 100)}%` }} /></div>
          <dl className="kv" style={{ marginTop: 10 }}>
            <dt>신고 소득(수입)</dt><dd>{fmtMan(f.revenue || 0)}</dd>
            {f.totalIncome ? <><dt>종합소득금액</dt><dd>{fmtMan(f.totalIncome)}</dd></> : null}
            <dt>결정세액</dt><dd>{Number(f.decided || 0).toLocaleString()}원</dd>
            <dt>{f.pay < 0 ? "돌려받음" : "더 냄"}</dt><dd>{Math.abs(Number(f.pay || 0)).toLocaleString()}원</dd>
          </dl>
          {chk.worth ? (
            <div className="notice" style={{ background: "var(--ok-bg)", color: "var(--ok)" }}>✓<span>지금 입력한 공제로 다시 계산하면 약 {fmtMan(chk.over)} 더 낸 것 같아요. {chk.deadline}까지 경정청구로 돌려받을 수 있어요. <Link href="/adjust" style={{ textDecoration: "underline" }}>확인하기</Link></span></div>
          ) : (
            <p className="muted small">{chk.open ? `다시 계산해도 더 낸 세금은 없어 보여요 (경정청구 기한 ${chk.deadline})` : "경정청구 기한(5년)이 지났어요"}</p>
          )}
        </div></Fragment>
      );
    })}
    <p className="muted small">가족·연금·기부금 등 공제를 ‘계산 → 공제’ 화면에 넣으면 지난해 신고와 비교해 더 낸 세금이 있는지 다시 확인해요.</p>
  </>);
}
