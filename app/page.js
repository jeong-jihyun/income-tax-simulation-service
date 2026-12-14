import BannerSlot from "../components/BannerSlot";
import Top from "../components/Top";
import HomeSummary from "../components/HomeSummary";
export default function Home() {
  return (<><Top title="오늘" logo /><main><HomeSummary /><BannerSlot page="home" slot="bottom" /></main></>);
}
