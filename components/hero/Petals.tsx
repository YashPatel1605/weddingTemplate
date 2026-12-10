"use client";

import { useEffect, useRef } from "react";

const colors = ["#F4C7CF", "#E89AA6", "#FFFFFF"] as const;
const stillPetals = [
  { x: 0.13, y: 0.23, size: 12, rotation: -0.55, color: colors[0], alpha: 0.85 },
  { x: 0.84, y: 0.18, size: 9, rotation: 0.65, color: colors[1], alpha: 0.8 },
  { x: 0.19, y: 0.74, size: 15, rotation: 1.15, color: colors[2], alpha: 0.95 },
  { x: 0.88, y: 0.68, size: 11, rotation: -1.2, color: colors[0], alpha: 0.9 },
];

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function createPetal(width: number, height: number) {
  return {
    x: randomBetween(0, width),
    y: randomBetween(0, height),
    size: randomBetween(8, 16),
    speedY: randomBetween(0.4, 1.1),
    swayAmp: randomBetween(10, 25),
    swayFreq: randomBetween(0.005, 0.012),
    phase: randomBetween(0, Math.PI * 2),
    rotation: randomBetween(0, Math.PI * 2),
    rotationSpeed: randomBetween(-0.02, 0.02),
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: randomBetween(0.7, 1),
  };
}

type PetalsProps = {
  className?: string;
  count?: number;
};

export default function Petals({
  className = "pointer-events-none fixed inset-0 z-10 block size-full",
  count,
}: PetalsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const shape = new Path2D();
    shape.moveTo(0, 0.5);
    shape.bezierCurveTo(-0.6, 0.12, -0.52, -0.5, -0.09, -0.5);
    shape.bezierCurveTo(0.46, -0.53, 0.52, 0.08, 0, 0.5);
    shape.closePath();

    let width = 0;
    let height = 0;
    let petals: ReturnType<typeof createPetal>[] = [];
    let frame: number | null = null;
    let previousTime: number | null = null;

    const paint = (
      x: number,
      y: number,
      petal: Pick<ReturnType<typeof createPetal>, "size" | "rotation" | "color" | "alpha">,
    ) => {
      context.save();
      context.translate(x, y);
      context.rotate(petal.rotation);
      context.scale(petal.size, petal.size);
      context.globalAlpha = petal.alpha;
      context.fillStyle = petal.color;
      context.fill(shape);
      context.restore();
    };

    const draw = (step: number) => {
      context.clearRect(0, 0, width, height);
      if (reducedMotion.matches) {
        for (const petal of stillPetals) {
          paint(petal.x * width, petal.y * height, petal);
        }
        return;
      }

      for (const petal of petals) {
        petal.y += petal.speedY * step;
        petal.rotation += petal.rotationSpeed * step;
        if (petal.y > height + petal.size) {
          petal.y = -petal.size;
          petal.x = randomBetween(0, width);
        }

        const sway = Math.sin(petal.y * petal.swayFreq + petal.phase) * petal.swayAmp;
        paint(petal.x + sway, petal.y, petal);
      }
    };

    function tick(now: number) {
      frame = null;
      if (document.visibilityState === "hidden" || reducedMotion.matches) return;

      // Falling and spinning speeds are expressed per 60 Hz frame.
      const step = previousTime === null ? 0 : Math.min((now - previousTime) * 0.06, 3);
      previousTime = now;
      draw(step);
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      previousTime = null;
    }

    function sync() {
      stop();
      if (document.visibilityState === "hidden") return;
      draw(0);
      if (!reducedMotion.matches) frame = requestAnimationFrame(tick);
    }

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      petals = Array.from(
        { length: count ?? (window.innerWidth < 768 ? 18 : 30) },
        () => createPetal(width, height),
      );
      sync();
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, [count]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
