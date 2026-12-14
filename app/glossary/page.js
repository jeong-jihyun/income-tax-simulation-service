import Top from "../../components/Top";
import { TERMS } from "../../lib/glossary";
export const metadata = { title: "세금 용어 쉽게 보기 — 세금미리보기" };
export default function P() {
  return (<><Top title="세금 용어 쉽게 보기" back="/settings" ill="book" /><main>
    <p className="muted small">앱에서 용어 옆 <b>?</b>를 눌러도 같은 풀이가 나와요.</p>
    <div className="card">{Object.entries(TERMS).map(([k, v]) => (<div className="srow" key={k}><div className="stx"><b>{k}</b><small style={{ fontSize: 13, lineHeight: 1.6 }}>{v}</small></div></div>))}</div>
  </main></>);
}
