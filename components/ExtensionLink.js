"use client";
import { useEffect, useState } from "react";
import { getKey, newKey, send, listen } from "../lib/extBridge";
export default function ExtensionLink() {
  const [key, setKey] = useState(""); const [st, setSt] = useState({ found: false });
  useEffect(() => {
    setKey(getKey());
    const off = listen((m) => { if (m.type === "status" || m.type === "ready" || m.type === "changed" || m.type === "pair-pending") { setSt((s) => ({ ...s, found: true, ...m, pending: m.type === "pair-pending" ? true : m.paired ? false : s.pending })); if (m.type !== "status") send("hello"); } });
    send("hello"); const t = setInterval(() => send("hello"), 3000);
    return () => { off(); clearInterval(t); };
  }, []);
  const label = !st.found ? "확장 프로그램을 찾지 못했어요" : st.paired ? "연동됨" : st.pending ? "확장 팝업에서 ‘맞아요, 연결’을 눌러 주세요" : "설치됨 · 아직 연동 전";
  return (<section className="card">
    <h3>크롬 확장 연동 <span className={`sev ${st.paired ? "ok" : ""}`}>{label}</span></h3>
    <p className="muted small">홈택스 화면의 표를 확장 프로그램이 담아 이 앱으로 바로 넘겨요. 두 쪽의 <b>연동 키</b>가 같을 때만 주고받고, 서버를 거치지 않아요.</p>
    <div className="field"><label>이 브라우저의 연동 키</label>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}><b style={{ fontSize: 20, letterSpacing: 1 }}>{key}</b>
        <button className="btn sec" style={{ width: "auto" }} onClick={() => navigator.clipboard?.writeText(key)}>복사</button></div></div>
    <button className="btn" onClick={() => send("pair")} disabled={!st.found}>확장 프로그램과 연결하기</button>
    <button className="btn sec" onClick={() => { if (confirm("키를 바꾸면 확장 프로그램 연동이 풀려요. 바꿀까요?")) setKey(newKey()); }}>연동 키 새로 만들기</button>
    <a className="btn sec" href="https://github.com/jeong-jihyun/income-tax-simulation-service/releases/download/collector-latest/HometaxExtension.zip" target="_blank" rel="noreferrer">확장 프로그램 내려받기</a>
    <a className="btn sec" href="/guide">설치·사용 방법 보기</a>
    <a className="btn sec" href="/practice">설치 전에 홍길동으로 연습하기</a>
  </section>);
}
