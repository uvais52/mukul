import type { Booking, PortfolioFilm } from "@/types/studio";

export const NAV_LINKS = [
  { label: "Films", target: "works-section" },
  { label: "Availability", target: "booking-section" },
  { label: "Process", target: "process-section" },
  { label: "Packages", target: "packages-section" },
] as const;

export const HERO_COPY = {
  eyebrow: "Wedding Cinematographer • Film Director",
  leftLines: ["Mukul", "Gautam"] as const,
  roleTag: "Royal & Destination Wedding Cinema",
  rightTop: "Wedding",
  rightPrefix: "in (",
  marqueeWord: "cinema",
  rightSuffix: ")",
  captions: [
    "4K anamorphic films, drone aerials & same-day edits. Check live dates and hold your shoot pending Mukul's confirmation call.",
    "Check real-time availability, answer a quick brief, and hold your date pending Mukul's confirmation call.",
    "2026 & 2027 bookings open",
  ],
} as const;

export const PRESETS_COPY = {
  headlineLines: ["Crafted by", "Mukul Gautam,", "Cinematographer"] as const,
  leftSub: "Anamorphic storytelling, drone aerials & editorial sound design.",
  rightSub:
    "4K anamorphic wedding storytelling, aerial drone cinema & editorial sound design. Watch signature films below or reserve a shoot date.",
  cta: "Explore Films",
} as const;

export const WEDDING_IMAGES = [
  "https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/169198/pexels-photo-169198.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/3014856/pexels-photo-3014856.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/2959192/pexels-photo-2959192.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1043902/pexels-photo-1043902.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1730877/pexels-photo-1730877.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/265722/pexels-photo-265722.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/35982/pexels-photo-35982.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1128782/pexels-photo-1128782.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/2253842/pexels-photo-2253842.jpeg?auto=compress&cs=tinysrgb&w=600",
];

export interface ArtworkSpec {
  mode: "editorial-genomics" | "cobalt-oki" | "fullbleed-photo";
  title: string;
  subtitle: string;
  bg: string;
  accent: string;
  imageIndex: number;
}

export const DEFAULT_ARTWORKS: ArtworkSpec[] = [
  { mode: "editorial-genomics", title: "udaipur palace", subtitle: "royal wedding.", bg: "#F4F2EC", accent: "#111111", imageIndex: 2 },
  { mode: "cobalt-oki", title: "FILM", subtitle: "REEL 01", bg: "#18181B", accent: "#FFFFFF", imageIndex: 4 },
  { mode: "fullbleed-photo", title: "VOWS", subtitle: "", bg: "#D6D3CD", accent: "#FFFFFF", imageIndex: 1 },
  { mode: "fullbleed-photo", title: "", subtitle: "", bg: "#27272A", accent: "#FFFFFF", imageIndex: 0 },
  { mode: "fullbleed-photo", title: "CINEMA", subtitle: "", bg: "#EAE7DF", accent: "#FFFFFF", imageIndex: 6 },
  { mode: "fullbleed-photo", title: "", subtitle: "", bg: "#1F2937", accent: "#FFFFFF", imageIndex: 10 },
  { mode: "fullbleed-photo", title: "", subtitle: "", bg: "#FDE68A", accent: "#0A0A0A", imageIndex: 7 },
  { mode: "fullbleed-photo", title: "", subtitle: "", bg: "#111827", accent: "#FFFFFF", imageIndex: 9 },
  { mode: "cobalt-oki", title: "4K", subtitle: "RAW", bg: "#0F172A", accent: "#FFFFFF", imageIndex: 8 },
  { mode: "fullbleed-photo", title: "", subtitle: "", bg: "#3F3F46", accent: "#FFFFFF", imageIndex: 3 },
  { mode: "fullbleed-photo", title: "", subtitle: "", bg: "#EFECE6", accent: "#18181B", imageIndex: 11 },
  { mode: "fullbleed-photo", title: "", subtitle: "", bg: "#E4E4E7", accent: "#111111", imageIndex: 5 },
];

export const INITIAL_PORTFOLIO: PortfolioFilm[] = [
  {
    id: "film-1",
    couple: "Aarav & Meera",
    location: "Udaipur, Rajasthan",
    venue: "Taj Lake Palace",
    year: "2026",
    category: "Destination",
    duration: "06:42",
    views: "18.4K",
    cover: WEDDING_IMAGES[2],
    description:
      "A three-day royal celebration captured on anamorphic lenses with aerial lake vistas and live sitar score.",
    tags: ["3-Day Shoot", "Drone Aerials", "4K Anamorphic"],
  },
  {
    id: "film-2",
    couple: "Kabir & Ananya",
    location: "Goa, India",
    venue: "W Goa Cliffside",
    year: "2026",
    category: "Beach & Intimate",
    duration: "05:18",
    views: "12.1K",
    cover: WEDDING_IMAGES[1],
    description:
      "Golden-hour vows over the Arabian Sea followed by a high-energy lantern sangeet under the stars.",
    tags: ["Sunset Vows", "Same-Day Edit", "Sound Design"],
  },
  {
    id: "film-3",
    couple: "Rohan & Diya",
    location: "New Delhi",
    venue: "Chhatarpur Farmhouses",
    year: "2026",
    category: "Grand Luxury",
    duration: "07:55",
    views: "24.8K",
    cover: WEDDING_IMAGES[4],
    description:
      "Architectural florals, candlelit mandap, and intimate family portraits woven into a cinematic feature.",
    tags: ["Multi-Cam", "Feature Film", "Dolby Mix"],
  },
  {
    id: "film-4",
    couple: "Vikram & Sana",
    location: "Jaipur, Rajasthan",
    venue: "Rambagh Palace",
    year: "2025",
    category: "Destination",
    duration: "06:10",
    views: "15.9K",
    cover: WEDDING_IMAGES[6],
    description:
      "Heritage courtyards, vintage baraat procession, and poetic voiceover vows that feel like a feature film.",
    tags: ["Heritage", "Super 8 Texture", "Teaser Reel"],
  },
  {
    id: "film-5",
    couple: "Dev & Tara",
    location: "Amalfi Coast, Italy",
    venue: "Villa Cimbrone",
    year: "2025",
    category: "International",
    duration: "05:45",
    views: "31.2K",
    cover: WEDDING_IMAGES[3],
    description:
      "Cliffside gardens, champagne towers, and effortless Mediterranean romance captured in natural light.",
    tags: ["Destination", "Editorial", "4K Master"],
  },
  {
    id: "film-6",
    couple: "Siddharth & Riya",
    location: "Mumbai",
    venue: "Taj Mahal Palace",
    year: "2025",
    category: "Grand Luxury",
    duration: "06:28",
    views: "14.6K",
    cover: WEDDING_IMAGES[8],
    description:
      "Black-tie elegance meeting vibrant Indian traditions across an iconic waterfront backdrop.",
    tags: ["Black Tie", "6-Crew Unit", "Raw Archive"],
  },
];

export function formatDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(base: Date, n: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

export function createSeedData(): {
  bookings: Booking[];
  blockedDates: string[];
  portfolio: PortfolioFilm[];
} {
  const today = new Date();
  return {
    bookings: [
      {
        id: "BK-1042",
        date: formatDateISO(addDays(today, 5)),
        endDate: formatDateISO(addDays(today, 6)),
        brokerName: "Neha Kapoor",
        agency: "Velvet Events Delhi",
        phone: "+91 98111 45210",
        email: "neha@velvetevents.in",
        eventType: "Grand Wedding (2 Days)",
        guestCount: "400 - 700",
        budget: "₹4L – ₹6L",
        venue: "The Oberoi, New Delhi",
        deliverables: "Teaser + Full Feature + Drone",
        notes:
          "Client prefers editorial documentary tone. Need confirmation call before Friday.",
        status: "PENDING_CALL",
        createdAt: new Date().toISOString(),
      },
      {
        id: "BK-1043",
        date: formatDateISO(addDays(today, 12)),
        endDate: formatDateISO(addDays(today, 14)),
        brokerName: "Arjun Malhotra",
        agency: "Royal Knot Planners",
        phone: "+91 98200 77123",
        email: "arjun@royalknot.co",
        eventType: "Destination Wedding (3 Days)",
        guestCount: "200 - 400",
        budget: "₹6L – ₹10L",
        venue: "Taj Aravali, Udaipur",
        deliverables: "Full Cinema Suite + Same-Day Edit",
        notes: "High-profile family. NDA required on call.",
        status: "CONFIRMED",
        createdAt: new Date().toISOString(),
      },
    ],
    blockedDates: [
      formatDateISO(addDays(today, 3)),
      formatDateISO(addDays(today, 19)),
      formatDateISO(addDays(today, 20)),
    ],
    portfolio: INITIAL_PORTFOLIO,
  };
}
