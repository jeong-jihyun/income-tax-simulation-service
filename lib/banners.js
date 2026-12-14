// 배너 목록 — 종류: feature(앱 기능), official(공식 사이트, 새 창), tip(때맞춘 세금 팁), ad(광고·제휴 자리)
// 바꾸고 싶으면 이 파일만 고치면 됨. not: 이 화면들에선 안 보임(자기 자신으로 가는 배너 방지)
const m = (d) => d.getMonth() + 1;
export const BANNERS = [
  { id: "practice", ill: "play", kind: "feature", icon: "▶", title: "처음이라면 홍길동으로 1분 체험", sub: "버튼만 눌러 보며 연동부터 조정까지", href: "/practice", not: ["practice"] },
  { id: "adjust", ill: "umbrella", kind: "feature", icon: "↓", title: "연말 전에 세금 줄여 보기", sub: "노란우산·연금저축을 넣으면 얼마나 줄어드는지", href: "/adjust", not: ["adjust"] },
  { id: "partner", ill: "chat", kind: "feature", icon: "✉", title: "헷갈리면 세무사에게 물어보기", sub: "내 숫자를 골라 상담 자료로 만들어요", href: "/partner", not: ["partner"] },
  { id: "ext", ill: "folder", kind: "feature", icon: "⇩", title: "홈택스 자료를 한 번에 가져오기", sub: "크롬 확장 프로그램으로 신고내역·지급명세서 담기", href: "/connect", not: ["connect"] },
  { id: "hometax", ill: "link", kind: "official", icon: "↗", title: "홈택스 바로가기", sub: "신고·납부와 지급명세서 조회는 여기서", href: "https://www.hometax.go.kr" },
  { id: "nts", ill: "book", kind: "official", icon: "↗", title: "국세청 — 종합소득세 안내", sub: "신고 대상·기간·방법 공식 안내", href: "https://www.nts.go.kr" },
  { id: "yumam", ill: "umbrella", kind: "official", icon: "↗", title: "노란우산 공식 홈페이지", sub: "가입·납부 내역 확인 (중소기업중앙회)", href: "https://yumam.kbiz.or.kr" },
  { id: "tip-dec", ill: "umbrella", kind: "tip", icon: "!", title: "12월 31일까지 낸 금액만 올해 공제돼요", sub: "노란우산·연금저축·IRP 추가 납입은 연말 전에", href: "/adjust", when: (d) => m(d) === 12, not: ["adjust"] },
  { id: "tip-pre", ill: "calendar", kind: "tip", icon: "!", title: "5월 신고 미리 준비하기", sub: "경비 증빙·지급명세서를 지금 모아 두세요", href: "/checklist", when: (d) => m(d) >= 1 && m(d) <= 4 },
  { id: "tip-may", ill: "calc", kind: "tip", icon: "!", title: "5월은 종합소득세 신고·납부 달", sub: "5월 31일 전에 신고하고 계산 결과와 비교해 보세요", href: "/checklist", when: (d) => m(d) === 5 },
  { id: "tip-refund", ill: "calendar", kind: "tip", icon: "!", title: "빠뜨린 공제, 5년 안이면 돌려받을 수 있어요", sub: "지난 신고와 다시 계산한 세금을 비교해 봐요", href: "/adjust", when: (d) => m(d) >= 6 && m(d) <= 10, not: ["adjust"] },
  { id: "tip-nov", ill: "calc", kind: "tip", icon: "!", title: "11월은 중간예납 달", sub: "고지서 금액과 올해 집계를 같이 확인해 보세요", href: "/current", when: (d) => m(d) === 11, not: ["current"] },
  { id: "ad", kind: "ad", icon: "AD", title: "광고·제휴 자리 (예시)", sub: "이 자리에 광고나 제휴 혜택이 들어갈 수 있어요", href: null },
];
// slot: mid = 기능·팁 / bottom = 공식 사이트·광고. seed로 화면마다 다른 배너가 돌아가며 보임
export function pickBanner(page, slot, d = new Date(), seed = 0) {
  const kinds = slot === "mid" ? ["tip", "feature"] : ["official", "ad"];
  const ok = BANNERS.filter((b) => kinds.includes(b.kind) && !(b.not || []).includes(page) && (!b.when || b.when(d)));
  if (!ok.length) return null;
  if (slot === "mid") { const tip = ok.find((b) => b.kind === "tip"); if (tip && seed % 2 === 0) return tip; }
  const pool = slot === "mid" ? ok.filter((b) => b.kind === "feature") : ok;
  return pool[seed % pool.length];
}

// 첫 화면 넘겨 보기 배너: 이번 달 팁 + 기능 소개
export function carouselBanners(d = new Date()) {
  return BANNERS.filter((b) => (b.kind === "tip" && (!b.when || b.when(d))) || b.kind === "feature");
}
