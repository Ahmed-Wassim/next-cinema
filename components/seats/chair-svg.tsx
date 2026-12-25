"use client";

import type { ChairShape } from "@/components/seats/chair-definitions";

interface SeatChairSvgProps {
  shape?: string | null;
  width: number;
  height: number;
  color: string;
  label?: string;
  selected?: boolean;
  hovered?: boolean;
  active?: boolean;
  /** Render compactly without label or selection outline (for palette thumbnails). */
  thumbnail?: boolean;
}

function normalizeShape(shape?: string | null): ChairShape {
  if (
    shape === "rect" ||
    shape === "rounded_rect" ||
    shape === "sofa" ||
    shape === "wheelchair" ||
    shape === "circle"
  ) {
    return shape;
  }
  return "rect";
}

export function SeatChairSvg({
  shape,
  width: w,
  height: h,
  color,
  label,
  selected = false,
  hovered = false,
  active = true,
  thumbnail = false,
}: SeatChairSvgProps) {
  const s = normalizeShape(shape);
  const stroke = selected
    ? "var(--t-accent)"
    : hovered
      ? "var(--t-ink)"
      : "rgba(0,0,0,0.42)";
  const sw = thumbnail ? 1.4 : selected ? 2 : hovered ? 1.4 : 1;
  const opacity = active ? 1 : 0.34;
  const showLabel = !thumbnail && s !== "wheelchair" && Boolean(label);

  return (
    <g
      opacity={opacity}
      style={{
        filter: selected && !thumbnail
          ? "drop-shadow(0 0 6px color-mix(in srgb, var(--t-accent) 85%, transparent))"
          : hovered && !thumbnail
            ? "brightness(1.12)"
            : undefined,
      }}
    >
      {s === "rect" && (
        <>
          <rect
            x={1}
            y={h * 0.22}
            width={w * 0.16}
            height={h * 0.62}
            rx={3}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
            style={{ filter: "brightness(0.76)" }}
          />
          <rect
            x={w - w * 0.16 - 1}
            y={h * 0.22}
            width={w * 0.16}
            height={h * 0.62}
            rx={3}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
            style={{ filter: "brightness(0.76)" }}
          />
          <rect
            x={w * 0.14}
            y={h * 0.18}
            width={w * 0.72}
            height={h * 0.72}
            rx={5}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={w * 0.11}
            y={1.5}
            width={w * 0.78}
            height={h * 0.3}
            rx={5}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d={`M ${w * 0.22} ${h * 0.12} Q ${w / 2} ${h * 0.05} ${w * 0.78} ${h * 0.12}`}
            stroke="rgba(255,255,255,0.4)"
            strokeWidth={1.4}
            fill="none"
            strokeLinecap="round"
          />
          <rect
            x={w * 0.22}
            y={h * 0.38}
            width={w * 0.56}
            height={h * 0.38}
            rx={3}
            fill="rgba(255,255,255,0.12)"
          />
        </>
      )}

      {s === "rounded_rect" && (
        <>
          <rect
            x={w * 0.18}
            y={h * 0.8}
            width={w * 0.64}
            height={h * 0.17}
            rx={3}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
            opacity={0.82}
          />
          <rect
            x={1}
            y={h * 0.14}
            width={w * 0.2}
            height={h * 0.68}
            rx={5}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
            style={{ filter: "brightness(0.8)" }}
          />
          <rect
            x={w - w * 0.2 - 1}
            y={h * 0.14}
            width={w * 0.2}
            height={h * 0.68}
            rx={5}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
            style={{ filter: "brightness(0.8)" }}
          />
          <rect
            x={w * 0.18}
            y={h * 0.14}
            width={w * 0.64}
            height={h * 0.68}
            rx={6}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={w * 0.2}
            y={1.5}
            width={w * 0.6}
            height={h * 0.24}
            rx={6}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={w * 0.27}
            y={h * 0.06}
            width={w * 0.46}
            height={h * 0.1}
            rx={3}
            fill="rgba(255,255,255,0.3)"
          />
          <line
            x1={w * 0.25}
            y1={h * 0.5}
            x2={w * 0.75}
            y2={h * 0.5}
            stroke="rgba(0,0,0,0.2)"
            strokeWidth={1}
          />
        </>
      )}

      {s === "sofa" && (
        <>
          <rect
            x={1.5}
            y={h * 0.2}
            width={w * 0.09}
            height={h * 0.66}
            rx={4}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
            style={{ filter: "brightness(0.78)" }}
          />
          <rect
            x={w - w * 0.09 - 1.5}
            y={h * 0.2}
            width={w * 0.09}
            height={h * 0.66}
            rx={4}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
            style={{ filter: "brightness(0.78)" }}
          />
          <rect
            x={w * 0.08}
            y={h * 0.2}
            width={w * 0.42}
            height={h * 0.72}
            rx={6}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={w * 0.5}
            y={h * 0.2}
            width={w * 0.42}
            height={h * 0.72}
            rx={6}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={w * 0.06}
            y={1.5}
            width={w * 0.88}
            height={h * 0.28}
            rx={7}
            fill={color}
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d={`M ${w * 0.14} ${h * 0.11} Q ${w * 0.5} ${h * 0.04} ${w * 0.86} ${h * 0.11}`}
            stroke="rgba(255,255,255,0.34)"
            strokeWidth={1.4}
            fill="none"
            strokeLinecap="round"
          />
          <line
            x1={w / 2}
            y1={h * 0.3}
            x2={w / 2}
            y2={h * 0.86}
            stroke="rgba(0,0,0,0.24)"
            strokeWidth={1.2}
          />
        </>
      )}

      {s === "wheelchair" && (
        <>
          <rect
            x={1.5}
            y={1.5}
            width={w - 3}
            height={h - 3}
            rx={6}
            fill={`color-mix(in srgb, ${color} 22%, transparent)`}
            stroke={selected ? "var(--t-accent)" : color}
            strokeWidth={selected ? 2.4 : 1.7}
            strokeDasharray={selected ? undefined : "4 2.5"}
          />
          <g
            transform={`translate(${w / 2}, ${h / 2}) scale(${Math.min(w, h) / 36})`}
          >
            <circle cx={0} cy={-7} r={2.2} fill={color} />
            <path
              d="M -2 -3.5 v 6.5 h 6 l 2.5 5"
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M -1.5 1 a 5.5 5.5 0 1 0 5.8 5.2"
              fill="none"
              stroke={color}
              strokeWidth={1.9}
              strokeLinecap="round"
            />
          </g>
        </>
      )}

      {s === "circle" && (() => {
        const r = Math.min(w, h) / 2 - 2;
        return (
          <>
            <circle
              cx={w / 2}
              cy={h / 2}
              r={r}
              fill={color}
              stroke={stroke}
              strokeWidth={sw}
            />
            <path
              d={`M ${w * 0.18} ${h * 0.42} A ${r * 0.82} ${r * 0.82} 0 0 1 ${w * 0.82} ${h * 0.42}`}
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <circle
              cx={w / 2}
              cy={h * 0.56}
              r={r * 0.45}
              fill="rgba(255,255,255,0.12)"
            />
          </>
        );
      })()}

      {showLabel && (
        <text
          x={w / 2}
          y={s === "rounded_rect" ? h * 0.58 : h * 0.63}
          textAnchor="middle"
          fontSize={Math.max(8, Math.min(11, h * 0.3))}
          fontWeight={700}
          fill="#ffffff"
          style={{
            pointerEvents: "none",
            paintOrder: "stroke",
            stroke: "rgba(0,0,0,0.55)",
            strokeWidth: "2px",
            strokeLinejoin: "round",
          }}
        >
          {label}
        </text>
      )}

      {selected && !thumbnail && (
        <rect
          x={-3}
          y={-3}
          width={w + 6}
          height={h + 6}
          rx={7}
          fill="none"
          stroke="var(--t-accent)"
          strokeWidth={1.5}
          strokeDasharray="3 2"
          pointerEvents="none"
        />
      )}
    </g>
  );
}
