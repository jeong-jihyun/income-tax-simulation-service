// 홈택스 자동 조회 연결 자리 (아직 사용 안 함)
// 나중에 간편인증 중개 API(유료 계약·사업자 등록·보안 체계 필요)를 붙일 때 이 모양만 지키면
// ImportForm의 '읽은 값 확인' 화면을 그대로 재사용할 수 있음.
// fetchReturn(year) → { year, industry, revenue, expenses, gross, decided, prepaid, method } (parseReturn.mjs와 같은 키)
export const HOMETAX_ENABLED = false;
export async function fetchReturn() {
  throw new Error("HOMETAX_NOT_READY");
}
