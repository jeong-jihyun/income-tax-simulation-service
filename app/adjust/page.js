import BannerSlot from "../../components/BannerSlot";
import Top from "../../components/Top";
import AdjustView from "../../components/AdjustView";
export default function P() { return (<><Top title="조정해 보기" back="/current" ill="umbrella" /><main><AdjustView /><BannerSlot page="adjust" slot="bottom" /></main></>); }
