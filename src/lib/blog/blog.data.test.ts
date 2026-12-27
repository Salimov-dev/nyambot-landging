import { afterEach, expect, it, vi } from "vitest";
import { getBlogPost, listBlogPosts } from "./blog.data";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("uses a 30s timeout in development for the first Nuxt compilation", async () => {
  vi.stubEnv("NODE_ENV", "development");
  const timeout = vi.spyOn(AbortSignal, "timeout");
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(Response.json({ success: true, data: [] })),
  );
  await listBlogPosts();
  expect(timeout).toHaveBeenCalledWith(30_000);
});

it("uses a 5s timeout in production", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const timeout = vi.spyOn(AbortSignal, "timeout");
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(Response.json({ success: true, data: [] })),
  );
  await listBlogPosts();
  expect(timeout).toHaveBeenCalledWith(5_000);
});

it("retries a timed out request with a fresh signal", async () => {
  const fetcher = vi
    .fn()
    .mockRejectedValueOnce(new DOMException("Timed out", "TimeoutError"))
    .mockResolvedValueOnce(
      Response.json({ success: true, data: [{ slug: "a" }] }),
    );
  vi.stubGlobal("fetch", fetcher);
  expect(await listBlogPosts()).toEqual([{ slug: "a" }]);
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(fetcher.mock.calls[0]?.[1]?.signal).not.toBe(
    fetcher.mock.calls[1]?.[1]?.signal,
  );
});

it("retries a network TypeError once and succeeds", async () => {
  const fetcher = vi
    .fn()
    .mockRejectedValueOnce(new TypeError("fetch failed"))
    .mockResolvedValueOnce(
      Response.json({ success: true, data: [{ slug: "b" }] }),
    );
  vi.stubGlobal("fetch", fetcher);
  expect(await listBlogPosts()).toEqual([{ slug: "b" }]);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it.each([502, 503, 504])(
  "retries HTTP %i once and succeeds",
  async (status) => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status }))
      .mockResolvedValueOnce(Response.json({ success: true, data: [] }));
    vi.stubGlobal("fetch", fetcher);
    expect(await listBlogPosts()).toEqual([]);
    expect(fetcher).toHaveBeenCalledTimes(2);
  },
);

it("rejects after one retry on 503 instead of returning an empty blog", async () => {
  const fetcher = vi
    .fn()
    .mockImplementation(() => new Response(null, { status: 503 }));
  vi.stubGlobal("fetch", fetcher);
  await expect(listBlogPosts()).rejects.toThrow("503");
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("rejects after one retry on repeated timeouts instead of returning an empty blog", async () => {
  const fetcher = vi
    .fn()
    .mockRejectedValue(new DOMException("Timed out", "TimeoutError"));
  vi.stubGlobal("fetch", fetcher);
  await expect(listBlogPosts()).rejects.toThrow("Timed out");
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it.each([400, 500])("does not retry non-retryable HTTP %i", async (status) => {
  const fetcher = vi
    .fn()
    .mockImplementation(() => new Response(null, { status }));
  vi.stubGlobal("fetch", fetcher);
  await expect(listBlogPosts()).rejects.toThrow(String(status));
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it("does not retry missing articles, but rejects list 404 and API failure", async () => {
  const missingFetcher = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", missingFetcher);
  expect(await getBlogPost("missing-article-test")).toBeNull();
  expect(missingFetcher).toHaveBeenCalledTimes(1);

  vi.stubGlobal("fetch", missingFetcher);
  await expect(listBlogPosts()).rejects.toThrow("404");
  expect(missingFetcher).toHaveBeenCalledTimes(2);

  const failed = vi
    .fn()
    .mockResolvedValue(Response.json({ success: false, error: "boom" }));
  vi.stubGlobal("fetch", failed);
  await expect(listBlogPosts()).rejects.toThrow("invalid response");
  expect(failed).toHaveBeenCalledTimes(1);
});

it("fetches a single article by encoded path and parses its data", async () => {
  const fetcher = vi
    .fn()
    .mockImplementation(() =>
      Promise.resolve(
        Response.json({ success: true, data: { slug: "a b/c", title: "T" } }),
      ),
    );
  vi.stubGlobal("fetch", fetcher);
  expect(await getBlogPost("a b/c")).toEqual({ slug: "a b/c", title: "T" });
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(new URL(String(fetcher.mock.calls[0]?.[0])).pathname).toBe(
    "/api/site-blog/a%20b%2Fc",
  );
});
