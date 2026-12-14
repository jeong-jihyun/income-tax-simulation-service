"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { practiceOn, endPractice } from "../lib/practice";
const HINT = {
  "/current": ["달별 소득과 ‘5월에 돌려받을 돈’을 확인해 보세요.", "/history", "다음: 신고 내역"],
  "/history": ["2023~2025년에 신고한 소득·세금이 연도별로 보여요.", "/adjust", "다음: 조정해 보기"],
  "/adjust": ["‘노란우산 추가 납입’에 3,000,000을 넣어 보세요. 세금이 얼마나 줄어드는지 보여요.", "/partner", "다음: 세무사 연결"],
  "/partner": ["넘길 항목을 체크해 홍길동의 상담 자료를 만들어 보세요. 실제로는 이 글을 세무사에게 직접 보내요.", null, null],
};
export default function PracticeBar() {
  const [on, setOn] = useState(false); const path = usePathname(); const router = useRouter();
  useEffect(() => { const f = () => setOn(practiceOn()); f(); window.addEventListener("tp-practice", f); return () => window.removeEventListener("tp-practice", f); }, [path]);
  if (!on || path === "/practice") return null;
  const h = HINT[path] || ["체험 중이에요. ‘올해’ 탭에서 이어서 둘러보세요.", "/current", "올해 집계로"];
  return (<div className="pbar" role="status">
    <div><b>홍길동 체험 중</b> · {h[0]}</div>
    <div className="pbar-act">{h[1] && <Link href={h[1]}>{h[2]} →</Link>}
      <button onClick={() => { endPractice(); router.push("/"); }}>체험 끝내기</button></div>
  </div>);
}
