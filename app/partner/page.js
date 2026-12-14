import BannerSlot from "../../components/BannerSlot";
import Top from "../../components/Top";
import PartnerView from "../../components/PartnerView";
export const metadata = { title: "세무사 연결 — 세금미리보기" };
export default function Partner() { return (<><Top title="세무사 연결" back="/settings" ill="chat" /><main><PartnerView /><BannerSlot page="partner" slot="bottom" /></main></>); }
