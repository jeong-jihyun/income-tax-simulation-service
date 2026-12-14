import Link from "next/link";
import Illust from "./Illust";
const M = [["calc", "세금 계산", "/input"], ["folder", "홈택스 연계", "/connect"], ["umbrella", "절세 조정", "/adjust"], ["chat", "세무사 연결", "/partner"],
  ["calendar", "신고 내역", "/history"], ["play", "홍길동 체험", "/practice"], ["book", "사용 설명서", "/guide"], ["link", "홈택스 ↗", "https://www.hometax.go.kr"]];
export default function QuickMenu({ title = "자주 쓰는 메뉴" }) {
  return (<section className="quick"><h2>{title}</h2><div className="qgrid">
    {M.map(([ill, t, href], k) => {
      const inner = <><span className={`qic q${k % 4}`}><Illust name={ill} size={46} /></span><span className="qt">{t}</span></>;
      return href.startsWith("http") ? <a key={t} href={href} target="_blank" rel="noopener noreferrer" className="qitem">{inner}</a> : <Link key={t} href={href} className="qitem">{inner}</Link>;
    })}
  </div></section>);
}
