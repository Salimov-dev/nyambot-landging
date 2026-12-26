import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const COOKIE = "site_chat";
const PATH = "/api/site-chat";
const SESSION_HEADER = "x-chat-session";
const CLIENT_IP_HEADER = "x-nyambot-client-ip";
const SESSION_PATTERN = /^[a-f0-9]{64}$/;
const MAX_BODY_BYTES = 12_000;
const COOKIE_MAX_AGE_SEC = 30 * 24 * 60 * 60;
const UPSTREAM_TIMEOUT_MS = 10_000;
const limits = new Map<string, { until: number; count: number }>();

function limited(ip: string) {
  const now = Date.now();
  const current = limits.get(ip);
  if (current && current.until > now) return ++current.count > 20;
  if (limits.size >= 5000) {
    for (const [key, value] of limits)
      if (value.until <= now) limits.delete(key);
    if (limits.size >= 5000) return true;
  }
  limits.set(ip, { until: now + 60_000, count: 1 });
  return false;
}

/** X-Real-IP ставит nginx; X-Forwarded-For — запасной (последний адрес). */
function visitorIpOf(request: NextRequest): string {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 64);
  const forwarded = request.headers.get("x-forwarded-for")?.split(",");
  return (forwarded?.[forwarded.length - 1]?.trim() ?? "").slice(0, 64);
}

function allowedOrigins(request: NextRequest): Set<string> {
  const origins = new Set<string>();
  const host = request.headers.get("host");
  if (host) origins.add(`${request.nextUrl.protocol}//${host}`);
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  if (proto && host) origins.add(`${proto}://${host}`);
  if (proto && forwardedHost) origins.add(`${proto}://${forwardedHost}`);
  return origins;
}

const cookieOptions = (maxAge = COOKIE_MAX_AGE_SEC) => ({
  httpOnly: true,
  path: PATH,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge,
});

const fail = (status: number, clearCookie = false) => {
  const response = new NextResponse(null, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
  if (clearCookie)
    response.cookies.set(COOKIE, "", { ...cookieOptions(0), maxAge: 0 });
  return response;
};

const okJson = (body: unknown) =>
  NextResponse.json(body, {
    headers: { "Cache-Control": "private, no-store" },
  });

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const contentType = request.headers.get("content-type");
  if (
    !origin ||
    !allowedOrigins(request).has(origin) ||
    contentType?.split(";")[0]?.trim().toLowerCase() !== "application/json"
  )
    return fail(403);

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null && Number(contentLength) > MAX_BODY_BYTES)
    return fail(413);
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) return fail(413);

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return fail(400);
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    return fail(400);
  const body = data as { after?: unknown; send?: unknown };
  if (!Number.isSafeInteger(body.after) || (body.after as number) < 0)
    return fail(400);
  const send = body.send as { key?: unknown; body?: unknown } | undefined;
  if (
    send !== undefined &&
    (send === null ||
      typeof send !== "object" ||
      Array.isArray(send) ||
      typeof send.key !== "string" ||
      typeof send.body !== "string")
  )
    return fail(400);
  const after = body.after as number;

  const rawCookie = request.cookies.get(COOKIE)?.value;
  const existing =
    rawCookie && SESSION_PATTERN.test(rawCookie) ? rawCookie : undefined;
  if (!existing && !send) return okJson({ messages: [] });

  const ip = visitorIpOf(request);
  // Рукопожатие выдачи cookie не ходит в main-server — считаем только отправки.
  if (send && existing && limited(ip)) return fail(429);

  const session = existing || randomBytes(32).toString("hex");
  const base = process.env.MAIN_SERVER_API_URL;
  const key = process.env.MAIN_SERVER_API_KEY;
  if (!base || !key) return fail(503);

  if (!existing) {
    // Cookie выдаём до записи, чтобы повтор ушёл в тот же диалог.
    const response = NextResponse.json(
      { messages: [] },
      {
        headers: {
          "Cache-Control": "private, no-store",
          [SESSION_HEADER]: "created",
        },
      },
    );
    response.cookies.set(COOKIE, session, cookieOptions());
    return response;
  }

  try {
    const upstream = await fetch(base + "/api/leads/site-chat", {
      method: "POST",
      headers: {
        "x-api-key": key,
        "Content-Type": "application/json",
        ...(ip ? { [CLIENT_IP_HEADER]: ip } : {}),
      },
      body: JSON.stringify({ session, after, send }),
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!upstream.ok) return fail(upstream.status, upstream.status === 410);
    const result = NextResponse.json(await upstream.json(), {
      headers: { "Cache-Control": "private, no-store" },
    });
    if (send) result.cookies.set(COOKIE, session, cookieOptions());
    return result;
  } catch {
    return fail(503);
  }
}
