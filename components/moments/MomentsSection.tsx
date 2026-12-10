import { existsSync } from "node:fs";
import { join } from "node:path";
import { MOMENTS_SUBTITLE, MOMENTS_TITLE, moments } from "@/content/moments";
import MomentsCarousel, { type CarouselPhoto } from "./MomentsCarousel";

function hasAsset(src: string) {
  return existsSync(join(process.cwd(), "public", src.slice(1)));
}

function slideshowPhoto({ src, alt, fallback }: (typeof moments)[number]): CarouselPhoto {
  return hasAsset(src) ? { src, alt } : fallback;
}

export default function MomentsSection() {
  const frame = hasAsset("/moments/frame.png") ? "/moments/frame.png" : "/moments/frame.svg";
  const [first, ...rest] = moments;

  return <MomentsCarousel title={MOMENTS_TITLE} subtitle={MOMENTS_SUBTITLE} frame={frame}
    photos={[slideshowPhoto(first), ...rest.map(slideshowPhoto)]} />;
}
