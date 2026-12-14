import Link from "next/link";
import Illust from "./Illust";
// 자료 넣는 방법을 쉬운 순서로 (휴대폰에서 되는 것부터)
const W = [
  ["calendar", "올해 받은 돈 직접 넣기", "통장·정산 문자를 보며 달마다 한 줄씩. 휴대폰에서 바로 돼요.", "가장 쉬움", "/current"],
  ["book", "작년 신고서 숫자 넣기", "작년 신고서(접수증)의 숫자 5개만, 또는 PDF 파일로 채워요.", "휴대폰 가능", "/import"],
  ["folder", "홈택스 자료 한 번에 가져오기", "PC 크롬에 도우미(확장 프로그램)를 설치해 신고내역·지급명세서를 담아요.", "PC 필요", "#ext"],
];
export default function ConnectHub() {
  return (<section>
    <p className="muted small" style={{ marginTop: 0 }}>편한 방법 하나만 고르세요. 어떤 방법이든 주민번호·홈택스 비밀번호는 받지 않아요.</p>
    {W.map(([ill, t, d, tag, h], i) => (<Link key={t} href={h} className={`card way ${i === 0 ? "ready" : ""}`}>
      <Illust name={ill} size={56} /><span className="way-tx"><span className="row between"><b>{t}</b><span className={`sev ${i === 2 ? "soft" : "ok"}`}>{tag}</span></span><small>{d}</small></span>
    </Link>))}
  </section>);
}
