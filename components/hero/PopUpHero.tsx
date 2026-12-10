"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { OrientationAPI } from "./OpenCTA";
import PetalCanvas from "./PetalCanvas";
import { SoundToggle } from "./SoundToggle";
import styles from "./PopUpHero.module.css";

gsap.registerPlugin(useGSAP);

// Positions are measured from the top-left corner of the open book.
const paperPieces = [
  { id: "palace-back", size: [386, 326], x: 50, y: 26, width: 50, time: 1.22 },
  { id: "palace-mid", size: [319, 350], x: 50, y: 53, width: 27, time: 1.38 },
  { id: "trees-left", size: [331, 325], x: 21, y: 45, width: 26, time: 1.92 },
  { id: "trees-right", size: [352, 327], x: 79, y: 47, width: 25, time: 2.04 },
  { id: "elephant-left", size: [333, 286], x: 20, y: 70, width: 18, time: 2.50 },
  { id: "elephant-right", size: [319, 286], x: 80, y: 72, width: 17, time: 2.61 },
  { id: "peacock-left", size: [320, 288], x: 32, y: 86, width: 13, time: 3.04 },
  { id: "peacock-right", size: [339, 284], x: 68, y: 86, width: 13, time: 3.13 },
  { id: "couple", size: [309, 366], x: 50, y: 71, width: 17, time: 3.64 },
] as const;

function Lotus() {
  return (
    <svg viewBox="0 0 48 32" fill="none" aria-hidden="true">
      <path d="M24 27C11 26 4 21 3 13c9 0 17 5 21 14Zm0 0c13-1 20-6 21-14-9 0-17 5-21 14Zm0-1C14 17 17 9 24 3c7 6 10 14 0 23ZM17 30h14"
        stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PopUpHero() {
  const stage = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const orientationGranted = useRef(false);
  const orientationRequested = useRef(false);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");

  useGSAP(() => {
    const scene = stage.current;
    if (!scene) return;

    const reveal = gsap.timeline({
      paused: true,
      onComplete: () => setPhase("open"),
    });

    reveal
      .to(scene, {
        "--cover-angle": "-180deg", "--book-shift": "0%", "--book-left": "7%",
        "--book-width": "86%", "--book-ratio": 2.42, "--book-tilt": "53deg",
        "--book-turn": "0deg", "--book-lift": "0%", "--book-scale": 1,
        duration: 1.24, ease: "power2.inOut",
      }, 0)
      .to(scene, { "--cover-offset": "-6px", duration: 0.32, ease: "sine.inOut" }, 0.92)
      .to(scene, { "--sheet-angle": "-180deg", duration: 0.98, ease: "power2.inOut" }, 0.24)
      .to(scene, { "--left-edge": 1, duration: 0.32 }, 0.77)
      .to(scene, { "--light": 1, duration: 1.35, ease: "sine.inOut" }, 0.30);

    scene.querySelectorAll<HTMLElement>("[data-paper]").forEach((piece, index) => {
      const { time } = paperPieces[index];
      reveal
        .to(piece, { "--paper-opacity": 1, duration: 0.23, ease: "power1.out" }, time)
        .to(piece, { "--paper-angle": "-96deg", duration: 0.61, ease: "power3.out" }, time)
        .to(piece, { "--paper-angle": "-88deg", duration: 0.32, ease: "sine.inOut" }, time + 0.61);
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function finishIfReduced() {
      if (reducedMotion.matches && reveal.isActive()) reveal.progress(1);
    }

    timeline.current = reveal;
    reducedMotion.addEventListener("change", finishIfReduced);
    return () => {
      timeline.current = null;
      reducedMotion.removeEventListener("change", finishIfReduced);
    };
  }, { scope: stage });

  useEffect(() => {
    const scene = stage.current;
    if (!scene || phase !== "open") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const turn = gsap.quickTo(scene, "--camera-y", { duration: 0.6, ease: "power2.out" });
    const tilt = gsap.quickTo(scene, "--camera-x", { duration: 0.6, ease: "power2.out" });
    let neutral: { beta: number; gamma: number } | undefined;

    function aim(x: number, y: number) {
      if (reducedMotion.matches) return;
      turn(gsap.utils.clamp(-7, 7, x));
      tilt(gsap.utils.clamp(-4, 4, y));
    }

    function point(event: PointerEvent) {
      if (event.pointerType === "touch" && event.buttons === 0) return;
      const bounds = scene!.getBoundingClientRect();
      aim(((event.clientX - bounds.left) / bounds.width - 0.5) * 14,
        ((event.clientY - bounds.top) / bounds.height - 0.5) * -8);
    }

    function center() { aim(0, 0); }

    function orient(event: DeviceOrientationEvent) {
      if (!coarse.matches || event.beta === null || event.gamma === null) return;
      const orientation = window.DeviceOrientationEvent as OrientationAPI | undefined;
      if (orientation?.requestPermission && !orientationGranted.current) return;
      neutral ??= { beta: event.beta, gamma: event.gamma };
      aim((event.gamma - neutral.gamma) / 3, (neutral.beta - event.beta) / 3);
    }

    function resetTilt() {
      turn.tween.pause();
      tilt.tween.pause();
      scene!.style.removeProperty("--camera-y");
      scene!.style.removeProperty("--camera-x");
    }

    scene.addEventListener("pointermove", point, { passive: true });
    scene.addEventListener("pointerleave", center);
    scene.addEventListener("pointerup", center);
    scene.addEventListener("pointercancel", center);
    window.addEventListener("deviceorientation", orient);
    reducedMotion.addEventListener("change", resetTilt);
    return () => {
      resetTilt();
      turn.tween.kill();
      tilt.tween.kill();
      scene.removeEventListener("pointermove", point);
      scene.removeEventListener("pointerleave", center);
      scene.removeEventListener("pointerup", center);
      scene.removeEventListener("pointercancel", center);
      window.removeEventListener("deviceorientation", orient);
      reducedMotion.removeEventListener("change", resetTilt);
    };
  }, [phase]);

  function openBook() {
    const reveal = timeline.current;
    if (!reveal || phase === "opening" || reveal.isActive()) return;

    if (phase === "closed") window.dispatchEvent(new Event("wedding-invitation:open-book"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const orientation = window.DeviceOrientationEvent as OrientationAPI | undefined;
    if (orientation?.requestPermission && !orientationRequested.current && !reducedMotion) {
      orientationRequested.current = true;
      void orientation.requestPermission().then((permission) => {
        orientationGranted.current = permission === "granted";
      }).catch(() => { orientationRequested.current = false; });
    }

    setPhase("opening");
    if (reducedMotion) {
      reveal.totalProgress(0, true).progress(1, true);
      setPhase("open");
    } else {
      reveal.restart();
    }
  }

  function showDetails() {
    const details = document.getElementById("invitation");
    if (!details) return;
    details.focus({ preventScroll: true });
    details.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section className={styles.hero} aria-label="Wedding invitation">
      <div className={styles.frame} aria-hidden="true" />
      <div className={styles.content}>
        <header className={styles.masthead}>
          <div className={styles.crest}><Lotus /></div>
          <p className={styles.eyebrow}>Together with their families</p>
          <h1 className={styles.names}>Arjun <span>&amp;</span> Kiara</h1>
        </header>

        <div ref={stage} data-book-state={phase} className={styles.stage}>
          <div id="storybook" className={styles.camera}>
            <div className={styles.glow} />
            <div className={styles.book}>
              <div className={styles.rightBinding} />
              <div className={styles.leftBinding} />
              <div className={styles.rightPage} />
              <div className={styles.leftPage} />
              <div className={styles.pond} />
              <div className={styles.sheet} />
              <div className={styles.hinge}>
                <div className={styles.coverBack} />
                <div className={styles.coverFront}>
                  <Image src="/hero/book-base.png" alt="" width={352} height={243}
                    priority sizes="(max-width: 600px) 56vw, 420px" draggable={false} />
                  <div className={styles.coverSpine} aria-hidden="true" />
                  <div className={styles.coverSeal} aria-hidden="true">
                    <Lotus />
                    <span className={styles.coverLabel}>Wedding invitation</span>
                    <span className={styles.coverNames}>
                      <span>Arjun</span>
                      <span>&amp;</span>
                      <span>Kiara</span>
                    </span>
                    <span className={styles.coverDate}>20 February 2027</span>
                  </div>
                  {phase === "closed" && (
                    <button type="button" data-hero-interactive className={styles.coverTrigger}
                      aria-label="Open the wedding book" aria-controls="storybook"
                      onClick={() => { openBook(); action.current?.focus({ preventScroll: true }); }} />
                  )}
                </div>
              </div>

              {paperPieces.map(({ id, size: [width, height], x, y, width: span }) => (
                <div key={id} data-paper={id} className={styles.paperAnchor} style={{
                  "--piece-x": `${x}%`, "--piece-y": `${y}%`, "--piece-width": `${span}%`,
                } as CSSProperties}>
                  <div className={styles.contactShadow} />
                  <div className={styles.paper}>
                    <Image src={`/hero/${id}.png`} alt="" width={width} height={height}
                      loading="eager" sizes={`(max-width: 600px) ${span}vw, ${Math.ceil(span * 8.5)}px`}
                      draggable={false} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.actions} data-hero-interactive>
          <button ref={action} type="button" className={styles.primaryAction}
            aria-controls={phase === "open" ? "invitation" : "storybook"}
            aria-disabled={phase === "opening"}
            onClick={phase === "open" ? showDetails : openBook}>
            {phase === "open" ? "View wedding details" : phase === "opening" ? "Opening the book…" : "Open the book"}
            {phase !== "opening" && <span aria-hidden="true">↓</span>}
          </button>
          <button type="button" className={styles.replay} data-visible={phase !== "closed"}
            aria-disabled={phase !== "open"} onClick={() => { if (phase === "open") openBook(); }}>
            Replay opening
          </button>
        </div>
        <noscript>
          <style>{"[data-hero-interactive] { display: none !important; }"}</style>
          <a href="#invitation" className={styles.primaryAction}>View wedding details</a>
        </noscript>
      </div>

      {phase === "open" && <PetalCanvas />}
      <div data-hero-interactive><SoundToggle /></div>
    </section>
  );
}
