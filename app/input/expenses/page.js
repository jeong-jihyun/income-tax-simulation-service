import Link from "next/link";
import Top, { Stage } from "../../../components/Top";
export default function Expenses() {
  return (<>
    <Top title="경비" back="/input" right="빈칸 2" />
    <main>
      <Stage n={2}>입력 칸으로 바뀌어요</Stage>
      <div className="card tbl"><table>
        <thead><tr><th>항목</th><th>금액 · 증빙</th></tr></thead>
        <tbody>
          <tr><td>장비 구입</td><td>320만 원 · 카드</td></tr>
          <tr><td>소프트웨어 구독</td><td>96만 원 · 카드</td></tr>
          <tr><td>임차료</td><td><span className="sev high">비어 있음</span></td></tr>
          <tr><td>통신비</td><td><span className="sev high">비어 있음</span></td></tr>
        </tbody>
      </table></div>
      <div className="info">비어 있는 경비는 0으로 계산하고, 결과 옆에 ‘비어 있음’을 알려 드려요.</div>
      <Link className="btn" href="/input/deductions">다음: 공제 입력</Link>
    </main>
  </>);
}
