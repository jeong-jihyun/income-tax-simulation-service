import Top, { Stage } from "../../components/Top";
export default function Rates() {
  return (<>
    <Top title="세율·기준표" back="/result/steps" right="2025" />
    <main>
      <Stage n={3}>국세청 기준으로 채워요</Stage>
      <div className="card"><dl className="kv">
        <dt>연도</dt><dd>2025년 귀속</dd>
        <dt>세율</dt><dd>구간별 누진세율</dd>
        <dt>경비율</dt><dd>업종별 단순·기준경비율</dd>
        <dt>확인</dt><dd>국세청 안내 · 확인일</dd>
      </dl></div>
    </main>
  </>);
}
