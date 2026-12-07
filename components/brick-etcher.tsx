"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type p5 from "p5";
import { BrickEtching, Point } from "@/types/etching";
import QrScanner from "@/components/qr-scan";
import { Button } from "@/components/ui/button";

type BrickEtcherProps = {
  brickColor: string;
  etchColor: string;
  id: number;
  onSketchChange?: (sketch: BrickEtching) => void;
};

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 500;
const BASE_FACE = { x: 112, y: 112, width: 676, height: 270 };
const MIN_POINT_DISTANCE = 8;

function getFace(width: number, height: number) {
  return {
    x: (BASE_FACE.x / CANVAS_WIDTH) * width,
    y: (BASE_FACE.y / CANVAS_HEIGHT) * height,
    width: (BASE_FACE.width / CANVAS_WIDTH) * width,
    height: (BASE_FACE.height / CANVAS_HEIGHT) * height,
  };
}

export function BrickEtcher({
  brickColor,
  etchColor,
  id,
  onSketchChange,
}: BrickEtcherProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const p5Ref = useRef<p5 | null>(null);
  const strokesRef = useRef<BrickEtching["strokes"]>([]);
  const activeStrokeRef = useRef<Point[] | null>(null);
  const [json, setJson] = useState("");
  const [copied, setCopied] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [invalidQr, setInvalidQr] = useState(false);

  const publish = useCallback(() => {
    const sketch: BrickEtching = {
      version: 1,
      brickColor,
      etchColor,
      mineId: id,
      strokes: strokesRef.current,
    };
    const serialized = JSON.stringify(sketch);
    setJson(serialized);
    onSketchChange?.(sketch);
  }, [brickColor, etchColor, id, onSketchChange]);

  useEffect(() => {
    let mounted = true;
    let resizeObserver: ResizeObserver | null = null;
    void import("p5").then(({ default: P5 }) => {
      if (!mounted || !hostRef.current) return;

      const sketch = (p: p5) => {
        const canvasWidth = () => Math.min(CANVAS_WIDTH, hostRef.current?.clientWidth || CANVAS_WIDTH);
        const canvasHeight = () => (canvasWidth() / CANVAS_WIDTH) * CANVAS_HEIGHT;
        const face = () => getFace(p.width, p.height);

        const isOnFace = (x: number, y: number) => {
          const currentFace = face();
          return x >= currentFace.x &&
            x <= currentFace.x + currentFace.width &&
            y >= currentFace.y &&
            y <= currentFace.y + currentFace.height;
        };

        const normalizedPoint = (x: number, y: number): Point => [
          Number(((x - face().x) / face().width).toFixed(3)),
          Number(((y - face().y) / face().height).toFixed(3)),
        ];

        p.setup = () => {
          p.createCanvas(canvasWidth(), canvasHeight());
          p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
          p.noLoop();
        };

        p.draw = () => {
          const currentFace = face();
          p.clear();
          //p.background("#f5f1e8");

          p.fill(brickColor);
          p.rect(currentFace.x, currentFace.y, currentFace.width, currentFace.height, 5);

          // Fine texture lines keep the brick tactile without obstructing marks.
          p.stroke(255, 255, 255, 28);
          p.strokeWeight(1);

          p.noFill();
          p.stroke(paletteShade(brickColor, 0.65));
          p.strokeWeight(2);
          p.rect(currentFace.x, currentFace.y, currentFace.width, currentFace.height, 5);

          p.stroke(etchColor);
          p.strokeWeight(7);
          p.strokeCap(p.ROUND);
          p.strokeJoin(p.ROUND);
          for (const stroke of strokesRef.current) {
            drawStroke(p, stroke, currentFace);
          }
          if (activeStrokeRef.current) {
            drawStroke(p, activeStrokeRef.current, currentFace);
          }
        };

        resizeObserver = new ResizeObserver(() => {
          if (p.width !== canvasWidth() || p.height !== canvasHeight()) {
            p.resizeCanvas(canvasWidth(), canvasHeight());
            p.redraw();
          }
        });
        resizeObserver.observe(hostRef.current!);

        p.mousePressed = () => {
          if (!isOnFace(p.mouseX, p.mouseY)) return;
          activeStrokeRef.current = [normalizedPoint(p.mouseX, p.mouseY)];
          p.redraw();
        };

        p.mouseDragged = () => {
          if (!activeStrokeRef.current || !isOnFace(p.mouseX, p.mouseY)) return;
          if (appendSpacedPoint(activeStrokeRef.current, normalizedPoint(p.mouseX, p.mouseY))) {
            p.redraw();
          }
        };

        p.mouseReleased = () => {
          if (!activeStrokeRef.current) return;
          if (isOnFace(p.mouseX, p.mouseY)) {
            appendSpacedPoint(activeStrokeRef.current, normalizedPoint(p.mouseX, p.mouseY));
          }
          if (activeStrokeRef.current.length > 0) {
            strokesRef.current.push(activeStrokeRef.current);
            publish();
          }
          activeStrokeRef.current = null;
          p.redraw();
        };
      };

      p5Ref.current = new P5(sketch, hostRef.current);
    });

    return () => {
      mounted = false;
      resizeObserver?.disconnect();
      p5Ref.current?.remove();
      p5Ref.current = null;
    };
  }, [brickColor, etchColor, publish]);

  const clear = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    publish();
    p5Ref.current?.redraw();
  };

  const copyJson = async () => {
    await navigator.clipboard.writeText(json || JSON.stringify({
      version: 1,
      brickColor,
      etchColor,
      strokes: [],
      mineId: id
    } satisfies BrickEtching));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const placeEtching = () => {
    const sketch: BrickEtching = {
      version: 1,
      brickColor,
      etchColor,
      mineId: id,
      strokes: strokesRef.current,
    };

    localStorage.setItem("brick-etching", JSON.stringify(sketch));
    setScannerOpen(true);
  };

  return (
    <>
      <div
        ref={hostRef}
        className="mx-auto w-full min-w-0 max-w-[900px] touch-none overflow-hidden [&_canvas]:mx-auto [&_canvas]:block [&_canvas]:aspect-[9/5] [&_canvas]:h-auto [&_canvas]:max-w-full [&_canvas]:w-full"
      />
      <Button className="mx-auto mt-4 block w-full" onClick={placeEtching}>
        Place etching
      </Button>

      {scannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            aria-labelledby="etching-scanner-title"
            aria-modal="true"
            className="w-full max-w-2xl rounded-lg border bg-background p-4 text-foreground shadow-lg"
            role="dialog"
          >
            <div className="mb-2 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold" id="etching-scanner-title">
                Scan the QR Code next to the tower to place it
              </h2>
              <Button variant="ghost" onClick={() => {
                setScannerOpen(false);
                setInvalidQr(false);
              }}>
                Close
              </Button>
            </div>
            {invalidQr && (
              <p role="alert">QR code not recognized. Scan a valid t.mole.lol placement link.</p>
            )}
            <QrScanner
              handleScan={(value) => {
                if (/^https:\/\/t\.mole\.lol\/p\/[^/?#]+\/?$/i.test(value)) {
                  window.location.assign(value);
                  return;
                }
                setInvalidQr(true);
              }}
            />
          </section>
        </div>
      )}
    </>
  );
}

function appendSpacedPoint(stroke: Point[], point: Point) {
  const previous = stroke[stroke.length - 1];
  const dx = (point[0] - previous[0]) * BASE_FACE.width;
  const dy = (point[1] - previous[1]) * BASE_FACE.height;
  if (dx * dx + dy * dy < MIN_POINT_DISTANCE * MIN_POINT_DISTANCE) return false;
  stroke.push(point);
  return true;
}

function drawStroke(
  p: p5,
  stroke: Point[],
  face: ReturnType<typeof getFace>,
) {
  if (stroke.length === 1) {
    const [x, y] = stroke[0];
    p.point(face.x + x * face.width, face.y + y * face.height);
    return;
  }
  for (let i = 1; i < stroke.length; i += 1) {
    const [previousX, previousY] = stroke[i - 1];
    const [currentX, currentY] = stroke[i];
    p.line(
      face.x + previousX * face.width,
      face.y + previousY * face.height,
      face.x + currentX * face.width,
      face.y + currentY * face.height,
    );
  }
}

function paletteShade(hex: string, factor: number) {
  const normalized = hex.replace("#", "");
  if (!/^[\da-f]{3}([\da-f]{3})?$/i.test(normalized)) return hex;
  const full = normalized.length === 3
    ? normalized.split("").map((character) => character + character).join("")
    : normalized;
  const channels = [0, 2, 4].map((offset) =>
    Math.max(0, Math.min(255, Math.round(parseInt(full.slice(offset, offset + 2), 16) * factor))),
  );
  return `rgb(${channels.join(",")})`;
}
