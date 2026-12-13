import Top, { Stage } from "../../components/Top";
export default function Partner() {
  return (<>
    <Top title="세무 서비스" back="/checklist" right="제휴" />
    <main>
      <Stage n={4}>모의 제휴 카드가 들어가요</Stage>
      <div className="info">제휴 세무 서비스예요. 연결되어 계약하면 세금미리보기가 수수료를 받아요. 계산 결과와 순위는 수수료와 관계없어요.</div>
      <div className="card"><dl className="kv">
        <dt>넘기는 정보</dt><dd>동의한 경우 매출·경비 합계만</dd>
        <dt>넘기지 않음</dt><dd>개별 내역·이름·연락처</dd>
      </dl></div>
    </main>
  </>);
}
