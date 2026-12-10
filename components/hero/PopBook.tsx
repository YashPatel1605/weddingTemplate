"use client";

import { useLayoutEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

export type PopBookProps = {
  coverSrc: string;
  pageSrc: string;
  onOpen: () => void;
  reducedMotion: boolean;
};

const pageAngles = [-12, -25, -39, -53, -67, -81];
const openCoverAngle = -110;

export function PopBook({ coverSrc, pageSrc, onOpen, reducedMotion }: PopBookProps) {
  const stage = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpen);
  const hasOpened = useRef(false);

  useLayoutEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);

  useGSAP(() => {
    const bookNode = book.current;
    const coverNode = cover.current;
    if (!bookNode || !coverNode) return;
    const pages = bookNode.querySelectorAll<HTMLElement>("[data-book-page]");

    function finish() {
      if (hasOpened.current) return;
      hasOpened.current = true;
      onOpenRef.current();
    }

    const pageAngle = (index: number) => pageAngles[index];
    if (reducedMotion || hasOpened.current) {
      gsap.set(bookNode, { y: 0 });
      gsap.set(coverNode, { rotationX: openCoverAngle });
      gsap.set(pages, { rotationY: pageAngle });
      finish();
      return;
    }

    const float = gsap.fromTo(bookNode, { y: -6 }, {
      y: 6,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    gsap.timeline({ onComplete: finish })
      .addLabel("open", 1.2)
      .call(() => { float.kill(); }, [], "open")
      .to(bookNode, { y: 0, duration: 0.3, ease: "sine.out" }, "open")
      .to(coverNode, { rotationX: openCoverAngle, duration: 1.4, ease: "power3.inOut" }, "open")
      .to(pages, { rotationY: pageAngle, stagger: 0.08, duration: 0.6, ease: "power2.out" });
  }, { scope: stage, dependencies: [reducedMotion], revertOnUpdate: true });

  return (
    <div ref={stage} aria-hidden="true" className="w-full" style={{ perspective: 1400 }}>
      <div
        ref={book}
        className="relative aspect-[3/2] w-full"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute inset-0 rounded-sm bg-amber-100 shadow-md"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- These are caller-provided book textures. */}
          <img src={pageSrc} alt="" className="h-full w-full rounded-sm object-cover" draggable={false} />
          {pageAngles.map((angle, index) => (
            <div
              key={angle}
              data-book-page
              className="absolute inset-0 rounded-sm border border-amber-900/20 bg-amber-50 shadow-sm"
              style={{
                transformOrigin: "left center",
                transform: `translateZ(${index + 1}px) rotateY(${reducedMotion ? angle : 0}deg)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- The pages share the caller-provided texture. */}
              <img src={pageSrc} alt="" className="h-full w-full rounded-sm object-cover" draggable={false} />
            </div>
          ))}
        </div>
        <div
          ref={cover}
          className="absolute inset-0 rounded-sm bg-rose-950 shadow-lg"
          style={{
            transformOrigin: "center top",
            transform: `translateZ(8px) rotateX(${reducedMotion ? openCoverAngle : 0}deg)`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- The caller supplies the cover texture. */}
          <img src={coverSrc} alt="" className="h-full w-full rounded-sm object-cover" draggable={false} />
        </div>
      </div>
    </div>
  );
}
