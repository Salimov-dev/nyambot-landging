"use client";

import {
  ArrowDownOutlined,
  CaretRightOutlined,
  CloseOutlined,
  FullscreenOutlined,
  LeftOutlined,
  MutedOutlined,
  PauseOutlined,
  RightOutlined,
  SoundOutlined,
} from "@ant-design/icons";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { reachGoal } from "@/config/metrika";
import {
  getShortVideo,
  HOME_SHORTS,
  type ShortSelection,
} from "./shorts-section.config";
import styles from "./shorts-section.module.css";

const SWIPE_SLOP = 10;
const SWIPE_DISTANCE = 44;
const VIDEO_FADE = 260;
const COMPLETE_FRACTION = 0.9;

function watchedMost({ duration, played }: HTMLVideoElement) {
  if (!Number.isFinite(duration) || duration <= 0) return false;
  let watched = 0;
  for (let index = 0; index < played.length; index++) {
    watched += played.end(index) - played.start(index);
  }
  return watched >= duration * COMPLETE_FRACTION;
}

function wrap(index: number, count: number) {
  return (index + count) % count;
}

function clock(seconds: number) {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

let socialHighlightObserver: IntersectionObserver | undefined;

function openSocialLinks(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const section = document.getElementById("social");
  if (!section) return;

  event.preventDefault();
  if (window.location.hash !== event.currentTarget.hash) {
    window.history.pushState(null, "", event.currentTarget.hash);
  }
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const outline = section.querySelector<HTMLElement>("[data-social-highlight]");
  const group = outline?.parentElement ?? section;
  if (outline) {
    socialHighlightObserver?.disconnect();
    outline.getAnimations().forEach((animation) => animation.cancel());
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.95) return;
        observer.disconnect();
        outline.animate(
          reducedMotion
            ? [{ opacity: 1 }, { opacity: 1 }]
            : [
                { opacity: 0 },
                { opacity: 1, offset: 0.12 },
                { opacity: 1, offset: 0.62 },
                { opacity: 0 },
              ],
          { duration: 2600 },
        );
      },
      { threshold: 0.95 },
    );
    socialHighlightObserver = observer;
    observer.observe(group);
    window.setTimeout(() => observer.disconnect(), 6000);
  }
  section.focus({ preventScroll: true });
  group.scrollIntoView({
    block: "center",
    behavior: reducedMotion ? "auto" : "smooth",
  });
}

function isolateViewer(viewer: HTMLElement) {
  const isolated: HTMLElement[] = [];
  for (
    let node = viewer;
    node.parentElement && node !== document.body;
    node = node.parentElement
  ) {
    for (const sibling of node.parentElement.children) {
      if (
        sibling !== node &&
        sibling instanceof HTMLElement &&
        !sibling.inert
      ) {
        sibling.inert = true;
        isolated.push(sibling);
      }
    }
  }
  return () =>
    isolated.forEach((element) => {
      element.inert = false;
    });
}

type Swipe = { id: number; x: number; y: number; dragging: boolean };
type VolumeGraph = {
  context: AudioContext;
  gain: GainNode;
  sources: WeakMap<HTMLVideoElement, MediaElementAudioSourceNode>;
  connected?: MediaElementAudioSourceNode;
};

type ShortsSectionProps = { selection?: ShortSelection; page?: string };

export function ShortsSection({
  selection = HOME_SHORTS,
  page,
}: ShortsSectionProps) {
  const { t } = useTranslation("landing");
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [volume, setVolume] = useState(100);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const viewerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const volumeButtonRef = useRef<HTMLButtonElement>(null);
  const volumePressedWithMouse = useRef(false);
  const volumeGraph = useRef<VolumeGraph | null>(null);
  const startedVideos = useRef(new Set<string>());
  const completedVideos = useRef(new Set<string>());
  const wantsFullscreen = useRef(false);
  const restoreFullscreenFocus = useRef(false);
  const swipe = useRef<Swipe | null>(null);
  const suppressClickUntil = useRef(0);
  const videos = selection.map(getShortVideo);
  const count = videos.length;
  const lastOffset = Math.floor(count / 2);
  const selected = videos[active];

  useEffect(() => {
    if (leaving === null) return;
    const timer = window.setTimeout(() => setLeaving(null), VIDEO_FADE);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(
    () => () => {
      if (volumeGraph.current)
        void volumeGraph.current.context.close().catch(() => {});
    },
    [],
  );

  useEffect(() => {
    function pauseWhenHidden() {
      if (document.hidden) videoRef.current?.pause();
    }

    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () =>
      document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, []);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!expanded) {
      if (restoreFullscreenFocus.current) {
        restoreFullscreenFocus.current = false;
        fullscreenButtonRef.current?.focus({ preventScroll: true });
      }
      return;
    }
    if (!viewer) return;
    restoreFullscreenFocus.current = true;

    const restoreBackground = isolateViewer(viewer);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      restoreBackground();
      document.body.style.overflow = previousOverflow;
    };
  }, [expanded]);

  useEffect(() => {
    let native = false;
    function syncFullscreen() {
      if (
        document.fullscreenElement === viewerRef.current &&
        viewerRef.current
      ) {
        native = true;
        if (!wantsFullscreen.current)
          void document.exitFullscreen().catch(() => {});
      } else if (native) {
        native = false;
        wantsFullscreen.current = false;
        setExpanded(false);
      }
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  function openViewer() {
    const viewer = viewerRef.current;
    wantsFullscreen.current = true;
    setExpanded(true);
    if (viewer?.requestFullscreen && document.fullscreenEnabled) {
      void viewer.requestFullscreen().catch(() => {});
    }
  }

  function closeViewer() {
    wantsFullscreen.current = false;
    setExpanded(false);
    if (
      document.fullscreenElement === viewerRef.current &&
      document.fullscreenElement
    ) {
      void document.exitFullscreen().catch(() => {});
    }
  }

  function select(index: number) {
    const next = wrap(index, count);
    if (next === active) return;
    videoRef.current?.pause();
    if (volumeGraph.current?.connected) {
      volumeGraph.current.connected.disconnect();
      volumeGraph.current.connected = undefined;
    }
    setLeaving(ready ? active : null);
    setActive(next);
    setPlaying(false);
    setReady(false);
    setFailed(false);
    setTime(0);
    setDuration(0);
    setVolumeOpen(false);
  }

  function syncVolume(video: HTMLVideoElement, percent: number) {
    const level = percent / 100;
    video.muted = level === 0;
    if (!volumeGraph.current?.sources.has(video)) {
      video.volume = level;
      if (video.volume === level || typeof AudioContext === "undefined") return;
    }

    // Some mobile browsers reserve HTMLMediaElement.volume for the device.
    try {
      if (!volumeGraph.current) {
        const context = new AudioContext();
        const gain = context.createGain();
        gain.connect(context.destination);
        volumeGraph.current = { context, gain, sources: new WeakMap() };
      }
      const graph = volumeGraph.current;
      let source = graph.sources.get(video);
      if (!source) {
        source = graph.context.createMediaElementSource(video);
        graph.sources.set(video, source);
      }
      if (graph.connected !== source) {
        graph.connected?.disconnect();
        source.connect(graph.gain);
        graph.connected = source;
      }
      graph.gain.gain.setTargetAtTime(level, graph.context.currentTime, 0.018);
      if (graph.context.state !== "running")
        void graph.context.resume().catch(() => {});
    } catch {
      video.muted = level === 0;
    }
  }

  function togglePlayback() {
    const video = videoRef.current;
    if (!video || document.hidden) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    if (failed || !video.getAttribute("src")) {
      video.src = selected.src;
      setFailed(false);
    }
    syncVolume(video, volume);
    void video.play().catch((error: unknown) => {
      if (
        videoRef.current === video &&
        !(error instanceof DOMException && error.name === "AbortError")
      ) {
        setFailed(true);
      }
    });
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && volumeOpen) {
      event.preventDefault();
      setVolumeOpen(false);
      volumeButtonRef.current?.focus();
      return;
    }
    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      closeViewer();
      return;
    }
    if (event.key === "Tab" && expanded) {
      const focusable = Array.from(
        event.currentTarget.querySelectorAll<
          HTMLButtonElement | HTMLInputElement
        >("button:not(:disabled), input:not(:disabled)"),
      ).filter(
        (element) =>
          element.tabIndex >= 0 && element.getClientRects().length > 0,
      );
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
      return;
    }
    if (event.target instanceof HTMLInputElement) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      select(active + (event.key === "ArrowLeft" ? -1 : 1));
    }
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    swipe.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
    };
  }

  function moveSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (
      !start.dragging &&
      Math.abs(dx) > Math.max(SWIPE_SLOP, Math.abs(dy) * 1.25)
    ) {
      start.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "true";
    }
  }

  function resetSwipe(event: PointerEvent<HTMLDivElement>) {
    if (swipe.current?.id !== event.pointerId) return;
    swipe.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    if (!start || start.id !== event.pointerId) return;
    resetSwipe(event);
    if (!start.dragging) return;
    suppressClickUntil.current = performance.now() + 280;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) >= SWIPE_DISTANCE) select(active + (dx < 0 ? 1 : -1));
  }

  return (
    <section
      id="shorts"
      className={styles.section}
      aria-labelledby="shorts-heading"
    >
      <div className={styles.inner}>
        <h2 id="shorts-heading" className={styles.heading}>
          {t("shorts.title")}
        </h2>
        <div className={styles.slot}>
          <div
            ref={viewerRef}
            className={`${styles.viewer} ${expanded ? styles.expanded : ""}`}
            role={expanded ? "dialog" : "group"}
            aria-modal={expanded || undefined}
            aria-label={t("shorts.title")}
            aria-roledescription={expanded ? undefined : t("shorts.carousel")}
            onKeyDown={handleKey}
          >
            {expanded && (
              <button
                ref={closeButtonRef}
                className={`${styles.iconButton} ${styles.close}`}
                type="button"
                aria-label={t("shorts.close")}
                onClick={closeViewer}
              >
                <CloseOutlined aria-hidden="true" />
              </button>
            )}
            <div
              className={styles.viewport}
              onPointerDown={startSwipe}
              onPointerMove={moveSwipe}
              onPointerUp={endSwipe}
              onPointerCancel={resetSwipe}
              onLostPointerCapture={(event) => {
                if (event.target === event.currentTarget) resetSwipe(event);
              }}
              onClickCapture={(event) => {
                if (performance.now() < suppressClickUntil.current) {
                  event.preventDefault();
                  event.stopPropagation();
                }
              }}
            >
              {videos.map((video, index) => {
                const offset =
                  wrap(index - active + lastOffset, count) - lastOffset;
                const current = offset === 0;
                const hidden = Math.abs(offset) > 1;
                const title = t(video.title);
                return (
                  <div
                    key={video.id}
                    className={styles.card}
                    role="group"
                    aria-label={title}
                    aria-hidden={hidden || undefined}
                    data-offset={offset}
                    style={{ "--distance": offset } as CSSProperties}
                  >
                    {!hidden && (
                      <Image
                        className={styles.poster}
                        src={video.poster}
                        alt=""
                        width={720}
                        height={1280}
                        unoptimized
                        draggable={false}
                      />
                    )}
                    {(current || leaving === index) && (
                      <video
                        ref={current ? videoRef : undefined}
                        className={styles.video}
                        data-ready={current && ready}
                        playsInline
                        preload="none"
                        muted={volume === 0}
                        onLoadedData={
                          current ? () => setReady(true) : undefined
                        }
                        onLoadedMetadata={
                          current
                            ? (event) =>
                                setDuration(event.currentTarget.duration)
                            : undefined
                        }
                        onTimeUpdate={
                          current
                            ? (event) =>
                                setTime(event.currentTarget.currentTime)
                            : undefined
                        }
                        onPlay={
                          current
                            ? ({ currentTarget }) => {
                                if (document.hidden) {
                                  currentTarget.pause();
                                  return;
                                }
                                setPlaying(true);
                              }
                            : undefined
                        }
                        onPlaying={
                          current
                            ? () => {
                                if (startedVideos.current.has(video.id)) return;
                                startedVideos.current.add(video.id);
                                reachGoal("shorts_video_start", {
                                  video_id: video.id,
                                  ...(page ? { page } : {}),
                                });
                              }
                            : undefined
                        }
                        onPause={current ? () => setPlaying(false) : undefined}
                        onEnded={
                          current
                            ? ({ currentTarget }) => {
                                setPlaying(false);
                                if (
                                  !watchedMost(currentTarget) ||
                                  completedVideos.current.has(video.id)
                                ) {
                                  return;
                                }
                                completedVideos.current.add(video.id);
                                reachGoal("shorts_video_complete", {
                                  video_id: video.id,
                                  ...(page ? { page } : {}),
                                });
                              }
                            : undefined
                        }
                        onError={
                          current
                            ? () => {
                                setFailed(true);
                                setPlaying(false);
                                setReady(false);
                              }
                            : undefined
                        }
                      />
                    )}
                    <button
                      className={styles.cardButton}
                      type="button"
                      tabIndex={hidden ? -1 : undefined}
                      aria-label={t(
                        current
                          ? playing
                            ? "shorts.pause"
                            : "shorts.play"
                          : "shorts.select",
                        { title },
                      )}
                      onClick={current ? togglePlayback : () => select(index)}
                    >
                      {current && (
                        <span
                          className={styles.playMark}
                          data-playing={playing}
                          aria-hidden="true"
                        >
                          {playing ? <PauseOutlined /> : <CaretRightOutlined />}
                        </span>
                      )}
                    </button>
                    {current && !expanded && (
                      <button
                        ref={fullscreenButtonRef}
                        type="button"
                        className={`${styles.iconButton} ${styles.fullscreen}`}
                        onClick={openViewer}
                        aria-label={t("shorts.fullscreen")}
                      >
                        <FullscreenOutlined aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <div className={styles.bottom}>
              {duration > 0 && (
                <div className={styles.timeline}>
                  <div
                    className={styles.sound}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setVolumeOpen(true);
                    }}
                    onPointerLeave={(event) => {
                      if (
                        event.pointerType === "mouse" &&
                        !event.currentTarget.querySelector(":focus-visible")
                      )
                        setVolumeOpen(false);
                    }}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget))
                        setVolumeOpen(false);
                    }}
                  >
                    <button
                      ref={volumeButtonRef}
                      type="button"
                      className={styles.audioButton}
                      aria-expanded={volumeOpen}
                      aria-controls="shorts-volume"
                      aria-label={t("shorts.volume")}
                      onPointerDown={(event) => {
                        volumePressedWithMouse.current =
                          event.pointerType === "mouse";
                      }}
                      onClick={(event) => {
                        const mouseClick =
                          event.detail > 0 && volumePressedWithMouse.current;
                        setVolumeOpen((open) => mouseClick || !open);
                      }}
                    >
                      {volume === 0 ? (
                        <MutedOutlined aria-hidden="true" />
                      ) : (
                        <SoundOutlined aria-hidden="true" />
                      )}
                    </button>
                    {volumeOpen && (
                      <div id="shorts-volume" className={styles.volumePopover}>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={volume}
                          aria-label={t("shorts.volume")}
                          onChange={(event) => {
                            const level = Number(event.currentTarget.value);
                            setVolume(level);
                            if (videoRef.current)
                              syncVolume(videoRef.current, level);
                          }}
                        />
                        <span>{volume}%</span>
                      </div>
                    )}
                  </div>
                  <span>{clock(time)}</span>
                  <input
                    type="range"
                    min={0}
                    max={duration}
                    value={Math.min(duration, time)}
                    step={0.1}
                    aria-label={t("shorts.seek")}
                    onChange={(event) => {
                      const target = Number(event.currentTarget.value);
                      if (videoRef.current)
                        videoRef.current.currentTime = target;
                      setTime(target);
                    }}
                  />
                  <span>{clock(duration)}</span>
                </div>
              )}
              <div className={styles.navigation}>
                {count > 1 ? (
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label={t("shorts.previous")}
                    onClick={() => select(active - 1)}
                  >
                    <LeftOutlined aria-hidden="true" />
                  </button>
                ) : null}
                <div
                  aria-live="polite"
                  aria-atomic="true"
                  className={styles.caption}
                >
                  <span className={styles.captionTitle}>
                    {t(selected.title)}
                  </span>
                  {count > 1 ? (
                    <span className={styles.count}>
                      {active + 1} / {count}
                    </span>
                  ) : null}
                </div>
                {count > 1 ? (
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label={t("shorts.next")}
                    onClick={() => select(active + 1)}
                  >
                    <RightOutlined aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              {failed && (
                <p className={styles.error} role="status">
                  {t("shorts.playError")}
                </p>
              )}
            </div>
          </div>
        </div>
        <a
          className={styles.social}
          href={page ? "/#social" : "#social"}
          onClick={page ? undefined : openSocialLinks}
        >
          {t("shorts.moreVideos")}
          <ArrowDownOutlined aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
