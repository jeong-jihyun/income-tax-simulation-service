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
  await chrome.storage.local.set({ pages }); show();
};
document.getElementById("send").onclick = async () => {
  const { filed, payments } = mapCollector({ pages: await load() });
  if (!filed.length && !payments.length) return st("넘길 숫자를 찾지 못했어요. 신고내역이나 지급명세서 화면에서 담아 주세요.");
  const year = payments.find((p) => p.year)?.year || new Date().getFullYear();
  const seen = new Set(); const uniq = filed.filter((f) => !seen.has(f.year) && seen.add(f.year));
  const payload = { v: 1, from: "extension", at: new Date().toISOString(), filed: uniq, current: { year, payments: payments.filter((p) => !p.year || p.year === year) } };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const tok = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  chrome.tabs.create({ url: `${APP}/receive#tp=${tok}` });
  await chrome.storage.local.remove("pages");
};
document.getElementById("clear").onclick = async () => { await chrome.storage.local.remove("pages"); show(); };
show();
