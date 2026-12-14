"use client";
// 작은 입력 부품: 켜고 끄는 질문, 접히는 묶음, 숫자 칸
export function Toggle({ label, checked, onChange, hint }) {
  return (
    <label className="check toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}{hint && <small className="muted"> — {hint}</small>}</span>
    </label>
  );
}
export function Section({ title, badge, open, children }) {
  return (
    <details className="card sec" open={open}>
      <summary><b>{title}</b>{badge && <span className="sev soft">{badge}</span>}</summary>
      <div className="sec-body">{children}</div>
    </details>
  );
}
export function NumberField({ id, label, value, onChange, min = 0, max = 120, suffix = "" }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="money"><input id={id} inputMode="numeric" value={value ?? ""} placeholder="숫자"
        onChange={(e) => { const d = e.target.value.replace(/[^0-9]/g, "").slice(0, 3); onChange(d === "" ? null : Math.min(max, Math.max(min, Number(d)))); }} />
        <span className="unit">{suffix}</span></div>
    </div>
  );
}
