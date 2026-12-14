"use client";
import { useSyncExternalStore, useCallback } from "react";
import { emptySim } from "./core.mjs";
import { emptyProfile } from "./engine.mjs";
import { taxCase } from "./taxCase.mjs";

// 5단계에서 로그인·서버 저장으로 바꿀 예정 — 지금은 이 기기(localStorage)에만 저장
const KEY = "taxpreview.sim.v1";
let cache = null;
const subs = new Set();

function read() {
  if (cache) return cache;
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
  const base = emptySim();
  cache = v ? { ...base, ...v, expenses: { ...base.expenses, ...(v.expenses || {}) }, deductions: { ...base.deductions, ...(v.deductions || {}) }, profile: mergeProfile(v.profile), records: v.records || emptyRecords() } : { ...base, profile: emptyProfile(), records: emptyRecords() };
  return cache;
}
function mergeProfile(pv) {
  const d = emptyProfile();
  if (!pv) return d;
  const out = { ...d };
  for (const k of Object.keys(d)) out[k] = Array.isArray(d[k]) ? (pv[k] || []) : typeof d[k] === "object" ? { ...d[k], ...(pv[k] || {}) } : pv[k] ?? d[k];
  out.biz.startup = { ...d.biz.startup, ...(pv.biz?.startup || {}) };
  return out;
}
export const emptyRecords = () => ({ filed: [], current: { year: new Date().getFullYear(), payments: [] }, sample: false, linkedAt: null });
const SERVER = { ...emptySim(), profile: emptyProfile(), records: emptyRecords() };
// fromSync: 다른 기기에서 받은 자료를 넣을 때(다시 올리지 않게 수정 시각을 그대로 둠)
export function setSim(next, { fromSync = false } = {}) {
  const v = typeof next === "function" ? next(read()) : next;
  cache = fromSync ? v : { ...v, _updatedAt: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch {}
  subs.forEach((f) => f());
}
// 저장소를 직접 바꾼 뒤(체험 끝내기 등) 다시 읽게 함
export function reloadSim() { cache = null; subs.forEach((f) => f()); }
export function resetSim() { setSim({ ...emptySim(), profile: emptyProfile(), records: emptyRecords() }); }
export function useRecords() {
  const [sim, patch] = useSim();
  const setRecords = useCallback((fn) => setSim((s) => ({ ...s, records: typeof fn === "function" ? fn(s.records || emptyRecords()) : fn })), []);
  return [sim.records || emptyRecords(), setRecords, sim, patch];
}
// profile 안의 한 묶음(section)만 바꾸기: setProfile("wage", { gross: 1 })
export function useProfile() {
  const [sim, patch] = useSim();
  const set = useCallback((section, v) => setSim((s) => ({ ...s, profile: { ...s.profile, [section]: Array.isArray(v) ? v : { ...s.profile[section], ...v } } })), []);
  return [sim.profile, set, sim, patch];
}
export function useSim() {
  const sim = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), read, () => SERVER);
  const patch = useCallback((p) => setSim((s) => ({ ...s, ...p })), []);
  return [sim, patch];
}
export function hasBasics(sim) {
  return taxCase(sim).ready;
}
// 화면 밖(동기화 등)에서 바뀜 알림 받기
export function subscribeSim(f) { subs.add(f); return () => subs.delete(f); }
export function getSim() { return read(); }
