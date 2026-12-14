// 연결 코드 동기화 암호화: 코드(128비트)는 두 기기만 앎. 서버에는 코드에서 만든 '보관함 번호'와 잠긴 자료만 감.
const A = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // 헷갈리는 글자(I L O U) 뺀 32자
const sub = () => globalThis.crypto.subtle;
const te = new TextEncoder(), td = new TextDecoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const b64 = (u8) => { let s = ""; for (const x of u8) s += String.fromCharCode(x); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export function newCode() {
  const r = globalThis.crypto.getRandomValues(new Uint8Array(26));
  const s = [...r].map((x) => A[x % 32]).join(""); // 26자 × 5비트 = 130비트
  return s.match(/.{1,4}/g).join("-");
}
export const normCode = (c) => String(c || "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
export const validCode = (c) => normCode(c).length === 26 && [...normCode(c)].every((ch) => A.includes(ch));
export async function boxId(code) { return hex(await sub().digest("SHA-256", te.encode("taxpreview-sync-id:" + normCode(code)))); }
async function key(code) {
  const raw = await sub().digest("SHA-256", te.encode("taxpreview-sync-key:" + normCode(code)));
  return sub().importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function lock(code, obj) {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await sub().encrypt({ name: "AES-GCM", iv }, await key(code), te.encode(JSON.stringify(obj))));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
  return b64(out);
}
export async function unlock(code, s) {
  const u = unb64(s);
  const pt = await sub().decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, await key(code), u.slice(12));
  return JSON.parse(td.decode(pt));
}
