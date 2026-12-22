import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="relative z-30 border-t border-white/10 bg-[#050505] pt-10 pb-24 md:py-12 px-4 sm:px-6 md:px-12 lg:px-16">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-300" />
          <Link
            href="/"
            className="text-white tracking-[0.16em] uppercase font-medium"
          >
            Mukul Gautam
          </Link>
          <span>• Wedding Cinematographer</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/book" className="hover:text-white transition-colors">
            Broker Portal
          </Link>
          <Link
            href="/admin"
            className="hover:text-amber-200 transition-colors"
          >
            Admin Console
          </Link>
          <span>© 2026 Mukul Gautam</span>
        </div>
      </div>
    </footer>
  );
}
