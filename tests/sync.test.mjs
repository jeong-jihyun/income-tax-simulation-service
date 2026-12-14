import { test } from "node:test";
import assert from "node:assert/strict";
import { newCode, validCode, boxId, lock, unlock, normCode } from "../lib/syncCrypto.mjs";
test("연결 코드: 형식·검사·헷갈리는 글자 보정", () => {
  const c = newCode(); assert.ok(validCode(c)); assert.equal(c.split("-").length, 7);
  assert.equal(normCode("ab-cd o"), "ABCD0");
});
test("잠금: 같은 코드로만 풀림, 서버 보관함 번호로 코드를 알 수 없음", async () => {
  const c = newCode(), other = newCode();
  const box = await lock(c, { revenue: 30000000, name: "한빛" });
  assert.deepEqual(await unlock(c, box), { revenue: 30000000, name: "한빛" });
  await assert.rejects(unlock(other, box));
  const id = await boxId(c); assert.match(id, /^[0-9a-f]{64}$/); assert.ok(!id.includes(normCode(c).toLowerCase()));
  assert.ok(!box.includes("30000000"));
});
