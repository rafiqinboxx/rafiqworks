#!/usr/bin/env node
/**
 * THROWAWAY placeholder-frame generator for the scroll-scrub hero experiment.
 * Writes 30 PNGs to public/assets/hero-frames/ (frame-000.png ... frame-029.png)
 * using nothing but Node built-ins (a minimal PNG encoder over zlib) — no
 * external services, no npm deps. Each frame shows a hue-shifting background,
 * an orbiting dot, a progress bar, and the big frame number, so the scrub
 * direction and granularity are obvious at a glance. Delete the frames and this
 * script when real video frames replace them.
 *
 * Run: node scripts/gen-hero-frames.cjs
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const W = 640;
const H = 800;
const FRAMES = 30;
const OUT = path.join(__dirname, "..", "public", "assets", "hero-frames");

/* ---------- minimal PNG encoder (8-bit RGB, no interlace) ---------- */
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function encodePng(rgb) {
  const raw = Buffer.alloc((W * 3 + 1) * H); // leading 0 = "None" filter per row
  for (let y = 0; y < H; y++) rgb.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ---------- tiny drawing helpers over a flat RGB buffer ---------- */
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}
function fillRect(px, x0, y0, w, h, [r, g, b]) {
  const x1 = Math.min(W, Math.max(0, x0 + w));
  const y1 = Math.min(H, Math.max(0, y0 + h));
  for (let y = Math.max(0, y0); y < y1; y++) {
    for (let x = Math.max(0, x0); x < x1; x++) {
      const i = (y * W + x) * 3;
      px[i] = r;
      px[i + 1] = g;
      px[i + 2] = b;
    }
  }
}
function fillCircle(px, cx, cy, rad, rgb) {
  fillRectMasked(px, cx - rad, cy - rad, rad * 2, rad * 2, rgb, (x, y) => {
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= rad * rad;
  });
}
function fillRectMasked(px, x0, y0, w, h, [r, g, b], mask) {
  const x1 = Math.min(W, Math.max(0, x0 + w));
  const y1 = Math.min(H, Math.max(0, y0 + h));
  for (let y = Math.max(0, y0); y < y1; y++) {
    for (let x = Math.max(0, x0); x < x1; x++) {
      if (!mask(x, y)) continue;
      const i = (y * W + x) * 3;
      px[i] = r;
      px[i + 1] = g;
      px[i + 2] = b;
    }
  }
}

/* 5x7 bitmap digits, scaled up, so each frame announces its own index. */
const DIGITS = {
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};
function drawDigit(px, digit, x0, y0, scale, rgb) {
  const rows = DIGITS[digit];
  for (let ry = 0; ry < 7; ry++) {
    for (let rx = 0; rx < 5; rx++) {
      if (rows[ry][rx] === "1") fillRect(px, x0 + rx * scale, y0 + ry * scale, scale, scale, rgb);
    }
  }
}
function drawNumber(px, n, cx, cy, scale, rgb) {
  const digits = String(n).padStart(2, "0").split("").map(Number);
  const dw = 5 * scale;
  const gap = scale;
  const total = digits.length * dw + (digits.length - 1) * gap;
  let x = Math.round(cx - total / 2);
  const y = Math.round(cy - (7 * scale) / 2);
  for (const d of digits) {
    drawDigit(px, d, x, y, scale, rgb);
    x += dw + gap;
  }
}

/* ---------- render the sequence ---------- */
fs.mkdirSync(OUT, { recursive: true });
const WHITE = [245, 242, 235];
const DARKISH = [40, 34, 28];

for (let i = 0; i < FRAMES; i++) {
  const t = i / (FRAMES - 1); // 0..1 across the sequence
  const px = Buffer.alloc(W * H * 3);

  // Hue sweeps a wide arc so every frame is unmistakably different.
  fillRect(px, 0, 0, W, H, hslToRgb(20 + t * 300, 0.45, 0.62));

  // Orbiting dot: one full revolution across the sequence (reads as "video").
  const ang = t * Math.PI * 2 - Math.PI / 2;
  const cx = W / 2, cy = H / 2 - 40, orbit = 210;
  fillCircle(px, Math.round(cx + Math.cos(ang) * orbit), Math.round(cy + Math.sin(ang) * orbit), 26, WHITE);

  // Big frame number, dead center.
  drawNumber(px, i, cx, cy, 18, DARKISH);
  // Orbit track hint: faint ring via thin circle outline (cheap: skip — the dot suffices).

  // Progress bar along the bottom edge.
  const barMargin = 40, barH = 26, barY = H - 80;
  fillRect(px, barMargin, barY, W - barMargin * 2, barH, DARKISH);
  fillRect(px, barMargin + 4, barY + 4, Math.round((W - barMargin * 2 - 8) * t), barH - 8, WHITE);

  const file = path.join(OUT, `frame-${String(i).padStart(3, "0")}.png`);
  fs.writeFileSync(file, encodePng(px));
}
console.log(`Wrote ${FRAMES} frames (${W}x${H}) to ${OUT}`);
