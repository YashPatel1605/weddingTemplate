import Image from "next/image";
import { CELEBRATION_MAP_LABEL, type CelebrationEvent } from "@/content/celebrations";
import styles from "./Celebrations.module.css";

export function FloralCorners() {
  return (
    <div className={styles.floralCorners} aria-hidden="true">
      {["nw", "ne", "sw", "se"].map((corner) => (
        <svg key={corner} data-corner={corner} viewBox="0 0 112 108" fill="none">
          <path d="M9 7c14 14 29 33 58 67M18 14C29 24 44 32 87 27M11 17C17 35 19 52 12 79" stroke="#859165" strokeWidth="1.1" />
          <path d="M12 71c-11-7-13-19-10-25 9 3 15 11 10 25Zm4-19c-2-13 3-20 11-24 3 10-2 18-11 24Zm48 17c13 0 21 5 22 14-12 0-19-5-22-14Zm-9-9c-5-9-3-17 3-23 5 7 5 15-3 23Zm16-32c9-8 19-9 30-6-8 8-18 11-30 6Z" fill="#9ba081" opacity=".72" />
          <path d="M21 10C21 1 32-1 38 6 45 0 57 4 58 13c8 4 10 14 3 22-1 8-12 12-21 7-11 6-24 1-24-8-9-2-11-13-4-19Z" fill="#e5a1af" opacity=".6" />
          <path d="M24 19c0-8 11-12 17-6 5-6 12-2 14 5 6 5 4 14-4 15-5 8-17 8-20 1-7 0-13-9-7-15Z" fill="#eeb4be" opacity=".81" />
          <path d="M33 21c4-5 12-7 16-1 3 5-1 10-6 10-5 4-12-4-10-9Z" fill="#b45f77" opacity=".52" />
          <path d="M62 55c4-5 10-5 13-1 4-4 11-2 12 4 6 2 5 8 1 12-4 5-11 3-15 0-6 3-13-3-11-8-3-2-2-5 0-7Z" fill="#e3a0ad" opacity=".61" />
          <circle cx="76" cy="62" r="3" fill="#b86d80" opacity=".58" />
          <path d="M8 82c-2-6 5-10 10-6 4-2 8 1 7 6 3 2 1 7-3 9-3 4-9 2-10-1-5 0-7-5-4-8Z" fill="#ebb0bd" opacity=".73" />
        </svg>
      ))}
    </div>
  );
}

export function Lantern({ side }: { side: "left" | "right" }) {
  return (
    <svg className={styles.lantern} data-side={side} viewBox="0 0 36 101" fill="none" aria-hidden="true">
      <g stroke="#9a6a30" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 0v39m0 4v6m0 22v20m-3 4 3 5 3-5-3-5z" />
        <path d="M17 48c-2 9-10 9-12 19l-2 3h30l-2-3c-2-10-10-10-12-19z" fill="#efd29a" />
        <path d="M17 51c-1 7-7 11-7 19m9-19c1 7 7 11 7 19m-8-17v17M3 71h30v4H3z" />
        <path d="M8 76v5m5-5v8m10-8v8m5-8v5" />
      </g>
      <circle cx="18" cy="42" r="2.2" fill="#a7793e" />
    </svg>
  );
}

function Bauble() {
  return (
    <svg data-celebration-part="bauble" className={styles.bauble} viewBox="0 0 40 86" fill="none" aria-hidden="true">
      <g stroke="#9b6c31" strokeWidth="1.2" strokeLinecap="round">
        <path d="M20 0v29m0 34v17m-4-4 4 9 4-9" />
        <circle cx="20" cy="47" r="14" fill="#efd095" />
        <ellipse cx="20" cy="47" rx="7" ry="14" />
        <path d="M7 42h26M7 52h26m-15 9h4m-5-30h6" />
      </g>
    </svg>
  );
}

export default function CelebrationCard({ event, image, isFallback, step }: {
  event: CelebrationEvent;
  image: string;
  isFallback: boolean;
  step: number;
}) {
  return (
    <article className={styles.eventCard} data-celebration-card data-theme={event.theme}>
      <span className={styles.timelineMarker} aria-hidden="true">{String(step).padStart(2, "0")}</span>
      <Bauble />
      <FloralCorners />
      <div className={styles.eventArt} data-fallback={isFallback}>
        <div className={styles.eventArtImage} data-celebration-part="image">
          <Image src={image} alt="" width={640} height={420} sizes="(max-width: 380px) 75vw, 300px" fetchPriority="low" />
        </div>
      </div>
      <h3 data-celebration-part="title">{event.title}</h3>
      <div className={styles.divider} data-celebration-part="divider" aria-hidden="true">
        <svg width="18" height="16" viewBox="0 0 18 16" fill="none">
          <path d="M9 1 12 8 9 15 6 8zM1 8l4-2v4zm16 0-4 2V6z" fill="currentColor" />
        </svg>
      </div>
      <div className={styles.eventDetails}>
        <p data-celebration-part="date"><time dateTime={event.date.iso}>{event.date.label}</time></p>
        <p data-celebration-part="time">{event.time}</p>
        <p data-celebration-part="venue">{event.venue}</p>
      </div>
      <a className={styles.map} data-celebration-part="link"
        href={event.mapUrl} target="_blank" rel="noopener"
        aria-label={`${CELEBRATION_MAP_LABEL} for ${event.title} at ${event.venue} (opens in a new tab)`}>
        <svg viewBox="0 0 18 20" width="13" height="15" fill="none" aria-hidden="true">
          <path d="M15.5 8c0 4.4-6.5 10-6.5 10S2.5 12.4 2.5 8a6.5 6.5 0 1 1 13 0Z" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="9" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        {CELEBRATION_MAP_LABEL}
      </a>
    </article>
  );
}
