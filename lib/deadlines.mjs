// 돈이 걸린 세금 날짜 (주말이면 다음 월요일로 — 공휴일은 따로 확인 필요)
const shift = (d) => { const x = new Date(d); while (x.getDay() === 0 || x.getDay() === 6) x.setDate(x.getDate() + 1); return x; };
export function upcomingDeadlines(today = new Date(), n = 4) {
  const out = [];
  for (const y of [today.getFullYear(), today.getFullYear() + 1]) {
    out.push({ id: `may-${y}`, date: shift(new Date(y, 4, 31)), title: `종합소득세 신고·납부 마감 (${y - 1}년 소득)`, note: "5월 1일부터 신고할 수 있어요. 세금미리보기로 미리 계산해 보세요.", href: "/result" });
    out.push({ id: `nov-${y}`, date: shift(new Date(y, 10, 30)), title: "중간예납 납부 마감", note: "고지서를 받았다면 11월 말까지 내요.", href: "/current" });
    out.push({ id: `dec-${y}`, date: new Date(y, 11, 31), title: `연말 공제 마감 (${y}년 노란우산·연금저축·IRP)`, note: "12월 31일까지 낸 금액만 올해 공제돼요.", href: "/adjust" });
  }
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return out.filter((d) => d.date >= t0).sort((a, b) => a.date - b.date).slice(0, n)
    .map((d) => ({ ...d, dday: Math.round((d.date - t0) / 86400000) }));
}
const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
export function buildIcs(list) {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TaxPreview//KO", "CALSCALE:GREGORIAN"];
  for (const d of list) {
    const end = new Date(d.date); end.setDate(end.getDate() + 1);
    L.push("BEGIN:VEVENT", `UID:${d.id}@taxpreview`, `DTSTAMP:${ymd(new Date())}T000000Z`, `DTSTART;VALUE=DATE:${ymd(d.date)}`, `DTEND;VALUE=DATE:${ymd(end)}`,
      `SUMMARY:[세금] ${d.title}`, `DESCRIPTION:${d.note}`, "BEGIN:VALARM", "TRIGGER:-P3D", "ACTION:DISPLAY", `DESCRIPTION:${d.title} 3일 전`, "END:VALARM", "END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.join("\r\n");
}
export function googleLink(d) {
  const end = new Date(d.date); end.setDate(end.getDate() + 1);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("[세금] " + d.title)}&dates=${ymd(d.date)}/${ymd(end)}&details=${encodeURIComponent(d.note)}`;
}
