"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import type { PortfolioFilm } from "@/types/studio";

function getEmbedUrl(videoUrl?: string): { type: "iframe" | "video"; src: string } | null {
  if (!videoUrl) return null;
  const trimmed = videoUrl.trim();
  if (!trimmed) return null;

  const ytMatch = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      type: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`,
    };
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return {
      type: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  return { type: "video", src: trimmed };
}

interface WorksSectionProps {
  portfolio: PortfolioFilm[];
  onBookSimilar: () => void;
}

export default function WorksSection({
  portfolio,
  onBookSimilar,
}: WorksSectionProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeFilm, setActiveFilm] = useState<PortfolioFilm | null>(null);

  const categories = [
    "All",
    "Destination",
    "Grand Luxury",
    "Beach & Intimate",
    "International",
  ];

  const filtered = useMemo(() => {
    if (activeCategory === "All") return portfolio;
    return portfolio.filter((p) => p.category === activeCategory);
  }, [portfolio, activeCategory]);

  const media = activeFilm ? getEmbedUrl(activeFilm.videoUrl) : null;

  return (
    <>
      <section
        id="works-section"
        className="relative z-30 bg-[#0A0A0A] border-t border-white/10 py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-16"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 md:mb-14">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-amber-200/90 mb-2 md:mb-3">
                Mukul Gautam • Curated Reel 2025—2026
              </p>
              <h2 className="text-3xl md:text-5xl font-medium tracking-[-0.03em] text-white">
                Selected{" "}
                <span className="font-serif-display italic font-normal text-neutral-300">
                  Wedding Films
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 px-4 py-2 min-h-[38px] rounded-full text-xs tracking-wide transition-colors cursor-pointer ${
                    activeCategory === cat
                      ? "bg-white text-black font-medium"
                      : "bg-white/5 text-neutral-300 border border-white/10 hover:border-white/30"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {filtered.map((film) => (
              <motion.article
                key={film.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                onClick={() => setActiveFilm(film)}
                className="group relative rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 cursor-pointer flex flex-col active:scale-[0.99] transition-transform"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={film.cover}
                    alt={film.couple}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white/90 text-black flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform">
                      <span className="ml-0.5 text-base md:text-lg">▶</span>
                    </div>
                  </div>
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] uppercase tracking-wider text-neutral-200 border border-white/15">
                    {film.category}
                  </span>
                  <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/70 text-[11px] font-mono text-white">
                    {film.duration}
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-medium text-white group-hover:text-amber-200 transition-colors">
                        {film.couple}
                      </h3>
                      <span className="text-xs text-neutral-500">
                        {film.year}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mt-1">
                      {film.venue} • {film.location}
                    </p>
                    <p className="text-xs text-neutral-400/90 mt-3 line-clamp-2 leading-relaxed">
                      {film.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-white/5">
                    {film.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-neutral-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {activeFilm && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
          onClick={() => setActiveFilm(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90dvh] overflow-y-auto bg-[#111] border border-white/15 rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video bg-black">
              {media?.type === "iframe" ? (
                <iframe
                  src={media.src}
                  title={activeFilm.couple}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : media?.type === "video" ? (
                <video
                  src={media.src}
                  poster={activeFilm.cover}
                  controls
                  autoPlay
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <img
                    src={activeFilm.cover}
                    alt={activeFilm.couple}
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-center p-6">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white text-black flex items-center justify-center text-xl mb-3 shadow-xl">
                      ▶
                    </div>
                    <p className="text-xs uppercase tracking-[0.2em] text-amber-200">
                      Showreel Preview • {activeFilm.duration}
                    </p>
                    <h3 className="text-2xl md:text-3xl font-serif-display italic text-white mt-1">
                      {activeFilm.couple}
                    </h3>
                  </div>
                </>
              )}
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setActiveFilm(null)}
                className="absolute top-3 right-3 w-11 h-11 rounded-full bg-black/75 text-white border border-white/20 cursor-pointer flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm text-neutral-300">
                  {activeFilm.description}
                </p>
                <p className="text-xs text-neutral-500 mt-1">
                  {activeFilm.venue} • {activeFilm.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveFilm(null);
                  onBookSimilar();
                }}
                className="w-full sm:w-auto shrink-0 px-5 py-3 min-h-[44px] rounded-full bg-amber-200 text-black text-xs font-semibold hover:bg-white cursor-pointer"
              >
                Book Similar Date
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
