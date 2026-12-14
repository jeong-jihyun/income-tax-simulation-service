"use client";
import Link from "next/link";
import { useSim, hasBasics } from "../../lib/store";
import { compare, fmtMan } from "../../lib/core.mjs";
export default function LiveSummary() {
  const [sim] = useSim();
  if (!hasBasics(sim)) return null;
  const c = compare(sim);
  if (!c.ok) return null;
  return (
    <Link href="/result/compare" className="live" aria-label="지금 입력으로 계산한 두 방식 비교 보기">
      <span className="small">지금 입력으로 (지방소득세 포함)</span>
      <span className="live-row">
        <b className={c.better === "rate" ? "win" : ""}>{c.rate.kind} {fmtMan(c.rate.total)}</b>
        <span aria-hidden="true">·</span>
        <b className={c.better === "book" ? "win" : ""}>장부 {fmtMan(c.book.total)}</b>
      </span>
    </Link>
  );
}
