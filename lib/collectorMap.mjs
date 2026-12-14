// PC 추출기 파일(표 묶음) → 앱 자료(filed: 연도별 신고, payments: 올해 지급) 추정 변환
// 홈택스 표 머리줄 이름으로 열을 찾음. 실제 파일을 보고 이름을 보강할 것.
const num = (s) => { const t = String(s || "").replace(/[^0-9-]/g, ""); return t ? Number(t) : null; };
const col = (head, ...keys) => head.findIndex((h) => keys.some((k) => h.replace(/\s/g, "").includes(k)));

export function mapCollector(json) {
  const filed = [], payments = [], unknown = [];
  for (const pg of json?.pages || []) {
    for (const t of pg.tables || []) {
      const [head, ...rows] = t.rows;
      const cYear = col(head, "귀속연도", "귀속년도", "과세연도", "귀속");
      const cRev = col(head, "수입금액", "총수입");
      const cDec = col(head, "결정세액");
      const cPay = col(head, "납부할", "환급", "차감");
      const cMonth = col(head, "지급월", "귀속월", "지급연월");
      const cAmt = col(head, "지급액", "지급금액", "총지급");
      const cTax = col(head, "소득세");
      const cPayer = col(head, "상호", "징수의무자", "지급자", "법인명");
      if (cYear >= 0 && (cRev >= 0 || cDec >= 0) && cMonth < 0) {
        for (const r of rows) { const y = num(r[cYear]); if (y > 2000 && y < 2100) filed.push({ year: y, revenue: num(r[cRev]), decided: num(r[cDec]), pay: num(r[cPay]), method: null, source: "collector" }); }
      } else if (cAmt >= 0 && cMonth >= 0) {
        for (const r of rows) {
          const m = String(r[cMonth] || "").match(/(20\d{2})\D?(\d{1,2})|^(\d{1,2})$/);
          const amount = num(r[cAmt]); if (!amount) continue;
          const tax = cTax >= 0 ? num(r[cTax]) : null;
          payments.push({ year: m ? Number(m[1]) || null : null, month: m ? Number(m[2] || m[3]) : 1, payer: cPayer >= 0 ? r[cPayer] : "", amount, withheldIncome: tax ?? 0, withheldLocal: Math.floor((tax ?? 0) * 0.1), source: "collector" });
        }
      } else unknown.push({ kind: pg.kind, head });
    }
  }
  return { filed, payments, unknown };
}
