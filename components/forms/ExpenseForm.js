"use client";
import { useState } from "react";
import Link from "next/link";
import { useSim } from "../../lib/store";
import { EXPENSE_ITEMS, EVIDENCE } from "../../lib/rates2025.mjs";
import { expenseSummary, validate, fmtMan } from "../../lib/core.mjs";
import Money from "./Money";
import LiveSummary from "./LiveSummary";
import Term from "../Term";

// 업종에 따라 자주 쓰는 경비만 먼저 보여 주고 나머지는 '더 보기'
const COMMON = { freelance: ["equipment", "software", "telecom", "transport", "fees", "insurance"], biz: ["purchase", "rent", "labor", "fees", "ads", "telecom"] };
export default function ExpenseForm() {
  const [sim, patch] = useSim();
  const [more, setMore] = useState(false);
  const sum = expenseSummary(sim);
  const err = validate(sim);
  const set = (k, v) => patch({ expenses: { ...sim.expenses, [k]: { ...sim.expenses[k], ...v } } });
  const freelance = String(sim.industry || "").startsWith("94");
  const common = COMMON[freelance ? "freelance" : "biz"];
  const filled = EXPENSE_ITEMS.filter((it) => sim.expenses[it.key]?.amount != null && sim.expenses[it.key]?.amount !== "");
  const shown = EXPENSE_ITEMS.filter((it) => more || common.includes(it.key) || filled.includes(it));
  return (<>
    <div className="card ready" style={{ marginTop: 0 }}>
      <b>경비는 꼭 다 넣지 않아도 돼요</b>
      <p className="muted small" style={{ margin: "6px 0 0" }}>경비는 <Term k="간편장부">장부로 신고</Term>할 때만 쓰여요. <Term k="추계">경비율 신고</Term>는 업종별 비율로 자동 계산돼서 안 넣어도 결과가 나와요. 모르는 칸은 비워 두세요(0원으로 계산).</p>
      <Link className="btn sec" href="/input/salary">경비 건너뛰기</Link>
    </div>
    <div className="counts">
      <div><b>{fmtMan(sum.total).replace(" 원", "")}</b><span className="small">경비 합계</span></div>
      <div><b>{filled.length}</b><span className="small">넣은 항목</span></div>
      <div><b style={{ color: sum.noEvidence ? "var(--mid)" : "var(--ok)" }}>{sum.noEvidence ? "확인" : "좋음"}</b><span className="small">증빙</span></div>
    </div>
    <p className="muted small">{freelance ? "프리랜서가 자주 쓰는 경비부터 보여 드려요." : "사업자가 자주 쓰는 경비부터 보여 드려요."}</p>
    <div className="grid2">
      {shown.map((it) => {
        const v = sim.expenses[it.key];
        return (
          <div className="card exp" key={it.key}>
            <div className="row between"><b>{it.label}</b>{it.main ? <span className="sev soft">주요경비</span> : null}</div>
            <p className="muted small" style={{ margin: "2px 0 0" }}>예: {it.ex}</p>
            <Money id={"e-" + it.key} value={v.amount} error={err["expense." + it.key]} onChange={(a) => set(it.key, { amount: a })} />
            {v.amount ? (<div className="seg" role="radiogroup" aria-label={it.label + " 증빙"}>
              {EVIDENCE.map(([k, l]) => (<button type="button" key={k} role="radio" aria-checked={v.evidence === k} className={v.evidence === k ? "on" : ""} onClick={() => set(it.key, { evidence: k })}>{l}</button>))}
            </div>) : null}
          </div>
        );
      })}
    </div>
    {!more && <button type="button" className="btn sec" onClick={() => setMore(true)}>다른 경비 {EXPENSE_ITEMS.length - shown.length}개 더 보기</button>}
    {sum.noEvidence > 0 && <div className="notice">!<span>증빙 없는 경비 {fmtMan(sum.noEvidence)}는 장부 신고 때 인정받기 어려울 수 있어요. 카드·현금영수증·세금계산서가 있는 것만 넣는 게 안전해요.</span></div>}
    <LiveSummary />
    <Link className="btn" href="/input/salary">다음: 직장 소득</Link>
  </>);
}
