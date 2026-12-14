"use client";
import { useEffect } from "react";
import { startAgent } from "../lib/sync";
// 앱 어디서든 동기화가 켜져 있으면 뒤에서 맞춰 줌(켜지 않았으면 아무것도 안 함)
export default function SyncAgent() { useEffect(() => { startAgent(); }, []); return null; }
