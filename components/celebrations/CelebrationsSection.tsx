import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import coupleFallback from "@/public/hero/couple.png";
import {
  CELEBRATIONS_SUBTITLE, CELEBRATIONS_TITLE, COUPLE_IMAGE, COUPLE_IMAGE_ALT, events,
} from "@/content/celebrations";
import CelebrationCard, { FloralCorners, Lantern } from "./CelebrationCard";
import { CelebrationIntro, CelebrationSequence } from "./CelebrationMotion";
import styles from "./Celebrations.module.css";

const couplePlaceholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 6 5'%3E%3Cpath fill='%23f5e1dc' d='M0 0h6v5H0z'/%3E%3C/svg%3E";

function hasImage(image: string) {
  return existsSync(join(process.cwd(), "public", image.slice(1)));
}

export default function CelebrationsSection() {
  const hasCouple = hasImage(COUPLE_IMAGE);

  return (
    <section id="celebrations" className={styles.section} aria-label="Wedding celebrations">
      <CelebrationIntro title={CELEBRATIONS_TITLE} subtitle={CELEBRATIONS_SUBTITLE}>
        <FloralCorners />
        <Lantern side="left" />
        <Lantern side="right" />
        <div className={styles.coupleArt} data-fallback={!hasCouple}>
          <Image src={hasCouple ? COUPLE_IMAGE : coupleFallback} alt={COUPLE_IMAGE_ALT} width={600} height={500}
            sizes="(max-width: 600px) 74vw, 460px" fetchPriority="low"
            placeholder="blur" blurDataURL={couplePlaceholder} />
        </div>
      </CelebrationIntro>

      <CelebrationSequence>
        {events.map((event, index) => {
          const hasArtwork = hasImage(event.image);
          return <CelebrationCard key={event.theme} event={event}
            image={hasArtwork ? event.image : event.fallbackImage} isFallback={!hasArtwork}
            step={index + 1} />;
        })}
      </CelebrationSequence>
    </section>
  );
}
