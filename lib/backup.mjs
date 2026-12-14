// 다른 기기로 자료 옮기기 (서버 없이): 링크의 # 뒤(서버로 안 가는 부분) 또는 파일
export const KEY = "taxpreview.sim.v1";
const enc = (str) => { const b = new TextEncoder().encode(str); let s = ""; for (const x of b) s += String.fromCharCode(x); return (typeof btoa === "function" ? btoa(s) : Buffer.from(s, "binary").toString("base64")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const dec = (tok) => { const b64 = tok.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((tok.length + 3) % 4); const bin = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary"); return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); };
export function packBackup(sim, at = new Date()) {
  const { ...data } = sim; // 체험 중 표시 등은 저장소 밖이라 포함 안 됨
  return enc(JSON.stringify({ app: "taxpreview", v: 1, at: at.toISOString(), data }));
}
export function unpackBackup(tok) {
  const j = JSON.parse(dec(tok));
  if (j?.app !== "taxpreview" || j.v !== 1 || typeof j.data !== "object") throw new Error("BAD_BACKUP");
  return j;
}
