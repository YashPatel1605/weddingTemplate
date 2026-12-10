export type CelebrationEvent = {
  title: string;
  date: { label: string; iso: string };
  time: string;
  venue: string;
  mapUrl: `https://${string}`;
  image: `/celebrations/${string}.png`;
  fallbackImage: `/hero/${string}.png`;
  theme: "haldi" | "mehendi" | "sangeet" | "wedding";
};

export const CELEBRATIONS_TITLE = "Our Celebrations";
export const CELEBRATIONS_SUBTITLE = "Four occasions to gather, dance, and celebrate together.";
export const COUPLE_IMAGE = "/celebrations/couple.png";
export const COUPLE_IMAGE_ALT = "Illustration of Arjun and Kiara in their wedding attire";
export const CELEBRATION_MAP_LABEL = "View on Map";

// Sample schedule and city-level map links. Replace them with the confirmed event details.
const jaipur = "https://www.google.com/maps/search/?api=1&query=Jaipur%2C+Rajasthan";

export const events = [
  {
    title: "Haldi",
    date: { label: "Friday, 19 February 2027", iso: "2027-02-19" },
    time: "10:00 AM",
    venue: "The Garden Courtyard",
    mapUrl: jaipur,
    image: "/celebrations/haldi.png",
    fallbackImage: "/hero/trees-left.png",
    theme: "haldi",
  },
  {
    title: "Mehendi",
    date: { label: "Friday, 19 February 2027", iso: "2027-02-19" },
    time: "2:00 PM",
    venue: "The Garden Pavilion",
    mapUrl: jaipur,
    image: "/celebrations/mehendi.png",
    fallbackImage: "/hero/peacock-left.png",
    theme: "mehendi",
  },
  {
    title: "Sangeet",
    date: { label: "Friday, 19 February 2027", iso: "2027-02-19" },
    time: "7:00 PM",
    venue: "The Grand Ballroom",
    mapUrl: jaipur,
    image: "/celebrations/sangeet.png",
    fallbackImage: "/hero/elephant-right.png",
    theme: "sangeet",
  },
  {
    title: "Wedding",
    date: { label: "Saturday, 20 February 2027", iso: "2027-02-20" },
    time: "6:30 PM onwards",
    venue: "The Palace Courtyard",
    mapUrl: jaipur,
    image: "/celebrations/wedding.png",
    fallbackImage: "/hero/palace-back.png",
    theme: "wedding",
  },
] as const satisfies readonly CelebrationEvent[];
