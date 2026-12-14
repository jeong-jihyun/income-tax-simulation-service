import BannerSlot from "../../components/BannerSlot";
import Top from "../../components/Top";
import CurrentView from "../../components/CurrentView";
export default function P() { return (<><Top title="올해 집계" ill="calendar" /><main><CurrentView /><BannerSlot page="current" slot="bottom" /></main></>); }
