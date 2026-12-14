"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Illust from "./Illust";
import { carouselBanners } from "../lib/banners";
// 넘겨 보기 배너 (손가락으로 넘기거나 ‹ › 버튼 — 자동으로 넘어가지 않음)
export default function BannerCarousel() {
  const [list, setList] = useState([]); const [i, setI] = useState(0); const box = useRef(null); const hold = useRef(false);
  useEffect(() => setList(carouselBanners(new Date())), []);
  const go = (n) => { const b = box.current; if (b) b.scrollTo({ left: ((n + list.length) % list.length) * b.clientWidth, behavior: "smooth" }); };
  if (!list.length) return <div className="carousel ph" />;
  return (<div className="carousel">
    <div className="car-track" ref={box} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
      {list.map((b, k) => (<Link key={b.id} href={b.href} className={`car-slide cs-${k % 3}`} aria-label={b.title}>
        <span className="car-tx"><small>{b.kind === "tip" ? "이번 달 세금 팁" : "세금미리보기 기능"}</small><b>{b.title}</b><span>{b.sub}</span></span>
        <Illust name={b.ill} size={96} />
      </Link>))}
    </div>
    <span className="car-nav"><button type="button" aria-label="이전 배너" onClick={() => go(i - 1)}>‹</button><span>{i + 1} / {list.length}</span><button type="button" aria-label="다음 배너" onClick={() => go(i + 1)}>›</button></span>
  </div>);
}
