"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DEMO, startPractice, applyPractice, practiceOn } from "../lib/practice";
import { mapCollector } from "../lib/collectorMap.mjs";

const won = (n) => n.toLocaleString("ko-KR");
function HometaxMock({ page }) {
  return (<div className="ht">
    <div className="ht-hd"><b>홈택스</b><span>{DEMO.person} 님 · 로그아웃</span></div>
    <div className="ht-mock">연습용 가상 화면이에요. 실제 국세청 홈택스가 아니에요.</div>
    {page === "filed" ? (<>
      <div className="ht-nav">세금신고 › 신고서 조회 › 전자신고 결과 조회</div>
      <div className="ht-box"><b>종합소득세 전자신고 결과 조회</b>
        <div className="ht-scroll"><table><thead><tr><th>귀속연도</th><th>신고구분</th><th>총수입금액</th><th>결정세액</th><th>납부할세액</th><th>접수일</th></tr></thead>
          <tbody>{DEMO.filed.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{won(r[2])}</td><td>{won(r[3])}</td><td>{won(r[4])}</td><td>{r[5]}</td></tr>)}</tbody></table></div></div>
    </>) : (<>
      <div className="ht-nav">My홈택스 › 지급명세서 등 제출내역</div>
      <div className="ht-box"><b>사업소득 간이지급명세서 ({DEMO.year}년 귀속)</b>
        <div className="ht-scroll"><table><thead><tr><th>지급연월</th><th>상호(징수의무자)</th><th>지급액</th><th>소득세</th><th>지방소득세</th></tr></thead>
          <tbody>{DEMO.pays.map(([m, p, a]) => <tr key={m}><td>{DEMO.year}-{String(m).padStart(2, "0")}</td><td>{p}</td><td>{won(a)}</td><td>{won(a * 3 / 100)}</td><td>{won(a * 3 / 1000)}</td></tr>)}</tbody></table></div></div>
    </>)}
  </div>);
}
function grab(el) {
  return [...el.querySelectorAll("table")].map((t) => ({ caption: "", rows: [...t.querySelectorAll("tr")].map((tr) => [...tr.querySelectorAll("th,td")].map((c) => c.innerText.trim())) }));
}
const STEPS = ["시작", "신고내역 담기", "지급명세서 담기", "앱으로 보내기", "결과 보기"];

export default function PracticeView() {
  const [step, setStep] = useState(0);
  const [pages, setPages] = useState([]);
  const [res, setRes] = useState(null);
  const box = useRef(null);
  useEffect(() => { if (practiceOn()) setStep((s) => s); }, []);
  const doGrab = (kind) => { setPages((p) => [...p, { kind, tables: grab(box.current) }]); setStep(kind === "filed" ? 2 : 3); };
  const send = () => { const { filed, payments } = mapCollector({ pages }); applyPractice(filed, payments); setRes({ filed: filed.length, pays: payments.length }); setStep(4); };
  const tables = pages.reduce((a, p) => a + p.tables.length, 0);
  return (<>
    <ol className="steps">{STEPS.map((s, i) => <li key={s} className={i === step ? "on" : i < step ? "done" : ""}>{s}</li>)}</ol>
    {step === 0 && (<div className="card">
      <h3>가상 인물 홍길동으로 따라 해 보기</h3>
      <dl className="kv" style={{ marginTop: 8 }}><dt>누구</dt><dd>{DEMO.job}</dd><dt>지난 신고</dt><dd>2023~2025년 종합소득세 3건</dd><dt>올해 소득</dt><dd>{DEMO.year}년 1~11월, 거래처 3곳에서 11건</dd></dl>
      <p className="muted small">실제 사용할 때는 홈택스에 직접 로그인하고, 크롬 확장 도우미 버튼을 눌러 표를 담아요. 여기서는 같은 과정을 연습 화면으로 따라 해요. 지금 넣어 둔 내 자료는 따로 보관했다가 체험을 끝내면 되돌려 놓아요.</p>
      <button className="btn" onClick={() => { startPractice(); setPages([]); setStep(1); }}>홍길동으로 시작하기</button>
      <Link className="btn sec" href="/guide">그림 설명서 먼저 보기</Link>
    </div>)}
    {(step === 1 || step === 2) && (<>
      <div className="coach"><b>{step}</b><span>{step === 1 ? "홈택스에서 ‘전자신고 결과 조회’ 화면을 연 상태예요. 아래 도우미의 ‘이 화면 표 담기’를 눌러 보세요." : "이번엔 ‘지급명세서 등 제출내역’ 화면이에요. 다시 ‘이 화면 표 담기’를 눌러 보세요."}</span></div>
      <div ref={box}><HometaxMock page={step === 1 ? "filed" : "pay"} /></div>
    </>)}
    {step >= 1 && step <= 3 && (<div className="helper">
      <b>세금미리보기 홈택스 도우미 <span className="sev ok">연동됨</span></b>
      <button className={`btn sec ${step <= 2 ? "pulse" : ""}`} disabled={step > 2} onClick={() => doGrab(step === 1 ? "filed" : "pay")}>이 화면 표 담기</button>
      <button className={`btn ${step === 3 ? "pulse" : ""}`} disabled={step !== 3} onClick={send}>앱으로 보내기</button>
      <p className="muted small" style={{ margin: "8px 0 0" }}>담은 화면 {pages.length}개 · 표 {tables}개</p>
    </div>)}
    {step === 3 && <div className="coach"><b>3</b><span>두 화면을 모두 담았어요. 도우미의 ‘앱으로 보내기’를 눌러 보세요.</span></div>}
    {step === 4 && res && (<>
      <div className="card ready"><span className="sev ok">연동 완료</span>
        <h3>신고내역 {res.filed}개 연도 · {DEMO.year}년 지급 {res.pays}건이 들어왔어요</h3>
        <p className="muted small" style={{ margin: "6px 0 0" }}>실제로도 이렇게 서버를 거치지 않고 내 브라우저에만 저장돼요. 이제 앱에서 결과를 확인해 봐요.</p></div>
      <div className="coach"><b>4</b><span>‘올해 집계’ → ‘연도별 신고 내역’ → ‘조정해 보기’ 순서로 둘러보세요. 화면 위 안내 띠가 다음 할 일을 알려 줘요.</span></div>
      <Link className="btn" href="/current">올해 집계 보러 가기</Link>
    </>)}
  </>);
}
