const APP = "https://income-tax-simulation-service.vercel.app";
const st = (t) => (document.getElementById("st").textContent = t);
const load = async () => (await chrome.storage.local.get("pages")).pages || [];
const show = async () => { const p = await load(); st(`담은 화면 ${p.length}개 · 표 ${p.reduce((a, x) => a + x.tables.length, 0)}개`); };
function grabTables() {
  return [...document.querySelectorAll("table")].map((t) => ({
    caption: (t.querySelector("caption")?.innerText || t.getAttribute("summary") || "").trim(),
    rows: [...t.querySelectorAll("tr")].map((tr) => [...tr.querySelectorAll("th,td")].map((c) => c.innerText.replace(/\s+/g, " ").trim())).filter((r) => r.some(Boolean)),
  })).filter((t) => t.rows.length >= 2);
}
document.getElementById("grab").onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/hometax\.go\.kr/.test(tab?.url || "")) return st("홈택스 화면에서 눌러 주세요.");
  const res = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: grabTables });
  const tables = res.flatMap((r) => r.result || []);
  const pages = await load(); pages.push({ kind: tab.title, url: tab.url, capturedAt: new Date().toISOString(), tables });
  await chrome.storage.local.set({ pages }); };
document.getElementById("send").onclick = async () => {
  const { filed, payments } = mapCollector({ pages: await load() });
  if (!filed.length && !payments.length) return st("넘길 숫자를 찾지 못했어요. 신고내역이나 지급명세서 화면에서 담아 주세요.");
  const year = payments.find((p) => p.year)?.year || new Date().getFullYear();
  const seen = new Set(); const uniq = filed.filter((f) => !seen.has(f.year) && seen.add(f.year));
  const payload = { v: 1, from: "extension", at: new Date().toISOString(), filed: uniq, current: { year, payments: payments.filter((p) => !p.year || p.year === year) } };
  const { pairKey } = await chrome.storage.local.get("pairKey");
  if (!pairKey) return st("먼저 연동 키를 저장해 주세요. (앱 → 설정 → 크롬 확장 연동)");
  await chrome.storage.local.set({ outbox: payload }); // 앱 화면의 연결 다리가 같은 키일 때만 꺼내 감
  await chrome.storage.local.remove("pages");
  const [appTab] = await chrome.tabs.query({ url: APP + "/*" });
  if (appTab) { await chrome.tabs.update(appTab.id, { url: APP + "/receive", active: true }); }
  else chrome.tabs.create({ url: APP + "/receive" });
};
document.getElementById("clear").onclick = async () => { await chrome.storage.local.remove("pages"); show(); };

const $ = (id) => document.getElementById(id);
async function pairView() {
  const { pairKey, pendingKey } = await chrome.storage.local.get(["pairKey", "pendingKey"]);
  $("pairSt").textContent = pairKey ? `연동됨 · 키 ${pairKey}` : "연동 키가 아직 없어요. 앱의 '연결하기'를 누르거나 키를 직접 넣어 주세요.";
  $("pending").style.display = pendingKey && pendingKey !== pairKey ? "block" : "none"; $("pk").textContent = pendingKey || "";
}
$("accept").onclick = async () => { const { pendingKey } = await chrome.storage.local.get("pendingKey"); await chrome.storage.local.set({ pairKey: pendingKey }); await chrome.storage.local.remove("pendingKey"); pairView(); };
$("save").onclick = async () => { const k = $("key").value.trim().toUpperCase(); if (!/^TP-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(k)) return st("키 모양이 달라요. 예: TP-AB12-CD34"); await chrome.storage.local.set({ pairKey: k }); $("key").value = ""; pairView(); };
show(); pairView();
