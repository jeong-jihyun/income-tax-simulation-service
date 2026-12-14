// 담은 자료는 이 백그라운드에서만 다룸. chrome.storage.session = 메모리에만 저장(디스크에 안 남음, 브라우저 닫으면 사라짐)
const TTL = 10 * 60 * 1000; // 보낼 자료는 10분 뒤 자동 삭제
const S = chrome.storage.session, L = chrome.storage.local;
async function outbox() {
  const { outbox, outboxAt } = await S.get(["outbox", "outboxAt"]);
  if (outbox && Date.now() - outboxAt > TTL) { await S.remove(["outbox", "outboxAt"]); return null; }
  return outbox || null;
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  (async () => {
    const fromPopup = sender.id === chrome.runtime.id && !!sender.url?.startsWith(`chrome-extension://${chrome.runtime.id}/`);
    const fromApp = !fromPopup && !!sender.tab && sender.id === chrome.runtime.id && sender.origin === APP_ORIGIN;
    if (!fromApp && !fromPopup) return reply({ error: "denied" });
    const { pairKey } = await L.get("pairKey");
    if (fromApp) {
      if (m.type === "pair") { await S.set({ pendingKey: String(m.key || "").slice(0, 20) }); return reply({ type: "pair-pending" }); }
      const paired = !!pairKey && pairKey === m.key;
      const ob = paired ? await outbox() : null;
      if (m.type === "pull" && ob) return reply({ type: "data", payload: ob });
      if (m.type === "ack" && paired) await S.remove(["outbox", "outboxAt"]);
      return reply({ type: "status", paired, hasData: !!ob });
    }
    // 팝업
    if (m.type === "grab") { const { pages = [] } = await S.get("pages"); pages.push(m.page); await S.set({ pages }); return reply({ pages }); }
    if (m.type === "pages") { const { pages = [] } = await S.get("pages"); return reply({ pages }); }
    if (m.type === "queue") { await S.set({ outbox: m.payload, outboxAt: Date.now() }); await S.remove("pages"); return reply({ ok: true }); }
    if (m.type === "clear") { await S.remove(["pages", "outbox", "outboxAt"]); return reply({ ok: true }); }
    if (m.type === "pairInfo") { const { pendingKey } = await S.get("pendingKey"); return reply({ pairKey, pendingKey }); }
    if (m.type === "accept") { const { pendingKey } = await S.get("pendingKey"); if (pendingKey) await L.set({ pairKey: pendingKey }); await S.remove("pendingKey"); return reply({ ok: true }); }
    if (m.type === "setKey" && /^TP-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(m.key)) { await L.set({ pairKey: m.key }); return reply({ ok: true }); }
    if (m.type === "unpair") { await L.remove("pairKey"); await S.remove(["outbox", "outboxAt"]); return reply({ ok: true }); }
    reply({ error: "unknown" });
  })();
  return true;
});
