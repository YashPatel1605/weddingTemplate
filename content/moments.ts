export const MOMENTS_TITLE = "Painted Moments";
export const MOMENTS_SUBTITLE = "A glimpse from our album";

export type MomentPhoto = {
  src: `/moments/${string}.jpg`;
  alt: string;
  fallback: {
    src: `/hero/${string}.png`;
    alt: string;
    tint: string;
  };
};

// Replace the sample descriptions with accurate alt text for the supplied album photos.
export const moments = [
  {
    src: "/moments/1.jpg",
    alt: "Arjun and Kiara together in their wedding attire",
    fallback: { src: "/hero/couple.png", alt: "Painted portrait of Arjun and Kiara", tint: "#e9b7bf" },
  },
  {
    src: "/moments/2.jpg",
    alt: "Arjun and Kiara at the wedding venue",
    fallback: { src: "/hero/palace-back.png", alt: "Painted palace with a pink dome and carved arches", tint: "#e7bd9d" },
  },
  {
    src: "/moments/3.jpg",
    alt: "A moment from the wedding celebrations",
    fallback: { src: "/hero/elephant-right.png", alt: "Painted elephant in an embroidered ceremonial blanket", tint: "#e5c58e" },
  },
  {
    src: "/moments/4.jpg",
    alt: "A favorite detail from the wedding album",
    fallback: { src: "/hero/peacock-left.png", alt: "Painted peacock with a long green and gold tail", tint: "#a7c6b7" },
  },
] as const satisfies readonly MomentPhoto[];
