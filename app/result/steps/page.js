import Link from "next/link";
import Top, { Stage } from "../../../components/Top";
const S = [["4,800만","총수입","입력한 매출"],["-2,960만","필요경비","장부 경비 합계"],["1,840만","소득금액","1 − 2"],["-360만","소득공제","인적·연금"],["1,480만","과세표준","기준표 구간 적용"],["+10%","지방소득세","소득세의 10%"]];
export default function Steps() {
  return (<>
    <Top title="계산 과정" back="/result" right="6단계" />
    <main>
      <Stage n={3}>실제 계산으로 바뀌어요</Stage>
      <div className="card">{S.map((s,i)=>(
        <div className="finding" key={i}><span className={"sev "+(i===4?"mid":"low")}>{i+1}</span><div><span className="ln">{s[0]}</span><br/><b>{s[1]}</b><p>{s[2]}</p></div></div>
      ))}</div>
      <Link className="btn ghost" href="/rates">세율 기준표 보기</Link>
    </main>
  </>);
}
