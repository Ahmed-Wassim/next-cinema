"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface ViewportState {
  x: number;
  y: number;
  zoom: number;
}

export interface WorldBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export const DEFAULT_MIN_ZOOM = 0.35;
export const DEFAULT_MAX_ZOOM = 2.6;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export function useCanvasViewport(options?: {
  minZoom?: number;
  maxZoom?: number;
  initial?: ViewportState;
}) {
  const minZoom = options?.minZoom ?? DEFAULT_MIN_ZOOM;
  const maxZoom = options?.maxZoom ?? DEFAULT_MAX_ZOOM;
  const [viewport, setViewport] = useState<ViewportState>(
    options?.initial ?? { x: 0, y: 0, zoom: 1 },
  );
  const vpRef = useRef(viewport);
  useEffect(() => {
    vpRef.current = viewport;
  }, [viewport]);

  const zoomAt = useCallback(
    (
      svgEl: SVGSVGElement | null,
      clientX: number,
      clientY: number,
      nextZoom: number,
    ) => {
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      const cx = clientX - rect.left;
      const cy = clientY - rect.top;
      const clamped = clamp(nextZoom, minZoom, maxZoom);

      setViewport((vp) => {
        const worldX = (cx - vp.x) / vp.zoom;
        const worldY = (cy - vp.y) / vp.zoom;
        return {
          zoom: clamped,
          x: cx - worldX * clamped,
          y: cy - worldY * clamped,
        };
      });
    },
    [minZoom, maxZoom],
  );

  const zoomCenter = useCallback(
    (svgEl: SVGSVGElement | null, nextZoom: number) => {
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      zoomAt(svgEl, rect.left + rect.width / 2, rect.top + rect.height / 2, nextZoom);
    },
    [zoomAt],
  );

  const handleWheelZoom = useCallback(
    (svgEl: SVGSVGElement | null, e: WheelEvent) => {
      e.preventDefault();
      const factor = Math.exp(clamp(-e.deltaY * 0.0022, -0.22, 0.22));
      zoomAt(svgEl, e.clientX, e.clientY, vpRef.current.zoom * factor);
    },
    [zoomAt],
  );

  const fitToBounds = useCallback(
    (
      svgEl: SVGSVGElement | null,
      bounds: WorldBounds,
      padding = 40,
      maxFitZoom = 1.4,
    ) => {
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const contentW = Math.max(1, bounds.maxX - bounds.minX);
      const contentH = Math.max(1, bounds.maxY - bounds.minY);
      const zoom = clamp(
        Math.min(
          (rect.width - padding * 2) / contentW,
          (rect.height - padding * 2) / contentH,
        ),
        minZoom,
        maxFitZoom,
      );

      const cx = (bounds.minX + bounds.maxX) / 2;
      const cy = (bounds.minY + bounds.maxY) / 2;
      setViewport({
        zoom,
        x: rect.width / 2 - cx * zoom,
        y: rect.height / 2 - cy * zoom,
      });
    },
    [minZoom],
  );

  const centerOnWorld = useCallback(
    (svgEl: SVGSVGElement | null, worldX: number, worldY: number) => {
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      setViewport((vp) => ({
        ...vp,
        x: rect.width / 2 - worldX * vp.zoom,
        y: rect.height / 2 - worldY * vp.zoom,
      }));
    },
    [],
  );

  const screenToWorld = useCallback(
    (svgEl: SVGSVGElement | null, clientX: number, clientY: number) => {
      if (!svgEl) return { x: 0, y: 0 };
      const rect = svgEl.getBoundingClientRect();
      const vp = vpRef.current;
      return {
        x: (clientX - rect.left - vp.x) / vp.zoom,
        y: (clientY - rect.top - vp.y) / vp.zoom,
      };
    },
    [],
  );

  return {
    viewport,
    setViewport,
    vpRef,
    zoomAt,
    zoomCenter,
    handleWheelZoom,
    fitToBounds,
    centerOnWorld,
    screenToWorld,
    minZoom,
    maxZoom,
  };
}
