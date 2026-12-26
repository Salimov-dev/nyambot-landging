import { NextRequest } from "next/server";
import { afterEach, expect, it, vi } from "vitest";
import { POST } from "./route";
const origin = "https://landing.test";

function request(
  body: object | string,
  cookie = "",
  source: string | null = origin,
  headers: Record<string, string> = {},
) {
  return new NextRequest(origin + "/api/site-chat", {
    method: "POST",
    headers: {
      host: "landing.test",
      ...(source !== null ? { origin: source } : {}),
      "content-type": "application/json",
      cookie,
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function stubUpstream(handler?: (init?: RequestInit) => Promise<Response>) {
  const upstream = vi.fn(async (_url: string, init?: RequestInit) =>
    handler ? handler(init) : Response.json({ messages: [] }),
  );
  vi.stubGlobal("fetch", upstream);
  vi.stubEnv("MAIN_SERVER_API_URL", "https://api.test");
  vi.stubEnv("MAIN_SERVER_API_KEY", "landing");
  return upstream;
}

it("просмотр не создаёт чат, только своя сессия может писать", async () => {
  const upstream = stubUpstream();
  expect((await POST(request({ after: 0 }))).status).toBe(200);
  const payload = {
    after: 0,
    send: { key: crypto.randomUUID(), body: "Как подключиться?" },
  };
  expect((await POST(request(payload, "", "null"))).status).toBe(403);
  const start = await POST(request(payload));
  const cookie = start.headers.get("set-cookie") || "";
  expect(cookie).toContain("HttpOnly");
  expect(start.headers.get("x-chat-session")).toBe("created");
  expect(upstream).not.toHaveBeenCalled();
  expect((await POST(request(payload, cookie.split(";")[0]))).status).toBe(200);
  expect(upstream).toHaveBeenCalledOnce();
});

it("отклоняет чужой или пустой Origin, не-JSON и неверный after", async () => {
  const upstream = stubUpstream();
  const send = { after: 0, send: { key: crypto.randomUUID(), body: "Вопрос" } };
  expect((await POST(request(send, "", "https://evil.example"))).status).toBe(
    403,
  );
  expect((await POST(request(send, "", null))).status).toBe(403);
  expect(
    (await POST(request(send, "", origin, { "content-type": "text/plain" })))
      .status,
  ).toBe(403);
  expect((await POST(request({ after: -1 }))).status).toBe(400);
  expect((await POST(request({ after: 1.5 }))).status).toBe(400);
  expect((await POST(request("{broken"))).status).toBe(400);
  expect((await POST(request({ after: 0, send: "not-object" }))).status).toBe(
    400,
  );
  expect(upstream).not.toHaveBeenCalled();
});

it("принимает application/json с charset и Origin с x-forwarded-proto", async () => {
  const upstream = stubUpstream();
  const res = await POST(
    new NextRequest("http://internal:3200/api/site-chat", {
      method: "POST",
      headers: {
        host: "landing.test",
        "x-forwarded-proto": "https",
        origin: "https://landing.test",
        "content-type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ after: 0 }),
    }),
  );
  expect(res.status).toBe(200);
  expect(upstream).not.toHaveBeenCalled();
});

it("режет тело больше 12 КБ с 413 по content-length и по факту чтения", async () => {
  const upstream = stubUpstream();
  expect(
    (
      await POST(
        request({ after: 0 }, "", origin, { "content-length": "13000" }),
      )
    ).status,
  ).toBe(413);
  expect((await POST(request("x".repeat(13_000)))).status).toBe(413);
  expect(upstream).not.toHaveBeenCalled();
});

it("передаёт IP посетителя в x-nyambot-client-ip и ставит no-store", async () => {
  const upstream = stubUpstream();
  const cookie = "site_chat=" + "a".repeat(64);
  const res = await POST(
    request({ after: 0 }, cookie, origin, { "x-real-ip": "203.0.113.10" }),
  );
  expect(res.status).toBe(200);
  expect(res.headers.get("cache-control")).toBe("private, no-store");
  const headers = upstream.mock.calls[0]?.[1]?.headers as Record<
    string,
    string
  >;
  expect(headers["x-nyambot-client-ip"]).toBe("203.0.113.10");
  expect(headers["x-api-key"]).toBe("landing");

  await POST(
    request({ after: 0 }, cookie, origin, {
      "x-forwarded-for": "203.0.113.1, 198.51.100.9",
    }),
  );
  const headers2 = upstream.mock.calls[1]?.[1]?.headers as Record<
    string,
    string
  >;
  expect(headers2["x-nyambot-client-ip"]).toBe("198.51.100.9");
});

it("лимит 20 отправок в минуту на IP считает только реальные отправки в апстрим", async () => {
  const upstream = stubUpstream();
  const cookie = "site_chat=" + "b".repeat(64);
  const headers = { "x-real-ip": "203.0.113.77" };
  // 20 рукопожатий без cookie исчерпание лимита не вызывают.
  for (let i = 0; i < 5; i++) {
    expect(
      (
        await POST(
          request(
            { after: 0, send: { key: crypto.randomUUID(), body: "Х" } },
            "",
            origin,
            headers,
          ),
        )
      ).status,
    ).toBe(200);
  }
  for (let i = 0; i < 20; i++) {
    expect(
      (
        await POST(
          request(
            { after: 0, send: { key: crypto.randomUUID(), body: "Вопрос" } },
            cookie,
            origin,
            headers,
          ),
        )
      ).status,
    ).toBe(200);
  }
  expect(
    (
      await POST(
        request(
          { after: 0, send: { key: crypto.randomUUID(), body: "Ещё" } },
          cookie,
          origin,
          headers,
        ),
      )
    ).status,
  ).toBe(429);
  expect(upstream).toHaveBeenCalledTimes(20);
});

it("при 410 от сервера очищает мёртвую cookie и не ставит её заново", async () => {
  const upstream = stubUpstream(
    async () => new Response(null, { status: 410 }),
  );
  const cookie = "site_chat=" + "c".repeat(64);
  const res = await POST(
    request(
      { after: 0, send: { key: crypto.randomUUID(), body: "Привет" } },
      cookie,
    ),
  );
  expect(res.status).toBe(410);
  const setCookie = res.headers.get("set-cookie") ?? "";
  expect(setCookie).toContain("site_chat=");
  expect(setCookie.toLowerCase()).toContain("max-age=0");
  expect(upstream).toHaveBeenCalledOnce();
});

it("битая cookie не блокирует посетителя: выдаёт новую сессию и не пересылает её в апстрим", async () => {
  const upstream = stubUpstream();
  const res = await POST(
    request(
      { after: 0, send: { key: crypto.randomUUID(), body: "Вопрос" } },
      "site_chat=tampered",
    ),
  );
  expect(res.status).toBe(200);
  expect(res.headers.get("x-chat-session")).toBe("created");
  expect(upstream).not.toHaveBeenCalled();
});
