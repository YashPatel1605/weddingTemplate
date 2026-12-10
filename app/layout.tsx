import type { Metadata } from "next";
import { Cormorant_Garamond, Great_Vibes } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const body = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-invitation",
});

const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-names",
});

export const metadata: Metadata = {
  title: "Arjun & Kiara | Wedding Invitation",
  description: "An invitation to celebrate the wedding of Arjun and Kiara.",
  icons: { icon: "/wedding-icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${script.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
