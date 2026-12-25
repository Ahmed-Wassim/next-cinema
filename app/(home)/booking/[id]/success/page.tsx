"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  Sparkles,
  Ticket,
} from "lucide-react";

import { TicketCard } from "@/components/home/TicketCard";
import { getBookingConfirmation } from "@/services/homeService";
import type { BookingConfirmation } from "@/types/home";

interface Props {
  params: Promise<{ id: string }>;
}

export default function BookingSuccessPage({ params }: Props) {
  const [booking, setBooking] = useState<BookingConfirmation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const { id } = await params;
        const res = await getBookingConfirmation(id);
        setBooking(res.data?.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    void fetchBooking();
  }, [params]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-10 text-center shadow-[var(--t-shadow)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--t-accent)]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--t-accent)]">
            Confirming Booking
          </p>
          <h1 className="font-display mt-3 text-2xl font-bold text-[var(--t-ink)]">
            Finalizing your ticket details
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--t-muted)]">
            We&apos;re fetching your receipt, seat details, and payment status.
          </p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    notFound();
  }

  const movieTitle = booking.movie?.title ?? "Your Movie";
  const branch = booking.showtime?.branch;
  const hall = booking.showtime?.hall;
  const transactionRef = booking.payment?.transaction_ref;

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <section className="overflow-hidden rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] shadow-[var(--t-shadow)] [backdrop-filter:var(--t-backdrop)]">
          <div className="grid gap-8 px-6 py-8 sm:px-8 lg:grid-cols-[1.3fr_0.9fr] lg:px-10 lg:py-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-[var(--t-radius-badge)] border border-[var(--t-success)]/40 bg-[var(--success-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--success-ink)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Payment Successful
              </div>

              <h1 className="font-display mt-5 max-w-2xl text-4xl font-bold tracking-[var(--t-heading-tracking)] text-[var(--t-ink)] sm:text-5xl">
                Your night at the cinema is officially booked.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--t-muted)] sm:text-base">
                {movieTitle} is confirmed. Keep this page handy for entry and
                arrive a few minutes early to settle in before showtime.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <DetailPill icon={<Ticket className="h-4 w-4" />}>
                  Booking #{booking.id}
                </DetailPill>
                {branch ? <DetailPill>{branch}</DetailPill> : null}
                {hall ? <DetailPill>{hall}</DetailPill> : null}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/movies"
                  className="inline-flex items-center gap-2 rounded-[var(--t-radius-btn)] border-[length:var(--t-border-w)] border-[var(--t-accent)] bg-[var(--t-accent)] px-5 py-3 text-sm font-semibold text-[var(--t-accent-ink)] shadow-[var(--t-shadow-btn)] transition hover:opacity-90"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Browse More Movies
                </Link>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-[var(--t-radius-btn)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-bg-2)] px-5 py-3 text-sm font-semibold text-[var(--t-ink)] transition hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
                >
                  <Download className="h-4 w-4" />
                  Print Confirmation
                </button>
              </div>
            </div>

            <div className="rounded-[var(--t-radius)] border border-[var(--t-line-soft)] bg-[var(--t-bg-2)] p-6">
              <div className="flex items-center gap-2 text-[var(--t-accent)]">
                <Sparkles className="h-4 w-4" />
                <p className="text-xs font-semibold uppercase tracking-[0.22em]">
                  What Happens Next
                </p>
              </div>

              <div className="mt-6 space-y-5">
                <TimelineItem
                  title="Check your details"
                  body="Review the movie, hall, showtime, and seat information below before you head out."
                />
                <TimelineItem
                  title="Show your reference"
                  body="Present your booking reference or payment confirmation when you arrive at the cinema."
                />
                <TimelineItem
                  title="Enjoy the show"
                  body="Doors usually open a little before showtime, so arriving early gives you time to settle in."
                />
              </div>

              {transactionRef ? (
                <div className="mt-6 rounded-[var(--t-radius-sm)] border border-[var(--t-line)] bg-[var(--t-surface)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent)]">
                    Payment Reference
                  </p>
                  <p className="mt-2 break-all font-mono text-sm text-[var(--t-ink)]">
                    {transactionRef}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <TicketCard booking={booking} />
      </div>
    </div>
  );
}

function DetailPill({
  children,
  icon,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-[var(--t-radius-badge)] border border-[var(--t-line)] bg-[var(--t-bg-2)] px-3.5 py-1.5 text-sm font-medium text-[var(--t-ink)]">
      {icon}
      <span>{children}</span>
    </div>
  );
}

function TimelineItem({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex gap-3">
      <div className="mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-[var(--t-accent)]" />
      <div>
        <h2 className="text-sm font-semibold text-[var(--t-ink)]">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--t-muted)]">{body}</p>
      </div>
    </div>
  );
}
