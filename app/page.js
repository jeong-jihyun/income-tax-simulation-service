import Link from "next/link";
import Top, { Stage } from "../components/Top";
export default function Home() {
  return (<>
    <Top title="오늘" logo />
    <main>
      <section className="welcome">
        <img src="/illust/onboarding.webp" alt="" width="900" height="558" />
        <div>
          <h2>5월 전에 내 종합소득세를 미리 계산해 보세요</h2>
          <p className="muted">업종을 고르고 1년 매출부터 넣어 보세요. 장부 신고와 경비율 신고를 나란히 비교해 드려요.</p>
          <Link className="btn" href="/input">시작하기</Link>
        </div>
      </section>
      <Stage n={2}>아래는 예시 숫자예요</Stage>
      <div className="hero">
        <p>2025년 귀속 · 예상 더 낼 돈</p>
        <div className="big">약 64<small>만 원</small></div>
        <p>입력하신 숫자로 계산한 모의 계산이에요. 세무 조언이 아니에요.</p>
      </div>
      <div className="counts">
        <div><b style={{color:"var(--high)"}}>2</b><span className="small">빠진 입력</span></div>
        <div><b style={{color:"var(--mid)"}}>3</b><span className="small">공제 확인</span></div>
        <div><b style={{color:"var(--dark)"}}>5/8</b><span className="small">체크</span></div>
      </div>
      <div className="grid2">
        <Link href="/input/expenses" className="card">
          <div className="row between"><span className="sev high">입력</span><span className="dday">5월 신고</span></div>
          <h3>경비 중 ‘임차료’와 ‘통신비’가 비어 있어요</h3>
          <p className="muted small" style={{margin:"6px 0 0"}}>넣으면 장부 신고 예상액이 바뀌어요</p>
        </Link>
        <Link href="/result/compare" className="card">
          <div className="row between"><span className="sev low">비교</span></div>
          <h3>장부 신고가 약 59만 원 적어요</h3>
          <p className="muted small" style={{margin:"6px 0 0"}}>경비율 241만 원 → 장부 182만 원</p>
        </Link>
      </div>
      <Link className="btn sec" href="/result">결과 보기</Link>
    </main>
  </>);
}
