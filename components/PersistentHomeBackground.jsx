"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const POSTER = "/video/begruntes-web-img.jpg";
const VIDEO_DESKTOP = "/video/begruntes-web-mute.mp4";
const AUDIO_SRC = "/video/web-refuge.mp3";
const MOBILE_MQ = "(max-width: 767px)";

/**
 * Home wallpaper flag:
 *   true  → looping MP4 wallpaper + separate MP3 audio button
 *   false → static poster image only (no sound button)
 */
const HOME_BG_VIDEO = true;

const VOLUME_FADE_MS = 1000;

function fadeAudioVolume(audio, from, to, durationMs, onDone) {
  if (!audio) {
    onDone?.();
    return () => {};
  }

  let cancelled = false;
  let frame = 0;
  const start = performance.now();

  const tick = (now) => {
    if (cancelled) return;
    const t = Math.min(1, (now - start) / durationMs);
    audio.volume = Math.max(0, Math.min(1, from + (to - from) * t));
    if (t < 1) {
      frame = requestAnimationFrame(tick);
    } else {
      onDone?.();
    }
  };

  frame = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
  };
}

/**
 * Full-viewport home wallpaper. Mounted in root layout so it stays put across
 * route changes; veiled on content pages. The sound button sits outside the
 * wallpaper stacking context so it stays above page content (hidden on
 * register pages via CSS).
 */
export function PersistentHomeBackground() {
  const audioRef = useRef(null);
  const mutedRef = useRef(true);
  const fadeCancelRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Fade the button in after mount so the first paint doesn't pop in.
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(MOBILE_MQ);
    const sync = () => setIsMobile(media.matches);
    sync();
    media.addEventListener("change", sync);
    const id = requestAnimationFrame(() => setMounted(true));
    return () => {
      cancelAnimationFrame(id);
      media.removeEventListener("change", sync);
    };
  }, []);
  const soundVisible = mounted && isHome;
  const showVideo = HOME_BG_VIDEO && mounted && !isMobile;

  useEffect(() => {
    return () => {
      fadeCancelRef.current?.();
    };
  }, []);

  function applySound(nextMuted) {
    const audio = audioRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);

    fadeCancelRef.current?.();
    fadeCancelRef.current = null;

    if (!audio) return;

    if (nextMuted) {
      fadeCancelRef.current = fadeAudioVolume(
        audio,
        audio.volume,
        0,
        VOLUME_FADE_MS,
        () => {
          audio.pause();
        },
      );
    } else {
      audio.volume = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          /* ignore if audio file not yet added or blocked */
        });
      }
      fadeCancelRef.current = fadeAudioVolume(audio, 0, 1, VOLUME_FADE_MS);
    }
  }

  function toggleSound(event) {
    event.stopPropagation();
    applySound(!mutedRef.current);
  }

  const label = muted ? "sound on" : "mute";

  return (
    <>
      <div className="home-bg-slot" aria-hidden="true">
        <div className="home-bg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="home-bg__poster" src={POSTER} alt="" />
          {showVideo ? (
            <video
              className="home-bg__media"
              autoPlay
              muted
              loop
              playsInline
              poster={POSTER}
            >
              <source src={VIDEO_DESKTOP} type="video/mp4" />
            </video>
          ) : null}
        </div>
        <div className="home-bg-slot__veil" />
      </div>

      {HOME_BG_VIDEO ? (
        <>
          <audio ref={audioRef} src={AUDIO_SRC} loop preload="none" />
          <button
            type="button"
            className={
              soundVisible
                ? "home-sound-toggle"
                : "home-sound-toggle home-sound-toggle--hidden"
            }
            tabIndex={soundVisible ? 0 : -1}
            aria-pressed={!muted}
            aria-label={muted ? "Turn sound on" : "Mute sound"}
            onClick={toggleSound}
          >
            {label}
          </button>
        </>
      ) : null}
    </>
  );
}
