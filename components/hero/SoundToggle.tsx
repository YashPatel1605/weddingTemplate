"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./HeroControls.module.css";

export function SoundToggle() {
  const audio = useRef<HTMLAudioElement>(null);
  const attempt = useRef(0);
  const fadeFrame = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [showRetry, setShowRetry] = useState(false);

  const playSound = useCallback(async () => {
    const track = audio.current;
    if (!track || !track.paused) return;
    const currentAttempt = ++attempt.current;

    if (fadeFrame.current !== null) cancelAnimationFrame(fadeFrame.current);
    setShowRetry(false);
    try {
      if (track.error) track.load();
      track.volume = 0;
      track.muted = false;
      await track.play();
      if (attempt.current !== currentAttempt || track.paused) return;

      const fadeStarted = performance.now();
      const fadeIn = (now: number) => {
        if (attempt.current !== currentAttempt || track.paused) {
          fadeFrame.current = null;
          return;
        }

        track.volume = Math.min(0.2, (now - fadeStarted) / 1200 * 0.2);
        if (track.volume < 0.2) {
          fadeFrame.current = requestAnimationFrame(fadeIn);
        } else {
          fadeFrame.current = null;
        }
      };
      fadeFrame.current = requestAnimationFrame(fadeIn);
    } catch {
      if (attempt.current === currentAttempt) {
        track.muted = true;
        setPlaying(false);
        setShowRetry(true);
      }
    }
  }, []);

  useEffect(() => {
    const track = audio.current;
    const requestPlay = () => { void playSound(); };
    window.addEventListener("wedding-invitation:open-book", requestPlay);
    return () => {
      window.removeEventListener("wedding-invitation:open-book", requestPlay);
      attempt.current += 1;
      if (fadeFrame.current !== null) cancelAnimationFrame(fadeFrame.current);
      track?.pause();
    };
  }, [playSound]);

  function toggleSound() {
    const track = audio.current;
    if (!track) return;

    if (!track.paused) {
      attempt.current += 1;
      if (fadeFrame.current !== null) cancelAnimationFrame(fadeFrame.current);
      fadeFrame.current = null;
      track.pause();
      track.muted = true;
      return;
    }

    void playSound();
  }

  return (
    <div className="fixed right-[max(20px,env(safe-area-inset-right))] bottom-[max(20px,env(safe-area-inset-bottom))] z-20 flex items-center gap-2">
      <audio
        ref={audio}
        src="/audio/light-flute.wav"
        preload="none"
        muted
        loop
        onPlaying={() => { setPlaying(true); setShowRetry(false); }}
        onPause={() => setPlaying(false)}
        onError={(event) => {
          event.currentTarget.muted = true;
          setPlaying(false);
          setShowRetry(true);
        }}
      />
      {showRetry && (
        <span role="status" className="rounded-full bg-[#FBF4E8] px-2.5 py-1 text-xs font-semibold text-[#5A1E27]">
          Tap again
        </span>
      )}
      <button
        type="button"
        aria-label="Flute background music"
        aria-pressed={playing}
        title={playing ? "Pause flute music" : "Play flute music"}
        onClick={toggleSound}
        className="grid size-[44px] cursor-pointer place-items-center rounded-full bg-[#FBF4E8] text-[#7A1F2B] ring-1 ring-[#C9A24B] ring-inset hover:bg-[#F3E3CC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A1F2B]"
      >
        {playing ? (
          <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
            <span className={`${styles.bar} h-2 w-[3px] rounded-full bg-current`} />
            <span className={`${styles.bar} h-4 w-[3px] rounded-full bg-current`} />
            <span className={`${styles.bar} h-3 w-[3px] rounded-full bg-current`} />
          </span>
        ) : (
          <svg className="size-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M10 17V6l10-2v11M10 9l10-2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="7.5" cy="17.5" rx="2.5" ry="2" stroke="currentColor" strokeWidth="1.4" />
            <ellipse cx="17.5" cy="15.5" rx="2.5" ry="2" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        )}
      </button>
    </div>
  );
}
