// 홈택스 종합소득세 신고서(PDF)에서 뽑은 글자 줄 → 주요 숫자 찾기
// 브라우저 안에서만 실행(파일을 서버로 보내지 않음). 서식 칸 이름으로 찾고, 사용자가 화면에서 확인·수정함
export const FIELDS = [
  { key: "year", label: "귀속연도", type: "year" },
  { key: "industry", label: "주업종코드", type: "code", re: /업종\s*코드/ },
  { key: "revenue", label: "총수입금액", re: /총\s*수\s*입\s*금\s*액/ },
  { key: "expenses", label: "필요경비", re: /필\s*요\s*경\s*비/ },
  { key: "gross", label: "총급여(근로)", re: /총\s*급\s*여/ },
  { key: "totalIncome", label: "종합소득금액", re: /종\s*합\s*소\s*득\s*금\s*액/ },
  { key: "deduction", label: "소득공제", re: /^[^가-힣]*소\s*득\s*공\s*제(?!\s*명세)/ },
  { key: "base", label: "과세표준", re: /과\s*세\s*표\s*준(?!\s*확정)/ },
  { key: "computed", label: "산출세액", re: /산\s*출\s*세\s*액/ },
  { key: "reduce", label: "세액감면", re: /세\s*액\s*감\s*면(?!\s*명세)/ },
  { key: "credit", label: "세액공제", re: /세\s*액\s*공\s*제(?!\s*명세|\s*신청)/ },
  { key: "decided", label: "결정세액", re: /결\s*정\s*세\s*액/ },
  { key: "penalty", label: "가산세", re: /가\s*산\s*세(?!\s*명세)/ },
  { key: "prepaid", label: "기납부세액", re: /기\s*납\s*부\s*세\s*액(?!\s*명세)/ },
  { key: "pay", label: "납부(환급)할 총세액", re: /납부\s*\(?\s*환급\s*\)?\s*할\s*총\s*세\s*액|납부할\s*총세액/ },
];

const NUM = /[△▲-]?\s?\d{1,3}(?:,\d{3})+|[△▲-]?\s?\d{4,}/g;
const toNum = (t) => { const neg = /[△▲-]/.test(t); const v = Number(t.replace(/[^0-9]/g, "")); return neg ? -v : v; };

// 줄 하나에서 금액 고르기: 쉼표 있는 숫자 중 마지막(칸 번호·작은 숫자 제외)
export function amountIn(line) {
  const m = line.match(NUM);
  if (!m) return null;
  const vals = m.map(toNum).filter((v) => Math.abs(v) >= 0);
  return vals.length ? vals[vals.length - 1] : null;
}

export function detectMethod(text) {
  // 신고유형(경비율)이 있으면 추계가 우선 — '간편장부대상자'는 기장의무 구분일 뿐
  if (/단순\s*경비율/.test(text)) return "estimate-simple";
  if (/기준\s*경비율/.test(text)) return "estimate-standard";
  if (/복식\s*부기/.test(text) && !/간편\s*장부\s*대상/.test(text)) return "double";
  if (/복식\s*부기\s*(신고|기장)/.test(text)) return "double";
  if (/간편\s*장부/.test(text)) return "simple";
  return null;
}

export function parseReturnLines(lines) {
  const text = lines.join("\n");
  const out = {};
  const y = text.match(/(20\d{2})\s*년\s*귀속/);
  if (y) out.year = Number(y[1]);
  for (const f of FIELDS) {
    if (!f.re || out[f.key] != null) continue;
    for (let i = 0; i < lines.length; i++) {
      if (!f.re.test(lines[i])) continue;
      if (f.type === "code") {
        const c = (lines[i] + " " + (lines[i + 1] || "")).match(/\b(\d{6})\b/);
        if (c) { out[f.key] = c[1]; break; }
        continue;
      }
      // 칸 이름 뒤에 숫자가 있으면(0 포함) 그 값, 아예 없을 때만 다음 줄에서
      const rest = lines[i].slice(lines[i].search(f.re)).replace(f.re, " ");
      let v = amountIn(rest);
      if (v == null && /(^|\s)[△▲-]?0(\s|$)/.test(rest)) v = 0;
      if (v == null && !/\d/.test(rest) && lines[i + 1]) v = amountIn(lines[i + 1]);
      if (v != null) { out[f.key] = v; break; }
    }
  }
  out.method = detectMethod(text);
  return out;
}

// pdf.js 글자 조각(x, y, 글자)을 같은 높이끼리 묶어 줄로 만듦
export function itemsToLines(items) {
  const rows = [];
  for (const it of items) {
    const y = Math.round(it.y);
    let r = rows.find((r) => Math.abs(r.y - y) <= 2);
    if (!r) { r = { y, parts: [] }; rows.push(r); }
    r.parts.push(it);
  }
  rows.sort((a, b) => b.y - a.y);
  return rows.map((r) => r.parts.sort((a, b) => a.x - b.x).map((p) => p.str).join(" ").replace(/\s+/g, " ").trim()).filter(Boolean);
}
