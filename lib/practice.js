"use client";
// 홍길동 체험: 가상 자료로 연동 흐름을 따라 해 봄. 시작 때 내 자료를 따로 보관했다가 끝내면 되돌림
import { setSim, reloadSim } from "./store";
import { emptySim } from "./core.mjs";
import { emptyProfile } from "./engine.mjs";
const KEY = "taxpreview.sim.v1", BACKUP = "taxpreview.sim.backup", FLAG = "taxpreview.practice";
export const DEMO = {
  person: "홍길동", job: "프리랜서 디자이너(업종 940909)",
  filed: [["2025", "정기신고", 30000000, 466200, -433800, "2026-05-21"], ["2024", "정기신고", 24000000, 180000, -540000, "2025-05-27"], ["2023", "정기신고", 18500000, 52000, -503000, "2024-05-30"]],
  pays: [[1, "(주)한빛디자인", 2500000], [2, "(주)한빛디자인", 2500000], [3, "오렌지출판", 3200000], [4, "(주)한빛디자인", 2500000], [5, "오렌지출판", 1800000], [6, "(주)한빛디자인", 2500000], [7, "초록스튜디오", 4000000], [8, "(주)한빛디자인", 2500000], [9, "오렌지출판", 2700000], [10, "(주)한빛디자인", 2500000], [11, "초록스튜디오", 3000000]],
  year: 2026,
};
export function practiceOn() { try { return !!localStorage.getItem(FLAG); } catch { return false; } }
export function startPractice() {
  try {
    if (!localStorage.getItem(FLAG)) localStorage.setItem(BACKUP, localStorage.getItem(KEY) || "");
    localStorage.setItem(FLAG, "1");
  } catch {}
  setSim({ ...emptySim(), profile: emptyProfile(), records: { filed: [], current: { year: DEMO.year, payments: [] }, sample: true, linkedAt: null } });
  window.dispatchEvent(new Event("tp-practice"));
}
export function applyPractice(filed, payments) {
  setSim((s) => ({ ...s, industry: "940909", year: DEMO.year,
    records: { filed, current: { year: DEMO.year, payments: payments.map(({ year, ...p }) => p) }, sample: true, linkedAt: new Date().toISOString() } }));
}
export function endPractice() {
  try {
    const b = localStorage.getItem(BACKUP) || "";
    if (b) localStorage.setItem(KEY, b); else localStorage.removeItem(KEY);
    localStorage.removeItem(BACKUP); localStorage.removeItem(FLAG);
  } catch {}
  reloadSim();
  window.dispatchEvent(new Event("tp-practice"));
}
