"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { I, Logo } from "./icons";

const TABS = [
  { href: "/", label: "오늘", icon: "home", match: (p) => p === "/" },
  { href: "/input", label: "입력", icon: "input", match: (p) => p.startsWith("/input") },
  { href: "/result", label: "결과", icon: "result", plus: true, match: (p) => p.startsWith("/result") || p.startsWith("/rates") },
  { href: "/checklist", label: "체크", icon: "check", match: (p) => p.startsWith("/checklist") || p.startsWith("/partner") },
  { href: "/settings", label: "설정", icon: "my", match: (p) => p.startsWith("/settings") || p.startsWith("/history") },
];

export default function Nav() {
  const p = usePathname() || "/";
  return (
    <>
      <nav className="sidenav" aria-label="메뉴">
        <Logo />
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={t.match(p) ? "on" : ""} aria-current={t.match(p) ? "page" : undefined}>
            {I[t.icon]}{t.label}
          </Link>
        ))}
        <p className="foot muted">입력하신 숫자로 계산한 모의 계산이에요. 세무 조언이 아니에요.</p>
      </nav>
      <nav className="tabbar" aria-label="하단 메뉴">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={(t.plus ? "plus " : "") + (t.match(p) ? "on" : "")} aria-current={t.match(p) ? "page" : undefined}>
            {t.plus ? <span>{I[t.icon]}</span> : I[t.icon]}{t.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
