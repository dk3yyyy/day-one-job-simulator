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

export async function readJson<T>(request: Request): Promise<{ ok: true; body: T } | { ok: false }> {
  try {
    const body = (await request.json()) as T;
    if (!body || typeof body !== "object") return { ok: false };
    return { ok: true, body };
  } catch {
    return { ok: false };
  }
}
