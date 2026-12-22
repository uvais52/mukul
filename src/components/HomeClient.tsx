"use client";

import { useCallback, useState } from "react";
import BookingSection from "@/components/BookingSection";
import CinematicHero from "@/components/CinematicHero";
import ProcessAndPackages from "@/components/ProcessAndPackages";
import SiteFooter from "@/components/SiteFooter";
import WorksSection from "@/components/WorksSection";
import type { PublicStudioPayload } from "@/types/studio";

export default function HomeClient({
  initialData,
}: {
  initialData: PublicStudioPayload;
}) {
  const [studioData, setStudioData] =
    useState<PublicStudioPayload>(initialData);

  const handleScrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5]">
      <CinematicHero onScrollTo={handleScrollTo} />
      <WorksSection
        portfolio={studioData.portfolio}
        onBookSimilar={() => handleScrollTo("booking-section")}
      />
      <BookingSection
        dateStatuses={studioData.dateStatuses}
        onBookingCreated={setStudioData}
      />
      <ProcessAndPackages
        onCheckAvailability={() => handleScrollTo("booking-section")}
      />
      <SiteFooter />

      {/* Mobile Sticky Bottom Action Bar — keeps main booking goal 1 tap away */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-lg border-t border-white/15 px-3.5 py-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleScrollTo("booking-section")}
          className="flex-1 py-2.5 min-h-[44px] rounded-full bg-amber-200 text-black text-xs font-semibold tracking-wide shadow-[0_0_24px_rgba(252,211,77,0.25)] active:scale-[0.99] transition-transform cursor-pointer whitespace-nowrap"
        >
          Check Dates &amp; Book Shoot →
        </button>
        <button
          type="button"
          onClick={() => handleScrollTo("works-section")}
          className="px-4 py-2.5 min-h-[44px] rounded-full border border-white/20 bg-white/5 text-xs font-medium text-neutral-200 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
        >
          Films
        </button>
      </div>
    </div>
  );
}
