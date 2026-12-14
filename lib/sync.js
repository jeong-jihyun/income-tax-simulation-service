"use client";
// PC·폰 동기화 (연결 코드 방식). 코드·열쇠는 이 기기에만, 서버엔 잠긴 자료만.
import { getSim, setSim, subscribeSim } from "./store";
import { practiceOn } from "./practice";
import { newCode, validCode, normCode, boxId, lock, unlock } from "./syncCrypto.mjs";
const K = "taxpreview.sync";
export const loadSync = () => { try { return JSON.parse(localStorage.getItem(K) || "null"); } catch { return null; } };
const saveSync = (v) => { try { v ? localStorage.setItem(K, JSON.stringify(v)) : localStorage.removeItem(K); } catch {} };
const emit = (detail) => { try { window.dispatchEvent(new CustomEvent("tp-sync", { detail })); } catch {} };
const device = () => (/Mobi|Android|iPhone/i.test(navigator.userAgent) ? "휴대폰" : "PC");

async function api(method, id, body) {
  const r = await fetch(`/api/sync${method === "PUT" ? "" : `?id=${id}`}`, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "NET");
  return j;
}
export async function push(force = false) {
  const s = loadSync(); if (!s?.code || practiceOn()) return;
  const sim = getSim(); const at = sim._updatedAt || 0;
  if (!force && at <= (s.pushedAt || 0)) return;
  emit({ state: "busy" });
  await api("PUT", null, { id: await boxId(s.code), box: await lock(s.code, sim), updatedAt: at || Date.now(), device: device() });
  saveSync({ ...s, pushedAt: at, syncedAt: Date.now() }); emit({ state: "ok", at: Date.now() });
}
export async function pull() {
  const s = loadSync(); if (!s?.code || practiceOn()) return false;
  const r = await api("GET", await boxId(s.code));
  if (!r.found) { await push(true); return false; }
  const local = getSim()._updatedAt || 0;
  if (r.updatedAt > local) {
    const data = await unlock(s.code, r.box);
    setSim({ ...data, _updatedAt: r.updatedAt }, { fromSync: true });
    saveSync({ ...loadSync(), pushedAt: r.updatedAt, syncedAt: Date.now(), from: r.device });
    emit({ state: "ok", at: Date.now(), from: r.device }); return true;
  }
  if (local > r.updatedAt) await push(true);
  else { saveSync({ ...s, syncedAt: Date.now() }); emit({ state: "ok", at: Date.now() }); }
  return false;
}
export async function startSync() { const code = newCode(); saveSync({ code }); await push(true); return code; }
export async function peek(code) {
  if (!validCode(code)) throw new Error("BAD_CODE");
  const r = await api("GET", await boxId(code));
  if (!r.found) throw new Error("NOT_FOUND");
  const data = await unlock(code, r.box);
  return { data, updatedAt: r.updatedAt, device: r.device };
}
export function joinSync(code, remote) {
  saveSync({ code: normCode(code).match(/.{1,4}/g).join("-"), pushedAt: remote.updatedAt, syncedAt: Date.now() });
  setSim({ ...remote.data, _updatedAt: remote.updatedAt }, { fromSync: true });
  emit({ state: "ok", at: Date.now() });
}
export function leaveSync() { saveSync(null); emit({ state: "off" }); }
export async function wipeSync() { const s = loadSync(); if (s?.code) { try { await api("DELETE", await boxId(s.code)); } catch {} } leaveSync(); }

let started = false;
export function startAgent() {
  if (started) return; started = true;
  let t = null;
  const safe = (f) => f().catch(() => emit({ state: "error" }));
  subscribeSim(() => { clearTimeout(t); t = setTimeout(() => safe(() => push()), 1500); });
  const tick = () => { if (document.visibilityState === "visible") safe(pull); };
  document.addEventListener("visibilitychange", tick); window.addEventListener("focus", tick);
  setInterval(tick, 20000); tick();
}
