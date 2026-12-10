"use client";

import { useMotionValue, useSpring, type MotionValue } from "motion/react";
import { createContext, type PointerEvent, type ReactNode } from "react";

type StagePointer = {
  x: MotionValue<number>;
  y: MotionValue<number>;
};

export const PopStagePointer = createContext<StagePointer | null>(null);

const spring = { stiffness: 80, damping: 20 };

type PopStageProps = {
  children: ReactNode;
  className?: string;
};

export function PopStage({ children, className }: PopStageProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, spring);
  const y = useSpring(pointerY, spring);

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    pointerX.set(Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1)));
    pointerY.set(Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1)));
  }

  return (
    <PopStagePointer.Provider value={{ x, y }}>
      <div
        className={className}
        style={{ position: "relative", perspective: 1200, transformStyle: "preserve-3d" }}
        onPointerMove={movePointer}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
      >
        {children}
      </div>
    </PopStagePointer.Provider>
  );
}
