"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Maximize2, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getChairDefinition } from "@/components/seats/chair-definitions";
import { SeatChairSvg } from "@/components/seats/chair-svg";
import { useCanvasViewport } from "@/hooks/use-canvas-viewport";
import { cn } from "@/lib/utils";
import type { Seat } from "@/types/seat";
import type { DesignerBounds } from "@/types/designer-types";

interface SeatViewerCanvasProps {
  seats: Seat[];
  onSeatClick?: (seat: Seat) => void;
  selectedSeatIds?: Set<number>;
  designerBounds?: DesignerBounds;
  alignSeatsToBounds?: boolean;
  className?: string;
}

export function SeatViewerCanvas({
  seats,
  onSeatClick,
  selectedSeatIds,
  className,
}: SeatViewerCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const panRef = useRef<{ startX: number; startY: number; vpX: number; vpY: number } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [hoveredSeat, setHoveredSeat] = useState<Seat | null>(null);

  const {
    viewport,
    setViewport,
    zoomCenter,
    handleWheelZoom,
    fitToBounds,
  } = useCanvasViewport({ initial: { x: 0, y: 0, zoom: 1 } });

  const normalizedSeats = useMemo(
    () =>
      seats.map((seat) => {
        const def = getChairDefinition(seat.shape);
        const w = Number(seat.width);
        const h = Number(seat.height);
        return {
          seat,
          px: Number(seat.pos_x) || 0,
          py: Number(seat.pos_y) || 0,
          w: Number.isFinite(w) && w >= 12 ? w : def.width,
          h: Number.isFinite(h) && h >= 12 ? h : def.height,
          rot: Number(seat.rotation) || 0,
          def,
        };
      }),
    [seats],
  );

  const bounds = useMemo(() => {
    if (normalizedSeats.length === 0) {
      return { minX: 0, minY: 0, maxX: 600, maxY: 400 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const s of normalizedSeats) {
      minX = Math.min(minX, s.px);
      minY = Math.min(minY, s.py);
      maxX = Math.max(maxX, s.px + s.w);
      maxY = Math.max(maxY, s.py + s.h);
    }
    return {
      minX: minX - 36,
      minY: minY - 76, // room for SCREEN arc on top
      maxX: maxX + 36,
      maxY: maxY + 24,
    };
  }, [normalizedSeats]);

  const rowLabels = useMemo(() => {
    const map = new Map<string, typeof normalizedSeats>();
    normalizedSeats.forEach((n) => {
      const row = String(n.seat.row || n.seat.row_label || "");
      if (!row) return;
      const arr = map.get(row) ?? [];
      arr.push(n);
      map.set(row, arr);
    });
    return [...map.entries()].map(([row, arr]) => ({
      row,
      minX: Math.min(...arr.map((a) => a.px)),
      maxX: Math.max(...arr.map((a) => a.px + a.w)),
      avgY: arr.reduce((sum, a) => sum + a.py + a.h / 2, 0) / arr.length,
    }));
  }, [normalizedSeats]);

  const fitView = () => fitToBounds(svgRef.current, bounds, 24, 1.5);

  useEffect(() => {
    const id = window.setTimeout(() => {
      fitToBounds(svgRef.current, bounds, 24, 1.5);
    }, 30);
    return () => window.clearTimeout(id);
  }, [bounds, fitToBounds]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => handleWheelZoom(svg, e);
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [handleWheelZoom]);

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest?.("[data-viewer-seat]")) return;
    panRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      vpX: viewport.x,
      vpY: viewport.y,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const p = panRef.current;
    if (!p) return;
    setViewport((vp) => ({
      ...vp,
      x: p.vpX + (e.clientX - p.startX),
      y: p.vpY + (e.clientY - p.startY),
    }));
  };

  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    panRef.current = null;
    setIsPanning(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const screenLeft = bounds.minX + 60;
  const screenRight = bounds.maxX - 60;
  const screenMid = (bounds.minX + bounds.maxX) / 2;
  const screenY = bounds.minY + 26;

  return (
    <div
      className={cn(
        "relative h-[380px] w-full overflow-hidden rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-bg-2)]",
        className,
      )}
    >
      {/* Zoom controls */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-[var(--t-radius-badge)] border border-[var(--t-line)] bg-[var(--t-surface)]/92 px-1.5 py-1 shadow-[var(--t-shadow)] backdrop-blur-sm">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => zoomCenter(svgRef.current, viewport.zoom / 1.2)}
          title="Zoom out"
        >
          <Minus className="h-3 w-3" />
        </Button>
        <span className="w-9 text-center text-[10px] font-semibold tabular-nums text-[var(--t-muted)]">
          {Math.round(viewport.zoom * 100)}%
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => zoomCenter(svgRef.current, viewport.zoom * 1.2)}
          title="Zoom in"
        >
          <Plus className="h-3 w-3" />
        </Button>
        <div className="mx-0.5 h-3.5 w-px bg-[var(--t-line-soft)]" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={fitView}
          title="Fit to view"
        >
          <Maximize2 className="h-3 w-3" />
        </Button>
      </div>

      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        className="block h-full w-full touch-none select-none"
        style={{ cursor: isPanning ? "grabbing" : "grab" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => {
          panRef.current = null;
          setIsPanning(false);
          setHoveredSeat(null);
        }}
      >
        <defs>
          <linearGradient id="viewer-screen-glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--t-accent)" stopOpacity={0.28} />
            <stop offset="100%" stopColor="var(--t-accent)" stopOpacity={0} />
          </linearGradient>
        </defs>

        <g transform={`translate(${viewport.x} ${viewport.y}) scale(${viewport.zoom})`}>
          {/* Curved screen on top */}
          <path
            d={`M ${screenLeft} ${screenY} Q ${screenMid} ${screenY - 18} ${screenRight} ${screenY} L ${screenRight + 24} ${screenY + 40} L ${screenLeft - 24} ${screenY + 40} Z`}
            fill="url(#viewer-screen-glow)"
          />
          <path
            d={`M ${screenLeft} ${screenY} Q ${screenMid} ${screenY - 18} ${screenRight} ${screenY}`}
            fill="none"
            stroke="var(--t-accent)"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <text
            x={screenMid}
            y={screenY + 18}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            letterSpacing="0.3em"
            fill="var(--t-accent)"
            opacity={0.9}
          >
            SCREEN
          </text>

          {/* Row labels */}
          {rowLabels.map((r) => (
            <g key={r.row} className="pointer-events-none">
              <text
                x={r.minX - 20}
                y={r.avgY + 4}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill="var(--t-muted)"
              >
                {r.row}
              </text>
              <text
                x={r.maxX + 20}
                y={r.avgY + 4}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill="var(--t-muted)"
              >
                {r.row}
              </text>
            </g>
          ))}

          {/* Chairs */}
          {normalizedSeats.map(({ seat, px, py, w, h, rot }) => {
            const isActive = seat.status === "active" || seat.is_active !== false;
            const isSelected = Boolean(selectedSeatIds?.has(seat.id));
            const isHovered = hoveredSeat?.id === seat.id;
            const color = isSelected
              ? "var(--t-accent)"
              : !isActive
                ? "var(--t-muted)"
                : seat.price_tier?.color?.trim() || "var(--t-accent-2)";

            return (
              <g
                key={seat.id}
                data-viewer-seat
                transform={`translate(${px} ${py}) rotate(${rot} ${w / 2} ${h / 2})`}
                onPointerEnter={() => setHoveredSeat(seat)}
                onPointerLeave={() => setHoveredSeat(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isActive) return;
                  onSeatClick?.(seat);
                }}
                className={isActive ? "cursor-pointer" : "cursor-not-allowed"}
              >
                <SeatChairSvg
                  shape={seat.shape}
                  width={w}
                  height={h}
                  color={color}
                  label={String(seat.number || seat.col_label || "")}
                  selected={isSelected}
                  hovered={isHovered && isActive}
                  active={isActive}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {hoveredSeat && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-[var(--t-radius-sm)] border border-[var(--t-line)] bg-[var(--t-surface)] px-3 py-1.5 text-xs text-[var(--t-ink)] shadow-[var(--t-shadow)]">
          <span className="font-semibold">
            {hoveredSeat.row_label || String(hoveredSeat.row || "")}
            {hoveredSeat.col_label || String(hoveredSeat.number || "")}
          </span>
          <span className="ml-2 text-[var(--t-muted)]">
            {getChairDefinition(hoveredSeat.shape).name}
          </span>
          {(hoveredSeat.price_tier || hoveredSeat.price != null) && (
            <span className="ml-2 font-medium text-[var(--t-accent)]">
              · {String(hoveredSeat.currency ?? hoveredSeat.price_tier?.currency ?? "")}{" "}
              {Number(hoveredSeat.price ?? hoveredSeat.price_tier?.price ?? 0).toFixed(2)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
