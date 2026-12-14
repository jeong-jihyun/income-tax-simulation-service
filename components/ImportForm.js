"use client";
import { useState } from "react";
import Link from "next/link";
import { useSim } from "../lib/store";
import { FIELDS, parseReturnLines, itemsToLines } from "../lib/parseReturn.mjs";
import { bestReturn } from "../lib/engine.mjs";
import { validate, fmtMan } from "../lib/core.mjs";
import Money from "./forms/Money";
import { HOMETAX_ENABLED } from "../lib/hometaxConnector";
import { mapCollector } from "../lib/collectorMap.mjs";
import { setSim } from "../lib/store";

const QUICK = ["year", "industry", "revenue", "expenses", "decided", "prepaid"];

// PDF는 이 기기 브라우저 안에서만 읽음 — 서버로 보내지 않음
async function readPdf(file) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const lines = [];
  for (let i = 1; i <= Math.min(doc.numPages, 40); i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    lines.push(...itemsToLines(tc.items.map((t) => ({ x: t.transform[4], y: t.transform[5], str: t.str }))));
  }
  return lines;
}

const METHOD = { simple: "간편장부", double: "복식부기", "estimate-simple": "단순경비율 추계", "estimate-standard": "기준경비율 추계" };

export default function ImportForm() {
  const [sim, patch] = useSim();
  const [st, setSt] = useState({ step: "pick" });
  const [vals, setVals] = useState({});
  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setSt({ step: "reading", name: f.name });
    try {
      const lines = await readPdf(f);
      if (lines.length < 5) { setSt({ step: "error", msg: "글자를 읽을 수 없는 PDF예요(사진·스캔 파일). 홈택스에서 '신고서 보기 → 인쇄 → PDF로 저장'으로 다시 받아 주세요." }); return; }
      const r = parseReturnLines(lines);
      setVals(r);
      setSt({ step: "check", name: f.name, found: FIELDS.filter((x) => r[x.key] != null).length });
    } catch (err) {
      setSt({ step: "error", msg: "PDF를 열지 못했어요. 암호가 걸린 파일이면 암호를 풀고 다시 저장해 주세요." });
    }
  };
  const apply = () => {
    const isBook = vals.method === "simple" || vals.method === "double";
    const p = {};
    if (vals.year) p.year = vals.year;
    if (vals.industry) p.industry = vals.industry;
    if (vals.revenue != null) p.revenue = vals.revenue;
    if (isBook && vals.expenses != null) {
      const ex = Object.fromEntries(Object.keys(sim.expenses).map((k) => [k, { amount: 0, evidence: "card" }]));
      ex.etc = { amount: vals.expenses, evidence: "card" };
      p.expenses = ex;
    }
    if (vals.gross) p.profile = { ...sim.profile, wage: { ...sim.profile.wage, has: true, gross: vals.gross } };
    patch(p);
    setSt({ ...st, step: "applied" });
  };
  const next = { ...sim, year: vals.year || sim.year, industry: vals.industry || sim.industry, revenue: vals.revenue ?? sim.revenue };
  const canCalc = vals.decided != null && !Object.keys(validate(next)).length;
  const mKey = vals.method?.startsWith("estimate") ? "estimate" : vals.method || "simple";
  const mine = canCalc && st.step === "applied" ? bestReturn(mKey, sim, sim.profile) : null;

  return (<>
    <div className="info"><b>신고서 내려받는 법 (PC 홈택스)</b>
      <ol className="notes">
        <li>홈택스 로그인 (휴대폰 손택스는 세액이 안 보여요)</li>
        <li><b>세금신고 → 신고서 조회/삭제/부속서류 → 전자신고 결과 조회</b></li>
        <li>세목 ‘종합소득세’, 신고일자(예: 2026.5.1~5.31) 넣고 조회</li>
        <li><b>접수번호</b>를 눌러 신고서 열기 → 오른쪽 위 <b>일괄출력</b></li>
        <li>인쇄 창에서 프린터를 <b>‘PDF로 저장’</b>으로 바꿔 저장</li>
      </ol>
      파일은 <b>이 기기 안에서만 읽고 서버로 보내지 않아요.</b> 서면으로 낸 신고서는 홈택스에 나오지 않아요.</div>
    <button type="button" className="btn sec" disabled={!HOMETAX_ENABLED} aria-disabled="true">홈택스에서 바로 불러오기 (준비 중)</button>
    <button type="button" className="btn sec" onClick={() => { setVals({ year: new Date().getMonth() + 1 >= 6 ? new Date().getFullYear() - 1 : new Date().getFullYear() - 2, method: "estimate-simple" }); setSt({ step: "check", manual: true, found: 0 }); }}>파일 없이 숫자 5개만 넣기</button>
    <label className="btn sec" htmlFor="cj">PC 추출기 파일 불러오기 (.json)</label>
    <input id="cj" type="file" accept="application/json,.json" style={{ position: "absolute", left: -9999 }} onChange={async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        const m = mapCollector(JSON.parse(await f.text()));
        setSim((s) => ({ ...s, records: { ...(s.records || {}), sample: false, linkedAt: new Date().toISOString(),
          filed: [...m.filed, ...((s.records?.filed || []).filter((x) => !m.filed.some((y) => y.year === x.year)))],
          current: m.payments.length ? { year: m.payments.find((p) => p.year)?.year || new Date().getFullYear(), payments: m.payments } : (s.records?.current || { year: new Date().getFullYear(), payments: [] }) } }));
        setSt({ step: "collector", filed: m.filed.length, pays: m.payments.length, unknown: m.unknown.length });
      } catch { setSt({ step: "error", msg: "추출기 파일을 읽지 못했어요." }); }
    }} />
    {st.step === "collector" && <div className="info">신고내역 {st.filed}개 연도 · 지급 {st.pays}건을 가져왔어요.{st.unknown ? ` 아직 못 읽는 표 ${st.unknown}개는 다음 업데이트에서 맞출게요.` : ""} <Link href="/history" style={{ textDecoration: "underline" }}>내역 보기</Link></div>}
    <a className="btn sec" href="https://github.com/jeong-jihyun/income-tax-simulation-service/releases/download/collector-latest/HometaxCollector.exe" target="_blank" rel="noreferrer">PC 추출기(Windows) 내려받기</a>
    <label className="btn" htmlFor="pdf">신고서 PDF 고르기</label>
    <input id="pdf" type="file" accept="application/pdf" onChange={onFile} style={{ position: "absolute", left: -9999 }} />
    {st.step === "reading" && <p className="muted">‘{st.name}’ 읽는 중…</p>}
    {st.step === "error" && <div className="notice">⚠<span>{st.msg}</span></div>}
    {(st.step === "check" || st.step === "applied") && (<>
      <h2>{st.manual ? "신고서 숫자 넣기" : `읽은 값 확인 (${st.found}/${FIELDS.length}칸)`}</h2>
      <p className="muted small">{st.manual ? "작년 신고서(또는 접수증)에서 아래 숫자만 옮겨 적어 주세요." : "틀리거나 빈 칸은 신고서를 보며 고쳐 주세요."} {vals.method && !st.manual && <>신고 방식: <b>{METHOD[vals.method]}</b></>}</p>
      {st.manual && (
        <div className="field"><label htmlFor="m-method">신고한 방식</label>
          <select id="m-method" value={vals.method || ""} onChange={(e) => setVals({ ...vals, method: e.target.value })}>
            {Object.entries(METHOD).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select></div>
      )}
      <div className="card">
        {FIELDS.filter((f) => !st.manual || QUICK.includes(f.key)).map((f) => f.type === "year" || f.type === "code" ? (
          <div className="field" key={f.key}><label htmlFor={"f-" + f.key}>{f.label}</label>
            <div className="money"><input id={"f-" + f.key} inputMode="numeric" value={vals[f.key] ?? ""} placeholder={st.manual ? "숫자" : "못 찾음"} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value.replace(/[^0-9]/g, "").slice(0, f.type === "year" ? 4 : 6) || null })} /></div></div>
        ) : (
          <Money key={f.key} id={"f-" + f.key} label={f.label} value={vals[f.key] == null ? null : Math.abs(vals[f.key])} hint={vals[f.key] < 0 ? "환급(△)" : vals[f.key] == null && !st.manual ? "못 찾음 — 직접 넣어 주세요" : undefined}
            onChange={(v) => setVals({ ...vals, [f.key]: v == null ? null : (vals[f.key] < 0 ? -v : v) })} />
        ))}
      </div>
      {st.step === "check" && <button type="button" className="btn" onClick={apply}>이 값으로 입력 칸 채우기</button>}
    </>)}
    {st.step === "applied" && (<>
      <div className="info">업종·매출{vals.expenses != null ? "·경비 합계(기타 경비 칸)" : ""}{vals.gross ? "·총급여" : ""}를 채웠어요. 가족·공제·이미 낸 세금은 신고서의 명세를 보며 공제 화면에서 넣어 주세요.</div>
      {mine && (
        <div className="calc">
          <div className="small" style={{ color: "var(--calcsub)" }}>결정세액 비교 ({METHOD[vals.method] || "간편장부"} 기준)</div>
          <div className="nums"><span className="n">신고서 {fmtMan(vals.decided)}</span><span className="arrow">↔</span><span className="n after">앱 {fmtMan(mine.decided)}</span></div>
          <div className="small" style={{ color: "var(--calcsub)", marginTop: 8 }}>
            {mine.decided === vals.decided ? "1원까지 같아요" : `차이 ${Math.abs(mine.decided - vals.decided).toLocaleString()}원 — 공제 화면을 마저 채우면 줄어들어요`}
          </div>
          <div className="small" style={{ color: "var(--calcsub)", marginTop: 6 }}>앱이 넣은 세액공제: {mine.credits.map((c) => `${c.label} ${c.value.toLocaleString()}`).join(", ") || "없음"}{vals.credit != null ? ` (신고서 세액공제 ${vals.credit.toLocaleString()})` : ""}</div>
        </div>
      )}
      <Link className="btn" href="/input/deductions">공제 화면으로</Link>
    </>)}
  </>);
}
