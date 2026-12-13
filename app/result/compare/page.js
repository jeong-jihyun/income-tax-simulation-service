import Link from "next/link";
import Top, { Stage } from "../../../components/Top";
export default function Compare() {
  return (<>
    <Top title="방식 비교" back="/result" right="2개" />
    <main>
      <Stage n={3}>계산 엔진과 연결돼요</Stage>
      <div className="calc">
        <div className="small" style={{color:"var(--calcsub)"}}>예상 종합소득세(지방소득세 포함)</div>
        <div className="nums"><span className="n">경비율 241만 원</span><span className="arrow">→</span><span className="n after">장부 182만 원</span></div>
        <div className="small" style={{color:"var(--calcsub)",marginTop:8}}>장부는 증빙을 갖춰야 하고, 경비율은 업종 기준을 따라요</div>
      </div>
      <Link className="btn" href="/result">결과로</Link>
    </main>
  </>);
}
