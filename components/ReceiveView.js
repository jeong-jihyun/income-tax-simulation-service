"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { setSim } from "../lib/store";
import { decodePayload, cleanPayload } from "../lib/receive.mjs";
import { send, listen } from "../lib/extBridge";

export default function ReceiveView() {
  const [st, setSt] = useState({ step: "wait" });
  useEffect(() => {
    const m = location.hash.match(/tp=([A-Za-z0-9_-]+)/);
    history.replaceState(null, "", location.pathname); // 주소창에서 자료를 바로 지움
    const apply = (d) => {
      setSim((s) => ({ ...s, records: { ...(s.records || {}), sample: false, linkedAt: new Date().toISOString(),
        filed: [...d.filed, ...((s.records?.filed || []).filter((x) => x.source !== "collector" && !d.filed.some((y) => y.year === x.year)))],
        current: d.current.payments.length ? d.current : (s.records?.current || d.current) } }));
      setSt({ step: "done", filed: d.filed.length, pays: d.current.payments.length, year: d.current.year });
    };
    if (m) { try { apply(decodePayload(m[1])); } catch { setSt({ step: "error" }); } return; }
    // 크롬 확장에서 받기 (연동 키가 같을 때만 확장이 자료를 줌)
    let got = false;
    const off = listen((x) => {
      if (x.type === "data" && !got) { got = true; try { apply(cleanPayload(x.payload)); send("ack"); } catch { setSt({ step: "error" }); } }
      else if (x.type === "status" && !got) setSt({ step: x.paired ? "nodata" : "unpaired" });
      else if (x.type === "changed" || x.type === "ready") send("pull");
    });
    send("pull"); const t = setTimeout(() => setSt((s) => (s.step === "wait" ? { step: "none" } : s)), 1500);
    return () => { off(); clearTimeout(t); };
  }, []);
  if (st.step === "wait") return <p className="muted">추출기에서 넘어온 자료를 읽는 중…</p>;
  if (st.step === "unpaired") return (<><div className="info">크롬 확장 프로그램이 이 앱과 아직 연동되지 않았어요.</div><Link className="btn" href="/connect">연동 키 맞추기</Link></>);
  if (st.step === "nodata") return <div className="info">연동됨 · 확장 프로그램에서 홈택스 표를 담고 ‘앱으로 보내기’를 누르면 이 화면에 바로 들어와요.</div>;
  if (st.step === "none") return (<><div className="info">PC 추출기에서 넘어온 자료가 없어요. 추출기를 실행하면 끝날 때 이 화면이 자동으로 열려요.</div><a className="btn" href="https://github.com/jeong-jihyun/income-tax-simulation-service/releases/download/collector-latest/HometaxCollector.exe">PC 추출기(Windows) 내려받기</a></>);
  if (st.step === "error") return <div className="notice">⚠<span>자료를 읽지 못했어요. 추출기가 바탕화면에 남긴 파일을 ‘계산 → 신고서로 채우기 → 추출기 파일 불러오기’에서 골라 주세요.</span></div>;
  return (<>
    <div className="card ready"><span className="sev ok">연동 완료</span>
      <h3>홈택스에서 신고내역 {st.filed}개 연도 · {st.year}년 지급 {st.pays}건을 가져왔어요</h3>
      <p className="muted small" style={{ margin: "6px 0 0" }}>자료는 서버로 보내지 않고 이 브라우저에만 저장했어요.</p></div>
    <Link className="btn" href="/current">올해 집계 보기</Link>
    <Link className="btn sec" href="/history">연도별 신고 내역 보기</Link>
    <Link className="btn sec" href="/adjust">조정해 보기</Link>
  </>);
}
