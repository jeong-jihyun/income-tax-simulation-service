// 앱 화면에서만 실행. 자료를 직접 들고 있지 않고 백그라운드에 키를 확인받아 전달만 함
const reply = (msg) => window.postMessage({ tpFrom: "ext", ...msg }, location.origin);
window.addEventListener("message", (e) => {
  if (e.source !== window || e.origin !== location.origin) return;
  const m = e.data; if (!m || m.tpFrom !== "app" || !["hello", "pull", "ack", "pair"].includes(m.type)) return;
  chrome.runtime.sendMessage({ type: m.type === "hello" ? "status" : m.type, key: String(m.key || "") }, (r) => { if (r && !r.error) reply(r); });
});
reply({ type: "ready" });
