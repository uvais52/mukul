"use client";

interface ProcessAndPackagesProps {
  onCheckAvailability: () => void;
}

export default function ProcessAndPackages({
  onCheckAvailability,
}: ProcessAndPackagesProps) {
  const steps = [
    {
      num: "01",
      title: "Pick an Open Date",
      desc: "Real-time availability calendar synced directly with our studio backend.",
    },
    {
      num: "02",
      title: "Submit Broker Brief",
      desc: "Answer quick questions on venue, guest count, coverage days, and budget.",
    },
    {
      num: "03",
      title: "Wait for Our Call",
      desc: "We place your date on a soft hold and call within 24 hours to lock logistics.",
    },
    {
      num: "04",
      title: "Retainer & Production",
      desc: "Once confirmed, we assign our cinema crew, drone operator, and director.",
    },
  ];

  const packages = [
    {
      name: "Editorial",
      price: "₹2.8L",
      desc: "Ideal for intimate 1-day celebrations & destination vows.",
      features: [
        "1 Lead Cinematographer + 1 Second Cam",
        "3–4 Min Cinematic Teaser",
        "Full Ceremony & Vows Edit",
        "4K Color Graded Delivery",
      ],
    },
    {
      name: "Signature",
      price: "₹4.8L",
      featured: true,
      desc: "Our most booked suite for 2-day luxury weddings.",
      features: [
        "4-Person Cinema & Drone Unit",
        "5–7 Min Narrative Feature Film",
        "Same-Day Reception Cut",
        "Licensed Score & Dolby Sound Mix",
        "RAW Footage Archive",
      ],
    },
    {
      name: "Royal Estate",
      price: "₹7.5L+",
      desc: "Complete multi-day coverage for grand palace weddings.",
      features: [
        "6+ Crew with Anamorphic Cinema Rigs",
        "Dual Drone (FPV + Aerial)",
        "3-Day Full Coverage + Teaser Reels",
        "Dedicated On-Site Editor",
        "Heirloom Boxed Hard Drive",
      ],
    },
  ];

  const highlights = [
    { label: "Lead Cinematographer", value: "Mukul Gautam" },
    { label: "Camera System", value: "4K Anamorphic & Sony FX / RED" },
    { label: "Specialty", value: "Royal Palace & Destination Weddings" },
    { label: "Turnaround", value: "Same-Day Reception Cut + Feature Film" },
  ];

  return (
    <div className="relative z-30 bg-[#0A0A0A]">
      {/* About Mukul Gautam — Wedding Cinematographer */}
      <section className="border-t border-white/10 py-14 md:py-20 px-4 sm:px-6 md:px-12 lg:px-16 bg-[#080808]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.22em] text-amber-200/90">
              About The Cinematographer
            </p>
            <h2 className="text-3xl md:text-5xl font-medium tracking-[-0.03em] text-white">
              Mukul Gautam{" "}
              <span className="block font-serif-display italic font-normal text-amber-200 text-2xl md:text-4xl mt-1">
                Wedding Cinematographer
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-xl">
              Known for unobtrusive documentary direction, editorial color
              grading, and poetic sound design, Mukul Gautam leads a dedicated
              multi-cam and drone unit tailored for luxury wedding planners,
              brokers, and destination celebrations across India and abroad.
            </p>
          </div>
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="p-4 sm:p-5 rounded-2xl bg-[#111111] border border-white/10"
              >
                <p className="text-[10px] uppercase tracking-[0.18em] text-neutral-500 mb-1.5">
                  {item.label}
                </p>
                <p className="text-sm font-medium text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="process-section"
        className="border-t border-white/10 py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-16"
      >
        <div className="max-w-7xl mx-auto">
          <p className="text-xs uppercase tracking-[0.22em] text-amber-200/90 mb-2 md:mb-3">
            How Broker Booking Works
          </p>
          <h2 className="text-3xl md:text-5xl font-medium tracking-[-0.03em] text-white mb-10 md:mb-14">
            From Hold to Action
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {steps.map((s) => (
              <div
                key={s.num}
                className="p-5 sm:p-6 rounded-2xl bg-[#111111] border border-white/10 flex flex-col justify-between"
              >
                <span className="font-serif-display italic text-3xl text-amber-200/90 mb-4 sm:mb-6">
                  {s.num}
                </span>
                <div>
                  <h3 className="text-base font-medium text-white mb-2">
                    {s.title}
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="packages-section"
        className="border-t border-white/10 py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-16 bg-[#070707]"
      >
        <div className="max-w-7xl mx-auto">
          <p className="text-xs uppercase tracking-[0.22em] text-amber-200/90 mb-2 md:mb-3">
            Investment
          </p>
          <h2 className="text-3xl md:text-5xl font-medium tracking-[-0.03em] text-white mb-10 md:mb-14">
            Commission Packages
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.name}
                className={`p-6 sm:p-8 rounded-2xl border flex flex-col justify-between ${
                  pkg.featured
                    ? "bg-[#141414] border-amber-200/50 shadow-[0_0_40px_rgba(252,211,77,0.08)]"
                    : "bg-[#111111] border-white/10"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-medium text-white">
                      {pkg.name}
                    </h3>
                    {pkg.featured && (
                      <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-200 text-black font-medium">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="text-3xl font-medium text-white mb-2">
                    {pkg.price}
                  </p>
                  <p className="text-xs text-neutral-400 mb-6">{pkg.desc}</p>
                  <ul className="space-y-3 text-xs text-neutral-300 border-t border-white/10 pt-6">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <span className="text-amber-200">•</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onCheckAvailability}
                  className={`mt-8 w-full py-3 min-h-[44px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    pkg.featured
                      ? "bg-amber-200 text-black hover:bg-white"
                      : "border border-white/20 text-white hover:bg-white/10"
                  }`}
                >
                  Check Availability
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
