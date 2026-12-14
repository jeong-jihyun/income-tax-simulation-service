"use client";
// 숫자만 받는 금액 칸: 쉼표 표시 + 만 원 단위 읽어 주기
export default function Money({ id, label, value, onChange, error, hint, placeholder = "금액 입력" }) {
  const shown = value == null || value === "" ? "" : Number(value).toLocaleString("ko-KR");
  const man = value ? `${(Number(value) / 10000).toLocaleString("ko-KR", { maximumFractionDigits: 1 })}만 원` : "";
  return (
    <div className={"field" + (error ? " bad" : "")}>
      {label && <label htmlFor={id}>{label}</label>}
      <div className="money">
        <input id={id} inputMode="numeric" autoComplete="off" placeholder={placeholder} value={shown}
          aria-invalid={!!error} aria-describedby={id + "-msg"}
          onChange={(e) => { const d = e.target.value.replace(/[^0-9]/g, "").slice(0, 13); onChange(d === "" ? null : Number(d)); }} />
        <span className="unit">원</span>
      </div>
      <p id={id + "-msg"} className={error ? "err" : "hint"}>{error || hint || man || " "}</p>
    </div>
  );
}
