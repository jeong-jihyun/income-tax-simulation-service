import Link from "next/link";
import Top, { Stage } from "../../components/Top";
export default function Income() {
  return (<>
    <Top title="매출" right="2025년" />
    <main>
      <Stage n={2}>입력 칸으로 바뀌어요</Stage>
      <div className="card"><dl className="kv">
        <dt>업종</dt><dd>기타 자영업(디자인)</dd>
        <dt>연 매출</dt><dd>4,800만 원</dd>
        <dt>구분</dt><dd>플랫폼 정산 3,600 · 계좌 1,200</dd>
        <dt>원천세</dt><dd>3.3% 떼인 금액 118만 원</dd>
      </dl></div>
      <div className="info">주민등록번호·사업자번호·홈택스 계정은 받지 않아요.</div>
      <Link className="btn" href="/input/expenses">다음: 경비 입력</Link>
    </main>
  </>);
}
