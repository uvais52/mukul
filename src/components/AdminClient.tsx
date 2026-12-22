"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { WEDDING_IMAGES } from "@/lib/constants";
import type { BookingStatus, StudioDatabase } from "@/types/studio";

interface AdminClientProps {
  initialAuth: boolean;
  initialData: StudioDatabase | null;
}

export default function AdminClient({
  initialAuth,
  initialData,
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuth);
  const [db, setDb] = useState<StudioDatabase | null>(initialData);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<"bookings" | "dates" | "portfolio">(
    "bookings"
  );
  const [newBlockDate, setNewBlockDate] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newFilm, setNewFilm] = useState({
    couple: "",
    location: "",
    venue: "",
    category: "Destination",
    duration: "05:30",
    cover: WEDDING_IMAGES[0],
    videoUrl: "",
  });

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      if (!res.ok) {
        const err = await res.json();
        setAuthError(err.error || "Invalid passcode.");
        return;
      }

      const dataRes = await fetch("/api/admin/data");
      if (dataRes.ok) {
        const data = (await dataRes.json()) as StudioDatabase;
        setDb(data);
        setAuthenticated(true);
        setPasscode("");
      }
    } catch {
      setAuthError("Unable to reach studio server.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setDb(null);
  };

  const handleUpdateBookingStatus = async (
    id: string,
    status: BookingStatus
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) setDb(await res.json());
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) setDb(await res.json());
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleBlockedDate = async (date: string) => {
    if (!date) return;
    const res = await fetch("/api/admin/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date }),
    });
    if (res.ok) setDb(await res.json());
  };

  const handleAddFilm = async (e: FormEvent) => {
    e.preventDefault();
    if (!newFilm.couple.trim() || !newFilm.location.trim()) return;
    const res = await fetch("/api/admin/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newFilm),
    });
    if (res.ok) {
      setDb(await res.json());
      setNewFilm({
        couple: "",
        location: "",
        venue: "",
        category: "Destination",
        duration: "05:30",
        cover: WEDDING_IMAGES[0],
        videoUrl: "",
      });
    }
  };

  const handleDeleteFilm = async (id: string) => {
    const res = await fetch(`/api/admin/portfolio/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setDb(await res.json());
  };

  if (!authenticated || !db) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#111111] border border-white/15 rounded-2xl p-8 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
              <span className="text-xs uppercase tracking-[0.2em] text-neutral-300">
                Mukul Gautam Studio
              </span>
            </div>
            <Link
              href="/"
              className="text-xs text-neutral-400 hover:text-white transition-colors"
            >
              ← Site
            </Link>
          </div>

          <div>
            <h1 className="text-2xl font-medium text-white">
              Admin Console Login
            </h1>
            <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
              Enter your studio passcode to review broker call requests, confirm
              dates, and update films.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1.5">
                Studio Passcode
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode (default: mukul2026)"
                className="w-full px-3.5 py-3 rounded-xl bg-black border border-white/15 text-base md:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-200"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-full bg-white text-black text-sm font-medium hover:bg-amber-200 transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading ? "Verifying..." : "Unlock Studio Console"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingCount = db.bookings.filter(
    (b) => b.status === "PENDING_CALL"
  ).length;
  const confirmedCount = db.bookings.filter(
    (b) => b.status === "CONFIRMED"
  ).length;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] p-4 md:p-8">
      <div className="max-w-6xl mx-auto bg-[#0E0E0E] border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-white/10 bg-[#121212]">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-300" />
            <h1 className="text-base font-medium text-white">
              Mukul Gautam — Studio Admin
            </h1>
            <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded bg-white/10 text-neutral-300 font-mono">
              Protected Session
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-full border border-white/15 text-xs text-neutral-300 hover:text-white hover:border-white/40"
            >
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-full border border-white/15 text-xs text-neutral-300 hover:text-white hover:border-white/40 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Metrics Bar */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 px-4 sm:px-6 py-4 border-b border-white/10 bg-[#0A0A0A]">
          <div>
            <p className="text-[10px] sm:text-[11px] uppercase text-neutral-500">
              Pending Calls
            </p>
            <p className="text-xl sm:text-2xl font-medium text-amber-200">
              {pendingCount}
            </p>
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] uppercase text-neutral-500">
              Confirmed
            </p>
            <p className="text-xl sm:text-2xl font-medium text-emerald-300">
              {confirmedCount}
            </p>
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] uppercase text-neutral-500">
              Blocked
            </p>
            <p className="text-xl sm:text-2xl font-medium text-white">
              {db.blockedDates.length}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto px-4 sm:px-6 py-3 border-b border-white/10">
          {[
            { id: "bookings" as const, label: `Inquiries (${db.bookings.length})` },
            { id: "dates" as const, label: "Block Dates" },
            { id: "portfolio" as const, label: `Films (${db.portfolio.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 px-4 py-2 min-h-[38px] rounded-full text-xs transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-white text-black font-medium"
                  : "text-neutral-400 hover:text-white bg-white/5"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6">
          {tab === "bookings" && (
            <div className="space-y-4">
              {db.bookings.length === 0 ? (
                <p className="text-sm text-neutral-500 text-center py-8">
                  No booking requests yet.
                </p>
              ) : (
                db.bookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-xl bg-[#141414] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono text-xs text-amber-200">
                          {b.id}
                        </span>
                        <span className="text-sm font-medium text-white">
                          {b.brokerName}
                        </span>
                        {b.agency && (
                          <span className="text-xs text-neutral-400">
                            • {b.agency}
                          </span>
                        )}
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            b.status === "CONFIRMED"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-200 border border-amber-500/30"
                          }`}
                        >
                          {b.status === "CONFIRMED"
                            ? "Confirmed"
                            : "Pending Call"}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300">
                        Date: {b.date} • Venue: {b.venue} • Budget: {b.budget}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Phone:{" "}
                        <a
                          href={`tel:${b.phone}`}
                          className="text-amber-200 hover:underline"
                        >
                          {b.phone}
                        </a>{" "}
                        {b.email ? `• ${b.email} ` : ""}• {b.eventType} (
                        {b.guestCount} guests)
                      </p>
                      {b.notes && (
                        <p className="text-xs text-neutral-400 italic pt-1">
                          &ldquo;{b.notes}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full md:w-auto">
                      {b.status !== "CONFIRMED" ? (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() =>
                            handleUpdateBookingStatus(b.id, "CONFIRMED")
                          }
                          className="px-3 py-2.5 min-h-[40px] rounded-lg bg-emerald-500 text-black text-xs font-semibold hover:bg-emerald-400 cursor-pointer disabled:opacity-50"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() =>
                            handleUpdateBookingStatus(b.id, "PENDING_CALL")
                          }
                          className="px-3 py-2.5 min-h-[40px] rounded-lg border border-amber-400/40 text-amber-200 text-xs hover:bg-amber-500/10 cursor-pointer disabled:opacity-50"
                        >
                          Move to Hold
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => handleDeleteBooking(b.id)}
                        className="px-3 py-2.5 min-h-[40px] rounded-lg border border-red-500/30 text-red-300 text-xs hover:bg-red-500/10 cursor-pointer disabled:opacity-50"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "dates" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="date"
                  value={newBlockDate}
                  onChange={(e) => setNewBlockDate(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-black border border-white/15 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newBlockDate) return;
                    await handleToggleBlockedDate(newBlockDate);
                    setNewBlockDate("");
                  }}
                  className="px-4 py-2 rounded-xl bg-white text-black text-xs font-medium hover:bg-amber-200 cursor-pointer"
                >
                  Block / Unblock Date
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {[...db.blockedDates].sort().map((d) => (
                  <div
                    key={d}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/15 border border-red-500/30 text-xs text-red-200 font-mono"
                  >
                    {d}
                    <button
                      type="button"
                      onClick={() => handleToggleBlockedDate(d)}
                      className="hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "portfolio" && (
            <div className="space-y-8">
              <form onSubmit={handleAddFilm} className="space-y-4 max-w-2xl">
                <h2 className="text-sm font-medium text-white">
                  Add New Wedding Film
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Couple Name (e.g. Raj & Simran) *"
                    value={newFilm.couple}
                    onChange={(e) =>
                      setNewFilm({ ...newFilm, couple: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="City / Location *"
                    value={newFilm.location}
                    onChange={(e) =>
                      setNewFilm({ ...newFilm, location: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Venue"
                    value={newFilm.venue}
                    onChange={(e) =>
                      setNewFilm({ ...newFilm, venue: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white"
                  />
                  <select
                    value={newFilm.category}
                    onChange={(e) =>
                      setNewFilm({ ...newFilm, category: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white"
                  >
                    {[
                      "Destination",
                      "Grand Luxury",
                      "Beach & Intimate",
                      "International",
                    ].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="url"
                    placeholder="Video URL (YouTube, Vimeo, or MP4 — optional)"
                    value={newFilm.videoUrl}
                    onChange={(e) =>
                      setNewFilm({ ...newFilm, videoUrl: e.target.value })
                    }
                    className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-white text-black text-xs font-medium hover:bg-amber-200 cursor-pointer"
                >
                  Publish Film to Portfolio
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-white/10">
                {db.portfolio.map((film) => (
                  <div
                    key={film.id}
                    className="p-4 rounded-xl bg-[#141414] border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {film.couple}
                      </p>
                      <p className="text-xs text-neutral-400 truncate">
                        {film.venue} • {film.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFilm(film.id)}
                      className="px-2.5 py-1 rounded-lg border border-red-500/30 text-[11px] text-red-300 hover:bg-red-500/10 cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
