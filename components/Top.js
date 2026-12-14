import Link from "next/link";
import { I, Logo } from "./icons";
import Illust from "./Illust";
export default function Top({ title, back, right, logo, ill }) {
  return (
    <div className="top">
      {back && <Link className="icon-btn" href={back} aria-label="뒤로">{I.back}</Link>}
      {logo ? <Logo /> : <h1>{title}</h1>}
      {logo && <h1 className="pc-title">{title}</h1>}
      {right && <span className="muted small">{right}</span>}
      {ill && <Illust name={ill} size={54} className="top-ill" />}
    </div>
  );
}
export function Stage({ n, children }) {
  return <span className="stage">{n}단계에서 연결 · {children}</span>;
}
