"use client";
import BannerSlot from "./BannerSlot";
import Deadlines from "./Deadlines";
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
        <div><h2>내 종합소득세, 1분이면 미리 볼 수 있어요</h2>
          <p>업종과 1년 매출만 넣으면 내년 5월에 낼 돈이 나와요.</p></div>
        <Illust name="hero" size={104} />
        <Link className="btn white" href="/input">내 세금 미리 보기</Link>
      </section>
      <ol className="how"><li><b>1</b>업종 고르기</li><li><b>2</b>1년 매출 넣기</li><li><b>3</b>예상 세금 확인</li></ol>
      <div className="minor"><Link href="/connect">홈택스 자료로 시작하기 ›</Link><Link href="/practice">홍길동으로 체험하기 ›</Link></div>
      <Deadlines compact />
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
    <Link href="/result" className="hero" style={{ display: "block" }}>
      <p>{tc.year}년 소득{tc.projected ? "(연말 예상)" : ""} → {tc.year + 1}년 5월에 {refund ? "돌려받을 돈" : "더 낼 돈"} · {best.label} 기준</p>
      <div className="big">약 {fmtMan(Math.abs(best.r.pay)).replace(" 원", "")}<small>원</small></div>
      <p>계산 기준: {tc.basis}. 자세히 보기 ›</p>
    </Link>
    <div className="counts">
      <div><b>{12 - c.blanks.length}</b><span className="small">넣은 경비</span></div>
      <div><b style={{ color: checks ? "var(--mid)" : "var(--ok)" }}>{checks}</b><span className="small">확인할 공제</span></div>
      <div><b style={{ color: "var(--dark)" }}>{fmtMan(worst.r.pay - best.r.pay).replace(" 원", "")}</b><span className="small">방식별 차이</span></div>
    </div>
    <Deadlines compact />
    <div className="grid2">
      {c.blanks.length > 0 && (
        <Link href="/input/expenses" className="card">
          <div className="row between"><span className="sev low">더 정확하게</span></div>
          <h3>경비를 넣으면 장부 신고 금액이 정확해져요</h3>
          <p className="muted small" style={{ margin: "6px 0 0" }}>지금은 경비 0원으로 계산했어요. 경비율 신고 금액은 그대로예요.</p>
        </Link>
      )}
      <Link href="/result" className="card">
        <div className="row between"><span className="sev low">비교</span></div>
        <h3>{best.label} 신고가 가장 유리해요</h3>
        <p className="muted small" style={{ margin: "6px 0 0" }}>{all.methods.map((m) => `${m.label} ${m.r.pay < 0 ? "환급 " : ""}${fmtMan(Math.abs(m.r.pay))}${m.allowed ? "" : "(불가)"}`).join(" · ")}</p>
      </Link>
    </div>
    <QuickMenu />
    <MonthTodo />
  </>);
}
