import { LANDING_EVENT, trackLandingEvent } from "@/config/metrika";

const SECOND_MS = 1000;
const VISIBLE_GOALS = [
  [15, "landing_visible_15"],
  [30, "landing_visible_30"],
  [60, "landing_visible_60"],
  [120, "landing_visible_120"],
] as const;

export function trackVisibleTime(page: string) {
  let visibleSince = document.hidden ? null : performance.now();
  let elapsed = 0;
  let nextGoal = 0;
  let reported = false;

  const seconds = () =>
    Math.floor(
      (elapsed +
        (visibleSince === null ? 0 : performance.now() - visibleSince)) /
        SECOND_MS,
    );

  function reportThresholds() {
    const total = seconds();
    while (nextGoal < VISIBLE_GOALS.length) {
      const [threshold, goal] = VISIBLE_GOALS[nextGoal];
      if (total < threshold) break;
      nextGoal += 1;
      trackLandingEvent(
        LANDING_EVENT.VISIBLE_TIME,
        String(threshold),
        page,
        goal,
      );
    }
  }

  function changeVisibility() {
    if (document.hidden && visibleSince !== null) {
      elapsed += performance.now() - visibleSince;
      visibleSince = null;
      reportThresholds();
    } else if (!document.hidden && visibleSince === null) {
      visibleSince = performance.now();
    }
  }

  function finish() {
    if (reported) return;
    reported = true;
    reportThresholds();
    const total = seconds();
    if (total > 0)
      trackLandingEvent(LANDING_EVENT.VISIBLE_SECONDS, total, page);
  }

  const timer = window.setInterval(() => {
    reportThresholds();
    if (nextGoal === VISIBLE_GOALS.length) window.clearInterval(timer);
  }, SECOND_MS);
  document.addEventListener("visibilitychange", changeVisibility);
  window.addEventListener("pagehide", finish);

  return () => {
    if (window.location.pathname !== page) finish();
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", changeVisibility);
    window.removeEventListener("pagehide", finish);
  };
}

const SECTION_SELECTOR = "[data-analytics-section], section[id], article[id]";
const SECTION_VISIBLE_RATIO = 0.5;
const SECTION_DWELL_MS = 2000;

function sectionName(section: HTMLElement) {
  return section.dataset.analyticsSection || section.id;
}

export function trackPageSections(page: string) {
  const targets = new Map<Element, string>();
  const seen = new Set<string>();
  const pending = new Map<Element, number>();

  function stopTimer(target: Element) {
    window.clearTimeout(pending.get(target));
    pending.delete(target);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (document.hidden) return;
      for (const entry of entries) {
        const section = targets.get(entry.target);
        if (!section || entry.intersectionRatio < SECTION_VISIBLE_RATIO) {
          stopTimer(entry.target);
          continue;
        }
        if (seen.has(section) || pending.has(entry.target)) continue;
        const timer = window.setTimeout(() => {
          pending.delete(entry.target);
          if (document.hidden || !entry.target.isConnected || seen.has(section))
            return;
          observer.unobserve(entry.target);
          seen.add(section);
          trackLandingEvent(LANDING_EVENT.SECTION_VIEW, section, page);
        }, SECTION_DWELL_MS);
        pending.set(entry.target, timer);
      }
    },
    { threshold: SECTION_VISIBLE_RATIO },
  );

  function observeSections() {
    for (const target of targets.keys()) {
      if (target.isConnected) continue;
      stopTimer(target);
      observer.unobserve(target);
      targets.delete(target);
    }
    for (const section of document.querySelectorAll<HTMLElement>(
      SECTION_SELECTOR,
    )) {
      const name = sectionName(section);
      const heading = section.querySelector("h1, h2, h3") ?? section;
      if (!name || seen.has(name) || targets.has(heading)) continue;
      targets.set(heading, name);
      observer.observe(heading);
    }
  }

  let frame = 0;
  const changes = new MutationObserver(() => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      observeSections();
    });
  });
  changes.observe(document.body, { childList: true, subtree: true });
  observeSections();

  function observeAfterTabSwitch() {
    if (document.hidden) {
      for (const target of pending.keys()) stopTimer(target);
      return;
    }
    for (const [target, section] of targets) {
      if (seen.has(section)) continue;
      observer.unobserve(target);
      observer.observe(target);
    }
  }
  document.addEventListener("visibilitychange", observeAfterTabSwitch);

  return () => {
    window.cancelAnimationFrame(frame);
    changes.disconnect();
    for (const target of pending.keys()) stopTimer(target);
    observer.disconnect();
    document.removeEventListener("visibilitychange", observeAfterTabSwitch);
  };
}

export function trackPageClicks(page: string) {
  function click(event: MouseEvent) {
    if (event.button > 1 || !(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLElement>(
      "a[href], [data-analytics-action]",
    );
    if (!control) return;

    const section = control.closest<HTMLElement>(SECTION_SELECTOR);
    const location = section
      ? sectionName(section)
      : (control.closest("header, footer, main, aside")?.localName ?? "page");
    const action = control.dataset.analyticsAction;
    if (action)
      trackLandingEvent(LANDING_EVENT.ACTION, { [location]: action }, page);
    if (!(control instanceof HTMLAnchorElement)) return;

    const { protocol, origin, hostname, pathname, hash } = control;
    if (protocol !== "http:" && protocol !== "https:") return;
    const internal = origin === window.location.origin;
    const target = internal ? `${pathname}${hash}` : hostname;
    const article = internal && pathname.startsWith("/blog/");
    trackLandingEvent(
      LANDING_EVENT.LINK_CLICK,
      { [location]: target },
      page,
      article ? "landing_article_click" : undefined,
    );
  }

  document.addEventListener("click", click, true);
  document.addEventListener("auxclick", click, true);
  return () => {
    document.removeEventListener("click", click, true);
    document.removeEventListener("auxclick", click, true);
  };
}
