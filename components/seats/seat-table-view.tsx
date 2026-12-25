"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DashboardTableSkeleton } from "@/components/dashboard-table-skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getChairDefinition } from "@/components/seats/chair-definitions";
import { SeatTabs } from "@/components/seats/seat-tabs";
import { extractPaginated } from "@/lib/extract-paginated";
import { getHalls } from "@/services/hallService";
import { deleteSeat, getSeats, updateSeat } from "@/services/seatService";
import type { Hall } from "@/types/hall";
import type { Seat } from "@/types/seat";

export function SeatTableView() {
  const [halls, setHalls] = useState<Hall[]>([]);
  const [hallId, setHallId] = useState<number>(0);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Seat | null>(null);
  const [busy, setBusy] = useState(false);

  const hallNameById = useMemo(() => {
    const m = new Map<number, string>();
    halls.forEach((h) => m.set(h.id, h.name));
    return m;
  }, [halls]);

  const load = useCallback(async (targetHallId: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getSeats({
        hall_id: targetHallId || undefined,
        per_page: 500,
      });
      setSeats(extractPaginated<Seat>(res).data);
    } catch {
      setError("Could not load seats.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const res = await getHalls({ per_page: 200 });
        const list = extractPaginated<Hall>(res).data;
        setHalls(list);
        const firstId = list[0]?.id ?? 0;
        setHallId(firstId);
        await load(firstId);
      } catch {
        setError("Could not load halls.");
        setLoading(false);
      }
    })();
  }, [load]);

  const handleToggleActive = async (seat: Seat) => {
    const nextActive = seat.is_active === false;
    try {
      await updateSeat(seat.id, {
        hall_id: seat.hall_id,
        price_tier_id: seat.price_tier_id ?? seat.price_tier?.id,
        row: seat.row || "A",
        number: seat.number || "1",
        pos_x: Number(seat.pos_x) || 0,
        pos_y: Number(seat.pos_y) || 0,
        rotation: Number(seat.rotation) || 0,
        width: Number(seat.width) || 32,
        height: Number(seat.height) || 32,
        shape: seat.shape || "rect",
        sort_order: Number(seat.sort_order) || 0,
        is_active: nextActive,
      });
      setSeats((prev) =>
        prev.map((s) => (s.id === seat.id ? { ...s, is_active: nextActive } : s)),
      );
    } catch {
      setError("Could not update seat status.");
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteSeat(deleting.id);
      setSeats((prev) => prev.filter((s) => s.id !== deleting.id));
      setDeleting(null);
    } catch {
      setError("Could not delete seat (it may have issued tickets).");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <SeatTabs />
          <div className="h-5 w-px bg-[var(--t-line-soft)]" />
          <Select
            value={hallId ? String(hallId) : "all"}
            onValueChange={(v) => {
              const next = v === "all" ? 0 : Number(v);
              setHallId(next);
              void load(next);
            }}
          >
            <SelectTrigger className="h-8 w-[190px] text-xs">
              <SelectValue placeholder="Filter by hall" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All halls</SelectItem>
              {halls.map((h) => (
                <SelectItem key={h.id} value={String(h.id)}>
                  {h.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span className="text-xs tabular-nums text-[var(--t-muted)]">
          {seats.length} seats
        </span>
      </div>

      {error && (
        <div className="rounded-[var(--t-radius-sm)] border border-[var(--t-danger)]/40 bg-[var(--t-surface)] px-4 py-2 text-xs text-[var(--t-danger)]">
          {error}
        </div>
      )}

      <div className="cinema-surface overflow-hidden">
        {loading ? (
          <DashboardTableSkeleton columns={6} rows={8} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Seat</TableHead>
                <TableHead>Hall</TableHead>
                <TableHead>Chair Type</TableHead>
                <TableHead>Price Tier</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {seats.map((seat) => {
                const def = getChairDefinition(seat.shape);
                const active = seat.is_active !== false;
                return (
                  <TableRow key={seat.id}>
                    <TableCell className="font-semibold">
                      {seat.row}
                      {seat.number}
                    </TableCell>
                    <TableCell className="text-[var(--t-muted)]">
                      {hallNameById.get(seat.hall_id) ?? `#${seat.hall_id}`}
                    </TableCell>
                    <TableCell>{def.name}</TableCell>
                    <TableCell>
                      {seat.price_tier ? (
                        <span className="inline-flex items-center gap-1.5 text-xs">
                          <span
                            className="h-2.5 w-2.5 rounded-[3px]"
                            style={{ backgroundColor: seat.price_tier.color || "var(--t-accent)" }}
                          />
                          {seat.price_tier.name}
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--t-muted)]">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(seat)}
                        className="cursor-pointer"
                        title="Toggle active"
                      >
                        <Badge variant={active ? "success" : "secondary"}>
                          {active ? "Active" : "Inactive"}
                        </Badge>
                      </button>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-[var(--t-danger)]"
                        onClick={() => setDeleting(seat)}
                        title="Delete seat"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {seats.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-[var(--t-muted)]">
                    No seats found. Open the Studio tab to design this hall.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete seat"
        description={
          deleting
            ? `Delete seat ${deleting.row}${deleting.number}? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        loading={busy}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
