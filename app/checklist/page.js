import Link from "next/link";
import Top, { Stage } from "../../components/Top";
import ChecklistDemo from "../../components/ChecklistDemo";
const L = [["플랫폼 정산 내역 내려받기",1],["사업용 카드 사용 내역 정리",1],["임차료 계약서·이체 내역",0],["부양가족 소득 요건 세무사에게 묻기",0]];
export default function Checklist() {
  return (<>
    <Top title="체크" right="예시" ill="calendar" />
    <main>
      <Stage n={4}>내 입력에 맞춰 만들어져요</Stage>
      <ChecklistDemo items={L} />
      <Link className="btn sec" href="/partner">세무사에게 물어보기</Link>
    </main>
  </>);
}
