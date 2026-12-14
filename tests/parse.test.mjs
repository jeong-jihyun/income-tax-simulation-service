import { test } from "node:test";
import assert from "node:assert/strict";
import { parseReturnLines, amountIn, itemsToLines } from "../lib/parseReturn.mjs";

test("신고서 줄에서 칸 이름 옆 금액 읽기", () => {
  const lines = [
    "(2025년 귀속) 종합소득세ㆍ농어촌특별세 과세표준확정신고 및 납부계산서",
    "주업종코드 940909",
    "총수입금액 30,000,000",
    "필요경비 19,230,000",
    "⑱ 종합소득금액 10,770,000",
    "⑲ 소득공제 1,500,000",
    "⑳ 과세표준 9,270,000",
    "㉒ 산출세액 556,200",
    "㉓ 세액감면 0",
    "㉔ 세액공제 90,000",
    "㉖ 가산세 0",
    "㉕ 결정세액 466,200",
    "㉙ 기납부세액 900,000",
    "㉚ 납부(환급)할 총세액 △433,800",
    "단순경비율",
  ];
  const r = parseReturnLines(lines);
  assert.equal(r.year, 2025);
  assert.equal(r.industry, "940909");
  assert.equal(r.revenue, 30_000_000);
  assert.equal(r.totalIncome, 10_770_000);
  assert.equal(r.computed, 556_200);
  assert.equal(r.decided, 466_200);
  assert.equal(r.reduce, 0);
  assert.equal(r.penalty, 0);
  assert.equal(r.credit, 90_000);
  assert.equal(r.pay, -433_800);
  assert.equal(r.method, "estimate-simple");
});

test("글자 조각을 줄로 묶기·작은 칸 번호 무시", () => {
  const lines = itemsToLines([{ x: 10, y: 100, str: "결정세액" }, { x: 200, y: 100.5, str: "1,234,560" }, { x: 10, y: 80, str: "가산세" }]);
  assert.deepEqual(lines, ["결정세액 1,234,560", "가산세"]);
  assert.equal(amountIn("㉕ 18 결정세액 466,200"), 466_200);
});
