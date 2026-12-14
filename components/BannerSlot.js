"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { pickBanner } from "../lib/banners";
import Illust from "./Illust";
// 화면 중간·아래 작은 배너. 들어올 때마다 다른 배너(서버 그림과 어긋나지 않게 첫 그림 뒤에 고름)
export default function BannerSlot({ page, slot = "mid" }) {
  const [b, setB] = useState(null);
  useEffect(() => {
    let n = 0; try { n = Number(sessionStorage.getItem("tp.banner") || 0) + 1; sessionStorage.setItem("tp.banner", String(n)); } catch {}
    setB(pickBanner(page, slot, new Date(), n + page.length));
  }, [page, slot]);
  if (!b) return null;
  const inner = (<>{b.ill ? <Illust name={b.ill} size={52} className="bn-ill" /> : <span className="bn-ic" aria-hidden="true">{b.icon}</span>}
    <span className="bn-tx"><b>{b.title}</b><small>{b.sub}</small></span>
    {b.kind === "ad" ? <span className="bn-tag">광고</span> : b.kind === "official" ? <span className="bn-tag">공식 ↗</span> : <span className="bn-go" aria-hidden="true">›</span>}</>);
  const cls = `banner bn-${b.kind}`;
  if (!b.href) return <div className={cls}>{inner}</div>;
  if (b.href.startsWith("http")) return <a className={cls} href={b.href} target="_blank" rel="noopener noreferrer">{inner}</a>;
  return <Link className={cls} href={b.href}>{inner}</Link>;
}
