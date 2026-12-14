import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decodePayload } from "../lib/receive.mjs";
test("추출기(Python)가 만든 넘김 자료를 앱이 그대로 읽음", () => {
  const d = decodePayload(readFileSync(new URL("./fixtures/collector-token.txt", import.meta.url), "utf8").trim());
  assert.equal(d.filed[0].year, 2025);
  assert.equal(d.current.payments.length, 2);
  assert.equal(d.current.payments[0].payer, "○○스튜디오");
});
