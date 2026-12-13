"use client";
import { useState } from "react";
export default function ChecklistDemo({ items }) {
  const [done, setDone] = useState(items.map(([, c]) => !!c));
  const all = done.every(Boolean);
  return (<>
    {all && (
      <section className="welcome done">
        <img src="/illust/checklist-done.webp" alt="" width="600" height="578" />
        <div>
          <h2>준비를 모두 마쳤어요</h2>
          <p className="muted">신고는 홈택스에서 직접 하시거나, 필요하면 세무 서비스에 맡겨 보세요.</p>
        </div>
      </section>
    )}
    <div className="card">
      <p className="muted small" style={{margin:0}}>{done.filter(Boolean).length}/{items.length} 완료</p>
      {items.map(([t], i) => (
        <label className="check" key={t}>
          <input type="checkbox" checked={done[i]} onChange={() => setDone(done.map((v, j) => (j === i ? !v : v)))} />
          <span>{t}</span>
        </label>
      ))}
    </div>
  </>);
}
