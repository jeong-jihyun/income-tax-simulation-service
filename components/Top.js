import Link from "next/link";
import { I, Logo } from "./icons";
export default function Top({ title, back, right, logo }) {
  return (
    <div className="top">
      {back && <Link className="icon-btn" href={back} aria-label="뒤로">{I.back}</Link>}
      {logo ? <Logo /> : <h1>{title}</h1>}
      {logo && <h1 className="pc-title">{title}</h1>}
      {right && <span className="muted small">{right}</span>}
    </div>
  );
}
export function Stage({ n, children }) {
  return <span className="stage">{n}단계에서 연결 · {children}</span>;
}
