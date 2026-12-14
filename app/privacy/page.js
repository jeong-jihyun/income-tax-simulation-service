import Link from "next/link";
import Top from "../../components/Top";
import ResetButton from "../../components/ResetButton";
export const metadata = { title: "개인정보는 이렇게 다뤄요 — 세금미리보기" };
export default function Privacy() {
  return (<>
    <Top title="개인정보는 이렇게 다뤄요" back="/menu" />
    <main>
      <div className="card"><dl className="kv">
        <dt>받지 않아요</dt><dd>주민등록번호, 사업자번호, 홈택스 아이디·비밀번호, 계좌번호</dd>
        <dt>어디에 저장</dt><dd>기본은 <b>이 휴대폰·PC 브라우저 안에만</b> 저장돼요.</dd>
        <dt>동기화를 켜면</dt><dd>PC·휴대폰을 맞추기 위해 자료를 서버(Vercel, 서울)에 맡겨요. 이때 자료는 두 기기만 아는 연결 코드로 <b>잠근 상태(AES-256 암호화)</b>로만 올라가서 운영자도 내용을 볼 수 없어요. ‘서버에 맡긴 자료 지우기’를 누르면 바로 지워져요.</dd>
        <dt>신고서 PDF</dt><dd>이 기기 안에서 글자만 읽고 숫자만 남겨요. 파일은 서버로 보내지 않고 저장하지도 않아요.</dd>
        <dt>가족·카드 정보</dt><dd>더 정확한 계산을 위한 선택 항목이에요. 넣지 않아도 업종과 매출만으로 예상 세액이 나와요.</dd>
        <dt>광고</dt><dd>입력한 숫자로 맞춤 광고를 하지 않아요.</dd>
        <dt>지우기</dt><dd>아래 버튼을 누르면 이 기기에 저장된 입력이 바로 모두 지워져요.</dd>
      </dl></div>
      <div className="info">로그인과 서버 저장(다른 기기에서 보기)을 붙이면 이 화면에 무엇을 얼마나 보관하는지 바로 바꿔 적을게요.</div>
      <ResetButton />
      <Link className="btn sec" href="/input">입력으로 돌아가기</Link>
    </main>
  </>);
}
