"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FILM } from "@/lib/film";

type NetInfo = { saveData?: boolean; effectiveType?: string };

function connection(): NetInfo | undefined {
  return (navigator as Navigator & { connection?: NetInfo }).connection;
}

function pickSource(): string {
  const conn = connection();
  const slow =
    conn?.saveData === true ||
    conn?.effectiveType === "2g" ||
    conn?.effectiveType === "3g" ||
    conn?.effectiveType === "slow-2g";
  return slow || window.innerWidth < 640 ? FILM.src480 : FILM.src720;
}

/** Autoplay is skipped when the visitor asks for less data. */
function autoplayAllowed(): boolean {
  const conn = connection();
  if (conn?.saveData === true) return false;
  if (conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g") return false;
  return true;
}

function whenIdle(fn: () => void): () => void {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(fn, { timeout: 2500 });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(fn, 1200);
  return () => window.clearTimeout(id);
}

/**
 * Autoplaying intro film, sound on by default. The player first tries to play
 * with sound. Browsers only allow that after the visitor has interacted with
 * the site. If it is blocked, the film starts muted with captions on, and the
 * first click, tap or key press anywhere on the page turns the sound on. The
 * "Sound on" button restarts the film from the start with audio.
 *
 * Cost control: nothing is requested until the page has loaded and the browser
 * is idle, and the box is near the screen. The video pauses off screen and
 * when the tab is hidden. With Save-Data or a 2G link it never autoplays; the
 * visitor presses play instead. With reduced motion it still starts (the owner
 * chose this) but plays once and stops, instead of looping, and has controls.
 * Captions show by default, so they are visible while it is muted.
 */
export function FilmPlayer() {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [auto, setAuto] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(true);
  const pausedByUs = useRef(false);

  // Mount the video only when the page is idle and the box is near the screen.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || !autoplayAllowed()) return;
    let near = false;
    let idle = false;
    let done = false;
    const tryStart = () => {
      if (done || !near || !idle) return;
      done = true;
      setLoop(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      setAuto(true);
      setSrc(pickSource());
    };
    const io = new IntersectionObserver(
      (entries) => {
        near = entries.some((e) => e.isIntersecting);
        tryStart();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(box);
    const onReady = () => whenIdle(() => {
      idle = true;
      tryStart();
    });
    let cancelIdle = () => {};
    const onLoad = () => {
      cancelIdle = onReady();
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      io.disconnect();
      cancelIdle();
    };
  }, []);

  // Pause off screen and in background tabs; resume only what we paused.
  useEffect(() => {
    const box = boxRef.current;
    const video = videoRef.current;
    if (!box || !video || !src) return;
    let visible = true;
    const sync = () => {
      if (visible && !document.hidden) {
        if (pausedByUs.current) {
          pausedByUs.current = false;
          void video.play().catch(() => {});
        }
      } else if (!video.paused) {
        pausedByUs.current = true;
        video.pause();
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        sync();
      },
      { threshold: 0.25 },
    );
    io.observe(box);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [src]);

  // Try sound first. If the browser blocks it, play muted and unmute on the
  // visitor's first interaction.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || !auto) return;
    let cleanup = () => {};
    let closed = false;
    video.muted = false;
    video.play().then(
      () => setMuted(false),
      () => {
        video.muted = true;
        setMuted(true);
        void video.play().catch(() => {});
        const unmute = () => {
          // Browsers only allow sound after a real tap, click or key press.
          // A scroll swipe or an Escape key does not count, so wait for the next one.
          const activation = (navigator as Navigator & { userActivation?: { isActive: boolean } })
            .userActivation;
          if (closed || !video.muted || (activation && !activation.isActive)) return;
          video.muted = false;
          setMuted(false);
          window.setTimeout(() => {
            if (closed) return;
            if (video.paused && !pausedByUs.current) {
              // The browser refused the sound and paused the film: go back to muted.
              video.muted = true;
              setMuted(true);
              void video.play().catch(() => {});
            } else {
              cleanup();
            }
          }, 250);
        };
        const events = ["pointerup", "keydown", "touchend"] as const;
        for (const ev of events) window.addEventListener(ev, unmute, { passive: true });
        cleanup = () => {
          closed = true;
          for (const ev of events) window.removeEventListener(ev, unmute);
        };
      },
    );
    return () => cleanup();
  }, [src, auto]);

  const playManually = useCallback(() => {
    // Click path (Save-Data or a 2G link): start with sound.
    flushSync(() => {
      setAuto(false);
      setMuted(false);
      setSrc(pickSource());
    });
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.focus();
    void video.play().catch(() => {});
  }, []);

  const soundOn = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.currentTime = 0;
    setMuted(false);
    void video.play().catch(() => {});
  }, []);

  return (
    <div
      ref={boxRef}
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: "16 / 9", background: "var(--surface, #000)" }}
    >
      <Image
        src={FILM.poster}
        alt=""
        width={FILM.posterWidth}
        height={FILM.posterHeight}
        sizes="(min-width: 768px) 720px, 100vw"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {src ? (
        <>
          <video
            key={src}
            ref={videoRef}
            className="absolute inset-0 h-full w-full"
            controls
            playsInline
            loop={auto && loop}
            preload="auto"
            aria-label={FILM.title}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          >
            <source src={src} type="video/mp4" />
            <track kind="captions" srcLang="en" label="English" src={FILM.captions} default />
          </video>
          {muted && (
            <button
              type="button"
              onClick={soundOn}
              className="font-mono-meta absolute right-3 top-3 flex items-center gap-2 px-3 py-2 text-[12px] uppercase tracking-[0.08em]"
              style={{
                background: "#0b2a4a",
                color: "#7fe3ff",
                border: "1px solid rgba(127,227,255,0.6)",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z" />
              </svg>
              Sound on
            </button>
          )}
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={playManually}
            aria-label="Play the 30 second intro film with sound"
            className="absolute inset-0 flex items-center justify-center bg-transparent"
            style={{ paddingLeft: "57%", outlineOffset: "-4px" }}
          >
            <span
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full"
              style={{
                background: "#0b2a4a",
                color: "#7fe3ff",
                border: "1px solid rgba(127,227,255,0.6)",
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        </>
      )}
    </div>
  );
}
