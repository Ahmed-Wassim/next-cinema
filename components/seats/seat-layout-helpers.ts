import {
  getChairDefinition,
  type ChairShape,
} from "@/components/seats/chair-definitions";
import type { LayoutSeat } from "@/types/seat-layout";

export type AisleMode = "none" | "center" | "sides";

let keySeq = 0;

export function makeLayoutKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `seat-new-${Date.now()}-${++keySeq}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Increment an alphabetic row label ("A" -> "B", "Z" -> "AA"). */
export function incrementRowLabel(label: string): string {
  const clean = label.trim().toUpperCase();
  if (!clean) return "A";
  const last = clean.charCodeAt(clean.length - 1);
  if (last >= 65 && last < 90) {
    return clean.slice(0, -1) + String.fromCharCode(last + 1);
  }
  if (last === 90) {
    return `${clean}A`;
  }
  return "A";
}

export function getNextRowLabel(seats: LayoutSeat[]): string {
  if (seats.length === 0) return "A";
  const labels = [...new Set(seats.map((s) => s.row.trim().toUpperCase()).filter(Boolean))];
  if (labels.length === 0) return "A";
  labels.sort((a, b) => a.length - b.length || a.localeCompare(b));
  return incrementRowLabel(labels[labels.length - 1]!);
}

export function getNextSeatNumber(seats: LayoutSeat[], row: string): number {
  const clean = row.trim().toUpperCase();
  let max = 0;
  for (const s of seats) {
    if (s.row.trim().toUpperCase() !== clean) continue;
    const n = Number.parseInt(s.number, 10);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return max + 1;
}

export function getNextRowY(
  seats: LayoutSeat[],
  rowGap = 18,
  topMargin = 120,
): number {
  if (seats.length === 0) return topMargin;
  let maxBottom = 0;
  for (const s of seats) {
    maxBottom = Math.max(maxBottom, s.pos_y + s.height);
  }
  return Math.round(maxBottom + rowGap);
}

export interface BuildRowOptions {
  hallWidth: number;
  hallId: number;
  row: string;
  count: number;
  shape: ChairShape;
  tierId: number;
  y: number;
  gapX: number;
  aisle: AisleMode;
  curve: number;
  startSortOrder: number;
}

/** Build a single centered row of seats with optional aisle(s) and curve arc. */
export function buildRowSeats(opts: BuildRowOptions): LayoutSeat[] {
  const {
    hallWidth,
    hallId,
    row,
    count,
    shape,
    tierId,
    y,
    gapX,
    aisle,
    curve,
    startSortOrder,
  } = opts;

  const def = getChairDefinition(shape);
  const safeCount = Math.max(1, Math.floor(count));
  const aisleWidth = 34;

  const extraBefore = (index: number): number => {
    if (aisle === "center" && safeCount >= 4) {
      return index >= Math.floor(safeCount / 2) ? aisleWidth : 0;
    }
    if (aisle === "sides" && safeCount >= 6) {
      const side = Math.max(1, Math.floor(safeCount / 4));
      let extra = 0;
      if (index >= side) extra += aisleWidth;
      if (index >= safeCount - side) extra += aisleWidth;
      return extra;
    }
    return 0;
  };

  const totalExtra = safeCount > 0 ? extraBefore(safeCount - 1) : 0;
  const totalW = safeCount * def.width + Math.max(0, safeCount - 1) * gapX + totalExtra;
  const startX = (hallWidth - totalW) / 2;

  const result: LayoutSeat[] = [];
  for (let i = 0; i < safeCount; i++) {
    const t = safeCount > 1 ? (i / (safeCount - 1)) * 2 - 1 : 0;
    const arcY = (1 - t * t) * curve;
    result.push({
      layoutKey: makeLayoutKey(),
      hall_id: hallId,
      price_tier_id: tierId,
      row: row.trim() || "A",
      number: String(i + 1),
      pos_x: Math.round(startX + i * (def.width + gapX) + extraBefore(i)),
      pos_y: Math.round(y + arcY),
      rotation: curve
        ? Math.round(-t * Math.sign(curve) * Math.min(18, Math.abs(curve) * 0.55))
        : 0,
      width: def.width,
      height: def.height,
      shape,
      sort_order: startSortOrder + i,
      is_active: true,
    });
  }
  return result;
}

/** Renumber selected seats left-to-right (or right-to-left when reverse=true). */
export function renumberSeats(
  seats: LayoutSeat[],
  selectedKeys: Set<string>,
  reverse = false,
): LayoutSeat[] {
  const selected = seats
    .filter((s) => selectedKeys.has(s.layoutKey))
    .sort((a, b) => a.pos_x - b.pos_x || a.pos_y - b.pos_y);

  if (selected.length === 0) return seats;
  const ordered = reverse ? [...selected].reverse() : selected;
  const numMap = new Map<string, string>();
  ordered.forEach((s, idx) => numMap.set(s.layoutKey, String(idx + 1)));

  return seats.map((s) =>
    numMap.has(s.layoutKey) ? { ...s, number: numMap.get(s.layoutKey)! } : s,
  );
}
