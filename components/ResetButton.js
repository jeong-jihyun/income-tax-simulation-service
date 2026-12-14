"use client";
import { useState } from "react";
import { resetSim } from "../lib/store";
export default function ResetButton() {
  const [done, setDone] = useState(false);
  return <button type="button" className="btn sec" onClick={() => { if (confirm("이 기기에 저장된 입력을 모두 지울까요?")) { resetSim(); setDone(true); } }}>{done ? "모두 지웠어요" : "내 입력 모두 지우기"}</button>;
}
