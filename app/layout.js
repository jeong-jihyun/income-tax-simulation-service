import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import Nav from "../components/Nav";
import PracticeBar from "../components/PracticeBar";
import SyncAgent from "../components/SyncAgent";

export const metadata = {
  metadataBase: new URL("https://income-tax-simulation-service.vercel.app"),
  title: "세금미리보기 — 5월 전에 내 종합소득세 미리 계산",
  description: "프리랜서·1인 사업자 종합소득세 모의계산. 장부 신고와 경비율 신고를 나란히 비교해요.",
};
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FBFCFD" };

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <div className="shell">
          <Nav />
          <div className="app"><SyncAgent /><PracticeBar />{children}</div>
        </div>
      </body>
    </html>
  );
}
