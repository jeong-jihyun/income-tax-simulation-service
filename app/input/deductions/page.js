import Link from "next/link";
import Top, { Stage } from "../../../components/Top";
export default function Deductions() {
  return (<>
    <Top title="공제" back="/input/expenses" right="확인 3" />
    <main>
      <Stage n={2}>입력 칸으로 바뀌어요</Stage>
      <div className="card"><dl className="kv">
        <dt>인적</dt><dd>본인 1명</dd>
        <dt>연금보험료</dt><dd>연 210만 원</dd>
        <dt>노란우산</dt><dd>가입 안 함</dd>
        <dt>확인 필요</dt><dd><span className="sev mid">확인</span> 부양가족 소득 요건</dd>
      </dl></div>
      <Link className="btn" href="/result/compare">두 방식 비교하기</Link>
    </main>
  </>);
}
