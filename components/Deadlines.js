"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { upcomingDeadlines, buildIcs, googleLink } from "../lib/deadlines.mjs";
// 다가오는 세금 마감일 + 휴대폰 캘린더에 넣기(알림 3일 전)
export default function Deadlines({ compact = false }) {
  const [list, setList] = useState(null);
  useEffect(() => setList(upcomingDeadlines(new Date(), compact ? 1 : 4)), [compact]);
  if (!list) return null;
  const save = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buildIcs(upcomingDeadlines(new Date(), 6))], { type: "text/calendar;charset=utf-8" })); a.download = "세금미리보기_세금일정.ics"; a.click(); URL.revokeObjectURL(a.href); };
  if (compact) { const d = list[0]; return (<Link href={d.href} className="dday-card"><span className="dd">D-{d.dday}</span><span><b>{d.title}</b><small>{d.date.getMonth() + 1}월 {d.date.getDate()}일 · {d.note}</small></span></Link>); }
  return (<section className="card">
    <b>다가오는 세금 날짜</b>
    {list.map((d) => (<div className="srow" key={d.id}><span className="dd sm">D-{d.dday}</span><div className="stx"><b>{d.title}</b><small>{d.date.getFullYear()}.{d.date.getMonth() + 1}.{d.date.getDate()} · {d.note}</small></div><a className="linkbtn small" href={googleLink(d)} target="_blank" rel="noopener noreferrer">구글</a></div>))}
    <button type="button" className="btn" onClick={save}>휴대폰 캘린더에 모두 넣기 (3일 전 알림)</button>
    <p className="muted small" style={{ margin: "8px 0 0" }}>내려받은 파일을 열면 아이폰·갤럭시 캘린더에 들어가요. 구글 캘린더는 ‘구글’을 눌러 하나씩 넣어요. 공휴일이 겹치면 마감이 하루 미뤄질 수 있어요.</p>
  </section>);
}
