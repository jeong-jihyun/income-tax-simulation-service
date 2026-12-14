import { test } from "node:test";
import assert from "node:assert/strict";
import { packBackup, unpackBackup } from "../lib/backup.mjs";
import { upcomingDeadlines, buildIcs } from "../lib/deadlines.mjs";
test("기기 옮기기: 묶었다 풀면 같은 자료(한글 포함)", () => {
  const sim = { industry: "940909", revenue: 30000000, records: { current: { year: 2026, payments: [{ month: 1, payer: "한빛디자인", amount: 1 }] } } };
  assert.deepEqual(unpackBackup(packBackup(sim)).data, sim);
  assert.throws(() => unpackBackup("abc"));
});
test("마감일: 12월 15일이면 연말 공제가 D-16, 주말 마감은 월요일로", () => {
  const l = upcomingDeadlines(new Date(2026, 11, 15));
  assert.equal(l[0].id, "dec-2026"); assert.equal(l[0].dday, 16);
  const may = upcomingDeadlines(new Date(2026, 0, 2), 6).find((d) => d.id === "may-2026");
  assert.equal(may.date.getDate(), 1); assert.equal(may.date.getMonth(), 5); // 2026-05-31 일요일 → 6월 1일
  assert.ok(buildIcs(l).includes("TRIGGER:-P3D"));
});
