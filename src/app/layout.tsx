import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "Mukul Gautam — Wedding Cinematographer & Broker Booking",
  description:
    "Mukul Gautam is a luxury wedding cinematographer. Watch curated wedding films, check live date availability, and place a booking hold pending your confirmation call.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans bg-[#0A0A0A] text-[#F5F5F5]">{children}</body>
    </html>
  );
}
