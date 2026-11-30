import React, { useLayoutEffect, useRef } from "react";
import { continueRender, delayRender, useCurrentFrame } from "remotion";
import { H, W } from "../components/theme";

// "Sweetie 16" style palette plus violets for the Shadow, black, and warm browns for lamplight.
const PALETTE = [
  "1a1c2c", "5d275d", "b13e53", "ef7d57", "ffcd75", "a7f070", "38b764", "257179",
  "29366f", "3b5dc9", "41a6f6", "73eff7", "f4f4f4", "94b0c2", "566c86", "333c57",
  "7a3cc8", "b55cff", "000000", "3b2a2e", "6b4a35", "a8703f",
].map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);

// 4x4 ordered (Bayer) dithering, like old consoles.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.5) * 28);

const nearest = (r: number, g: number, b: number) => {
  let best = PALETTE[0];
  let bestD = Infinity;
  for (const p of PALETTE) {
    const d = (r - p[0]) ** 2 * 0.3 + (g - p[1]) ** 2 * 0.59 + (b - p[2]) ** 2 * 0.11;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
};

// Renders its SVG child invisibly, then redraws it as real low-res pixel art.
export const Pixelate: React.FC<{ children: React.ReactNode; px?: number; bg: string }> = ({
  children,
  px = 8,
  bg,
}) => {
  const frame = useCurrentFrame();
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const w = Math.round(W / px);
  const h = Math.round(H / px);

  useLayoutEffect(() => {
    const handle = delayRender("Pixelating frame");
    const svg = holder.current?.querySelector("svg");
    const ctx = canvas.current?.getContext("2d", { willReadFrequently: true });
    if (!svg || !ctx) {
      continueRender(handle);
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const k = BAYER[(y % 4) * 4 + (x % 4)];
          const p = nearest(d[i] + k, d[i + 1] + k, d[i + 2] + k);
          d[i] = p[0];
          d[i + 1] = p[1];
          d[i + 2] = p[2];
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(data, 0, 0);
      continueRender(handle);
    };
    img.onerror = () => continueRender(handle);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  }, [frame, w, h, bg]);

  return (
    <>
      <div ref={holder} style={{ position: "absolute", inset: 0, visibility: "hidden" }}>
        {children}
      </div>
      <canvas
        ref={canvas}
        width={w}
        height={h}
        style={{ position: "absolute", inset: 0, width: W, height: H, imageRendering: "pixelated" }}
      />
    </>
  );
};
