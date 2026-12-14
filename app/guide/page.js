import BannerSlot from "../../components/BannerSlot";
import Link from "next/link";
import Top from "../../components/Top";
export const metadata = { title: "사용 설명서 — 세금미리보기" };
const STEPS = [
  ["확장 프로그램 설치", "설정 → 홈택스 연계에서 ‘확장 프로그램 내려받기’ → 압축 풀기 → 크롬 주소창에 chrome://extensions → ‘개발자 모드’ 켜기 → ‘압축해제된 확장 프로그램을 로드’로 푼 폴더 선택."],
  ["앱과 연동", "앱의 ‘확장 프로그램과 연결하기’ → 확장 팝업에서 키가 같은지 보고 ‘맞아요, 연결’."],
  ["홈택스에서 담기", "홈택스에 직접 로그인 → ‘전자신고 결과 조회’와 ‘지급명세서 등 제출내역’ 화면에서 조회 → 각각 ‘이 화면 표 담기’."],
  ["앱으로 보내기", "‘앱으로 보내기’를 누르면 앱이 열리며 자료가 들어와요. 서버를 거치지 않고 내 브라우저에만 저장돼요."],
  ["확인과 조정", "‘올해’ 탭에서 올해 받은 소득·5월 예상 세금, ‘내역’ 탭에서 연도별 신고, ‘조정해 보기’에서 연말 전 절세를 확인해요."],
];
export default function Guide() {
  return (<><Top title="사용 설명서" back="/settings" ill="book" /><main className="manual">
    <div className="card ready"><h3>처음이라면 직접 따라 해 보세요</h3>
      <p className="muted small" style={{ margin: "6px 0 0" }}>가상 인물 홍길동의 자료로 연동부터 조정까지 연습할 수 있어요. 내 자료는 바뀌지 않아요.</p>
      <Link className="btn" href="/practice">홍길동으로 체험하기</Link></div>
    <h2>순서 한눈에 보기</h2>
    <ol className="card" style={{ paddingLeft: 34, margin: "0 0 12px" }}>{STEPS.map(([t, d]) => <li key={t} style={{ margin: "6px 0" }}><b>{t}</b><br /><span className="muted small">{d}</span></li>)}</ol>
    <h2>그림으로 보기 ① 연동과 담기</h2>
    <img src="/manual/manual-1.webp" alt="1 앱에서 연동 키 만들기, 2 확장 팝업에서 연결 수락, 3 홈택스 신고내역 담기" width="1080" height="4137" loading="lazy" />
    <h2>그림으로 보기 ② 앱 결과와 조정</h2>
    <img src="/manual/manual-2.webp" alt="4 지급명세서 담고 앱으로 보내기, 5 올해 집계와 신고 내역, 6 노란우산으로 연말 조정" width="1080" height="5035" loading="lazy" />
    <p className="muted small">그림 속 홈택스 화면과 홍길동은 시연용 가상 자료예요.</p>
  <BannerSlot page="guide" slot="bottom" /></main></>);
}
