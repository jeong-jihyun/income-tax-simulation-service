"use client";
import { useEffect, useState } from "react";
import Top from "../../components/Top";
import SyncCard from "../../components/SyncCard";
export default function P() {
  const [c, setC] = useState(null);
  useEffect(() => { const m = location.hash.match(/c=([0-9A-Za-z-]+)/); history.replaceState(null, "", location.pathname); setC(m ? m[1] : ""); }, []);
  return (<><Top title="PC·휴대폰 동기화" back="/menu" ill="folder" /><main>{c !== null && <SyncCard initialCode={c} />}</main></>);
}
