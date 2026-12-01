"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ScrollDepthTracker } from "./scroll-depth-tracker";
import {
  trackPageClicks,
  trackPageSections,
  trackVisibleTime,
} from "./page-engagement";

export function PageAnalytics({ counterId }: { counterId: number }) {
  const page = usePathname();
  const previous = useRef<{ page: string; url: string } | null>(null);

  useEffect(() => {
    const url = window.location.href;
    // Первый просмотр отправляется вместе с инициализацией счётчика.
    if (previous.current && previous.current.page !== page) {
      window.ym?.(counterId, "hit", url, { referer: previous.current.url });
    }
    previous.current = { page, url };
    const stopTime = trackVisibleTime(page);
    const stopSections = trackPageSections(page);
    const stopClicks = trackPageClicks(page);

    return () => {
      stopTime();
      stopSections();
      stopClicks();
    };
  }, [counterId, page]);

  return <ScrollDepthTracker page={page} />;
}
