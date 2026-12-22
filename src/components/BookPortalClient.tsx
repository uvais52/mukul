"use client";

import Link from "next/link";
import { useState } from "react";
import BookingSection from "@/components/BookingSection";
import SiteFooter from "@/components/SiteFooter";
import type { PublicStudioPayload } from "@/types/studio";

export default function BookPortalClient({
  initialData,
}: {
  initialData: PublicStudioPayload;
}) {
  const [studioData, setStudioData] =
    useState<PublicStudioPayload>(initialData);

  return (
    <div className="min-h-screen bg-[#070707] text-[#F5F5F5] flex flex-col">
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6 md:px-12 py-4 md:py-5 border-b border-white/10 bg-[#0A0A0A]/95 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.8)] shrink-0" />
          <div className="leading-tight">
            <span className="block text-xs sm:text-sm font-medium tracking-[0.16em] uppercase text-white">
              Mukul Gautam
            </span>
            <span className="block text-[9px] sm:text-[10px] tracking-[0.16em] uppercase text-amber-200/85">
              Wedding Cinematographer
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="px-3.5 py-2 min-h-[38px] flex items-center rounded-full border border-white/15 text-xs text-neutral-300 hover:text-white hover:border-white/40 transition-colors"
          >
            ← Films
          </Link>
          <Link
            href="/admin"
            className="px-3 py-2 min-h-[38px] flex items-center rounded-full border border-white/15 text-[11px] uppercase tracking-wider text-neutral-300 hover:text-white hover:border-white/40 transition-colors"
          >
            Admin
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <BookingSection
          dateStatuses={studioData.dateStatuses}
          onBookingCreated={setStudioData}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
