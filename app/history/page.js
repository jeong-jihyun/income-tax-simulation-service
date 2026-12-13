import Top, { Stage } from "../../components/Top";
export default function History() {
  return (<>
    <Top title="지난 계산" back="/settings" right="예시" />
    <main>
      <Stage n={5}>내 계산 기록으로 바뀌어요</Stage>
      <div className="card">
        <div className="finding"><span className="sev low">예상</span><div><span className="ln">182만</span><br/><b>2025년 귀속</b><p>12/12 계산</p></div></div>
        <div className="finding"><span className="sev soft">실제</span><div><span className="ln">205만</span><br/><b>2024년 귀속</b><p>예상 190만 · 직접 입력</p></div></div>
      </div>
    </main>
  </>);
}
