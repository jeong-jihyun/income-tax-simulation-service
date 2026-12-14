"use client";
import { useState } from "react";
import { TERMS } from "../lib/glossary";
// 어려운 용어 옆 ⓘ — 누르면 쉬운 풀이가 펼쳐짐
export default function Term({ k, children }) {
  const [open, setOpen] = useState(false);
  const t = TERMS[k];
  if (!t) return <>{children || k}</>;
  return (<span className="term">
    <button type="button" className="term-b" aria-expanded={open} onClick={() => setOpen(!open)}>{children || k}<span className="term-i" aria-hidden="true">?</span></button>
    {open && <span className="term-pop" role="note"><b>{k}</b> {t}</span>}
  </span>);
}
