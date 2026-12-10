"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import Petals from "../hero/Petals";
import styles from "./InvitationCard.module.css";

const arch = "M2 674V147C2 116 20 95 53 83C76 75 102 58 114 43C142 36 170 19 190 2C210 19 238 36 266 43C278 58 304 75 327 83C360 95 378 116 378 147V674Z";
const spring = { stiffness: 90, damping: 18 };
const tiltSpring = { stiffness: 70, damping: 20 };
const motionPreference = "(prefers-reduced-motion: reduce)";
const stagger = { visible: { transition: { staggerChildren: 0.12 } } };
const block = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.37 } },
  still: { opacity: 1, y: 0, transition: { duration: 0 } },
};

export type InvitationCardContent = {
  greeting: string;
  parents: string | readonly string[];
  groom: string;
  bride: string;
  address: string | readonly string[];
  dayLabel: string;
  date: string;
  dateTime?: string;
  time: string;
  venue: string;
  venueAddress: string;
  mapUrl: string;
};

export type InvitationCardProps = {
  content: InvitationCardContent;
  reducedMotion: boolean;
};

function subscribeToMotionPreference(notify: () => void) {
  const preference = window.matchMedia(motionPreference);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function Lotus() {
  return (
    <svg viewBox="0 0 38 24" fill="none" aria-hidden="true">
      <path d="M19 19C10 19 4 15 2 8c7 1 13 4 17 11Zm0 0c9 0 15-4 17-11-7 1-13 4-17 11Zm0 0C12 12 14 6 19 2c5 4 7 10 0 17ZM13 22h12"
        stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Lantern({ side }: { side: "left" | "right" }) {
  return (
    <svg className={`${styles.lantern} ${side === "left" ? styles.leftLantern : styles.rightLantern}`}
      viewBox="0 0 52 132" fill="none" aria-hidden="true">
      <g stroke="#a57535" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 0v49m-4 8h8m-4 35v24m-4 9 2-9h4l2 9-4 5z" />
        <path d="M24 61c-1 9-8 9-11 16-2 4-2 8-5 10h36c-3-2-3-6-5-10-3-7-10-7-11-16z" fill="#eacb8b" />
        <path d="M25 63c-1 9-8 13-8 24m10-24c1 9 8 13 8 24M26 65v22M8 87h36v5H8z" fill="#f3dab0" />
        <path d="M13 92v5m7-5v9m6-9v11m6-11v9m7-9v5" />
      </g>
      <g fill="#bc8b40">
        <circle cx="26" cy="53" r="3" /><circle cx="26" cy="109" r="2.5" />
        <circle cx="13" cy="98" r="1.7" /><circle cx="39" cy="98" r="1.7" />
        <circle cx="20" cy="102" r="1.7" /><circle cx="32" cy="102" r="1.7" />
      </g>
    </svg>
  );
}

function Corner({ side }: { side: "left" | "right" }) {
  return (
    <svg className={`${styles.corner} ${side === "left" ? styles.leftCorner : styles.rightCorner}`}
      viewBox="0 0 86 86" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 79c32-4 38-25 31-41-4-9-8-15-5-28M14 77c22 1 33-3 45-10 9-5 18-4 23-3M18 76C9 68 6 58 8 49c10 8 14 17 10 27ZM31 68c-8-3-13-11-13-18 10 5 14 10 13 18ZM39 58c2-11 10-18 17-19-4 11-9 17-17 19ZM40 72c9-8 18-9 24-5-9 6-17 7-24 5ZM34 34c-8-4-13-11-12-20 8 4 12 11 12 20Z" />
        <path d="M34 22c-4-7 0-15 6-19 1 10-1 15-6 19Zm0 0C42 21 48 15 50 8c-7 2-13 7-16 14Zm0 0c-9-2-13-7-14-14 6 3 12 8 14 14Z" />
      </g>
    </svg>
  );
}

export default function InvitationCard({ content, reducedMotion }: InvitationCardProps) {
  const { greeting, parents, groom, bride, address, dayLabel, date, dateTime, time, venue, venueAddress, mapUrl } = content;
  const frame = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const shine = useRef<HTMLDivElement>(null);
  const shineAnimation = useRef<Animation | null>(null);
  const id = useId();
  const clipId = `${id}-arch`;
  const namesId = `${id}-names`;
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(motionPreference).matches,
    () => false,
  );
  const reduceMotion = reducedMotion || prefersReducedMotion;
  const inView = useInView(frame, { amount: 0.1 });
  const [landed, setLanded] = useState(false);
  const attachFrame = useCallback((node: HTMLDivElement | null) => {
    frame.current = node;
    section.current = node?.closest("section") ?? node;
  }, []);
  const { scrollYProgress: entranceProgress } = useScroll({ target: frame, offset: ["start end", "end end"] });
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] });
  const revealTarget = useTransform(entranceProgress, [0, 0.67], [0, 1]);
  const reveal = useSpring(revealTarget, spring);
  const rise = useTransform(reveal, [0, 1], [120, 0]);
  const opacity = useTransform(reveal, [0, 0.85], [0, 1]);
  const entranceTilt = useTransform(reveal, [0, 1], [55, 0]);
  const tiltTarget = useTransform(scrollYProgress, [0, 1], [-4, 4]);
  const scrollTilt = useSpring(tiltTarget, tiltSpring);
  const shadowScale = useTransform(reveal, [0, 1], [0.58, 1]);
  const shadowOpacity = useTransform(reveal, [0, 1], [0, 0.36]);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useTransform([entranceTilt, pointerX], ([entry, hover]: number[]) => entry + hover);
  const rotateY = useTransform([scrollTilt, pointerY], ([scroll, hover]: number[]) => scroll + hover);

  const aim = useRef({ x: 0, y: 0, frame: 0 });

  useMotionValueEvent(reveal, "change", (progress) => {
    if (progress >= 0.985 && !landed) setLanded(true);
  });

  useEffect(() => {
    const target = aim.current;
    return () => {
      cancelAnimationFrame(target.frame);
      target.frame = 0;
      shineAnimation.current?.cancel();
    };
  }, []);

  useEffect(() => {
    if (inView && !reduceMotion) return;
    cancelAnimationFrame(aim.current.frame);
    Object.assign(aim.current, { x: 0, y: 0, frame: 0 });
    pointerX.set(0);
    pointerY.set(0);
    shineAnimation.current?.cancel();
  }, [inView, pointerX, pointerY, reduceMotion]);

  function aimAt(x: number, y: number) {
    if (reduceMotion) return;
    const target = aim.current;
    target.x = Math.max(-6, Math.min(6, x));
    target.y = Math.max(-6, Math.min(6, y));
    if (target.frame) return;

    function smoothTilt() {
      const deltaX = target.x - pointerX.get();
      const deltaY = target.y - pointerY.get();
      if (Math.abs(deltaX) + Math.abs(deltaY) < 0.025) {
        pointerX.set(target.x);
        pointerY.set(target.y);
        target.frame = 0;
        return;
      }
      pointerX.set(pointerX.get() + deltaX * 0.08);
      pointerY.set(pointerY.get() + deltaY * 0.08);
      target.frame = requestAnimationFrame(smoothTilt);
    }

    target.frame = requestAnimationFrame(smoothTilt);
  }

  function movePointer(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || event.pointerType === "touch" || !window.matchMedia("(hover: hover)").matches) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - left - width / 2) / (width / 2);
    const y = (event.clientY - top - height / 2) / (height / 2);
    aimAt(-y * 6, x * 6);
  }

  function sweep() {
    if (reduceMotion || !shine.current) return;
    shineAnimation.current?.cancel();
    const band = document.createElement("span");
    shine.current.replaceChildren(band);
    const animation = band.animate([
      { transform: "translateX(-105%)", opacity: 0 },
      { opacity: 1, offset: 0.23 },
      { opacity: 1, offset: 0.74 },
      { transform: "translateX(300%)", opacity: 0 },
    ], { duration: 900, easing: "ease-in-out" });
    shineAnimation.current = animation;

    function removeBand() {
      band.remove();
      if (shineAnimation.current === animation) shineAnimation.current = null;
    }

    animation.onfinish = removeBand;
    animation.oncancel = removeBand;
  }

  return (
    <div ref={attachFrame} className={styles.frame} data-in-view={inView} data-reduced-motion={reduceMotion}>
      <motion.div className={styles.shadow} aria-hidden="true"
        style={{ scale: reduceMotion ? 1 : shadowScale, opacity: reduceMotion ? 0.36 : shadowOpacity }} />

      <motion.article className={styles.card} aria-labelledby={namesId}
        style={{ rotateX: reduceMotion ? 0 : rotateX, rotateY: reduceMotion ? 0 : rotateY,
          y: reduceMotion ? 0 : rise, opacity: reduceMotion ? 1 : opacity }}
        onClick={sweep} onPointerMove={movePointer}
        onPointerLeave={() => aimAt(0, 0)} onPointerCancel={() => aimAt(0, 0)}>
        <svg className={styles.arch} viewBox="0 0 380 676" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <path d={arch} transform={`scale(${1 / 380} ${1 / 676})`} />
            </clipPath>
          </defs>
          <path d={arch} fill="#FFFDF8" stroke="#C9A24B" strokeWidth="2" />
          <path d={arch} transform="translate(9 10) scale(.953 .97)" fill="none" stroke="#C9A24B" strokeOpacity=".56" />
        </svg>

        {inView && !reduceMotion && <Petals count={10} className={styles.petals} />}
        <div ref={shine} className={styles.shine} style={{ clipPath: `url("#${clipId}")` }} aria-hidden="true" />

        <Lantern side="left" />
        <Lantern side="right" />
        <Corner side="left" />
        <Corner side="right" />

        <motion.div className={styles.content} initial={reduceMotion ? false : "hidden"}
          animate={reduceMotion ? "still" : landed ? "visible" : "hidden"} variants={stagger}>
          <motion.div className={`${styles.block} ${styles.crest}`} variants={block} aria-hidden="true">
            <svg viewBox="0 0 52 46">
              <path d="M26 1 49 23 26 45 3 23Z" fill="#f8edda" stroke="currentColor" strokeWidth=".75" />
              <path d="M26 5 45 23 26 41 7 23Z" fill="none" stroke="currentColor" strokeWidth=".55" />
              <text x="26" y="30" textAnchor="middle" fill="currentColor" fontSize="22">ॐ</text>
            </svg>
          </motion.div>
          <motion.p variants={block} className={`${styles.block} ${styles.greeting}`}>{greeting}</motion.p>
          <motion.p variants={block} className={`${styles.block} ${styles.parents}`}>
            {typeof parents === "string" ? parents : parents.join("\n")}
          </motion.p>
          <motion.h2 id={namesId} variants={block} className={`${styles.block} ${styles.names}`}>
            <span>{groom}</span>
            <span className={styles.union}><Lotus /><span>&amp;</span></span>
            <span>{bride}</span>
          </motion.h2>
          <motion.p variants={block} className={`${styles.block} ${styles.address}`}>
            {typeof address === "string" ? address : address.join("\n")}
          </motion.p>
          <motion.div variants={block} className={`${styles.block} ${styles.date}`}>
            <span className={styles.dayLabel}>{dayLabel}</span>
            <strong>{dateTime ? <time dateTime={dateTime}>{date}</time> : date}</strong>
            <p>{time}</p>
          </motion.div>
          <motion.p variants={block} className={`${styles.block} ${styles.venue}`}>
            <strong>{venue}</strong><br />{venueAddress}
          </motion.p>
          <motion.div variants={block} className={styles.block}>
            <a className={styles.map} href={mapUrl} target="_blank" rel="noopener"
              aria-label={`View on Map: ${venue}, ${venueAddress} (opens in a new tab)`}>
              <svg viewBox="0 0 18 20" width="13" height="15" fill="none" aria-hidden="true">
                <path d="M15.5 8c0 4.4-6.5 10-6.5 10S2.5 12.4 2.5 8a6.5 6.5 0 1 1 13 0Z" stroke="currentColor" strokeWidth="1.4" />
                <circle cx="9" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              View on Map
            </a>
          </motion.div>
        </motion.div>

      </motion.article>
    </div>
  );
}
