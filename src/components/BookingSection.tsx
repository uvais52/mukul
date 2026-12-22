"use client";

import { useRef, useState, type FormEvent } from "react";
import { formatDateISO } from "@/lib/constants";
import type { DateStatus, PublicStudioPayload } from "@/types/studio";

interface ConfirmationSummary {
  id: string;
  date: string;
  brokerName: string;
  phone: string;
}

interface BookingSectionProps {
  dateStatuses: Record<string, DateStatus>;
  onBookingCreated: (updated: PublicStudioPayload) => void;
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function BookingSection({
  dateStatuses,
  onBookingCreated,
}: BookingSectionProps) {
  const calendarRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [lastBooking, setLastBooking] = useState<ConfirmationSummary | null>(
    null
  );

  const [form, setForm] = useState({
    brokerName: "",
    agency: "",
    phone: "",
    email: "",
    eventType: "Grand Wedding (2 Days)",
    guestCount: "200 - 400",
    budget: "",
    venue: "",
    deliverables: "Teaser + Full Feature + Drone",
    notes: "",
  });
  const [formError, setFormError] = useState("");

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleString("default", { month: "long" });
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayISO = formatDateISO(new Date());

  const calendarCells: (Date | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarCells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(new Date(year, month, day));
  }

  const handleDateClick = (dateObj: Date) => {
    const iso = formatDateISO(dateObj);
    if (iso < todayISO) return;
    const status = dateStatuses[iso];
    if (status === "BLOCKED" || status === "CONFIRMED") return;
    setSelectedDate(iso);
    setStep(2);
    setFormError("");

    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  };

  const handleJumpToCalendar = () => {
    setStep(1);
    calendarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedDate) {
      setFormError("Please tap an available date on the calendar first.");
      calendarRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }
    if (!form.brokerName.trim() || !form.phone.trim() || !form.venue.trim()) {
      setFormError(
        "Please fill in your Name, Phone Number, and Wedding Venue."
      );
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDate,
          ...form,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setFormError(payload.error || "Unable to place hold right now.");
        return;
      }

      onBookingCreated(payload.publicData);
      setLastBooking(payload.booking);
      setStep(3);

      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setTimeout(() => {
          formRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 80);
      }
    } catch {
      setFormError("Network error while submitting your hold request.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedStatus = selectedDate ? dateStatuses[selectedDate] : undefined;

  return (
    <section
      id="booking-section"
      className="relative z-30 bg-[#070707] border-t border-white/10 py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-16 scroll-mt-4"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 md:mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-amber-200/90 mb-2 md:mb-3">
            Mukul Gautam • Broker &amp; Planner Booking Portal
          </p>
          <h2 className="text-3xl md:text-5xl font-medium tracking-[-0.03em] text-white">
            Reserve Your{" "}
            <span className="font-serif-display italic font-normal text-amber-200">
              Shoot Date
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-3 max-w-2xl leading-relaxed">
            Tap any available date below, answer a quick brief, and your date is
            placed on a soft hold until Mukul Gautam calls you to confirm final
            wedding logistics.
          </p>
        </div>

        {/* Clear 3-Step Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 md:mb-8 text-xs">
          <button
            type="button"
            onClick={handleJumpToCalendar}
            className={`shrink-0 px-3.5 py-2 min-h-[38px] rounded-full border transition-colors cursor-pointer ${
              step === 1
                ? "bg-amber-200 text-black border-amber-200 font-semibold"
                : "bg-white/10 text-white border-white/20"
            }`}
          >
            1. Pick Date
          </button>
          <button
            type="button"
            onClick={() => {
              if (selectedDate && step !== 3) {
                setStep(2);
                formRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
            }}
            className={`shrink-0 px-3.5 py-2 min-h-[38px] rounded-full border transition-colors ${
              step === 2
                ? "bg-amber-200 text-black border-amber-200 font-semibold"
                : step > 2
                  ? "bg-white/10 text-white border-white/20"
                  : "bg-transparent text-neutral-500 border-white/10"
            }`}
          >
            2. Quick Questions
          </button>
          <div
            className={`shrink-0 px-3.5 py-2 min-h-[38px] rounded-full border flex items-center ${
              step === 3
                ? "bg-amber-200 text-black border-amber-200 font-semibold"
                : "bg-transparent text-neutral-500 border-white/10"
            }`}
          >
            3. Wait for Our Call
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Interactive Calendar */}
          <div
            ref={calendarRef}
            className="lg:col-span-6 bg-[#111111] border border-white/10 rounded-2xl p-4 sm:p-6 md:p-7 scroll-mt-4"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-medium text-white">
                  {monthName} {year}
                </h3>
                <p className="text-[11px] sm:text-xs text-neutral-400">
                  Tap an open date to book
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => setViewDate(new Date(year, month - 1, 1))}
                  className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/40 cursor-pointer touch-manipulation"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => setViewDate(new Date(year, month + 1, 1))}
                  className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/40 cursor-pointer touch-manipulation"
                >
                  →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2 text-center text-[10px] sm:text-[11px] uppercase tracking-wider text-neutral-500">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {calendarCells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-12 sm:h-12" />;
                }
                const iso = formatDateISO(cell);
                const isPast = iso < todayISO;
                const status = dateStatuses[iso];
                const isSelected = selectedDate === iso;
                const isUnavailable =
                  isPast || status === "BLOCKED" || status === "CONFIRMED";

                let styleClass =
                  "bg-white/[0.05] text-neutral-100 border-white/15 hover:border-amber-200/70 hover:bg-white/[0.1] cursor-pointer";
                let badge: string | null = null;

                if (isPast) {
                  styleClass =
                    "bg-transparent text-neutral-700 border-transparent cursor-not-allowed";
                } else if (status === "CONFIRMED" || status === "BLOCKED") {
                  styleClass =
                    "bg-red-500/10 text-red-300/60 border-red-500/20 line-through cursor-not-allowed";
                } else if (status === "PENDING_CALL") {
                  styleClass = isSelected
                    ? "bg-amber-200 text-black border-amber-200 font-semibold cursor-pointer"
                    : "bg-amber-500/15 text-amber-200 border-amber-400/35 hover:border-amber-300 cursor-pointer";
                  badge = "Hold";
                } else if (isSelected) {
                  styleClass =
                    "bg-white text-black border-white font-semibold shadow-[0_0_20px_rgba(255,255,255,0.25)] cursor-pointer";
                }

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={isUnavailable}
                    onClick={() => handleDateClick(cell)}
                    className={`min-h-[46px] sm:h-12 rounded-xl border text-xs sm:text-sm flex flex-col items-center justify-center transition-all touch-manipulation active:scale-95 ${styleClass}`}
                  >
                    <span>{cell.getDate()}</span>
                    {badge && (
                      <span className="text-[8px] uppercase tracking-tighter leading-none mt-0.5 opacity-85">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4 mt-5 pt-4 border-t border-white/10 text-[11px] text-neutral-400">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-white/10 border border-white/25" />
                Available
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/30 border border-amber-400/50" />
                On Hold (Waitlist)
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-500/20 border border-red-500/40" />
                Booked / Blocked
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-white" />
                Selected
              </div>
            </div>
          </div>

          {/* RIGHT: Questionnaire / Pending Call Screen */}
          <div
            ref={formRef}
            className="lg:col-span-6 bg-[#111111] border border-white/10 rounded-2xl p-4 sm:p-6 md:p-7 scroll-mt-4"
          >
            {step === 3 && lastBooking ? (
              <div className="py-6 text-center space-y-5">
                <div className="w-16 h-16 mx-auto rounded-full bg-amber-200/15 border border-amber-200/40 flex items-center justify-center text-amber-200 text-2xl">
                  ✓
                </div>
                <p className="text-xs uppercase tracking-[0.22em] text-amber-200">
                  Hold Request Received
                </p>
                <h3 className="text-2xl font-medium text-white">
                  Please wait for our confirmation call
                </h3>
                <p className="text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
                  Thank you, {lastBooking.brokerName}.{" "}
                  <span className="text-white font-medium">
                    {formatReadableDate(lastBooking.date)}
                  </span>{" "}
                  is now placed on a soft hold under Reference{" "}
                  <span className="font-mono text-amber-200">
                    {lastBooking.id}
                  </span>
                  . Mukul Gautam&apos;s team will call you on{" "}
                  <span className="text-white font-medium">
                    {lastBooking.phone}
                  </span>{" "}
                  within 24 hours to finalize deliverables and lock the date.
                </p>
                <div className="pt-3 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setSelectedDate(null);
                      setLastBooking(null);
                    }}
                    className="px-6 py-3 min-h-[44px] rounded-full bg-white text-black text-xs font-semibold hover:bg-amber-200 transition-colors cursor-pointer"
                  >
                    Book Another Date
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Clear Selected Date Banner */}
                {selectedDate ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-200/10 border border-amber-200/35">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-amber-200/90">
                        Selected Shoot Date
                      </p>
                      <p className="text-sm font-medium text-white">
                        {formatReadableDate(selectedDate)}
                        {selectedStatus === "PENDING_CALL" && (
                          <span className="ml-2 text-[11px] text-amber-200">
                            (Currently on hold — waitlist inquiry)
                          </span>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleJumpToCalendar}
                      className="px-3 py-1.5 rounded-full border border-amber-200/40 text-[11px] text-amber-200 hover:bg-amber-200/10 cursor-pointer"
                    >
                      Change Date
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-dashed border-white/20">
                    <p className="text-xs text-neutral-300">
                      Step 1: Tap any available date on the calendar to start.
                    </p>
                    <button
                      type="button"
                      onClick={handleJumpToCalendar}
                      className="lg:hidden shrink-0 px-3 py-1.5 rounded-full bg-white/10 text-white text-[11px] font-medium"
                    >
                      Pick Date ↑
                    </button>
                  </div>
                )}

                <div className="pb-2 border-b border-white/10">
                  <h3 className="text-lg font-medium text-white">
                    Pre-Booking Questions
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Quick wedding brief before our confirmation call
                  </p>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                      Broker / Planner Name *
                    </label>
                    <input
                      type="text"
                      autoComplete="name"
                      value={form.brokerName}
                      onChange={(e) =>
                        setForm({ ...form, brokerName: e.target.value })
                      }
                      placeholder="e.g. Rohan Mehta"
                      className="w-full px-3.5 py-3 rounded-xl bg-black border border-white/15 text-base md:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                      Agency / Company
                    </label>
                    <input
                      type="text"
                      autoComplete="organization"
                      value={form.agency}
                      onChange={(e) =>
                        setForm({ ...form, agency: e.target.value })
                      }
                      placeholder="e.g. Luxe Weddings India"
                      className="w-full px-3.5 py-3 rounded-xl bg-black border border-white/15 text-base md:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                      Phone (For Confirmation Call) *
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3.5 py-3 rounded-xl bg-black border border-white/15 text-base md:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="planner@agency.com"
                      className="w-full px-3.5 py-3 rounded-xl bg-black border border-white/15 text-base md:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                    Wedding Venue &amp; City *
                  </label>
                  <input
                    type="text"
                    value={form.venue}
                    onChange={(e) =>
                      setForm({ ...form, venue: e.target.value })
                    }
                    placeholder="e.g. Taj Lake Palace, Udaipur"
                    className="w-full px-3.5 py-3 rounded-xl bg-black border border-white/15 text-base md:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-200"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                      Coverage
                    </label>
                    <select
                      value={form.eventType}
                      onChange={(e) =>
                        setForm({ ...form, eventType: e.target.value })
                      }
                      className="w-full px-3 py-3 rounded-xl bg-black border border-white/15 text-base md:text-xs text-white focus:outline-none focus:border-amber-200"
                    >
                      {[
                        "Single Day Wedding",
                        "Grand Wedding (2 Days)",
                        "Destination Wedding (3 Days)",
                        "Pre-Wedding + Wedding",
                      ].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                      Guests
                    </label>
                    <select
                      value={form.guestCount}
                      onChange={(e) =>
                        setForm({ ...form, guestCount: e.target.value })
                      }
                      className="w-full px-3 py-3 rounded-xl bg-black border border-white/15 text-base md:text-xs text-white focus:outline-none focus:border-amber-200"
                    >
                      {["Under 150", "200 - 400", "400 - 700", "700+"].map(
                        (opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                    Est. Budget (Enter manually or tap a range)
                  </label>
                  <input
                    type="text"
                    value={form.budget}
                    onChange={(e) =>
                      setForm({ ...form, budget: e.target.value })
                    }
                    placeholder="e.g. ₹4.5L, ₹8,00,000, or $10,000"
                    className="w-full px-3.5 py-3 rounded-xl bg-black border border-white/15 text-base md:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-200"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {["₹2L – ₹4L", "₹4L – ₹6L", "₹6L – ₹10L", "₹10L+"].map(
                      (preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setForm({ ...form, budget: preset })}
                          className={`px-3 py-1.5 rounded-full text-[11px] border transition-colors cursor-pointer ${
                            form.budget === preset
                              ? "bg-amber-200 text-black border-amber-200 font-semibold"
                              : "bg-white/5 text-neutral-300 border-white/10 hover:border-white/30"
                          }`}
                        >
                          {preset}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                    Deliverables / Special Notes
                  </label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Share timeline, drone permissions, NDA needs, or preferred call time..."
                    className="w-full px-3.5 py-3 rounded-xl bg-black border border-white/15 text-base md:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-200 resize-none"
                  />
                </div>

                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  No payment now. Submitting places a soft hold on your date and
                  Mukul Gautam&apos;s team calls you within 24 hours to confirm.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 min-h-[48px] rounded-full bg-amber-200 text-black text-sm font-semibold hover:bg-white transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? "Placing Date Hold..."
                    : selectedDate
                      ? `Hold ${selectedDate} & Wait for Call`
                      : "Select a Date on Calendar First"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
