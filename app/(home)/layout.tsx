import Link from "next/link";
import { ArrowUpRight, Film } from "lucide-react";

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="home-header sticky top-0 z-50 border-b border-[var(--border)]">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-5 px-5 py-4 sm:px-8">
          <Link href="/movies" className="group flex shrink-0 items-center gap-3.5">
            <div className="home-brand-seal flex h-11 w-11 items-center justify-center rounded-full transition-colors group-hover:border-[var(--accent)]">
              <Film className="h-[18px] w-[18px]" />
            </div>
            <span className="font-display text-xl leading-none tracking-tight text-[var(--text-primary)]">
              Lumière
              <span className="mt-1.5 block font-sans text-[9px] font-semibold tracking-[0.18em] text-[var(--text-muted)]">
                PICTURE HOUSE
              </span>
            </span>
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-4 text-sm sm:gap-8">
            <Link
              href="/movies"
              aria-current="page"
              className="py-2 font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent)]"
            >
              Now showing
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--border)] px-4 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              Sign in
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <div className="min-h-[65vh]">{children}</div>

      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-2 px-5 py-7 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} Lumière Picture House</span>
          <span>Take a seat. Stay for the story.</span>
        </div>
      </footer>
    </div>
  );
}
