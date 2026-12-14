"use client";
import Link from "next/link";
import { useSim } from "../../lib/store";
import { validate } from "../../lib/core.mjs";
import Money from "./Money";
import LiveSummary from "./LiveSummary";

export default function DeductionForm() {
  const [sim, patch] = useSim();
  const d = sim.deductions;
  const err = validate(sim);
  const set = (p) => patch({ deductions: { ...d, ...p } });
  const people = Number(d.people) || 1;
  return (<>
    <div className="card">
      <div className={"field" + (err.people ? " bad" : "")}>
        <label id="people-l">기본공제 받는 사람 (본인 포함)</label>
        <div className="stepper" role="group" aria-labelledby="people-l">
          <button type="button" aria-label="한 명 빼기" disabled={people <= 1} onClick={() => set({ people: people - 1 })}>−</button>
          <output aria-live="polite">{people}명</output>
          <button type="button" aria-label="한 명 더하기" disabled={people >= 20} onClick={() => set({ people: people + 1 })}>+</button>
        </div>
        <p className="hint">1명당 150만 원. 가족은 나이·소득 요건이 있어요</p>
      </div>
      {people > 1 && <div className="notice">⚠<span>부양가족은 연 소득금액 100만 원 이하 등 요건을 채워야 해요. 확실하지 않으면 세무사에게 확인하세요.</span></div>}
      <Money id="pension" label="국민연금 낸 금액 (1년)" value={d.pension} onChange={(v) => set({ pension: v })} hint="낸 금액 전부 소득공제돼요" />
      <Money id="umbrella" label="노란우산공제 낸 금액 (1년)" value={d.umbrella} onChange={(v) => set({ umbrella: v })} hint="소득 4천만 원 이하 600만 원까지, 1억 원 이하 400만 원까지 공제" />
    </div>
    <div className="info">지역 건강보험료는 공제가 아니라 경비로 넣어요. 표준세액공제 7만 원은 자동으로 빼 드려요.</div>
    <LiveSummary />
    <Link className="btn" href="/result/compare">두 방식 비교하기</Link>
  </>);
}
