"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { I, Logo } from "./icons";

const TABS = [
  { href: "/", label: "오늘", icon: "home", match: (p) => p === "/" },
  { href: "/current", label: "올해", icon: "input", match: (p) => p.startsWith("/current") || p.startsWith("/connect") || p.startsWith("/adjust") },
  { href: "/input", label: "계산", icon: "result", plus: true, match: (p) => p.startsWith("/input") || p.startsWith("/result") || p.startsWith("/rates") || p.startsWith("/import") },
  { href: "/history", label: "내역", icon: "check", match: (p) => p.startsWith("/history") },
  { href: "/menu", label: "전체", icon: "menu", match: (p) => ["/menu", "/settings", "/privacy", "/checklist", "/partner", "/guide", "/glossary", "/practice", "/move", "/sync"].some((x) => p.startsWith(x)) },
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
