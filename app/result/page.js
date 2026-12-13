import Link from "next/link";
import Top, { Stage } from "../../components/Top";
import { I } from "../../components/icons";
export default function Result() {
  return (<>
    <Top title="결과" right="모의" />
    <main>
      <Stage n={3}>계산 엔진과 연결돼요</Stage>
      <div className="hero">
        <p>예상 종합소득세 (지방소득세 포함 · 장부 신고 가정)</p>
        <div className="big">182<small>만 원</small></div>
        <p>모의 계산 · 2025년 귀속 기준표 · 확인일 표시 예정</p>
      </div>
      <div className="card"><dl className="kv">
        <dt>이미 떼인 세금</dt><dd>118만 원</dd>
        <dt>더 낼 돈</dt><dd>약 64만 원</dd>
      </dl></div>
      <div className="notice">{I.warn}<span>입력하신 숫자로 계산한 예상이에요. 실제 세액과 다를 수 있고, 세무 조언이 아니에요.</span></div>
      <div className="grid2">
        <Link className="btn sec" href="/result/compare">두 방식 비교</Link>
        <Link className="btn sec" href="/result/steps">계산 과정 펼치기</Link>
      </div>
    </main>
  </>);
}
