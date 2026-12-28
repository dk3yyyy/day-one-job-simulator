import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export function newSessionId(): string {
  return globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

const MAX_BODY_CHARS = 32 * 1024;

export async function readJson<T>(request: Request): Promise<{ ok: true; body: T } | { ok: false }> {
  try {
    const declared = Number(request.headers.get("content-length") ?? 0);
    if (Number.isFinite(declared) && declared > MAX_BODY_CHARS) return { ok: false };
    const text = await request.text();
    if (text.length > MAX_BODY_CHARS) return { ok: false };
    const body = JSON.parse(text) as T;
    if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false };
    return { ok: true, body };
  } catch {
    return { ok: false };
  }
}
