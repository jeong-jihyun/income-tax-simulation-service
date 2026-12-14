"use client";
import { useMemo, useState } from "react";
import { useSim } from "../lib/store";
import { PARTNERS } from "../lib/partners";
import { buildPack } from "../lib/consultPack.mjs";

const ITEMS = [["summary", "예상 세액·신고 방식 요약", "매출·경비 합계, 방식별 세금, 업종"], ["records", "연도별 신고 내역·올해 집계", "홈택스에서 가져온 연도별 숫자와 월별 소득"], ["checklist", "절세 체크 결과", "빈 경비, 확인할 공제, 경정청구 검토"], ["contact", "이름·연락처", "세무사가 답을 줄 연락처(아래에 직접 입력)"]];

export default function PartnerView() {
  const [sim] = useSim();
  const [pick, setPick] = useState({});
  const [c, setC] = useState({ name: "", phone: "", email: "", memo: "" });
  const [msg, setMsg] = useState("");
  const text = useMemo(() => buildPack(sim, pick, c), [sim, pick, c]);
  const any = Object.values(pick).some(Boolean);
  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(""), 2500); };
  const copy = async () => { try { await navigator.clipboard.writeText(text); flash("복사했어요. 세무사에게 붙여 넣어 보내세요."); } catch { flash("복사하지 못했어요. 아래 글을 길게 눌러 복사해 주세요."); } };
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })); a.download = `세금미리보기_상담자료_${new Date().toLocaleDateString("sv-SE")}.txt`; a.click(); URL.revokeObjectURL(a.href); };
  const share = async () => { try { await navigator.share({ title: "세금미리보기 상담 자료", text }); } catch {} };
  return (<>
    <div className="info">세무사 연락처를 보여 드려요. 앱이 대신 연락하거나 자료를 보내지 않아요 — 아래에서 만든 상담 자료를 <b>직접</b> 전달하세요. 계산 결과와 순서는 제휴·수수료와 관계없어요.</div>
    <h2>세무사</h2>
    {PARTNERS.map((p) => (<div className="card" key={p.id}>
      <h3 style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>{p.name}{p.sample && <span className="sev mid">예시</span>}</h3>
      <p className="small" style={{ margin: "6px 0" }}>{p.tags.map((t) => <span key={t} className="sev soft" style={{ marginRight: 6 }}>{t}</span>)}</p>
      <dl className="kv"><dt>비용</dt><dd>{p.fee}</dd><dt>상담</dt><dd>{p.hours}</dd><dt>전화</dt><dd>{p.phone}</dd><dt>이메일</dt><dd>{p.email}</dd></dl>
      {p.sample ? <p className="muted small" style={{ margin: "8px 0 0" }}>가상 세무사예요. 실제 제휴가 정해지면 진짜 연락처로 바뀌어요.</p> : (<div className="grid2">
        <a className="btn sec" href={`tel:${p.phone}`}>전화하기</a>
        <a className="btn sec" href={`mailto:${p.email}?subject=${encodeURIComponent("종합소득세 상담 요청")}&body=${encodeURIComponent(any ? text : "")}`}>이메일 쓰기</a>
      </div>)}
    </div>))}
    <h2>상담 자료 만들기</h2>
    <div className="card">
      <p className="muted small" style={{ marginTop: 0 }}>세무사에게 넘길 항목만 골라 주세요. 고르지 않은 정보는 자료에 들어가지 않아요. 고른 내용은 저장하지 않아요.</p>
      {ITEMS.map(([k, t, d]) => (<label className="check" key={k}>
        <input type="checkbox" checked={!!pick[k]} onChange={() => setPick({ ...pick, [k]: !pick[k] })} />
        <span><b>{t}</b><br /><span className="muted small">{d}</span></span></label>))}
      {pick.contact && (<div style={{ marginTop: 8 }}>
        {[["name", "이름", "name"], ["phone", "전화번호", "tel"], ["email", "이메일", "email"]].map(([k, l, ac]) => (
          <div className="field" key={k}><label htmlFor={`pc-${k}`}>{l}</label><div className="money"><input id={`pc-${k}`} style={{ textAlign: "left" }} autoComplete={ac} value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value.slice(0, 60) })} /></div></div>))}
        <div className="field"><label htmlFor="pc-memo">문의 내용 (선택)</label><textarea id="pc-memo" rows={3} className="memo" value={c.memo} onChange={(e) => setC({ ...c, memo: e.target.value.slice(0, 500) })} placeholder="예: 장부 신고가 나을지, 작년 경정청구가 가능한지 궁금해요" /></div>
      </div>)}
    </div>
    {any && (<>
      <div className="card"><b>미리보기</b><pre className="pack">{text}</pre></div>
      <button className="btn" onClick={copy}>상담 자료 복사하기</button>
      <div className="grid2"><button className="btn sec" onClick={download}>파일로 내려받기</button>
        <button className="btn sec" onClick={share}>공유하기(카카오톡 등)</button></div>
      {msg && <p className="muted small" role="status">{msg}</p>}
    </>)}
  </>);
}
