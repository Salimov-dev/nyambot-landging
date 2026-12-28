"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ANALYTICS_CONFIG } from "@/config/analytics.config";
import { reachGoal } from "@/config/metrika";

const READ_SECONDS = 20;

export function BlogMetrics({ slug }: { slug?: string }) {
  const milestone = useRef<HTMLSpanElement>(null);
  const trackedOpen = useRef<string | null>(null);

  useEffect(() => {
    if (!ANALYTICS_CONFIG.yandexMetrikaId) return;
    const key = slug ?? "blog";
    function trackOpen() {
      if (trackedOpen.current === key) return true;
      if (!window.ym) return false;
      trackedOpen.current = key;
      if (slug) reachGoal("blog_article_open", { article: slug });
      else reachGoal("blog_open");
      return true;
    }

    if (!slug) {
      if (trackOpen()) return;
      let attempts = 0;
      const retry = window.setInterval(() => {
        if (trackOpen() || ++attempts === 30) window.clearInterval(retry);
      }, 500);
      return () => window.clearInterval(retry);
    }

    let seenEnd = false;
    let activeSeconds = 0;
    trackOpen();
    const timer = window.setInterval(() => {
      const ready = trackOpen();
      if (document.visibilityState !== "visible") return;
      activeSeconds += 1;
      if (!ready || activeSeconds < READ_SECONDS || !seenEnd) return;
      reachGoal("blog_article_read", { article: slug });
      window.clearInterval(timer);
    }, 1000);
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seenEnd = true;
      observer.disconnect();
    });
    if (milestone.current) observer.observe(milestone.current);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [slug]);

  return slug ? (
    <span
      ref={milestone}
      aria-hidden="true"
      style={{ display: "block", height: 1 }}
    />
  ) : null;
}

export function BlogAction({
  article,
  goal,
  messenger,
  href,
  children,
}: {
  article: string;
  goal: "blog_demo_click" | "blog_launch_click";
  href: string;
  messenger?: "click_max_demo" | "click_tg_bot";
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      target={messenger ? "_blank" : undefined}
      rel={messenger ? "noopener noreferrer" : undefined}
      onClick={() => {
        reachGoal(goal, { article });
        if (messenger) reachGoal(messenger, { article });
      }}
    >
      {children}
    </Link>
  );
}
