"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
// 이번 달 할 일 (날짜에 따라 바뀜)
const T = (m) => m === 12 ? [["노란우산·연금저축 추가 납입 검토", "/adjust"], ["올해 받은 소득 빠진 달 채우기", "/current"], ["경비 증빙(카드·영수증) 모으기", "/checklist"]]
  : m <= 4 ? [["지난해 경비 증빙 정리", "/checklist"], ["지급명세서로 받은 소득 확인", "/connect"], ["예상 세금 미리 계산", "/input"]]
  : m === 5 ? [["홈택스에서 종합소득세 신고하기", "/checklist"], ["신고 방식별 세금 비교", "/result/compare"], ["헷갈리면 세무사 상담", "/partner"]]
  : m === 11 ? [["중간예납 고지 금액 확인", "/current"], ["올해 소득 집계 점검", "/current"], ["연말 절세 계획 세우기", "/adjust"]]
  : [["올해 받은 소득 집계 확인", "/current"], ["지난 신고에서 더 낸 세금 확인", "/adjust"], ["경비 증빙 틈틈이 모으기", "/checklist"]];
export default function MonthTodo() {
  const [m, setM] = useState(null);
  useEffect(() => setM(new Date().getMonth() + 1), []);
  if (!m) return null;
  return (<section className="card todo"><div className="row between"><b>{m}월에 할 일</b><span className="pill-pink">{T(m).length}가지</span></div>
    <ol>{T(m).map(([t, h], k) => <li key={t}><Link href={h}><span className="tnum">{k + 1}</span>{t}<span className="tgo">›</span></Link></li>)}</ol></section>);
}
