"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Illust from "./Illust";
import { carouselBanners } from "../lib/banners";
// 첫 화면 넘겨 보기 배너 (손가락으로 넘기거나 5초마다 자동)
export default function BannerCarousel() {
  const [list, setList] = useState([]); const [i, setI] = useState(0); const box = useRef(null); const hold = useRef(false);
  useEffect(() => setList(carouselBanners(new Date())), []);
  useEffect(() => {
    if (list.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (hold.current || !box.current) return; const n = (i + 1) % list.length; box.current.scrollTo({ left: n * box.current.clientWidth, behavior: "smooth" }); }, 5000);
    return () => clearInterval(t);
  }, [list, i]);
  if (!list.length) return <div className="carousel ph" />;
  return (<div className="carousel" onPointerDown={() => (hold.current = true)} onPointerUp={() => setTimeout(() => (hold.current = false), 3000)}>
    <div className="car-track" ref={box} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
      {list.map((b, k) => (<Link key={b.id} href={b.href} className={`car-slide cs-${k % 3}`} aria-label={b.title}>
        <span className="car-tx"><small>{b.kind === "tip" ? "이번 달 세금 팁" : "세금미리보기 기능"}</small><b>{b.title}</b><span>{b.sub}</span></span>
        <Illust name={b.ill} size={96} />
      </Link>))}
    </div>
    <span className="car-count" aria-hidden="true">{i + 1} / {list.length}</span>
  </div>);
}
