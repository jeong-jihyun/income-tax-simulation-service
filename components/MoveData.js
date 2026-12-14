"use client";
import { useEffect, useState } from "react";
import { useSim, reloadSim } from "../lib/store";
import { packBackup, unpackBackup, KEY } from "../lib/backup.mjs";
// 다른 기기로 옮기기: 서버에 올리지 않고 링크(# 뒤)나 파일로 직접 옮김
export function MoveOut() {
  const [sim] = useSim(); const [msg, setMsg] = useState("");
  const has = !!(sim.industry || sim.revenue || sim.records?.filed?.length || sim.records?.current?.payments?.length);
  const link = () => `${location.origin}/move#bk=${packBackup(sim)}`;
  const share = async () => { const url = link(); try { if (navigator.share) await navigator.share({ title: "세금미리보기 내 자료", url }); else { await navigator.clipboard.writeText(url); setMsg("링크를 복사했어요. 나에게만 보내 주세요."); } } catch {} };
  const file = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "taxpreview", v: 1, data: sim })], { type: "application/json" })); a.download = `세금미리보기_내자료_${new Date().toLocaleDateString("sv-SE")}.json`; a.click(); URL.revokeObjectURL(a.href); };
  return (<section className="card">
    <b>링크·파일로 한 번만 옮기기</b>
    <p className="muted small" style={{ margin: "6px 0 0" }}>로그인 없이 이 기기에만 저장돼요. PC에서 가져온 홈택스 자료를 휴대폰에서 보려면 링크로 옮기세요. 링크에는 내 세금 숫자가 들어 있으니 <b>나에게만</b>(카카오톡 ‘나와의 채팅’ 등) 보내세요. 카카오톡에서 열 때는 오른쪽 위 메뉴의 ‘다른 브라우저로 열기’로 평소 쓰는 브라우저에서 열어야 해요. 서버에는 저장하지 않아요.</p>
    {has ? (<div className="grid2"><button type="button" className="btn" onClick={share}>링크로 보내기</button><button type="button" className="btn sec" onClick={file}>파일로 저장</button></div>) : <p className="muted small">아직 옮길 자료가 없어요.</p>}
    {msg && <p className="muted small" role="status">{msg}</p>}
  </section>);
}
export function MoveIn() {
  const [st, setSt] = useState({ step: "wait" });
  useEffect(() => {
    const m = location.hash.match(/bk=([A-Za-z0-9_-]+)/);
    history.replaceState(null, "", location.pathname);
    if (!m) { setSt({ step: "none" }); return; }
    try { const j = unpackBackup(m[1]); setSt({ step: "ask", j }); } catch { setSt({ step: "error" }); }
  }, []);
  const apply = (data) => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} reloadSim(); setSt({ step: "done" }); };
  const fromFile = async (f) => { try { const j = JSON.parse(await f.text()); if (j.app !== "taxpreview") throw 0; setSt({ step: "ask", j }); } catch { setSt({ step: "error" }); } };
  if (st.step === "wait") return null;
  if (st.step === "ask") return (<div className="card ready"><h3>다른 기기의 자료를 이 기기에 넣을까요?</h3>
    <p className="muted small">{st.j.at ? `${new Date(st.j.at).toLocaleString("ko-KR")}에 보낸 자료예요. ` : ""}지금 이 기기에 있는 입력은 바뀌어요.</p>
    <button className="btn" onClick={() => apply(st.j.data)}>넣기</button><a className="btn sec" href="/">취소</a></div>);
  if (st.step === "done") return (<div className="card ready"><span className="sev ok">완료</span><h3>자료를 옮겼어요</h3><a className="btn" href="/">오늘 화면으로</a></div>);
  return (<>{st.step === "error" && <div className="notice">!<span>자료를 읽지 못했어요. 링크가 잘렸는지 확인하거나 파일로 옮겨 주세요.</span></div>}
    <div className="card"><b>파일로 옮기기</b><p className="muted small">다른 기기에서 ‘파일로 저장’한 파일을 골라 주세요.</p>
      <label className="btn sec" htmlFor="mvf">파일 고르기</label><input id="mvf" type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files[0] && fromFile(e.target.files[0])} /></div></>);
}
