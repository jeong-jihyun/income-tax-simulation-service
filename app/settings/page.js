import BannerSlot from "../../components/BannerSlot";
import Link from "next/link";
import Top, { Stage } from "../../components/Top";
export default function Settings() {
  return (<>
    <Top title="설정" ill="link" />
    <main>
      <Stage n={5}>로그인·저장이 연결돼요</Stage>
      <div className="card"><dl className="kv">
        <dt>저장</dt><dd>로그인하면 내 계정에 저장</dd>
        <dt>알림</dt><dd>5월 신고 시작·마감 알림(모의)</dd>
        <dt>광고</dt><dd>입력 숫자로 맞춤 광고 안 함</dd>
        <dt>지우기</dt><dd>모든 입력 즉시 삭제</dd>
      </dl></div>
      <Link className="btn" href="/practice">홍길동으로 체험하기</Link>
      <Link className="btn sec" href="/guide">사용 설명서</Link>
      <Link className="btn sec" href="/privacy">개인정보는 이렇게 다뤄요</Link>
      <Link className="btn sec" href="/connect">홈택스 연계</Link>
      <Link className="btn sec" href="/checklist">신고 준비 체크</Link>
      <Link className="btn sec" href="/partner">세무사 연결</Link>
    <BannerSlot page="settings" slot="bottom" /></main>
  </>);
}
