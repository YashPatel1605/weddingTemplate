"use client";

import { motion, MotionConfig } from "motion/react";
import { useRef } from "react";
import styles from "./HeroControls.module.css";

export type OrientationAPI = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

type OpenCTAProps = {
  onOrientationGranted?: () => void;
};

export function OpenCTA({ onOrientationGranted }: OpenCTAProps) {
  const requested = useRef(false);

  function openInvitation() {
    const orientation = window.DeviceOrientationEvent as OrientationAPI | undefined;
    if (orientation?.requestPermission && !requested.current) {
      try {
        requested.current = true;
        void orientation.requestPermission().then((permission) => {
          if (permission === "granted") onOrientationGranted?.();
        }, () => { requested.current = false; });
      } catch {
        requested.current = false;
      }
    }

    const details = document.getElementById("details");
    if (!details) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = window.scrollY + details.getBoundingClientRect().top;
    details.focus({ preventScroll: true });
    window.scrollTo({ top, behavior: reduce ? "instant" : "smooth" });
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.button
        type="button"
        aria-controls="details"
        onClick={openInvitation}
        whileHover={{ scale: 1.035 }}
        whileTap={{ scale: 0.97 }}
        className="relative inline-flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7A1F2B] px-6 text-[16px] font-bold text-[#FBF4E8] ring-1 ring-[#C9A24B] ring-inset hover:bg-[#641722] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A1F2B]"
      >
        <span aria-hidden="true" className={`${styles.pulse} pointer-events-none absolute inset-0 hidden rounded-full border border-[#7A1F2B] motion-safe:block`} />
        Open Invitation
        <svg className="size-4 text-[#EAD197]" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 3v9m-4-4 4 4 4-4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.button>
    </MotionConfig>
  );
}
