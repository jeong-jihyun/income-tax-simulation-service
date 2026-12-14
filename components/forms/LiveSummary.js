"use client";
import Link from "next/link";
import { useSim, hasBasics } from "../../lib/store";
import { validate, fmtMan } from "../../lib/core.mjs";
import { compareAll } from "../../lib/engine.mjs";
export default function LiveSummary() {
  const [sim] = useSim();
  if (!hasBasics(sim) || Object.keys(validate(sim)).length) return null;
  const all = compareAll(sim, sim.profile);
  if (!all) return null;
  return (
    <Link href="/result/compare" className="live" aria-label="신고 방식 비교 보기">
      <span className="small">지금 입력으로 · 소득세+지방소득세 예상 (초록이 가장 유리)</span>
      <span className="live-row">
        {all.methods.map((m) => (
          <b key={m.key} className={(m.key === all.best.key ? "win" : "") + (m.allowed ? "" : " off")}>
            {m.label} {m.r.pay < 0 ? "환급 " : "납부 "}{fmtMan(Math.abs(m.r.pay))}
          </b>
        ))}
      </span>
    </Link>
  );
}
