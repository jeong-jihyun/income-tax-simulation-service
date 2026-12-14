// 동기화 보관함: 잠긴 자료만 받아 그대로 보관. 내용은 풀 수 없음(코드는 기기에만 있음)
import { put, get, del } from "@vercel/blob";
export const dynamic = "force-dynamic";
const ID = /^[0-9a-f]{64}$/;
const MAX = 300_000; // 잠긴 자료 최대 약 300KB
const path = (id) => `sync/${id}.json`;
// 로컬 시험용: 저장소 열쇠가 없고 배포 환경이 아니면 메모리에 보관
const MEM = !process.env.BLOB_READ_WRITE_TOKEN && process.env.VERCEL !== "1" ? (globalThis.__tpSync ||= new Map()) : null;
const j = (body, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export async function GET(req) {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!ID.test(id)) return j({ error: "BAD_ID" }, 400);
  if (MEM) { const v = MEM.get(id); return j(v ? { found: true, ...JSON.parse(v) } : { found: false }); }
  try {
    const r = await get(path(id), { access: "private", useCache: false });
    if (!r) return j({ found: false });
    const text = await new Response(r.stream).text();
    return j({ found: true, ...JSON.parse(text) });
  } catch (e) { if (e?.name === "BlobNotFoundError") return j({ found: false }); return j({ error: "STORE_ERROR" }, 502); }
}
export async function PUT(req) {
  let b; try { b = await req.json(); } catch { return j({ error: "BAD_BODY" }, 400); }
  if (!ID.test(b?.id || "") || typeof b.box !== "string" || !Number.isFinite(b.updatedAt)) return j({ error: "BAD_BODY" }, 400);
  if (b.box.length > MAX) return j({ error: "TOO_LARGE" }, 413);
  const body = JSON.stringify({ box: b.box, updatedAt: Math.trunc(b.updatedAt), device: String(b.device || "").slice(0, 40) });
  if (MEM) { MEM.set(b.id, body); return j({ ok: true }); }
  try {
    await put(path(b.id), body, { access: "private", allowOverwrite: true, addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60 });
    return j({ ok: true });
  } catch { return j({ error: "STORE_ERROR" }, 502); }
}
export async function DELETE(req) {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!ID.test(id)) return j({ error: "BAD_ID" }, 400);
  if (MEM) MEM.delete(id); else { try { await del(path(id)); } catch {} }
  return j({ ok: true });
}
