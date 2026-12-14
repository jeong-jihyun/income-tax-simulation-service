"use client";
import Link from "next/link";
import { useSim, hasBasics } from "../lib/store";
import { compare, fmtMan } from "../lib/core.mjs";
import { compareAll } from "../lib/engine.mjs";

export default function HomeSummary() {
  const [sim] = useSim();
  if (!hasBasics(sim)) {
    return (
      <section className="welcome">
        <img src="/illust/onboarding.webp" alt="" width="900" height="558" />
        <div>
          <h2>5월 전에 내 종합소득세를 미리 계산해 보세요</h2>
          <p className="muted">업종을 고르고 1년 매출부터 넣어 보세요. 장부 신고와 경비율 신고를 나란히 비교해 드려요.</p>
          <Link className="btn" href="/input">시작하기</Link>
        </div>
      </section>
    );
  }
  const c = compare(sim);
  if (!c.ok) return <Link className="card" href="/input"><span className="sev high">입력</span><h3>입력을 마저 채워 주세요</h3></Link>;
  const all = compareAll(sim, sim.profile);
  const best = all.best;
  const refund = best.r.pay < 0;
  const worst = all.methods.filter((m) => m.allowed).reduce((a, m) => (m.r.pay > a.r.pay ? m : a), best);
  const checks = all.methods[0].r.person.excluded + (sim.profile.pay.nationalPension == null ? 1 : 0);
  return (<>
    <div className="hero">
      <p>{sim.year || 2025}년 귀속{(sim.year || 2025) > 2025 ? "(예상)" : ""} · {best.label} 신고 기준 · 소득세+지방소득세 {refund ? "돌려받을 돈" : "더 낼 돈"}</p>
      <div className="big">약 {fmtMan(Math.abs(best.r.pay)).replace(" 원", "")}<small>원</small></div>
      <p>입력하신 숫자로 계산한 모의 계산이에요. 세무 조언이 아니에요.</p>
    </div>
    <div className="counts">
      <div><b style={{ color: c.blanks.length ? "var(--high)" : "var(--ok)" }}>{c.blanks.length}</b><span className="small">빈 경비</span></div>
      <div><b style={{ color: checks ? "var(--mid)" : "var(--ok)" }}>{checks}</b><span className="small">확인할 공제</span></div>
      <div><b style={{ color: "var(--dark)" }}>{fmtMan(worst.r.pay - best.r.pay).replace(" 원", "")}</b><span className="small">방식별 차이</span></div>
    </div>
    <div className="grid2">
      {c.blanks.length > 0 && (
        <Link href="/input/expenses" className="card">
          <div className="row between"><span className="sev high">입력</span><span className="dday">5월 신고</span></div>
          <h3>경비 {c.blanks.length}개가 비어 있어요</h3>
          <p className="muted small" style={{ margin: "6px 0 0" }}>{c.blanks.slice(0, 3).join(", ")}{c.blanks.length > 3 ? " 등" : ""}</p>
        </Link>
      )}
      <Link href="/result/compare" className="card">
        <div className="row between"><span className="sev low">비교</span></div>
        <h3>{best.label} 신고가 가장 유리해요</h3>
        <p className="muted small" style={{ margin: "6px 0 0" }}>{all.methods.map((m) => `${m.label} ${m.r.pay < 0 ? "환급 " : ""}${fmtMan(Math.abs(m.r.pay))}${m.allowed ? "" : "(불가)"}`).join(" · ")}</p>
      </Link>
    </div>
    <Link className="btn sec" href="/input">입력 고치기</Link>
  </>);
}
