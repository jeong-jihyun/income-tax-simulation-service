import BannerSlot from "../../components/BannerSlot";
import Top from "../../components/Top";
import HistoryView from "../../components/HistoryView";
export default function P() { return (<><Top title="연도별 신고 내역" ill="calendar" /><main><HistoryView /><BannerSlot page="history" slot="bottom" /></main></>); }
