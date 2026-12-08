"use client";

import { ReactQRCode } from "@lglab/react-qr-code";
import { useEffect, useRef, useState } from "react";

type Point = [number, number];
const SIZE = 128;

// Project the square onto the four corners without bending the QR grid lines.
function projection([a, b, c, d]: Point[]) {
  const dx = a[0] - b[0] + c[0] - d[0];
  const dy = a[1] - b[1] + c[1] - d[1];
  const bx = b[0] - c[0], by = b[1] - c[1];
  const dx2 = d[0] - c[0], dy2 = d[1] - c[1];
  const det = bx * dy2 - dx2 * by;
  if (!det) return undefined;
  const g = (dx * dy2 - dx2 * dy) / det;
  const h = (bx * dy - dx * by) / det;
  return `matrix3d(${[
    (b[0] * (1 + g) - a[0]) / SIZE, (b[1] * (1 + g) - a[1]) / SIZE, 0, g / SIZE,
    (d[0] * (1 + h) - a[0]) / SIZE, (d[1] * (1 + h) - a[1]) / SIZE, 0, h / SIZE,
    0, 0, 1, 0, a[0], a[1], 0, 1,
  ].join(",")})`;
}

export default function TowerQR({ towerId, editing }: { towerId: number; editing: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const url = `https://t.mole.lol/p/${towerId}`;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [saved, setSaved] = useState<Point[] | null>(null);
  const key = `tower-qr-mapping-${towerId}`;

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "null");
      if (Array.isArray(data) && data.length === 4 && data.every(p =>
        Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))) setSaved(data);
    } catch { /* use the default placement */ }
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect));
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, [key]);

  const { width, height } = size;
  const side = Math.min(width * .16, height * .32);
  const left = width * .81, top = (height - side) / 2;
  const corners: Point[] = saved ? saved.map(([x, y]) => [x * width, y * height]) :
    [[left, top], [left + side, top], [left + side, top + side], [left, top + side]];
  const transform = projection(corners);
  return <div ref={host} className="z-50 pointer-events-none absolute inset-0 overflow-hidden">
    {url && transform && <div className="absolute left-0 top-0 origin-top-left" style={{ transform }}>
      <ReactQRCode value={url} size={SIZE} background="#ffffff" />
    </div>}
    {editing && corners.map(([x, y], i) => <button key={i} aria-label={`QR mapping corner ${i + 1}`}
      className="pointer-events-auto absolute h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 touch-none rounded-full bg-amber-400"
      style={{ left: x, top: y }}
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const bounds = host.current!.getBoundingClientRect();
        const clamp = (n: number) => Math.max(0, Math.min(1, n));
        setSaved(corners.map(([cx, cy], j) => j === i
          ? [clamp((e.clientX - bounds.left) / width), clamp((e.clientY - bounds.top) / height)]
          : [cx / width, cy / height]));
      }}
      onLostPointerCapture={() => { if (saved) localStorage.setItem(key, JSON.stringify(saved)); }}
    />)}
  </div>;
}
