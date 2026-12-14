import { test } from "node:test";
import assert from "node:assert/strict";
import { mapCollector } from "../lib/collectorMap.mjs";

test("추출기 파일: 신고내역 표와 지급명세서 표를 나눠 읽기", () => {
  const r = mapCollector({ pages: [
    { kind: "신고내역", tables: [{ rows: [["귀속연도", "총수입금액", "결정세액", "납부할세액"], ["2025", "30,000,000", "466,200", "-433,800"]] }] },
    { kind: "지급명세서", tables: [{ rows: [["지급연월", "상호", "지급액", "소득세"], ["2026-03", "○○스튜디오", "3,000,000", "90,000"]] }] },
    { kind: "기타", tables: [{ rows: [["항목", "내용"], ["a", "b"]] }] },
  ] });
  assert.equal(r.filed[0].year, 2025);
  assert.equal(r.filed[0].revenue, 30_000_000);
  assert.equal(r.filed[0].pay, -433_800);
  assert.equal(r.payments[0].month, 3);
  assert.equal(r.payments[0].withheldIncome, 90_000);
  assert.equal(r.unknown.length, 1);
});
