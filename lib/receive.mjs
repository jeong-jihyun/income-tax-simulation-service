// 추출기 → 앱 넘김 자료(#tp=base64url) 읽기·검사. 서버로 가지 않는 주소 조각(#)만 사용
const n = (x) => (Number.isFinite(Number(x)) ? Math.trunc(Number(x)) : null);
export function decodePayload(tok) {
  const b64 = tok.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((tok.length + 3) % 4);
  const bin = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return cleanPayload(JSON.parse(new TextDecoder().decode(bytes)));
}
export function cleanPayload(j) {
  if (j?.v !== 1) throw new Error("BAD_VERSION");
  const filed = (j.filed || []).filter((f) => n(f.year) > 2000 && n(f.year) < 2100).slice(0, 20)
    .map((f) => ({ year: n(f.year), revenue: n(f.revenue), decided: n(f.decided), pay: n(f.pay), method: typeof f.method === "string" ? f.method : null, source: "collector" }));
  const payments = (j.current?.payments || []).slice(0, 500).map((p) => ({ month: Math.min(12, Math.max(1, n(p.month) || 1)), payer: String(p.payer || "").slice(0, 60), amount: n(p.amount) || 0, withheldIncome: n(p.withheldIncome) || 0, withheldLocal: n(p.withheldLocal) || 0, source: "collector" })).filter((p) => p.amount > 0);
  return { at: String(j.at || ""), filed, current: { year: n(j.current?.year) || new Date().getFullYear(), payments } };
}
