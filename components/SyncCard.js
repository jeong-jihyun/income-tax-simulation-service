"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { loadSync, startSync, peek, joinSync, leaveSync, wipeSync, pull } from "../lib/sync";
import { practiceOn } from "../lib/practice";
const ERR = { BAD_CODE: "코드 모양이 달라요. 26자리(7묶음)를 그대로 넣어 주세요.", NOT_FOUND: "그 코드로 맞춘 자료가 없어요. 다른 기기에서 ‘동기화 시작’을 먼저 눌러 주세요.", NET: "인터넷 연결을 확인해 주세요." };
export default function SyncCard({ initialCode = "" }) {
  const [s, setS] = useState(null); const [st, setSt] = useState({}); const [qr, setQr] = useState(""); const [code, setCode] = useState(initialCode); const [ask, setAsk] = useState(null); const [msg, setMsg] = useState("");
  useEffect(() => { setS(loadSync()); const f = (e) => { setSt(e.detail || {}); setS(loadSync()); }; window.addEventListener("tp-sync", f); return () => window.removeEventListener("tp-sync", f); }, []);
  useEffect(() => { if (s?.code) QRCode.toDataURL(`${location.origin}/sync#c=${s.code}`, { margin: 1, width: 220, color: { dark: "#1B2A5E" } }).then(setQr); }, [s?.code]);
  useEffect(() => { if (initialCode) check(initialCode); }, [initialCode]); // eslint-disable-line
  const check = async (c) => { setMsg(""); try { setAsk(await peek(c)); } catch (e) { setMsg(ERR[e.message] || "연결하지 못했어요. 코드를 다시 확인해 주세요."); } };
  if (practiceOn()) return <div className="info">홍길동 체험 중에는 동기화를 멈춰 둬요. 체험을 끝내면 다시 켤 수 있어요.</div>;
  if (ask) return (<div className="card ready"><h3>{ask.device || "다른 기기"}의 자료로 이 기기를 맞출까요?</h3>
    <p className="muted small">{new Date(ask.updatedAt).toLocaleString("ko-KR")}에 저장된 자료예요. 지금 이 기기에 있는 입력은 그 자료로 바뀌고, 이후로는 자동으로 같아져요.</p>
    <button className="btn" onClick={() => { joinSync(code || initialCode, ask); setAsk(null); setS(loadSync()); }}>맞추고 동기화 켜기</button>
    <button className="btn sec" onClick={() => setAsk(null)}>취소</button></div>);
  if (!s?.code) return (<section className="card">
    <b>PC·휴대폰 자동 동기화</b>
    <p className="muted small" style={{ margin: "6px 0 0" }}>한 번 짝을 지으면 한쪽에서 고친 내용이 다른 쪽에 자동으로 반영돼요. 자료는 두 기기만 아는 코드로 <b>잠근 채</b> 보관돼서, 운영자도 내용을 볼 수 없어요. 로그인은 필요 없어요.</p>
    <button className="btn" onClick={async () => { try { await startSync(); setS(loadSync()); } catch { setMsg(ERR.NET); } }}>이 기기에서 동기화 시작</button>
    <div className="field" style={{ marginTop: 12 }}><label htmlFor="sc">다른 기기에서 받은 코드가 있어요</label>
      <div className="money"><input id="sc" style={{ textAlign: "left", textTransform: "uppercase" }} placeholder="XXXX-XXXX-…" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" /></div></div>
    <button className="btn sec" disabled={!code} onClick={() => check(code)}>코드로 연결하기</button>
    {msg && <p className="muted small" role="alert" style={{ color: "var(--high)" }}>{msg}</p>}
  </section>);
  return (<section className="card ready">
    <div className="row between"><b>PC·휴대폰 동기화</b><span className={`sev ${st.state === "error" ? "high" : "ok"}`}>{st.state === "busy" ? "맞추는 중" : st.state === "error" ? "연결 안 됨" : "켜짐"}</span></div>
    <p className="muted small" style={{ margin: "6px 0 8px" }}>{s.syncedAt ? `마지막으로 맞춘 시각 ${new Date(s.syncedAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}` : "곧 맞춰져요"}. 다른 기기에서는 아래 QR을 찍거나 코드를 넣으세요.</p>
    <div className="sync-qr">{qr && <img src={qr} alt="동기화 연결 QR 코드" width="160" height="160" />}<div><small className="muted">연결 코드</small><code>{s.code}</code><button type="button" className="linkbtn" onClick={() => { navigator.clipboard?.writeText(s.code); setMsg("코드를 복사했어요."); }}>복사</button></div></div>
    <p className="muted small">이 코드를 아는 사람은 내 자료를 볼 수 있어요. 남에게 보내지 마세요.</p>
    <div className="grid2"><button className="btn sec" onClick={() => pull().catch(() => {})}>지금 맞추기</button>
      <button className="btn sec" onClick={() => { if (confirm("이 기기만 동기화를 끕니다. 이 기기의 자료는 그대로 남아요.")) { leaveSync(); setS(null); } }}>이 기기 동기화 끄기</button></div>
    <button type="button" className="linkbtn small" style={{ marginTop: 10 }} onClick={async () => { if (confirm("서버에 맡긴 잠긴 자료를 지우고 동기화를 끕니다. 다른 기기도 더 이상 맞춰지지 않아요.")) { await wipeSync(); setS(null); } }}>서버에 맡긴 자료 지우기</button>
    {msg && <p className="muted small" role="status">{msg}</p>}
  </section>);
}
