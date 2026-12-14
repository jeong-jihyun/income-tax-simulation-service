"use client";
import BannerSlot from "./BannerSlot";
import BannerCarousel from "./BannerCarousel";
import QuickMenu from "./QuickMenu";
import MonthTodo from "./MonthTodo";
import Illust from "./Illust";
import Link from "next/link";
import { useSim, hasBasics } from "../lib/store";
import { compare, fmtMan } from "../lib/core.mjs";
import { compareAll } from "../lib/engine.mjs";
import { taxCase } from "../lib/taxCase.mjs";

export default function HomeSummary() {
  const [sim] = useSim();
  if (!hasBasics(sim)) {
    return (<>
      <p className="hello">안녕하세요, 사장님 <span aria-hidden="true">👋</span></p>
      <section className="welcome2">
        <div><h2>지난 신고와 올해 소득을 한눈에 봐요</h2>
          <p>5월 전에 세금을 줄일 수 있는지 미리 확인해요.</p></div>
        <Illust name="hero" size={112} />
        <Link className="btn white" href="/connect">홈택스 연계로 시작하기</Link>
      </section>
      <div className="grid2"><Link className="btn sec" href="/input">직접 넣어 계산하기</Link><Link className="btn sec" href="/practice">홍길동으로 체험하기</Link></div>
      <BannerCarousel />
      <QuickMenu />
      <MonthTodo />
    </>);
  }
  const tc = taxCase(sim);
  const c = compare(tc.sim);
  if (!c.ok) return <Link className="card" href="/input"><span className="sev high">입력</span><h3>입력을 마저 채워 주세요</h3></Link>;
  const all = compareAll(tc.sim, sim.profile);
  const best = all.best;
  const refund = best.r.pay < 0;
  const worst = all.methods.filter((m) => m.allowed).reduce((a, m) => (m.r.pay > a.r.pay ? m : a), best);
  const checks = all.methods[0].r.person.excluded + (sim.profile.pay.nationalPension == null ? 1 : 0);
  return (<>
    <p className="hello">안녕하세요, 사장님 <span aria-hidden="true">👋</span></p>
    <div className="hero">
      <p>{tc.year}년 소득{tc.projected ? "(연말 예상)" : ""} → {tc.year + 1}년 5월에 {refund ? "돌려받을 돈" : "더 낼 돈"} · {best.label} 기준</p>
      <div className="big">약 {fmtMan(Math.abs(best.r.pay)).replace(" 원", "")}<small>원</small></div>
      <p>계산 기준: {tc.basis}. 모의 계산이에요.</p>
    </div>
    <div className="counts">
      <div><b style={{ color: c.blanks.length ? "var(--high)" : "var(--ok)" }}>{c.blanks.length}</b><span className="small">빈 경비</span></div>
      <div><b style={{ color: checks ? "var(--mid)" : "var(--ok)" }}>{checks}</b><span className="small">확인할 공제</span></div>
      <div><b style={{ color: "var(--dark)" }}>{fmtMan(worst.r.pay - best.r.pay).replace(" 원", "")}</b><span className="small">방식별 차이</span></div>
    </div>
    <BannerCarousel />
    <QuickMenu />
    <MonthTodo />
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
    <Link className="btn sec" href="/current">올해 집계 보기</Link>
    <Link className="btn sec" href="/input">입력 고치기</Link>
  </>);
}
