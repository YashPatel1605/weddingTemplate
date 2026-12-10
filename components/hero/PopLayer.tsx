"use client";

import { motion, useMotionValue, useTransform } from "motion/react";
import { useContext, type CSSProperties, type ReactNode } from "react";
import { PopStagePointer } from "./PopStage";

type LayerGeometry = {
  depth: number;
  delay: number;
  className?: string;
  width: NonNullable<CSSProperties["width"]>;
  position: Pick<CSSProperties, "top" | "left">;
  parallax: number;
};

export type PopLayerProps = LayerGeometry & (
  | { src: string; alt: string; children?: never }
  | { src?: never; alt?: never; children: ReactNode }
);

const ease = [0.16, 1, 0.3, 1] as const;

export function PopLayer({
  src, alt, children, depth, delay, className, width, position, parallax,
}: PopLayerProps) {
  const pointer = useContext(PopStagePointer);
  const z = Math.max(-200, Math.min(100, depth));
  const distance = z * parallax;
  const x = useTransform(() => (pointer?.x.get() ?? 0) * distance);
  const y = useTransform(() => (pointer?.y.get() ?? 0) * distance);
  const opacity = useMotionValue(0);

  return (
    <motion.div
      className={className}
      style={{
        position: "absolute",
        transformStyle: "preserve-3d",
        top: position.top,
        left: position.left,
        width,
        x,
        y,
        z,
        opacity,
        filter: "blur(8px)",
      }}
      initial={{ z: -300, opacity: 0, filter: "blur(8px)" }}
      animate={{ z, opacity: 1, filter: "blur(0px)" }}
      transition={{ delay, duration: 1.6, ease }}
    >
      {src !== undefined ? (
        // eslint-disable-next-line @next/next/no-img-element -- The layer accepts a plain image URL.
        <img src={src} alt={alt} className="block h-auto w-full" draggable={false} />
      ) : children}
    </motion.div>
  );
}
