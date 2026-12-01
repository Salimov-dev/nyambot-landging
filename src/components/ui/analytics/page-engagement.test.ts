import { afterEach, describe, expect, it, vi } from "vitest";
import { LANDING_EVENT, trackLandingEvent } from "@/config/metrika";
import { trackVisibleTime } from "./page-engagement";

vi.mock("@/config/metrika", async (original) => ({
  ...(await original<typeof import("@/config/metrika")>()),
  trackLandingEvent: vi.fn(),
}));

function preparePage() {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
  const document = Object.assign(new EventTarget(), { hidden: false });
  const window = Object.assign(new EventTarget(), {
    location: { pathname: "/elektronnoe-menyu" },
    setInterval,
    clearInterval,
  });
  vi.stubGlobal("document", document);
  vi.stubGlobal("window", window);
  return { document, window };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("visible time on landing pages", () => {
  it("pauses while hidden and reports elapsed time for the previous page", () => {
    const { document, window } = preparePage();
    const page = window.location.pathname;
    const stop = trackVisibleTime(page);

    vi.advanceTimersByTime(10_000);
    document.hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(90_000);
    expect(trackLandingEvent).not.toHaveBeenCalled();

    document.hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(8_000);
    expect(trackLandingEvent).toHaveBeenCalledExactlyOnceWith(
      LANDING_EVENT.VISIBLE_TIME,
      "15",
      page,
      "landing_visible_15",
    );

    window.location.pathname = "/blog";
    stop();
    vi.advanceTimersByTime(120_000);
    expect(trackLandingEvent).toHaveBeenCalledTimes(2);
    expect(trackLandingEvent).toHaveBeenLastCalledWith(
      LANDING_EVENT.VISIBLE_SECONDS,
      18,
      page,
    );
  });

  it("records the elapsed time once when the page is left", () => {
    const { window } = preparePage();
    const page = window.location.pathname;
    const stop = trackVisibleTime(page);
    vi.advanceTimersByTime(2500);
    window.dispatchEvent(new Event("pagehide"));
    window.location.pathname = "/blog";
    stop();

    expect(trackLandingEvent).toHaveBeenCalledExactlyOnceWith(
      LANDING_EVENT.VISIBLE_SECONDS,
      2,
      page,
    );
  });
});
