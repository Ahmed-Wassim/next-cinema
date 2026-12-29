"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ArrowLeftRight,
  Copy,
  Grid3X3,
  Hand,
  HelpCircle,
  Maximize2,
  Minus,
  MousePointer2,
  Paintbrush2,
  Plus,
  Redo2,
  Save,
  Trash2,
  Undo2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CHAIR_DEFINITIONS,
  getChairDefinition,
  type ChairShape,
} from "@/components/seats/chair-definitions";
import { SeatChairSvg } from "@/components/seats/chair-svg";
import {
  buildRowSeats,
  getNextRowLabel,
  getNextRowY,
  getNextSeatNumber,
  incrementRowLabel,
  makeLayoutKey,
  renumberSeats,
  type AisleMode,
} from "@/components/seats/seat-layout-helpers";
import { SeatTabs } from "@/components/seats/seat-tabs";
import { useCanvasViewport } from "@/hooks/use-canvas-viewport";
import { extractPaginated } from "@/lib/extract-paginated";
import { cn } from "@/lib/utils";
import { getHalls } from "@/services/hallService";
import { getPriceTiers } from "@/services/priceTierService";
import { bulkInsertSeats, getSeats } from "@/services/seatService";
import type { Hall } from "@/types/hall";
import type { PriceTier } from "@/types/price-tier";
import type { Seat } from "@/types/seat";
import type { LayoutSeat } from "@/types/seat-layout";

type Tool = "select" | "pan" | "place" | "paint";
type PanelTab = "build" | "inspect";

const HALL_W = 920;
const HALL_H = 620;
const SNAP_STEP = 4;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

function toLayoutSeat(seat: Seat, fallbackHallId: number, fallbackTierId: number): LayoutSeat {
  const def = getChairDefinition(seat.shape);
  const w = Number(seat.width);
  const h = Number(seat.height);
  const tierId =
    typeof seat.price_tier_id === "number"
      ? seat.price_tier_id
      : seat.price_tier?.id ?? fallbackTierId;

  return {
    id: seat.id,
    layoutKey: `seat-${seat.id}`,
    hall_id: seat.hall_id ?? fallbackHallId,
    price_tier_id: tierId,
    row: seat.row || seat.row_label || "A",
    number: seat.number || seat.col_label || "1",
    pos_x: Number(seat.pos_x) || 0,
    pos_y: Number(seat.pos_y) || 0,
    rotation: Number(seat.rotation) || 0,
    width: Number.isFinite(w) && w >= 12 ? w : def.width,
    height: Number.isFinite(h) && h >= 12 ? h : def.height,
    shape: seat.shape || def.shape,
    sort_order: Number(seat.sort_order) || 0,
    is_active: seat.is_active !== false,
  };
}

function getApiErrorMessage(err: unknown): string {
  if (err && typeof err === "object") {
    const e = err as {
      response?: { data?: { message?: string; errors?: Record<string, string[]> } };
      message?: string;
    };
    const firstFieldError = e.response?.data?.errors
      ? Object.values(e.response.data.errors).flat()[0]
      : undefined;
    if (firstFieldError) return firstFieldError;
    if (e.response?.data?.message) return e.response.data.message;
    if (e.message) return e.message;
  }
  return "Could not save layout.";
}

type DragState =
  | { type: "pan"; startX: number; startY: number; vpX: number; vpY: number }
  | {
      type: "move";
      startWorld: { x: number; y: number };
      origins: Map<string, { x: number; y: number }>;
      pushed: boolean;
    }
  | { type: "marquee"; startWorld: { x: number; y: number } }
  | { type: "paint"; pushed: boolean };

export function SeatStudio() {
  const svgRef = useRef<SVGSVGElement>(null);
  const minimapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const curveBaseYRef = useRef<Map<string, number>>(new Map());

  const {
    viewport,
    setViewport,
    zoomCenter,
    handleWheelZoom,
    fitToBounds,
    centerOnWorld,
    screenToWorld,
    minZoom,
    maxZoom,
  } = useCanvasViewport({ initial: { x: 20, y: 20, zoom: 0.9 } });

  const [halls, setHalls] = useState<Hall[]>([]);
  const [tiers, setTiers] = useState<PriceTier[]>([]);
  const [hallId, setHallId] = useState<number>(0);

  const [seats, setSeats] = useState<LayoutSeat[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const [tool, setTool] = useState<Tool>("select");
  const [panelTab, setPanelTab] = useState<PanelTab>("build");
  const [helpOpen, setHelpOpen] = useState(false);

  const [activeShape, setActiveShape] = useState<ChairShape>("rect");
  const [activeTierId, setActiveTierId] = useState<number>(0);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [spaceDown, setSpaceDown] = useState(false);

  const [past, setPast] = useState<LayoutSeat[][]>([]);
  const [future, setFuture] = useState<LayoutSeat[][]>([]);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [curveValue, setCurveValue] = useState(0);

  const [addRowForm, setAddRowForm] = useState({
    row: "A",
    count: 10,
    shape: "rect" as ChairShape,
    tierId: 0,
    aisle: "center" as AisleMode,
    gapX: 9,
    curve: 0,
  });

  const [gridForm, setGridForm] = useState({
    rows: 6,
    cols: 12,
    startRow: "A",
    shape: "rect" as ChairShape,
    tierId: 0,
    aisle: "center" as AisleMode,
    gapX: 9,
    gapY: 18,
    curve: 0,
  });

  const seatsRef = useRef(seats);
  const selectedRef = useRef(selectedKeys);
  useEffect(() => {
    seatsRef.current = seats;
    selectedRef.current = selectedKeys;
  }, [seats, selectedKeys]);

  const hallBounds = useMemo(() => ({ minX: 0, minY: 0, maxX: HALL_W, maxY: HALL_H }), []);
  const tiersForHall = useMemo(() => tiers.filter((t) => t.hall_id === hallId), [tiers, hallId]);
  const tierById = useMemo(() => {
    const m = new Map<number, PriceTier>();
    tiers.forEach((t) => m.set(t.id, t));
    return m;
  }, [tiers]);

  const hasPersistedSeats = useMemo(() => seats.some((s) => Boolean(s.id)), [seats]);

  const snapVal = useCallback(
    (v: number) => (snapEnabled ? Math.round(v / SNAP_STEP) * SNAP_STEP : Math.round(v)),
    [snapEnabled],
  );

  const flash = useCallback((kind: "ok" | "err", text: string) => {
    setFeedback({ kind, text });
    window.setTimeout(() => {
      setFeedback((cur) => (cur?.text === text ? null : cur));
    }, 3600);
  }, []);

  const pushHistory = useCallback((snapshot: LayoutSeat[]) => {
    setPast((p) => [...p.slice(-49), snapshot]);
    setFuture([]);
    setDirty(true);
  }, []);

  const commitSeats = useCallback(
    (next: LayoutSeat[]) => {
      pushHistory(seatsRef.current);
      setSeats(next);
    },
    [pushHistory],
  );

  const setSelection = useCallback((next: Set<string>) => {
    setSelectedKeys(next);
    setCurveValue(0);
    setPanelTab(next.size > 0 ? "inspect" : "build");
  }, []);

  const fitHall = useCallback(
    (targetSeats?: LayoutSeat[]) => {
      const list = targetSeats ?? seatsRef.current;
      const pad = 38;
      if (list.length > 0) {
        let minX = 0;
        let minY = 0;
        let maxX = HALL_W;
        let maxY = HALL_H;
        for (const s of list) {
          minX = Math.min(minX, s.pos_x);
          minY = Math.min(minY, s.pos_y);
          maxX = Math.max(maxX, s.pos_x + s.width);
          maxY = Math.max(maxY, s.pos_y + s.height);
        }
        fitToBounds(svgRef.current, { minX, minY, maxX, maxY }, pad, 1.3);
        return;
      }
      fitToBounds(svgRef.current, hallBounds, pad, 1.25);
    },
    [fitToBounds, hallBounds],
  );

  /* ---- Initial Load ---- */
  useEffect(() => {
    void (async () => {
      try {
        const [hRes, tRes] = await Promise.all([
          getHalls({ per_page: 200 }),
          getPriceTiers({ per_page: 500 }),
        ]);
        const loadedHalls = extractPaginated<Hall>(hRes).data;
        const loadedTiers = extractPaginated<PriceTier>(tRes).data;
        setHalls(loadedHalls);
        setTiers(loadedTiers);
        if (loadedHalls.length > 0) setHallId(loadedHalls[0]!.id);
        else setLoading(false);
      } catch {
        setFeedback({ kind: "err", text: "Failed to load halls or price tiers." });
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hallId || tiersForHall.length === 0) return;
    const firstTier = tiersForHall[0]!.id;
    /* eslint-disable react-hooks/set-state-in-effect -- keep the selected tier valid when tiers load */
    if (!tiersForHall.some((t) => t.id === activeTierId)) setActiveTierId(firstTier);
    if (!tiersForHall.some((t) => t.id === addRowForm.tierId)) {
      setAddRowForm((f) => ({ ...f, tierId: firstTier }));
    }
    if (!tiersForHall.some((t) => t.id === gridForm.tierId)) {
      setGridForm((g) => ({ ...g, tierId: firstTier }));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [hallId, tiersForHall, activeTierId, addRowForm.tierId, gridForm.tierId]);

  const loadHallSeats = useCallback(
    async (targetHallId: number) => {
      if (!targetHallId) return;
      setLoading(true);
      setFeedback(null);
      try {
        const res = await getSeats({ hall_id: targetHallId, per_page: 1000 });
        const raw = extractPaginated<Seat>(res).data.filter((s) => s.hall_id === targetHallId);
        const fallbackTier = tiers.find((t) => t.hall_id === targetHallId)?.id ?? 0;
        const mapped = raw.map((s) => toLayoutSeat(s, targetHallId, fallbackTier));
        setSeats(mapped);
        setSelectedKeys(new Set());
        setPanelTab("build");
        setAddRowForm((f) => ({ ...f, row: getNextRowLabel(mapped) }));
        setPast([]);
        setFuture([]);
        setDirty(false);
        requestAnimationFrame(() => fitHall(mapped));
      } catch {
        setFeedback({ kind: "err", text: "Could not load seats for this hall." });
      } finally {
        setLoading(false);
      }
    },
    [tiers, fitHall],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load seats whenever the hall changes
    if (hallId) void loadHallSeats(hallId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hallId]);

  /* ---- Wheel Zoom ---- */
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => handleWheelZoom(svg, e);
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [handleWheelZoom]);

  /* ---- Undo / Redo / Delete / Shortcuts ---- */
  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const prev = p[p.length - 1]!;
      setFuture((f) => [seatsRef.current, ...f]);
      setSeats(prev);
      setDirty(true);
      return p.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0]!;
      setPast((p) => [...p, seatsRef.current]);
      setSeats(next);
      setDirty(true);
      return f.slice(1);
    });
  }, []);

  const handleDeleteSelected = useCallback(() => {
    if (selectedRef.current.size === 0) return;
    commitSeats(seatsRef.current.filter((s) => !selectedRef.current.has(s.layoutKey)));
    setSelection(new Set());
  }, [commitSeats, setSelection]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setSpaceDown(true);
      } else if (e.key.toLowerCase() === "v") setTool("select");
      else if (e.key.toLowerCase() === "h") setTool("pan");
      else if (e.key.toLowerCase() === "a") setTool("place");
      else if (e.key.toLowerCase() === "p") setTool("paint");
      else if (e.key.toLowerCase() === "f") fitHall();
      else if (e.key === "Escape") setSelection(new Set());
      else if (e.key === "Delete" || e.key === "Backspace") handleDeleteSelected();
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
        e.preventDefault();
        setSelection(new Set(seatsRef.current.map((s) => s.layoutKey)));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpaceDown(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [fitHall, handleDeleteSelected, handleUndo, handleRedo, setSelection]);

  const seatColor = useCallback(
    (tierId: number) => tierById.get(tierId)?.color || "var(--t-accent)",
    [tierById],
  );

  /* ---- Row Labels (Clickable) ---- */
  const rowLabels = useMemo(() => {
    const byRow = new Map<string, LayoutSeat[]>();
    seats.forEach((s) => {
      const arr = byRow.get(s.row) ?? [];
      arr.push(s);
      byRow.set(s.row, arr);
    });
    return [...byRow.entries()].map(([row, arr]) => ({
      row,
      keys: arr.map((s) => s.layoutKey),
      allSelected: arr.every((s) => selectedKeys.has(s.layoutKey)),
      minX: Math.min(...arr.map((s) => s.pos_x)),
      maxX: Math.max(...arr.map((s) => s.pos_x + s.width)),
      avgY: arr.reduce((a, s) => a + s.pos_y + s.height / 2, 0) / arr.length,
    }));
  }, [seats, selectedKeys]);

  const selectRow = (rowKeys: string[], additive: boolean) => {
    const next = new Set<string>(additive ? selectedRef.current : []);
    rowKeys.forEach((k) => next.add(k));
    setSelection(next);
  };

  /* ---- Pointer Interactions ---- */
  const onCanvasPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;

    const target = e.target as Element;
    if (target.closest?.("[data-row-label]")) return;

    if (e.button === 1 || tool === "pan" || spaceDown) {
      e.preventDefault();
      dragRef.current = {
        type: "pan",
        startX: e.clientX,
        startY: e.clientY,
        vpX: viewport.x,
        vpY: viewport.y,
      };
      svg.setPointerCapture(e.pointerId);
      return;
    }

    if (e.button !== 0) return;

    const seatKey = target.closest?.("[data-seat-key]")?.getAttribute("data-seat-key") ?? null;
    const worldPt = screenToWorld(svg, e.clientX, e.clientY);

    if (tool === "paint") {
      if (seatKey && activeTierId) {
        pushHistory(seatsRef.current);
        setSeats((prev) =>
          prev.map((s) => (s.layoutKey === seatKey ? { ...s, price_tier_id: activeTierId } : s)),
        );
        dragRef.current = { type: "paint", pushed: true };
        svg.setPointerCapture(e.pointerId);
      }
      return;
    }

    if (tool === "place") {
      const def = getChairDefinition(activeShape);
      const selectedOne = seatsRef.current.find((s) => selectedRef.current.has(s.layoutKey));
      const rowLabel =
        selectedOne?.row ??
        (seatsRef.current.length > 0 ? seatsRef.current[seatsRef.current.length - 1]!.row : "A");
      const nextNum = getNextSeatNumber(seatsRef.current, rowLabel);
      const newSeat: LayoutSeat = {
        layoutKey: makeLayoutKey(),
        hall_id: hallId,
        price_tier_id: activeTierId || (tiersForHall[0]?.id ?? 0),
        row: rowLabel,
        number: String(nextNum),
        pos_x: clamp(snapVal(worldPt.x - def.width / 2), 0, HALL_W - def.width),
        pos_y: clamp(snapVal(worldPt.y - def.height / 2), 0, HALL_H - def.height),
        rotation: 0,
        width: def.width,
        height: def.height,
        shape: def.shape,
        sort_order: seatsRef.current.length + 1,
        is_active: true,
      };
      commitSeats([...seatsRef.current, newSeat]);
      setSelection(new Set([newSeat.layoutKey]));
      return;
    }

    if (seatKey) {
      let nextSel = selectedRef.current;
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        nextSel = new Set(selectedRef.current);
        if (nextSel.has(seatKey)) nextSel.delete(seatKey);
        else nextSel.add(seatKey);
        setSelection(nextSel);
      } else if (!selectedRef.current.has(seatKey)) {
        nextSel = new Set([seatKey]);
        setSelection(nextSel);
      }
      const origins = new Map<string, { x: number; y: number }>();
      for (const s of seatsRef.current) {
        if (nextSel.has(s.layoutKey)) origins.set(s.layoutKey, { x: s.pos_x, y: s.pos_y });
      }
      dragRef.current = { type: "move", startWorld: worldPt, origins, pushed: false };
      setCurveValue(0);
      svg.setPointerCapture(e.pointerId);
    } else {
      if (!e.shiftKey) setSelection(new Set());
      dragRef.current = { type: "marquee", startWorld: worldPt };
      svg.setPointerCapture(e.pointerId);
    }
  };

  const onCanvasPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    const drag = dragRef.current;
    if (!svg) return;

    if (!drag) {
      const key = (e.target as Element).closest?.("[data-seat-key]")?.getAttribute("data-seat-key") ?? null;
      setHoveredKey(key);
      setTooltipPos(key ? { x: e.clientX + 14, y: e.clientY + 14 } : null);
      return;
    }

    setTooltipPos(null);

    if (drag.type === "pan") {
      setViewport((vp) => ({
        ...vp,
        x: drag.vpX + (e.clientX - drag.startX),
        y: drag.vpY + (e.clientY - drag.startY),
      }));
      return;
    }

    if (drag.type === "paint" && activeTierId) {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const seatKey = el?.closest?.("[data-seat-key]")?.getAttribute("data-seat-key");
      if (seatKey) {
        setSeats((prev) =>
          prev.map((s) =>
            s.layoutKey === seatKey && s.price_tier_id !== activeTierId
              ? { ...s, price_tier_id: activeTierId }
              : s,
          ),
        );
      }
      return;
    }

    const pt = screenToWorld(svg, e.clientX, e.clientY);

    if (drag.type === "move") {
      if (!drag.pushed) {
        pushHistory(seatsRef.current);
        drag.pushed = true;
      }
      const dx = pt.x - drag.startWorld.x;
      const dy = pt.y - drag.startWorld.y;
      let guideX: number | null = null;
      let guideY: number | null = null;

      setSeats((prev) =>
        prev.map((s) => {
          const origin = drag.origins.get(s.layoutKey);
          if (!origin) return s;
          const nx = clamp(snapVal(origin.x + dx), 0, HALL_W - s.width);
          const ny = clamp(snapVal(origin.y + dy), 0, HALL_H - s.height);
          if (drag.origins.size === 1) {
            for (const other of prev) {
              if (other.layoutKey === s.layoutKey) continue;
              if (Math.abs(other.pos_x - nx) < 2) guideX = other.pos_x;
              if (Math.abs(other.pos_y - ny) < 2) guideY = other.pos_y;
            }
          }
          return { ...s, pos_x: nx, pos_y: ny };
        }),
      );
      setGuides({ x: guideX, y: guideY });
      return;
    }

    if (drag.type === "marquee") {
      setMarquee({
        x: Math.min(drag.startWorld.x, pt.x),
        y: Math.min(drag.startWorld.y, pt.y),
        w: Math.abs(pt.x - drag.startWorld.x),
        h: Math.abs(pt.y - drag.startWorld.y),
      });
    }
  };

  const onCanvasPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    svgRef.current?.releasePointerCapture?.(e.pointerId);

    if (drag?.type === "marquee" && marquee) {
      if (marquee.w > 4 || marquee.h > 4) {
        const hit = new Set<string>(e.shiftKey ? selectedRef.current : []);
        for (const s of seatsRef.current) {
          const cx = s.pos_x + s.width / 2;
          const cy = s.pos_y + s.height / 2;
          if (cx >= marquee.x && cx <= marquee.x + marquee.w && cy >= marquee.y && cy <= marquee.y + marquee.h) {
            hit.add(s.layoutKey);
          }
        }
        setSelection(hit);
      }
      setMarquee(null);
    }
    setGuides({ x: null, y: null });
  };

  /* ---- Builders (Append Row, Replace Grid, Presets) ---- */
  const handleAddRow = () => {
    const tierId = addRowForm.tierId || activeTierId || tiersForHall[0]?.id || 0;
    const rowLabel = addRowForm.row.trim() || getNextRowLabel(seats);
    const y = getNextRowY(seats, 18, 120);
    const newRow = buildRowSeats({
      hallWidth: HALL_W,
      hallId,
      row: rowLabel,
      count: clamp(addRowForm.count, 1, 30),
      shape: addRowForm.shape,
      tierId,
      y,
      gapX: Math.max(2, addRowForm.gapX),
      aisle: addRowForm.aisle,
      curve: clamp(addRowForm.curve, -45, 45),
      startSortOrder: seats.length + 1,
    });
    const next = [...seats, ...newRow];
    commitSeats(next);
    setSelection(new Set(newRow.map((s) => s.layoutKey)));
    setAddRowForm((f) => ({ ...f, row: incrementRowLabel(rowLabel) }));
    requestAnimationFrame(() => fitHall(next));
    flash("ok", `Added Row ${rowLabel} (${newRow.length} seats).`);
  };

  const handleGenerateGrid = () => {
    const rows = clamp(Number(gridForm.rows) || 5, 1, 20);
    const cols = clamp(Number(gridForm.cols) || 10, 1, 30);
    const def = getChairDefinition(gridForm.shape);
    const tierId = gridForm.tierId || activeTierId || tiersForHall[0]?.id || 0;

    let label = gridForm.startRow.trim() || "A";
    let y = 120;
    const generated: LayoutSeat[] = [];

    for (let r = 0; r < rows; r++) {
      generated.push(
        ...buildRowSeats({
          hallWidth: HALL_W,
          hallId,
          row: label,
          count: cols,
          shape: gridForm.shape,
          tierId,
          y,
          gapX: Math.max(2, gridForm.gapX),
          aisle: gridForm.aisle,
          curve: clamp(gridForm.curve, -45, 45),
          startSortOrder: generated.length + 1,
        }),
      );
      label = incrementRowLabel(label);
      y += def.height + Math.max(4, gridForm.gapY);
    }

    commitSeats(generated);
    setSelection(new Set());
    setAddRowForm((f) => ({ ...f, row: label }));
    requestAnimationFrame(() => fitHall(generated));
    flash("ok", `Generated ${generated.length} seats (${rows}×${cols}).`);
  };

  const applyPreset = (preset: "imax" | "standard" | "vip" | "clear") => {
    if (preset === "clear") {
      commitSeats([]);
      setSelection(new Set());
      setAddRowForm((f) => ({ ...f, row: "A" }));
      flash("ok", "Cleared hall canvas (save to persist).");
      return;
    }

    const defaultTier = activeTierId || tiersForHall[0]?.id || 0;
    const altTier = tiersForHall[1]?.id ?? defaultTier;
    const coupleTier = tiersForHall[2]?.id ?? altTier;
    const generated: LayoutSeat[] = [];

    const pushRow = (
      row: string,
      count: number,
      shape: ChairShape,
      tierId: number,
      y: number,
      gapX: number,
      aisle: AisleMode,
      curve: number,
    ) => {
      generated.push(
        ...buildRowSeats({
          hallWidth: HALL_W,
          hallId,
          row,
          count,
          shape,
          tierId,
          y,
          gapX,
          aisle,
          curve,
          startSortOrder: generated.length + 1,
        }),
      );
    };

    if (preset === "imax") {
      pushRow("A", 10, "rect", defaultTier, 120, 8, "center", 16);
      pushRow("B", 12, "rect", defaultTier, 168, 8, "center", 20);
      pushRow("C", 14, "rect", defaultTier, 216, 8, "center", 24);
      pushRow("D", 14, "rect", defaultTier, 264, 8, "center", 26);
      pushRow("E", 12, "rounded_rect", altTier, 326, 10, "center", 24);
      pushRow("F", 12, "rounded_rect", altTier, 382, 10, "center", 26);
      pushRow("G", 6, "sofa", coupleTier, 452, 16, "none", 16);
      pushRow("H", 8, "wheelchair", defaultTier, 520, 22, "center", 0);
    } else if (preset === "standard") {
      ["A", "B", "C", "D", "E", "F", "G"].forEach((row, idx) => {
        pushRow(row, 12, "rect", idx >= 5 ? altTier : defaultTier, 120 + idx * 58, 10, "center", 0);
      });
    } else {
      pushRow("A", 8, "rounded_rect", altTier, 145, 18, "none", 10);
      pushRow("B", 8, "rounded_rect", altTier, 215, 18, "none", 12);
      pushRow("C", 5, "sofa", coupleTier, 305, 22, "none", 8);
      pushRow("D", 6, "circle", altTier, 395, 26, "none", 0);
    }

    commitSeats(generated);
    setSelection(new Set());
    setAddRowForm((f) => ({ ...f, row: getNextRowLabel(generated) }));
    requestAnimationFrame(() => fitHall(generated));
    flash("ok", `Loaded ${preset.toUpperCase()} preset (${generated.length} seats).`);
  };

  /* ---- Save ---- */
  const handleSave = async () => {
    if (!hallId) return;
    setSaving(true);
    setFeedback(null);
    try {
      const payload = seats.map((s, idx) => ({
        id: s.id,
        price_tier_id: s.price_tier_id || null,
        row: s.row.trim() || "A",
        number: s.number.trim() || String(idx + 1),
        pos_x: Number(s.pos_x.toFixed(2)),
        pos_y: Number(s.pos_y.toFixed(2)),
        rotation: Number((s.rotation || 0).toFixed(2)),
        width: Number(s.width),
        height: Number(s.height),
        shape: s.shape,
        sort_order: idx + 1,
        is_active: s.is_active,
      }));
      await bulkInsertSeats(hallId, payload as never);
      await loadHallSeats(hallId);
      flash("ok", `Saved ${payload.length} seats.`);
    } catch (err) {
      flash("err", getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* ---- Smart Duplicate (increments row letter when duplicating one row) ---- */
  const handleDuplicate = () => {
    const selectedSeats = seats.filter((s) => selectedKeys.has(s.layoutKey));
    if (selectedSeats.length === 0) return;
    const uniqueRows = [...new Set(selectedSeats.map((s) => s.row))];
    const nextRow = uniqueRows.length === 1 ? incrementRowLabel(uniqueRows[0]!) : null;
    const maxY = Math.max(...selectedSeats.map((s) => s.pos_y + s.height));
    const minY = Math.min(...selectedSeats.map((s) => s.pos_y));
    const offsetY = maxY - minY + 18;

    const clones: LayoutSeat[] = selectedSeats.map((s, i) => ({
      ...s,
      id: undefined,
      layoutKey: makeLayoutKey(),
      row: nextRow ?? s.row,
      pos_y: clamp(Math.round(s.pos_y + offsetY), 0, HALL_H - s.height),
      sort_order: seats.length + i + 1,
    }));

    const next = [...seats, ...clones];
    commitSeats(next);
    setSelection(new Set(clones.map((c) => c.layoutKey)));
    setAddRowForm((f) => ({ ...f, row: getNextRowLabel(next) }));
    flash("ok", nextRow ? `Duplicated as Row ${nextRow}.` : `Duplicated ${clones.length} seats.`);
  };

  /* ---- Derived ---- */
  const selectedSeats = useMemo(
    () => seats.filter((s) => selectedKeys.has(s.layoutKey)),
    [seats, selectedKeys],
  );
  const hoveredSeat = useMemo(
    () => seats.find((s) => s.layoutKey === hoveredKey) ?? null,
    [seats, hoveredKey],
  );
  const totalRevenue = useMemo(
    () => seats.reduce((sum, s) => (s.is_active ? sum + Number(tierById.get(s.price_tier_id)?.price ?? 0) : sum), 0),
    [seats, tierById],
  );
  const currency = tiersForHall[0]?.currency ?? "";
  const zoomPct = Math.round(viewport.zoom * 100);
  const canvasCursor =
    spaceDown || tool === "pan" ? "grab" : tool === "place" ? "crosshair" : tool === "paint" ? "cell" : "default";

  /* ---- Minimap ---- */
  const mmW = 148;
  const mmH = 100;
  const mmPad = 8;
  const mmScale = Math.min((mmW - mmPad * 2) / HALL_W, (mmH - mmPad * 2) / HALL_H);
  const mmOx = (mmW - HALL_W * mmScale) / 2;
  const mmOy = (mmH - HALL_H * mmScale) / 2;
  // eslint-disable-next-line react-hooks/refs -- minimap viewport reads the rendered canvas size
  const svgRect = svgRef.current?.getBoundingClientRect();
  const vpWorldX = -viewport.x / viewport.zoom;
  const vpWorldY = -viewport.y / viewport.zoom;
  const vpWorldW = (svgRect?.width ?? 800) / viewport.zoom;
  const vpWorldH = (svgRect?.height ?? 560) / viewport.zoom;

  const updateSelected = (updater: (s: LayoutSeat) => LayoutSeat) => {
    commitSeats(seats.map((s) => (selectedKeys.has(s.layoutKey) ? updater(s) : s)));
  };

  return (
    <div className="space-y-3">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <SeatTabs />
          <div className="h-5 w-px bg-[var(--t-line-soft)]" />

          <Select value={hallId ? String(hallId) : ""} onValueChange={(v) => setHallId(Number(v))}>
            <SelectTrigger className="h-8 w-[175px] text-xs">
              <SelectValue placeholder="Select hall" />
            </SelectTrigger>
            <SelectContent>
              {halls.map((h) => (
                <SelectItem key={h.id} value={String(h.id)}>
                  {h.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="inline-flex items-center gap-0.5 rounded-[var(--t-radius-sm)] border-[length:var(--t-border-w)] border-[var(--t-line-soft)] bg-[var(--t-bg-2)] p-0.5">
            {(
              [
                { id: "select", label: "Select", key: "V", icon: MousePointer2 },
                { id: "pan", label: "Hand", key: "H", icon: Hand },
                { id: "place", label: "Place", key: "A", icon: Plus },
                { id: "paint", label: "Paint", key: "P", icon: Paintbrush2 },
              ] as const
            ).map(({ id, label, key, icon: Icon }) => (
              <button
                key={id}
                type="button"
                title={`${label} (${key})`}
                onClick={() => setTool(id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[var(--t-radius-btn)] px-2.5 py-1 text-xs font-medium transition-colors",
                  tool === id
                    ? "bg-[var(--t-accent)] text-[var(--t-accent-ink)]"
                    : "text-[var(--t-muted)] hover:text-[var(--t-ink)]",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{label}</span>
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-0.5">
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={past.length === 0} onClick={handleUndo} title="Undo (Ctrl+Z)">
              <Undo2 className="h-3.5 w-3.5" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={future.length === 0} onClick={handleRedo} title="Redo (Ctrl+Y)">
              <Redo2 className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant={snapEnabled ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8"
              onClick={() => setSnapEnabled((v) => !v)}
              title="Toggle snap to grid"
            >
              <Grid3X3 className="h-3.5 w-3.5" />
            </Button>
            <Button type="button" variant="ghost" size="sm" className="h-8 gap-1 px-2 text-xs" onClick={() => setHelpOpen(true)} title="How to use Seat Studio">
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Guide</span>
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {feedback && (
            <span
              className={cn(
                "max-w-[280px] truncate rounded-[var(--t-radius-badge)] border px-2.5 py-1 text-xs font-medium",
                feedback.kind === "ok"
                  ? "border-[var(--t-success)]/40 bg-[var(--t-bg-2)] text-[var(--t-success)]"
                  : "border-[var(--t-danger)]/40 bg-[var(--t-bg-2)] text-[var(--t-danger)]",
              )}
              title={feedback.text}
            >
              {feedback.text}
            </span>
          )}
          <Button type="button" size="sm" className="gap-1.5" disabled={saving || !hallId || !dirty} onClick={() => void handleSave()}>
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : dirty ? "Save Layout" : "Saved"}
          </Button>
        </div>
      </div>

      {/* 3-Pane Workspace */}
      <div className="grid min-h-[640px] gap-3 xl:grid-cols-[220px_minmax(0,1fr)_292px]">
        {/* Left Palette */}
        <aside className="flex flex-col gap-4 rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-3.5">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-muted)]">
              Chair Types
            </p>
            <div className="flex flex-col gap-1.5">
              {CHAIR_DEFINITIONS.map((def) => {
                const active = activeShape === def.shape;
                return (
                  <button
                    key={def.shape}
                    type="button"
                    onClick={() => {
                      setActiveShape(def.shape);
                      setAddRowForm((f) => ({ ...f, shape: def.shape }));
                      if (selectedKeys.size > 0 && tool === "select") {
                        updateSelected((s) => ({ ...s, shape: def.shape, width: def.width, height: def.height }));
                      } else {
                        setTool("place");
                      }
                    }}
                    className={cn(
                      "flex items-center gap-2.5 rounded-[var(--t-radius-sm)] border-[length:var(--t-border-w)] px-2.5 py-2 text-left transition-colors",
                      active ? "border-[var(--t-accent)] bg-[var(--t-bg-2)]" : "border-[var(--t-line-soft)] hover:border-[var(--t-line)]",
                    )}
                  >
                    <svg width={38} height={28} viewBox={`0 0 ${def.width} ${def.height}`} className="shrink-0">
                      <SeatChairSvg shape={def.shape} width={def.width} height={def.height} color={seatColor(activeTierId)} thumbnail />
                    </svg>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[var(--t-ink)]">{def.name}</div>
                      <div className="truncate text-[10px] text-[var(--t-muted)]">{def.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-muted)]">
              Price Tiers
            </p>
            <div className="flex flex-col gap-1.5">
              {tiersForHall.map((t) => {
                const active = activeTierId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTierId(t.id);
                      if (selectedKeys.size > 0 && tool === "select") {
                        updateSelected((s) => ({ ...s, price_tier_id: t.id }));
                      }
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-[var(--t-radius-sm)] border-[length:var(--t-border-w)] px-2.5 py-1.5 text-left transition-colors",
                      active ? "border-[var(--t-accent)] bg-[var(--t-bg-2)]" : "border-[var(--t-line-soft)] hover:border-[var(--t-line)]",
                    )}
                  >
                    <span className="h-3 w-3 shrink-0 rounded-[4px] border border-black/20" style={{ backgroundColor: t.color || "var(--t-accent)" }} />
                    <span className="flex-1 truncate text-xs font-medium text-[var(--t-ink)]">{t.name}</span>
                    <span className="text-[10px] tabular-nums text-[var(--t-muted)]">
                      {Number(t.price).toFixed(0)} {t.currency}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-muted)]">
              Hall Presets
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <Button variant="outline" size="sm" onClick={() => applyPreset("imax")}>IMAX Curved</Button>
              <Button variant="outline" size="sm" onClick={() => applyPreset("standard")}>Standard</Button>
              <Button variant="outline" size="sm" onClick={() => applyPreset("vip")}>VIP Boutique</Button>
              <Button variant="destructive" size="sm" onClick={() => applyPreset("clear")}>Clear</Button>
            </div>
          </div>
        </aside>

        {/* Center Canvas Stage */}
        <section className="relative h-[640px] overflow-hidden rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-bg-2)]">
          <div className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-2 rounded-[var(--t-radius-badge)] border border-[var(--t-line)] bg-[var(--t-surface)]/90 px-3 py-1 text-[11px] text-[var(--t-muted)] backdrop-blur-sm">
            <strong className="text-[var(--t-ink)]">{seats.length} seats</strong>
            <span>·</span>
            <span className="capitalize">{tool}</span>
            <span>·</span>
            <span>Click row letter to select row</span>
          </div>

          {!loading && seats.length === 0 && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
              <div className="pointer-events-auto max-w-md rounded-[var(--t-radius)] border border-[var(--t-line)] bg-[var(--t-surface)]/95 p-6 text-center shadow-[var(--t-shadow)] backdrop-blur-sm">
                <h2 className="text-base font-semibold text-[var(--t-ink)]">Start designing this hall</h2>
                <p className="mt-1 text-xs text-[var(--t-muted)]">
                  Pick a quick starting point, then customize rows, chair types, curves, and price tiers.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button size="sm" onClick={handleGenerateGrid}>Simple Grid ({gridForm.rows}×{gridForm.cols})</Button>
                  <Button size="sm" variant="outline" onClick={() => applyPreset("imax")}>IMAX Curved Preset</Button>
                  <Button size="sm" variant="outline" onClick={handleAddRow}>+ Add Row {addRowForm.row}</Button>
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex h-full items-center justify-center text-sm text-[var(--t-muted)]">
              Loading hall seats…
            </div>
          ) : (
            <svg
              ref={svgRef}
              width="100%"
              height="100%"
              className="block h-full w-full touch-none select-none"
              style={{ cursor: canvasCursor }}
              onPointerDown={onCanvasPointerDown}
              onPointerMove={onCanvasPointerMove}
              onPointerUp={onCanvasPointerUp}
              onPointerLeave={() => {
                setHoveredKey(null);
                setTooltipPos(null);
              }}
            >
              <defs>
                <pattern id="studio-grid-minor" width={20} height={20} patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--t-line-soft)" strokeWidth={0.6} />
                </pattern>
                <pattern id="studio-grid-major" width={100} height={100} patternUnits="userSpaceOnUse">
                  <rect width={100} height={100} fill="url(#studio-grid-minor)" />
                  <path d="M 100 0 L 0 0 0 100" fill="none" stroke="var(--t-line)" strokeWidth={0.7} />
                </pattern>
                <linearGradient id="studio-screen-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--t-accent)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--t-accent)" stopOpacity={0} />
                </linearGradient>
              </defs>

              <g transform={`translate(${viewport.x} ${viewport.y}) scale(${viewport.zoom})`}>
                <rect x={-1600} y={-1600} width={4400} height={3800} fill="url(#studio-grid-major)" />
                <rect x={0} y={0} width={HALL_W} height={HALL_H} rx={16} fill="none" stroke="var(--t-line)" strokeWidth={1.5} strokeDasharray="6 5" />

                {/* Screen on top */}
                <path d={`M 150 38 Q ${HALL_W / 2} 16 ${HALL_W - 150} 38 L ${HALL_W - 100} 92 L 100 92 Z`} fill="url(#studio-screen-glow)" opacity={0.7} />
                <path d={`M 150 38 Q ${HALL_W / 2} 16 ${HALL_W - 150} 38`} fill="none" stroke="var(--t-accent)" strokeWidth={5} strokeLinecap="round" />
                <text x={HALL_W / 2} y={60} textAnchor="middle" fontSize={11} fontWeight={700} letterSpacing="0.32em" fill="var(--t-accent)" opacity={0.9}>
                  SCREEN
                </text>

                {/* Clickable Row Labels */}
                {rowLabels.map((r) => (
                  <g key={r.row} data-row-label>
                    {[r.minX - 28, r.maxX + 28].map((lx, idx) => (
                      <g
                        key={idx}
                        style={{ cursor: "pointer" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectRow(r.keys, e.shiftKey);
                        }}
                      >
                        <rect
                          x={lx - 13}
                          y={r.avgY - 11}
                          width={26}
                          height={22}
                          rx={6}
                          fill={r.allSelected ? "var(--t-accent)" : "var(--t-surface)"}
                          stroke={r.allSelected ? "var(--t-accent)" : "var(--t-line)"}
                          strokeWidth={1}
                        />
                        <text
                          x={lx}
                          y={r.avgY + 4}
                          textAnchor="middle"
                          fontSize={11}
                          fontWeight={700}
                          fill={r.allSelected ? "var(--t-accent-ink)" : "var(--t-muted)"}
                        >
                          {r.row}
                        </text>
                      </g>
                    ))}
                  </g>
                ))}

                {/* Alignment Guides */}
                {guides.x !== null && <line x1={guides.x} y1={0} x2={guides.x} y2={HALL_H} stroke="var(--t-accent)" strokeWidth={1} strokeDasharray="4 3" />}
                {guides.y !== null && <line x1={0} y1={guides.y} x2={HALL_W} y2={guides.y} stroke="var(--t-accent)" strokeWidth={1} strokeDasharray="4 3" />}

                {/* Seats */}
                {seats.map((s) => (
                  <g
                    key={s.layoutKey}
                    data-seat-key={s.layoutKey}
                    transform={`translate(${s.pos_x} ${s.pos_y}) rotate(${s.rotation || 0} ${s.width / 2} ${s.height / 2})`}
                    style={{ cursor: tool === "select" ? "grab" : undefined }}
                  >
                    <SeatChairSvg
                      shape={s.shape}
                      width={s.width}
                      height={s.height}
                      color={seatColor(s.price_tier_id)}
                      label={s.number}
                      selected={selectedKeys.has(s.layoutKey)}
                      hovered={hoveredKey === s.layoutKey}
                      active={s.is_active}
                    />
                  </g>
                ))}

                {marquee && (
                  <rect
                    x={marquee.x}
                    y={marquee.y}
                    width={marquee.w}
                    height={marquee.h}
                    fill="color-mix(in srgb, var(--t-accent) 16%, transparent)"
                    stroke="var(--t-accent)"
                    strokeWidth={1.2}
                    strokeDasharray="4 2"
                  />
                )}
              </g>
            </svg>
          )}

          {/* Floating Zoom Bar */}
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-[var(--t-radius-badge)] border border-[var(--t-line)] bg-[var(--t-surface)]/95 px-2.5 py-1 shadow-[var(--t-shadow)] backdrop-blur-sm">
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => zoomCenter(svgRef.current, viewport.zoom / 1.2)}>
              <Minus className="h-3.5 w-3.5" />
            </Button>
            <input
              type="range"
              min={Math.round(minZoom * 100)}
              max={Math.round(maxZoom * 100)}
              value={zoomPct}
              onChange={(e) => zoomCenter(svgRef.current, Number(e.target.value) / 100)}
              className="w-24 accent-[var(--t-accent)]"
              aria-label="Zoom level"
            />
            <button type="button" onClick={() => zoomCenter(svgRef.current, 1)} className="w-11 text-center text-[11px] font-semibold tabular-nums text-[var(--t-ink)]">
              {zoomPct}%
            </button>
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => zoomCenter(svgRef.current, viewport.zoom * 1.2)}>
              <Plus className="h-3.5 w-3.5" />
            </Button>
            <div className="mx-0.5 h-4 w-px bg-[var(--t-line-soft)]" />
            <Button type="button" variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={() => fitHall()}>
              <Maximize2 className="h-3 w-3" />
              Fit
            </Button>
          </div>

          {/* Minimap */}
          <div
            ref={minimapRef}
            onPointerDown={(e) => {
              const mr = minimapRef.current?.getBoundingClientRect();
              if (!mr) return;
              centerOnWorld(svgRef.current, (e.clientX - mr.left - mmOx) / mmScale, (e.clientY - mr.top - mmOy) / mmScale);
            }}
            title="Click to jump viewport"
            className="absolute bottom-3 right-3 z-10 hidden h-[100px] w-[148px] cursor-crosshair overflow-hidden rounded-[var(--t-radius-sm)] border border-[var(--t-line)] bg-[var(--t-surface)]/92 backdrop-blur-sm sm:block"
          >
            <svg width={mmW} height={mmH}>
              <rect x={mmOx} y={mmOy} width={HALL_W * mmScale} height={HALL_H * mmScale} fill="none" stroke="var(--t-line)" />
              {seats.map((s) => (
                <rect
                  key={s.layoutKey}
                  x={mmOx + s.pos_x * mmScale}
                  y={mmOy + s.pos_y * mmScale}
                  width={Math.max(2, s.width * mmScale)}
                  height={Math.max(2, s.height * mmScale)}
                  rx={1}
                  fill={selectedKeys.has(s.layoutKey) ? "var(--t-accent)" : seatColor(s.price_tier_id)}
                />
              ))}
              <rect
                x={mmOx + vpWorldX * mmScale}
                y={mmOy + vpWorldY * mmScale}
                width={Math.max(6, vpWorldW * mmScale)}
                height={Math.max(6, vpWorldH * mmScale)}
                fill="color-mix(in srgb, var(--t-accent) 16%, transparent)"
                stroke="var(--t-accent)"
                strokeWidth={1.2}
                rx={2}
              />
            </svg>
          </div>
        </section>

        {/* Right Panel: Always-available Build | Inspect */}
        <aside className="flex max-h-[640px] flex-col gap-3 overflow-y-auto rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-3.5">
          <div className="grid grid-cols-2 gap-1 rounded-[var(--t-radius-sm)] border border-[var(--t-line-soft)] bg-[var(--t-bg-2)] p-1">
            <button
              type="button"
              onClick={() => setPanelTab("build")}
              className={cn(
                "rounded-[var(--t-radius-btn)] py-1.5 text-xs font-semibold transition-colors",
                panelTab === "build" ? "bg-[var(--t-accent)] text-[var(--t-accent-ink)]" : "text-[var(--t-muted)] hover:text-[var(--t-ink)]",
              )}
            >
              Build
            </button>
            <button
              type="button"
              onClick={() => setPanelTab("inspect")}
              className={cn(
                "rounded-[var(--t-radius-btn)] py-1.5 text-xs font-semibold transition-colors",
                panelTab === "inspect" ? "bg-[var(--t-accent)] text-[var(--t-accent-ink)]" : "text-[var(--t-muted)] hover:text-[var(--t-ink)]",
              )}
            >
              Inspect{selectedSeats.length > 0 ? ` (${selectedSeats.length})` : ""}
            </button>
          </div>

          {panelTab === "build" ? (
            <div className="space-y-4">
              {/* Custom Design: Append Single Row */}
              <div className="space-y-2.5 rounded-[var(--t-radius-sm)] border border-[var(--t-line-soft)] bg-[var(--t-bg-2)] p-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-accent)]">
                    Custom · Add Single Row
                  </p>
                  <p className="text-[11px] text-[var(--t-muted)]">
                    Appends below your last row without removing existing seats.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[11px]">Row label</Label>
                    <Input maxLength={3} className="h-8 text-xs" value={addRowForm.row} onChange={(e) => setAddRowForm((f) => ({ ...f, row: e.target.value }))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Seats</Label>
                    <Input type="number" min={1} max={30} className="h-8 text-xs" value={addRowForm.count} onChange={(e) => setAddRowForm((f) => ({ ...f, count: Number(e.target.value) || 1 }))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Aisle</Label>
                    <Select value={addRowForm.aisle} onValueChange={(v) => setAddRowForm((f) => ({ ...f, aisle: v as AisleMode }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="sides">Two sides</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Curve arc</Label>
                    <Input type="number" min={-45} max={45} className="h-8 text-xs" value={addRowForm.curve} onChange={(e) => setAddRowForm((f) => ({ ...f, curve: Number(e.target.value) || 0 }))} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[11px]">Chair</Label>
                    <Select value={addRowForm.shape} onValueChange={(v) => setAddRowForm((f) => ({ ...f, shape: v as ChairShape }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CHAIR_DEFINITIONS.map((d) => <SelectItem key={d.shape} value={d.shape}>{d.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Seat gap</Label>
                    <Input type="number" min={2} max={40} className="h-8 text-xs" value={addRowForm.gapX} onChange={(e) => setAddRowForm((f) => ({ ...f, gapX: Number(e.target.value) || 8 }))} />
                  </div>
                </div>
                <Button type="button" size="sm" className="w-full gap-1.5" onClick={handleAddRow}>
                  <Plus className="h-3.5 w-3.5" />
                  Add Row {addRowForm.row || getNextRowLabel(seats)}
                </Button>
              </div>

              {/* Simple Grid Generator */}
              <div className="space-y-2.5 border-t border-[var(--t-line-soft)] pt-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-muted)]">
                    Simple Grid Generator
                  </p>
                  <p className="text-[11px] text-[var(--t-muted)]">
                    Replaces the canvas with uniform rows (set Curve to 0 for straight).
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[11px]">Rows</Label>
                    <Input type="number" min={1} max={20} className="h-8 text-xs" value={gridForm.rows} onChange={(e) => setGridForm((g) => ({ ...g, rows: Number(e.target.value) || 1 }))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Seats / row</Label>
                    <Input type="number" min={1} max={30} className="h-8 text-xs" value={gridForm.cols} onChange={(e) => setGridForm((g) => ({ ...g, cols: Number(e.target.value) || 1 }))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Start row</Label>
                    <Input maxLength={3} className="h-8 text-xs" value={gridForm.startRow} onChange={(e) => setGridForm((g) => ({ ...g, startRow: e.target.value || "A" }))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Curve arc</Label>
                    <Input type="number" min={-45} max={45} className="h-8 text-xs" value={gridForm.curve} onChange={(e) => setGridForm((g) => ({ ...g, curve: Number(e.target.value) || 0 }))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Aisle</Label>
                    <Select value={gridForm.aisle} onValueChange={(v) => setGridForm((g) => ({ ...g, aisle: v as AisleMode }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="sides">Two sides</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Row gap</Label>
                    <Input type="number" min={4} max={50} className="h-8 text-xs" value={gridForm.gapY} onChange={(e) => setGridForm((g) => ({ ...g, gapY: Number(e.target.value) || 18 }))} />
                  </div>
                </div>
                {hasPersistedSeats && (
                  <p className="rounded-[var(--t-radius-sm)] border border-[var(--t-warning)]/40 bg-[var(--t-bg-2)] px-2.5 py-1.5 text-[10px] text-[var(--t-muted)]">
                    Note: Replacing saved seats removes old IDs. If tickets were issued, use <b>+ Add Row</b> or edit existing seats instead.
                  </p>
                )}
                <Button type="button" variant="outline" size="sm" className="w-full" onClick={handleGenerateGrid}>
                  Replace Hall with Grid ({gridForm.rows}×{gridForm.cols})
                </Button>
              </div>

              {/* Compact Hall Stats */}
              <div className="space-y-2 border-t border-[var(--t-line-soft)] pt-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-muted)]">
                  Hall Overview
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-[var(--t-radius-sm)] border border-[var(--t-line-soft)] bg-[var(--t-bg-2)] p-2">
                    <div className="text-base font-bold tabular-nums text-[var(--t-ink)]">{seats.length}</div>
                    <div className="text-[10px] uppercase text-[var(--t-muted)]">Total</div>
                  </div>
                  <div className="rounded-[var(--t-radius-sm)] border border-[var(--t-line-soft)] bg-[var(--t-bg-2)] p-2">
                    <div className="text-base font-bold tabular-nums text-[var(--t-accent)]">{totalRevenue.toLocaleString()} {currency}</div>
                    <div className="text-[10px] uppercase text-[var(--t-muted)]">Potential</div>
                  </div>
                </div>
              </div>
            </div>
          ) : selectedSeats.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-[var(--t-radius-sm)] border border-dashed border-[var(--t-line)] p-6 text-center text-xs text-[var(--t-muted)]">
              <p>Click a seat, click a row letter (<b>A</b>, <b>B</b>…), or drag a selection box on the canvas to inspect and edit.</p>
            </div>
          ) : (
            (() => {
              const first = selectedSeats[0]!;
              const single = selectedSeats.length === 1;
              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-muted)]">
                      {single ? `Seat ${first.row}${first.number}` : `${selectedSeats.length} Seats Selected`}
                    </p>
                    <Button type="button" variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => setSelection(new Set())}>
                      Clear
                    </Button>
                  </div>

                  {single && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px]">Row</Label>
                        <Input maxLength={10} className="h-8 text-xs" value={first.row} onChange={(e) => updateSelected((s) => ({ ...s, row: e.target.value }))} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px]">Number</Label>
                        <Input maxLength={10} className="h-8 text-xs" value={first.number} onChange={(e) => updateSelected((s) => ({ ...s, number: e.target.value }))} />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <Label className="text-[11px]">Chair type</Label>
                    <Select
                      value={first.shape}
                      onValueChange={(v) => {
                        const def = getChairDefinition(v);
                        updateSelected((s) => ({ ...s, shape: def.shape, width: def.width, height: def.height }));
                      }}
                    >
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CHAIR_DEFINITIONS.map((d) => <SelectItem key={d.shape} value={d.shape}>{d.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px]">Price tier</Label>
                    <Select value={first.price_tier_id ? String(first.price_tier_id) : ""} onValueChange={(v) => updateSelected((s) => ({ ...s, price_tier_id: Number(v) }))}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Choose tier" /></SelectTrigger>
                      <SelectContent>
                        {tiersForHall.map((t) => (
                          <SelectItem key={t.id} value={String(t.id)}>
                            {t.name} ({Number(t.price).toFixed(0)} {t.currency})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px]">Rotation ({Math.round(first.rotation || 0)}°)</Label>
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      value={Math.round(first.rotation || 0)}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setDirty(true);
                        setSeats((prev) => prev.map((s) => (selectedKeys.has(s.layoutKey) ? { ...s, rotation: val } : s)));
                      }}
                      className="w-full accent-[var(--t-accent)]"
                    />
                  </div>

                  <label className="flex items-center justify-between text-xs text-[var(--t-ink)]">
                    <span>Bookable / Active</span>
                    <input type="checkbox" checked={first.is_active} onChange={(e) => updateSelected((s) => ({ ...s, is_active: e.target.checked }))} className="accent-[var(--t-accent)]" />
                  </label>

                  {!single && (
                    <div className="space-y-2 border-t border-[var(--t-line-soft)] pt-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-muted)]">
                        Arrange, Renumber &amp; Curve
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const avgY = Math.round(selectedSeats.reduce((a, s) => a + s.pos_y, 0) / selectedSeats.length);
                            updateSelected((s) => ({ ...s, pos_y: avgY, rotation: 0 }));
                          }}
                        >
                          Align
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const sorted = [...selectedSeats].sort((a, b) => a.pos_x - b.pos_x);
                            const start = sorted[0]!.pos_x;
                            const end = sorted[sorted.length - 1]!.pos_x;
                            const step = (end - start) / Math.max(1, sorted.length - 1);
                            const xMap = new Map(sorted.map((s, i) => [s.layoutKey, Math.round(start + i * step)]));
                            // eslint-disable-next-line react-hooks/refs -- event handler commit reads the latest seats via ref
                            commitSeats(seats.map((s) => (xMap.has(s.layoutKey) ? { ...s, pos_x: xMap.get(s.layoutKey)! } : s)));
                          }}
                        >
                          Space
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const minX = Math.min(...selectedSeats.map((s) => s.pos_x));
                            const maxX = Math.max(...selectedSeats.map((s) => s.pos_x + s.width));
                            const dx = Math.round(HALL_W / 2 - (minX + maxX) / 2);
                            updateSelected((s) => ({ ...s, pos_x: s.pos_x + dx }));
                          }}
                        >
                          Center
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1"
                          onClick={() => commitSeats(renumberSeats(seats, selectedKeys, false))}
                        >
                          <ArrowLeftRight className="h-3 w-3" />
                          1 → {selectedSeats.length}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1"
                          onClick={() => commitSeats(renumberSeats(seats, selectedKeys, true))}
                        >
                          <ArrowLeftRight className="h-3 w-3" />
                          {selectedSeats.length} → 1
                        </Button>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px]">Curve arc ({curveValue})</Label>
                        <input
                          type="range"
                          min={-45}
                          max={45}
                          value={curveValue}
                          onPointerDown={() => {
                            // eslint-disable-next-line react-hooks/refs -- event handler reads the latest seats via ref
                            pushHistory(seatsRef.current);
                            curveBaseYRef.current = new Map(selectedSeats.map((s) => [s.layoutKey, s.pos_y]));
                          }}
                          onChange={(e) => {
                            const bulge = Number(e.target.value);
                            setCurveValue(bulge);
                            const sorted = [...selectedSeats].sort((a, b) => a.pos_x - b.pos_x);
                            const idxMap = new Map(sorted.map((s, i) => [s.layoutKey, i]));
                            setSeats((prev) =>
                              prev.map((s) => {
                                const idx = idxMap.get(s.layoutKey);
                                if (idx === undefined) return s;
                                const baseY = curveBaseYRef.current.get(s.layoutKey) ?? s.pos_y;
                                const t = sorted.length > 1 ? (idx / (sorted.length - 1)) * 2 - 1 : 0;
                                return {
                                  ...s,
                                  pos_y: Math.round(baseY + (1 - t * t) * bulge),
                                  rotation: Math.round(-t * Math.sign(bulge) * Math.min(20, Math.abs(bulge) * 0.45)),
                                };
                              }),
                            );
                          }}
                          className="w-full accent-[var(--t-accent)]"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 border-t border-[var(--t-line-soft)] pt-3">
                    <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={handleDuplicate}>
                      <Copy className="h-3.5 w-3.5" />
                      Duplicate
                    </Button>
                    <Button variant="destructive" size="sm" className="flex-1 gap-1.5" onClick={handleDeleteSelected}>
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })()
          )}
        </aside>
      </div>

      {/* Hover Tooltip */}
      {hoveredSeat && tooltipPos && (
        <div
          className="pointer-events-none fixed z-50 min-w-[140px] rounded-[var(--t-radius-sm)] border border-[var(--t-line)] bg-[var(--t-surface)] px-3 py-2 text-xs shadow-[var(--t-shadow)]"
          style={{ left: tooltipPos.x, top: tooltipPos.y }}
        >
          <div className="font-semibold text-[var(--t-ink)]">
            Row {hoveredSeat.row} · Seat {hoveredSeat.number}
          </div>
          <div className="mt-1 flex justify-between gap-4 text-[11px] text-[var(--t-muted)]">
            <span>Type</span>
            <span>{getChairDefinition(hoveredSeat.shape).name}</span>
          </div>
          <div className="flex justify-between gap-4 text-[11px] text-[var(--t-muted)]">
            <span>Tier</span>
            <span style={{ color: seatColor(hoveredSeat.price_tier_id) }}>
              {tierById.get(hoveredSeat.price_tier_id)?.name ?? "—"}
            </span>
          </div>
        </div>
      )}

      {/* In-app Quick Guide Modal */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Seat Studio Quick Guide</DialogTitle>
            <DialogDescription>
              Build a simple straight grid or a custom mixed-chair cinema hall in seconds.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-xs text-[var(--t-ink)]">
            <div>
              <h4 className="mb-1 font-semibold text-[var(--t-accent)]">1. Simple Grid Layout</h4>
              <p className="text-[var(--t-muted)]">
                Open the <b>Build</b> tab → under <b>Simple Grid Generator</b> pick Rows, Seats/row, Aisle (None / Center / Two sides), keep Curve arc at <code>0</code>, and click <b>Replace Hall with Grid</b>.
              </p>
            </div>
            <div>
              <h4 className="mb-1 font-semibold text-[var(--t-accent)]">2. Custom Mixed-Row Design</h4>
              <p className="text-[var(--t-muted)]">
                Use <b>Custom · Add Single Row</b> to append Row A (Standard), Row B (VIP Recliner), Row C (Couple Loveseat), etc. Each row drops cleanly below the previous row with auto-incremented letters.
              </p>
            </div>
            <div>
              <h4 className="mb-1 font-semibold text-[var(--t-accent)]">3. Editing &amp; Shortcuts</h4>
              <ul className="space-y-1 text-[var(--t-muted)]">
                <li>• <b>Click row letter (A, B…)</b>: select the entire row (<code>Shift</code>+click to add rows).</li>
                <li>• <b>Select (V)</b>: drag chairs, or drag empty space for box select.</li>
                <li>• <b>Paint (P)</b>: pick a price tier on the left, then drag over seats to color them.</li>
                <li>• <b>Place (A)</b>: click canvas to drop one chair into the active row.</li>
                <li>• <b>Wheel</b>: zoom to cursor · <b>Space+drag / H</b>: pan · <b>F</b>: fit hall.</li>
                <li>• <b>Ctrl+Z / Ctrl+Y</b>: undo/redo · <b>Delete</b>: remove selected seats.</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
