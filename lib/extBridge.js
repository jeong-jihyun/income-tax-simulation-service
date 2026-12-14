"use client";
// 앱 ↔ 크롬 확장 통신 (같은 화면 안 window.postMessage, 서버 거치지 않음). 연동 키가 같아야 자료가 옴
const KEY = "taxpreview.extkey";
const CH = "abcdefghjkmnpqrstuvwxyz23456789".toUpperCase();
export function getKey(create = true) {
  try {
    let k = localStorage.getItem(KEY);
    if (!k && create) {
      const r = crypto.getRandomValues(new Uint8Array(8)); const s = [...r].map((x) => CH[x % CH.length]).join("");
      k = `TP-${s.slice(0, 4)}-${s.slice(4)}`; localStorage.setItem(KEY, k);
    }
    return k;
  } catch { return null; }
}
export function newKey() { try { localStorage.removeItem(KEY); } catch {} return getKey(true); }
export function send(type, extra = {}) { window.postMessage({ tpFrom: "app", type, key: getKey(), ...extra }, location.origin); }
export function listen(fn) {
  const h = (e) => { if (e.source === window && e.origin === location.origin && e.data?.tpFrom === "ext") fn(e.data); };
  window.addEventListener("message", h); return () => window.removeEventListener("message", h);
}
