// 세금미리보기 앱 화면에서만 실행되는 연결 다리. 앱과 같은 연동 키일 때만 자료를 건넴
const VER = "0.2.0";
const reply = (msg) => window.postMessage({ tpFrom: "ext", ...msg }, location.origin);
window.addEventListener("message", async (e) => {
  if (e.source !== window || e.origin !== location.origin) return;
  const m = e.data; if (!m || m.tpFrom !== "app") return;
  const s = await chrome.storage.local.get(["pairKey", "outbox"]);
  if (m.type === "pair") { // 앱의 '연결하기' → 확장 팝업에서 수락해야 확정
    await chrome.storage.local.set({ pendingKey: String(m.key || "").slice(0, 20) });
    return reply({ type: "pair-pending", version: VER });
  }
  const paired = !!s.pairKey && s.pairKey === m.key;
  if (m.type === "hello") return reply({ type: "status", version: VER, paired, hasData: paired && !!s.outbox });
  if (m.type === "pull") return reply(paired && s.outbox ? { type: "data", payload: s.outbox } : { type: "status", version: VER, paired, hasData: false });
  if (m.type === "ack" && paired) { await chrome.storage.local.remove("outbox"); reply({ type: "status", version: VER, paired, hasData: false }); }
});
chrome.storage.onChanged.addListener((c) => { if (c.outbox?.newValue || c.pairKey) reply({ type: "changed" }); });
reply({ type: "ready", version: VER });
