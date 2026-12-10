"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import styles from "./MomentsCarousel.module.css";

export type CarouselPhoto = {
  src: string;
  alt: string;
  tint?: string;
};

type MomentsCarouselProps = {
  title: string;
  subtitle: string;
  frame: string;
  photos: readonly [CarouselPhoto, ...CarouselPhoto[]];
};

const photoSize = {
  width: 960,
  height: 1200,
  sizes: "(max-width: 536px) calc(78vw - 44px), 375px",
};

const blur = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 5'%3E%3Cpath fill='%23f0d8d6' d='M0 0h4v5H0z'/%3E%3C/svg%3E";
const frameBlur = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 57'%3E%3Cpath fill='none' stroke='%23d397a8' stroke-width='2' d='M3 18a21 16 0 0 1 42 0v32H3z'/%3E%3C/svg%3E";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const headingVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

function subscribeToMotionPreference(notify: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function LeafDivider() {
  return (
    <svg className={styles.divider} width="160" height="22" viewBox="0 0 160 22" fill="none" aria-hidden="true">
      <path d="M0 11h30m100 0h30M31 12c23-2 37 5 49 0 12 5 26-2 49 0" stroke="currentColor" strokeWidth="1" />
      <g fill="currentColor">
        <path d="M59 12c-4-7-10-7-15-6 3 6 8 8 15 6Zm9 1c-1-7-6-10-11-10 0 5 4 9 11 10Zm-17 0c-2 5-7 7-13 6 4-5 8-7 13-6Zm17 1c-3 5-9 7-15 5 5-5 10-6 15-5ZM80 5l4 6-4 6-4-6z" />
        <path d="M59 12c-4-7-10-7-15-6 3 6 8 8 15 6Zm9 1c-1-7-6-10-11-10 0 5 4 9 11 10Zm-17 0c-2 5-7 7-13 6 4-5 8-7 13-6Zm17 1c-3 5-9 7-15 5 5-5 10-6 15-5Z" transform="translate(160) scale(-1 1)" />
      </g>
    </svg>
  );
}

function Pendant() {
  return (
    <svg className={styles.pendant} width="38" height="62" viewBox="0 0 38 62" fill="none" aria-hidden="true">
      <g stroke="#92612d" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 0v15m0 22v20m-4-4 4 8 4-8-4-7z" />
        <circle cx="19" cy="26" r="10" fill="#edca88" />
        <ellipse cx="19" cy="26" rx="4.8" ry="10" />
        <path d="M9.5 24h19m-18 5h17m-11 19h5m-7-34h9" />
      </g>
      <circle cx="19" cy="40" r="2.3" fill="#bb8741" />
    </svg>
  );
}

function PhotoSlide({ photo, index, total, reduced, onShow }: {
  photo: CarouselPhoto;
  index: number;
  total: number;
  reduced: boolean;
  onShow: (index: number) => void;
}) {
  useEffect(() => { onShow(index); }, [index, onShow]);

  return (
    <motion.div className={styles.slide} data-moment-slide={index + 1} data-fallback={Boolean(photo.tint)}
      role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${total}`}
      style={photo.tint ? { background: `radial-gradient(ellipse at 50% 58%, #fff7e8 9%, ${photo.tint} 100%)` } : undefined}
      initial={reduced ? false : { opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduced ? { duration: 0 } : { duration: 0.45, ease: "easeOut" }}
      exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.35, ease: "easeIn" } }}>
      <Image src={photo.src} alt={photo.alt} {...photoSize} placeholder="blur" blurDataURL={blur} draggable={false} />
    </motion.div>
  );
}

export default function MomentsCarousel({ title, subtitle, frame, photos }: MomentsCarouselProps) {
  const root = useRef<HTMLElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const inView = useInView(root, { once: true, amount: 0.12 });
  const shouldPreload = useInView(root, { once: true, margin: "240px" });
  const reduced = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
  const [selected, setSelected] = useState(0);
  const [shown, setShown] = useState(0);
  const total = photos.length;
  const photo = photos[selected];
  const next = photos[(selected + 1) % total];

  function step(direction: number) {
    setSelected((index) => (index + direction + total) % total);
  }

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function cancelSwipe(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.id === event.pointerId) gesture.current = null;
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1);
  }

  const headingState = reduced || inView ? "visible" : "hidden";
  const caption = reduced ? selected : shown;

  return (
    <section id="moments" ref={root} className={styles.section} tabIndex={0}
      aria-roledescription="carousel" aria-label="Painted moments" onKeyDown={handleKey} data-in-view={inView}>
      {shouldPreload && total > 1 &&
        <Image src={next.src} alt="" {...photoSize} priority aria-hidden="true" className={styles.preload} />}

      <div className={styles.heading}>
        <motion.h2 className={styles.introText} variants={headingVariants} initial="hidden" animate={headingState}
          transition={{ duration: reduced ? 0 : 0.55, ease: "easeOut" }}>{title}</motion.h2>
        <motion.p className={styles.introText} variants={headingVariants} initial="hidden" animate={headingState}
          transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : 0.15, ease: "easeOut" }}>{subtitle}</motion.p>
        <LeafDivider />
      </div>

      <div className={styles.perspective}>
        <motion.div className={styles.frame}
          initial={{ opacity: 0, y: 30, rotateX: 8 }}
          animate={reduced || inView ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
          transition={reduced ? { duration: 0 } : {
            type: "spring", stiffness: 80, damping: 18, delay: 0.2,
            opacity: { duration: 0.45, delay: 0.2 },
          }}>
          <div className={styles.window} data-moments-window
            onPointerDown={startSwipe}
            onPointerUp={endSwipe}
            onPointerCancel={cancelSwipe}
            onLostPointerCapture={cancelSwipe}>
            {reduced
              ? <PhotoSlide key={selected} photo={photo} index={selected} total={total} reduced onShow={setShown} />
              : (
                <AnimatePresence mode="wait" initial={false}>
                  <PhotoSlide key={selected} photo={photo} index={selected} total={total} reduced={false} onShow={setShown} />
                </AnimatePresence>
              )}
          </div>

          <Image className={styles.frameArt} src={frame} alt="" width={480} height={570}
            sizes="(max-width: 536px) calc(100vw - 56px), 480px" draggable={false}
            placeholder="blur" blurDataURL={frameBlur} />
          <Pendant />

          <button type="button" className={`${styles.arrow} ${styles.previous}`} aria-label="Previous photo" onClick={() => step(-1)}>
            <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M12.5 4.5 7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label="Next photo" onClick={() => step(1)}>
            <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </motion.div>
      </div>

      <div className={styles.dots}>
        {photos.map(({ src }, index) => (
          <button key={src} type="button" aria-label={`Go to photo ${index + 1}`}
            aria-current={index === caption ? "true" : undefined} onClick={() => setSelected(index)} />
        ))}
      </div>

      <p className={styles.caption} aria-live="polite" aria-atomic="true">
        <span className="sr-only">Photo {caption + 1} of {total}. </span>
        {photos[caption].alt}
      </p>
    </section>
  );
}
