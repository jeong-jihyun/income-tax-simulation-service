"use client";
import Link from "next/link";
import { useSim } from "../../lib/store";
import { EXPENSE_ITEMS, EVIDENCE } from "../../lib/rates2025.mjs";
import { expenseSummary, validate, fmtMan } from "../../lib/core.mjs";
import Money from "./Money";
import LiveSummary from "./LiveSummary";

export default function ExpenseForm() {
  const [sim, patch] = useSim();
  const sum = expenseSummary(sim);
  const err = validate(sim);
  const set = (k, v) => patch({ expenses: { ...sim.expenses, [k]: { ...sim.expenses[k], ...v } } });
  return (<>
    <div className="counts">
      <div><b>{fmtMan(sum.total).replace(" 원", "")}</b><span className="small">경비 합계</span></div>
      <div><b style={{ color: sum.blanks.length ? "var(--high)" : "var(--ok)" }}>{sum.blanks.length}</b><span className="small">비어 있음</span></div>
      <div><b style={{ color: sum.noEvidence ? "var(--mid)" : "var(--dark)" }}>{sum.noEvidence ? "!" : "✓"}</b><span className="small">증빙</span></div>
    </div>
    <div className="grid2">
      {EXPENSE_ITEMS.map((it) => {
        const v = sim.expenses[it.key];
        const blank = v.amount == null;
        return (
          <div className="card exp" key={it.key}>
            <div className="row between">
              <b>{it.label}</b>
              {blank ? <span className="sev high">비어 있음</span> : it.main ? <span className="sev soft">주요경비</span> : null}
            </div>
            <Money id={"e-" + it.key} value={v.amount} error={err["expense." + it.key]} onChange={(a) => set(it.key, { amount: a })}
              hint={blank ? "없으면 0을 넣어 주세요" : undefined} />
            <div className="seg" role="radiogroup" aria-label={it.label + " 증빙"}>
              {EVIDENCE.map(([k, l]) => (
                <button type="button" key={k} role="radio" aria-checked={v.evidence === k} className={v.evidence === k ? "on" : ""} onClick={() => set(it.key, { evidence: k })}>{l}</button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
    <div className="info">비어 있는 경비는 0으로 계산하고 결과에 ‘비어 있음’을 알려 드려요. 주요경비(매입·임차료·인건비)는 기준경비율 계산 때 따로 빼 줘요.</div>
    <LiveSummary />
    <Link className="btn" href="/input/deductions">다음: 공제 입력</Link>
  </>);
}
