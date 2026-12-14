"use client";
import Link from "next/link";
import { useSim, hasBasics } from "../../lib/store";
import { validate, fmtMan } from "../../lib/core.mjs";
import { compareAll } from "../../lib/engine.mjs";
import { taxCase } from "../../lib/taxCase.mjs";
export default function LiveSummary() {
  const [sim] = useSim();
  const tc = taxCase(sim);
  if (!tc.ready || Object.keys(validate(tc.sim)).length) return null;
  const all = compareAll(tc.sim, sim.profile);
  if (!all) return null;
  return (
    <Link href="/result/compare" className="live" aria-label="신고 방식 비교 보기">
      <span className="small">{tc.source === "records" ? "홈택스 지급 자료 기준" : "지금 입력 기준"} · 소득세+지방소득세 예상 (굵은 것이 가장 유리)</span>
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
