"use client";
import { useSyncExternalStore, useCallback } from "react";
import { emptySim } from "./core.mjs";

// 5단계에서 로그인·서버 저장으로 바꿀 예정 — 지금은 이 기기(localStorage)에만 저장
const KEY = "taxpreview.sim.v1";
let cache = null;
const subs = new Set();

function read() {
  if (cache) return cache;
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
  const base = emptySim();
  cache = v ? { ...base, ...v, expenses: { ...base.expenses, ...(v.expenses || {}) }, deductions: { ...base.deductions, ...(v.deductions || {}) } } : base;
  return cache;
}
const SERVER = emptySim();
export function setSim(next) {
  cache = typeof next === "function" ? next(read()) : next;
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch {}
  subs.forEach((f) => f());
}
export function resetSim() { setSim(emptySim()); }
export function useSim() {
  const sim = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), read, () => SERVER);
  const patch = useCallback((p) => setSim((s) => ({ ...s, ...p })), []);
  return [sim, patch];
}
export function hasBasics(sim) {
  return !!sim.industry && sim.revenue != null && sim.revenue !== "";
}
