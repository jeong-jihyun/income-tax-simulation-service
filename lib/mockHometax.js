// CODEF 키가 없을 때 쓰는 '예시 연계' 데이터 — 화면 흐름 확인용. 실제 자료 아님(화면에 '예시'로 표시)
export function mockData(year) {
  const y = Number(year) || new Date().getFullYear();
  const months = [];
  const thisYear = y;
  const lastMonth = new Date().getFullYear() === thisYear ? new Date().getMonth() + 1 : 12;
  for (let m = 1; m <= lastMonth; m++) {
    const amt = 2_500_000 + (m % 3) * 500_000;
    const rate = thisYear >= 2027 ? 0.02 : 0.03;
    months.push({ month: m, payer: m % 2 ? "예시 디자인 스튜디오" : "예시 플랫폼(주)", industry: "940909", amount: amt, withheldIncome: Math.floor(amt * rate), withheldLocal: Math.floor(Math.floor(amt * rate) * 0.1) });
  }
  return {
    sample: true,
    current: { year: thisYear, payments: months },
    filed: [
      { year: thisYear - 1, method: "estimate-simple", industry: "940909", revenue: 30_000_000, expenses: 19_230_000, totalIncome: 10_770_000, base: 9_270_000, computed: 556_200, decided: 466_200, prepaid: 900_000, pay: -433_800, filedAt: `${thisYear}-05-20` },
      { year: thisYear - 2, method: "estimate-simple", industry: "940909", revenue: 26_000_000, expenses: 16_666_000, totalIncome: 9_334_000, base: 7_834_000, computed: 470_040, decided: 400_040, prepaid: 780_000, pay: -379_960, filedAt: `${thisYear - 1}-05-28` },
    ],
  };
}
