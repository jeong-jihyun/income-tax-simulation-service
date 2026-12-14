const $ = (id) => document.getElementById(id);
const bg = (m) => chrome.runtime.sendMessage(m);
const st = (t) => ($("st").textContent = t);
async function show() { const { pages } = await bg({ type: "pages" }); st(`담은 화면 ${pages.length}개 · 표 ${pages.reduce((a, x) => a + x.tables.length, 0)}개`); }
async function pairView() {
  const { pairKey, pendingKey } = await bg({ type: "pairInfo" });
  $("pairSt").textContent = pairKey ? `연동됨 · 키 ${pairKey}` : "연동 키가 아직 없어요. 앱의 '연결하기'를 누르거나 키를 직접 넣어 주세요.";
  $("pending").style.display = pendingKey && pendingKey !== pairKey ? "block" : "none"; $("pk").textContent = pendingKey || "";
  $("unpair").style.display = pairKey ? "inline" : "none";
}
function grabTables() {
  return [...document.querySelectorAll("table")].map((t) => ({
    caption: (t.querySelector("caption")?.innerText || t.getAttribute("summary") || "").trim(),
    rows: [...t.querySelectorAll("tr")].map((tr) => [...tr.querySelectorAll("th,td")].map((c) => c.innerText.replace(/\s+/g, " ").trim())).filter((r) => r.some(Boolean)),
  })).filter((t) => t.rows.length >= 2);
}
$("grab").onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https:\/\/([a-z0-9-]+\.)*hometax\.go\.kr\//.test(tab?.url || "")) return st("홈택스 화면에서 눌러 주세요.");
  const res = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: grabTables });
  await bg({ type: "grab", page: { kind: tab.title, url: tab.url.split("?")[0], capturedAt: new Date().toISOString(), tables: res.flatMap((r) => r.result || []) } });
  show();
};
$("send").onclick = async () => {
  const { pairKey } = await bg({ type: "pairInfo" });
  if (!pairKey) return st("먼저 연동 키를 맞춰 주세요. (앱 → 설정 → 홈택스 연계)");
  const { pages } = await bg({ type: "pages" });
  const { filed, payments } = mapCollector({ pages });
  if (!filed.length && !payments.length) return st("넘길 숫자를 찾지 못했어요. 신고내역이나 지급명세서 화면에서 담아 주세요.");
  const year = payments.find((p) => p.year)?.year || new Date().getFullYear();
  const seen = new Set(); const uniq = filed.filter((f) => !seen.has(f.year) && seen.add(f.year));
  await bg({ type: "queue", payload: { v: 1, from: "extension", at: new Date().toISOString(), filed: uniq, current: { year, payments: payments.filter((p) => !p.year || p.year === year) } } });
  const [appTab] = await chrome.tabs.query({ url: APP_ORIGIN + "/*" });
  if (appTab) await chrome.tabs.update(appTab.id, { url: APP_ORIGIN + "/receive", active: true }); else chrome.tabs.create({ url: APP_ORIGIN + "/receive" });
};
$("clear").onclick = async () => { await bg({ type: "clear" }); show(); };
$("accept").onclick = async () => { await bg({ type: "accept" }); pairView(); };
$("save").onclick = async () => { const k = $("key").value.trim().toUpperCase(); const r = await bg({ type: "setKey", key: k }); if (!r.ok) return st("키 모양이 달라요. 예: TP-AB12-CD34"); $("key").value = ""; pairView(); };
$("unpair").onclick = async () => { await bg({ type: "unpair" }); pairView(); };
show(); pairView();
