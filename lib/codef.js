// CODEF 중개 API 서버 연결 (서버 전용 — 브라우저로 비밀 키가 나가지 않음)
// 확인한 근거: github.com/codef-io/easycodef-node (OAuth 주소, 서버 주소, 요청·응답 URL 인코딩, 2way 추가인증 필드)
// 환경변수: CODEF_CLIENT_ID, CODEF_CLIENT_SECRET, CODEF_ENV(demo|api), CODEF_PATH_TAX_REPORTS, CODEF_PATH_INCOME, CODEF_PATH_GUIDE
// 상품 경로(PATH)는 CODEF 개발가이드 각 상품 페이지에서 확인해 넣어야 함 — 없으면 '예시 연계(모의)'로 동작
const OAUTH = "https://oauth.codef.io/oauth/token";
const DOMAIN = { demo: "https://development.codef.io", api: "https://api.codef.io" };

export function codefReady() {
  return !!(process.env.CODEF_CLIENT_ID && process.env.CODEF_CLIENT_SECRET && process.env.CODEF_PATH_TAX_REPORTS);
}

let cached = { token: null, at: 0 };
async function token() {
  if (cached.token && Date.now() - cached.at < 6 * 24 * 3600 * 1000) return cached.token; // 토큰 유효기간 1주일 — 6일마다 갱신
  const basic = Buffer.from(`${process.env.CODEF_CLIENT_ID}:${process.env.CODEF_CLIENT_SECRET}`).toString("base64");
  const r = await fetch(OAUTH, { method: "POST", headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body: "grant_type=client_credentials&scope=read" });
  const j = await r.json();
  if (!j.access_token) throw new Error("CODEF_TOKEN_FAILED");
  cached = { token: j.access_token, at: Date.now() };
  return cached.token;
}

// 상품 호출: 본문은 JSON을 URL 인코딩해서 보내고, 응답도 URL 인코딩된 JSON
export async function callProduct(path, param) {
  const base = DOMAIN[process.env.CODEF_ENV === "api" ? "api" : "demo"];
  const r = await fetch(base + path, { method: "POST", headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" }, body: encodeURIComponent(JSON.stringify(param)) });
  const text = await r.text();
  let body;
  try { body = JSON.parse(decodeURIComponent(text.replace(/\+/g, " "))); } catch { body = JSON.parse(text); }
  return body; // { result: { code, message, extraMessage }, data }
}

// 간편인증(2way): 1차 요청 → CF-03002면 data에 jobIndex/threadIndex/jti/twoWayTimestamp가 옴 → 휴대폰 승인 후 같은 경로로 is2Way 재요청
export function twoWayParams(first, twoWay) {
  return { ...first, simpleAuth: "1", is2Way: true, twoWayInfo: { jobIndex: twoWay.jobIndex, threadIndex: twoWay.threadIndex, jti: twoWay.jti, twoWayTimestamp: twoWay.twoWayTimestamp } };
}
