"use client";

import { Children, useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { motion, useInView } from "motion/react";
import styles from "./Celebrations.module.css";

const headingRise = {
  initial: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function CelebrationIntro({ title, subtitle, children }: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const intro = useRef<HTMLDivElement>(null);
  const inView = useInView(intro, { once: true, amount: 0.12 });
  const visible = inView ? "visible" : "initial";

  return (
    <div ref={intro} className={styles.intro} data-in-view={inView}>
      <motion.h2 className={styles.introText} variants={headingRise} initial="initial"
        animate={visible} transition={{ duration: 0.6, ease: "easeOut" }}>
        {title}
      </motion.h2>
      <motion.p className={styles.introText} variants={headingRise} initial="initial"
        animate={visible} transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}>
        {subtitle}
      </motion.p>
      <div className={styles.couplePerspective}>
        <motion.div className={styles.coupleCard}
          initial={{ opacity: 0, rotateX: 50, y: 80 }}
          animate={inView ? { opacity: 1, rotateX: 0, y: 0 } : undefined}
          transition={{
            type: "spring", stiffness: 90, damping: 18, delay: 0.38,
            opacity: { duration: 0.45, delay: 0.38 },
          }}>
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function CelebrationSequence({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const isNear = useInView(viewport, { once: true, margin: "680px" });

  useEffect(() => {
    const stage = viewport.current;
    if (!isNear || !stage) return;

    let disposed = false;
    let media: ReturnType<typeof gsap.matchMedia> | undefined;

    // Keep ScrollTrigger off the initial route load and leave the server-rendered stack usable if it fails to load.
    void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = Array.from(stage.querySelectorAll<HTMLElement>("[data-celebration-card]"));
        const progress = stage.querySelector<HTMLElement>("[data-timeline-progress]");
        if (!cards.length || !progress) return;

        gsap.fromTo(progress, { scaleY: 0 }, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top center",
            end: "bottom center",
            scrub: true,
          },
        });

        const useSideSlide = window.matchMedia("(min-width: 760px)").matches;
        cards.forEach((card, index) => {
          gsap.fromTo(card, {
            autoAlpha: 0,
            x: useSideSlide ? (index % 2 === 0 ? -24 : 24) : 0,
            y: 30,
          }, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 82%",
              end: "top 57%",
              scrub: 0.5,
            },
          });
        });
      });
    }).catch(() => { media?.revert(); });

    return () => {
      disposed = true;
      media?.revert();
    };
  }, [isNear]);

  return (
    <div ref={viewport} className={styles.eventStage} data-celebration-stage>
      <div className={styles.timelineTrack} aria-hidden="true">
        <div className={styles.timelineProgress} data-timeline-progress />
      </div>
      {Children.map(children, (child, index) => (
        <div key={`celebration-${index}`} className={styles.timelineRow}
          data-side={index % 2 === 0 ? "left" : "right"}>
          {child}
        </div>
      ))}
    </div>
  );
}
