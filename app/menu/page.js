import Link from "next/link";
import Top from "../../components/Top";
import Illust from "../../components/Illust";
import Deadlines from "../../components/Deadlines";
import { MoveOut } from "../../components/MoveData";
import SyncCard from "../../components/SyncCard";
import ResetButton from "../../components/ResetButton";
export const metadata = { title: "전체 메뉴 — 세금미리보기" };
const G = [
  ["세금 계산", [["calc", "매출·업종 넣기", "/input"], ["calc", "경비 넣기", "/input/expenses"], ["calc", "가족·공제 넣기", "/input/deductions"], ["folder", "신고서로 채우기", "/import"]]],
  ["결과 보기", [["calc", "예상 세금", "/result"], ["calc", "신고 방식 비교", "/result/compare"], ["book", "계산 과정", "/result/steps"], ["book", "세율·경비율표", "/rates"]]],
  ["내 자료", [["calendar", "올해 집계", "/current"], ["calendar", "연도별 신고 내역", "/history"], ["umbrella", "연말 조정", "/adjust"], ["folder", "홈택스 연계", "/connect"]]],
  ["도움 받기", [["chat", "세무사 연결", "/partner"], ["play", "홍길동 체험", "/practice"], ["book", "사용 설명서", "/guide"], ["book", "세금 용어", "/glossary"], ["calendar", "신고 준비 체크", "/checklist"], ["link", "개인정보 안내", "/privacy"]]],
];
export default function Menu() {
  return (<><Top title="전체 메뉴" logo /><main>
    {G.map(([t, items]) => (<section key={t}><h2>{t}</h2><div className="mgrid">
      {items.map(([ill, l, h]) => <Link key={h} href={h} className="mitem"><Illust name={ill} size={40} /><span>{l}</span></Link>)}
    </div></section>))}
    <h2>내 자료 관리</h2><SyncCard /><MoveOut />
    <h2>알림</h2><Deadlines />
    <ResetButton />
    <p className="muted small">입력한 숫자는 이 기기(브라우저)에만 저장돼요. 맞춤 광고에 쓰지 않아요.</p>
  </main></>);
}
