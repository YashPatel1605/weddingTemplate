"use client";

import { useEffect, useRef } from "react";
import styles from "./PopUpHero.module.css";

const colors = ["#F4C7CF", "#E89AA6", "#FFFFFF"];

function makePetal(width: number, height: number, index: number, spread = false) {
  return {
    x: Math.random() * width,
    y: spread ? Math.random() * height : -15,
    size: 3 + Math.random() * 6,
    speed: 16 + Math.random() * 25,
    phase: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 1.2,
    opacity: 0.7 + Math.random() * 0.3,
    color: colors[index % colors.length],
  };
}

export default function PetalCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    const context = node?.getContext("2d");
    if (!node || !context) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 640px), (pointer: coarse)");
    let petals: ReturnType<typeof makePetal>[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    const shape = new Path2D("M0 0 C-0.72 -0.16 -1 -0.87 -0.3 -1 C0.35 -1.14 0.76 -0.44 0 0Z");

    function resize() {
      const bounds = node!.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      node!.width = Math.round(width * ratio);
      node!.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      petals = Array.from({ length: mobile.matches ? 18 : 30 }, (_, i) => makePetal(width, height, i, true));
    }

    function draw(now: number) {
      if (document.visibilityState === "hidden" || reduce.matches) return;
      const delta = previous ? Math.min((now - previous) / 1000, 0.04) : 0;
      previous = now;
      elapsed += delta;
      context!.clearRect(0, 0, width, height);
      for (let index = 0; index < petals.length; index++) {
        const petal = petals[index];
        petal.y += petal.speed * delta;
        if (petal.y > height + 15) {
          petals[index] = makePetal(width, height, index);
          continue;
        }

        context!.save();
        context!.translate(petal.x + Math.sin(elapsed * 0.95 + petal.phase) * 16, petal.y);
        context!.rotate(petal.phase + elapsed * petal.spin);
        context!.scale(petal.size, petal.size);
        context!.fillStyle = petal.color;
        context!.globalAlpha = petal.opacity;
        context!.fill(shape);
        context!.restore();
      }
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (reduce.matches) {
        context!.clearRect(0, 0, width, height);
      } else if (!document.hidden) {
        frame = requestAnimationFrame(draw);
      }
    }

    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    sync();
    reduce.addEventListener("change", sync);
    mobile.addEventListener("change", resize);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduce.removeEventListener("change", sync);
      mobile.removeEventListener("change", resize);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <canvas ref={canvas} className={styles.petals} aria-hidden="true" />;
}
