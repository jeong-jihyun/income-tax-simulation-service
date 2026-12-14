import { NextResponse } from "next/server";
import { codefReady, callProduct, twoWayParams } from "../../../lib/codef";
import { mockData } from "../../../lib/mockHometax";

// 개인정보(이름·생년월일·휴대폰)는 이 요청 안에서만 쓰고 저장·기록하지 않음
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const { action, year, person, twoWay } = body;
  if (!codefReady()) {
    // 예시 연계: 1차 요청 → 승인 대기 흉내 → 완료 시 예시 데이터
    if (action === "start") return NextResponse.json({ mode: "sample", step: "approve", twoWay: { jobIndex: 0, threadIndex: 0, jti: "sample", twoWayTimestamp: Date.now() } });
    if (action === "confirm") return NextResponse.json({ mode: "sample", step: "done", data: mockData(year) });
    return NextResponse.json({ error: "BAD_ACTION" }, { status: 400 });
  }
  try {
    const p = person || {};
    const first = { organization: "0001", loginType: "5", loginTypeLevel: String(p.app || "1"), userName: p.name, phoneNo: p.phone, identity: p.birth, telecom: String(p.telecom ?? ""), id: `tp-${Date.now()}` };
    const path = process.env.CODEF_PATH_TAX_REPORTS;
    if (action === "start") {
      const r = await callProduct(path, first);
      if (r?.result?.code === "CF-03002") return NextResponse.json({ mode: "live", step: "approve", twoWay: r.data, first: { ...first, userName: undefined, phoneNo: undefined, identity: undefined } });
      return NextResponse.json({ mode: "live", step: "error", message: r?.result?.message || "연결 실패", code: r?.result?.code });
    }
    if (action === "confirm") {
      const again = twoWayParams({ ...first }, twoWay || {});
      const reports = await callProduct(path, again);
      // 응답 필드 이름은 실제 응답을 보고 lib/hometaxMap.js에서 맞춰야 함 — 지금은 원본을 그대로 넘김
      return NextResponse.json({ mode: "live", step: "done", raw: reports });
    }
    return NextResponse.json({ error: "BAD_ACTION" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ mode: "live", step: "error", message: "홈택스 연결 중 문제가 생겼어요. 잠시 뒤 다시 해 주세요." }, { status: 502 });
  }
}
