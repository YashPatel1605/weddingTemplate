import type { InvitationCardContent } from "@/components/invitation/InvitationCard";

// Sample details. Replace the date, address, venue, and map pin before sharing.
export const invitation = {
  greeting: "With blessings and joy",
  parents: ["With the blessings of our parents", "and the love of our families"],
  groom: "Arjun",
  bride: "Kiara",
  address: ["Family residence", "Jaipur, Rajasthan"],
  dayLabel: "Saturday",
  date: "20 February 2027",
  dateTime: "2027-02-20",
  time: "6:30 PM onwards",
  venue: "Wedding venue",
  venueAddress: "Jaipur, Rajasthan, India",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Jaipur%2C+Rajasthan",
} satisfies InvitationCardContent;
