import Link from "next/link";
import Top, { Stage } from "../../components/Top";
const L = [["플랫폼 정산 내역 내려받기",1],["사업용 카드 사용 내역 정리",1],["임차료 계약서·이체 내역",0],["부양가족 소득 요건 세무사에게 묻기",0]];
export default function Checklist() {
  return (<>
    <Top title="체크" right="예시" />
    <main>
      <Stage n={4}>내 입력에 맞춰 만들어져요</Stage>
      <div className="card">{L.map(([t,c])=>(
        <label className="check" key={t}><input type="checkbox" defaultChecked={!!c}/><span>{t}</span></label>
      ))}</div>
      <Link className="btn sec" href="/partner">세무 서비스 알아보기 (제휴)</Link>
    </main>
  </>);
}
