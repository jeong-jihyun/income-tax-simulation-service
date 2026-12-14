"use client";
import { useState } from "react";
import Link from "next/link";
import { useRecords } from "../lib/store";

const APPS = [["1", "카카오톡"], ["6", "네이버"], ["5", "통신사 PASS"], ["8", "토스"], ["3", "삼성 PASS"], ["4", "KB모바일"]];
const TELECOM = [["0", "SKT"], ["1", "KT"], ["2", "LG U+"]];

export default function ConnectForm() {
  const [rec, setRecords] = useRecords();
  const [f, setF] = useState({ name: "", birth: "", phone: "", telecom: "0", app: "1" });
  const [st, setSt] = useState({ step: "form" });
  const year = new Date().getFullYear();
  const call = async (action, extra = {}) => {
    const r = await fetch("/api/hometax", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, year, person: f, ...extra }) });
    return r.json();
  };
  const start = async () => {
    setSt({ step: "wait" });
    const r = await call("start");
    if (r.step === "approve") setSt({ step: "approve", twoWay: r.twoWay, mode: r.mode });
    else setSt({ step: "error", msg: r.message || "연결하지 못했어요" });
  };
  const confirm = async () => {
    setSt({ ...st, step: "wait" });
    const r = await call("confirm", { twoWay: st.twoWay });
    if (r.step !== "done") { setSt({ step: "error", msg: r.message || "인증이 끝나지 않았어요. 휴대폰에서 승인했는지 확인해 주세요." }); return; }
    if (r.data) {
      setRecords((x) => ({ ...x, filed: r.data.filed, current: r.data.current, sample: !!r.data.sample, linkedAt: new Date().toISOString() }));
      setSt({ step: "done", sample: !!r.data.sample, filed: r.data.filed.length, pays: r.data.current.payments.length });
    } else setSt({ step: "done", raw: true });
    setF({ name: "", birth: "", phone: "", telecom: "0", app: "1" }); // 개인정보는 화면에서도 바로 지움
  };
  const ok = f.name.trim() && /^\d{8}$/.test(f.birth) && /^01\d{8,9}$/.test(f.phone);
  return (<>
    <div className="info"><b>홈택스 연계</b> — 간편인증으로 내 신고 내역과 올해 받은 소득(지급명세서)을 가져와요. 이름·생년월일·휴대폰 번호는 인증에만 쓰고 <b>저장하지 않아요.</b></div>
    {st.step === "form" && (<div className="card">
      <div className="field"><label htmlFor="c-name">이름</label><div className="money"><input id="c-name" style={{ textAlign: "left" }} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></div></div>
      <div className="field"><label htmlFor="c-birth">생년월일 8자리</label><div className="money"><input id="c-birth" inputMode="numeric" placeholder="19900101" style={{ textAlign: "left" }} value={f.birth} onChange={(e) => setF({ ...f, birth: e.target.value.replace(/\D/g, "").slice(0, 8) })} /></div></div>
      <div className="field"><label htmlFor="c-phone">휴대폰 번호</label><div className="money"><input id="c-phone" inputMode="numeric" placeholder="01012345678" style={{ textAlign: "left" }} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "").slice(0, 11) })} autoComplete="tel" /></div></div>
      <div className="field"><label htmlFor="c-tel">통신사</label><select id="c-tel" value={f.telecom} onChange={(e) => setF({ ...f, telecom: e.target.value })}>{TELECOM.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      <div className="field"><label htmlFor="c-app">인증할 앱</label><select id="c-app" value={f.app} onChange={(e) => setF({ ...f, app: e.target.value })}>{APPS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      <button type="button" className="btn" disabled={!ok} onClick={start}>인증 요청 보내기</button>
    </div>)}
    {st.step === "wait" && <p className="muted">홈택스와 연결하는 중…</p>}
    {st.step === "approve" && (<div className="card">
      {st.mode === "sample" && <span className="sev mid">예시 연계</span>}
      <h3>휴대폰에서 인증을 승인해 주세요</h3>
      <p className="muted small">선택한 앱으로 인증 요청이 갔어요. 승인한 뒤 아래 버튼을 눌러 주세요.{st.mode === "sample" ? " (지금은 CODEF 키가 없어 예시 흐름이에요 — 바로 눌러도 돼요)" : ""}</p>
      <button type="button" className="btn" onClick={confirm}>승인했어요, 가져오기</button>
    </div>)}
    {st.step === "error" && (<><div className="notice">⚠<span>{st.msg}</span></div><button type="button" className="btn sec" onClick={() => setSt({ step: "form" })}>다시 하기</button></>)}
    {st.step === "done" && (<div className="card">
      {st.sample && <span className="sev mid">예시 자료</span>}
      <h3>{st.raw ? "자료를 받았어요 (항목 연결 작업 필요)" : `신고 내역 ${st.filed}개 연도 · 올해 지급 ${st.pays}건을 가져왔어요`}</h3>
      {st.sample && <p className="muted small">실제 홈택스가 아닌 예시 숫자예요. CODEF 키를 넣으면 내 실제 자료로 바뀌어요.</p>}
      <Link className="btn" href="/current">올해 집계 보기</Link>
      <Link className="btn sec" href="/history">연도별 신고 내역 보기</Link>
    </div>)}
    {rec.linkedAt && st.step === "form" && <p className="muted small">마지막 연계: {new Date(rec.linkedAt).toLocaleString("ko-KR")}{rec.sample ? " (예시)" : ""}</p>}
  </>);
}
