import Top from "../../components/Top";
import ConnectHub from "../../components/ConnectHub";
import ConnectForm from "../../components/ConnectForm";
import ExtensionLink from "../../components/ExtensionLink";
import { MoveOut } from "../../components/MoveData";
export default function P() {
  return (<><Top title="자료 넣기" back="/current" ill="folder" /><main>
    <ConnectHub />
    <h2 id="ext">PC에서 홈택스 한 번에 가져오기</h2>
    <ol className="card easy"><li>PC 크롬에서 이 화면을 열고 아래 <b>‘확장 프로그램 내려받기’</b>를 눌러요.</li><li>받은 파일의 압축을 풀어요.</li><li>크롬 주소창에 <b>chrome://extensions</b> → 오른쪽 위 <b>개발자 모드</b> 켜기 → <b>압축해제된 확장 프로그램을 로드</b> → 푼 폴더 선택.</li><li>아래 <b>‘확장 프로그램과 연결하기’</b>를 누르고 도우미 창에서 ‘맞아요, 연결’.</li></ol>
    <p className="muted small">크롬 웹스토어 등록을 준비 중이에요. 등록되면 ‘설치’ 버튼 하나로 끝나요.</p>
    <ExtensionLink />
    <MoveOut />
    <details className="card sec"><summary><b>간편인증으로 바로 가져오기</b><span className="sev soft">준비 중</span></summary><div className="sec-body">
      <p className="muted small">제휴 연동이 열리면 휴대폰에서 간편인증만으로 가져올 수 있어요. 지금은 예시 자료로만 동작해요.</p><ConnectForm /></div></details>
  </main></>);
}
