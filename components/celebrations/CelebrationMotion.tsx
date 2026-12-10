"use client";

import { useEffect, useRef, type ReactNode } from "react";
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
        if (!cards.length) return;

        // Account for the pin spacer when a direct link has already scrolled to a later section.
        const anchor = document.getElementById(window.location.hash.slice(1));
        const anchorBounds = anchor?.getBoundingClientRect();
        const keepAnchor = anchor && anchorBounds && anchorBounds.top < window.innerHeight &&
          anchorBounds.bottom > 0 && (stage.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING);

        stage.dataset.pinned = "true";
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "none" } });
        const duration = cards.length;
        let active = -1;

        // Every card gets a full viewport of scroll, including the time it remains fully visible.
        timeline.to({}, { duration }, 0);
        cards.forEach((card, index) => {
          const part = (name: string) => card.querySelector<HTMLElement>(`[data-celebration-part="${name}"]`);
          const bauble = part("bauble");
          const image = part("image");
          const title = part("title");
          const divider = part("divider");
          const details = [part("date"), part("time"), part("venue")];
          const link = part("link");

          gsap.set(card, { y: "-40vh", rotation: -4, autoAlpha: 0 });
          gsap.set(image, { scale: 0.92, opacity: 0 });
          gsap.set([title, ...details, link], { opacity: 0, y: 12 });
          gsap.set(link, { visibility: "hidden" });
          gsap.set(divider, { scaleX: 0 });

          timeline
            .to(card, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.27, ease: "power2.out" }, index)
            .to(bauble, { rotation: 8, duration: 0.10, ease: "sine.inOut" }, index)
            .to(bauble, { rotation: -8, duration: 0.12, ease: "sine.inOut" }, index + 0.10)
            .to(bauble, { rotation: 0, duration: 0.12, ease: "sine.out" }, index + 0.22)
            .to(image, { scale: 1, opacity: 1, duration: 0.20, ease: "power1.out" }, index + 0.13)
            .to(title, { opacity: 1, y: 0, duration: 0.13, ease: "power1.out" }, index + 0.29)
            .to(divider, { scaleX: 1, duration: 0.12 }, index + 0.39)
            .to(details, { opacity: 1, y: 0, duration: 0.11, stagger: 0.1 }, index + 0.46)
            .to(link, { autoAlpha: 1, y: 0, duration: 0.11 }, index + 0.77);

          if (index < duration - 1) {
            timeline.to(card, { y: "-30vh", autoAlpha: 0, duration: 0.22, ease: "power1.in" }, index + 1);
          }
        });

        function syncActive() {
          const next = Math.min(Math.floor(timeline.time()), duration - 1);
          if (next === active) return;
          active = next;
          cards.forEach((card, index) => { card.inert = index !== active; });
        }

        syncActive();
        ScrollTrigger.create({
          trigger: stage,
          start: "top top",
          end: () => `+=${stage.clientHeight * duration}`,
          pin: true,
          scrub: true,
          animation: timeline,
          onUpdate: syncActive,
          onRefresh: syncActive,
          onToggle: (trigger) => { stage.dataset.scrubbing = String(trigger.isActive); },
        });

        const anchorFrame = keepAnchor
          ? requestAnimationFrame(() => anchor.scrollIntoView({ behavior: "instant" }))
          : 0;

        return () => {
          cancelAnimationFrame(anchorFrame);
          delete stage.dataset.pinned;
          delete stage.dataset.scrubbing;
          cards.forEach((card) => { card.inert = false; });
        };
      });
    }).catch(() => { media?.revert(); });

    return () => {
      disposed = true;
      media?.revert();
    };
  }, [isNear]);

  return <div ref={viewport} className={styles.eventStage} data-celebration-stage>{children}</div>;
}
