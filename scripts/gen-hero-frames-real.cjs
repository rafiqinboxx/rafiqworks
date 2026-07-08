#!/usr/bin/env node
/**
 * THROWAWAY real-art look-test frames for the scroll-scrub hero experiment.
 * Decodes the existing transparent hero cutout (public/assets/character-hero.png,
 * 8-bit RGBA, non-interlaced), applies a small obvious per-frame transform
 * (frame 0 = identity, then a horizontal drift + gentle rotation about the
 * bottom-center so the figure stays grounded), and writes 30 transparent RGBA
 * PNGs to public/assets/hero-frames-real/ — alpha preserved end to end, never
 * flattened onto a background. Pure Node built-ins (zlib); no external service.
 *
 * Sampling is premultiplied-alpha bilinear so semi-transparent edges never
 * pick up dark/light fringes (the classic straight-alpha interpolation halo).
 *
 * Run: node scripts/gen-hero-frames-real.cjs
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const SRC = path.join(__dirname, "..", "public", "assets", "character-hero.png");
const OUT = path.join(__dirname, "..", "public", "assets", "hero-frames-real");
const FRAMES = 30;
const TARGET_H = 900; // ~1:1 with the largest on-screen render (desktop max 860px)
const MAX_ROT_DEG = 4; // end-frame rotation, about bottom-center
const MAX_DRIFT = 40; // end-frame horizontal drift in output px (clamped to alpha padding)

/* ---------------- PNG decode (8-bit RGBA, non-interlaced only) ---------------- */
function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    throw new Error("not a PNG");
  let off = 8;
  let w = 0, h = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      const [depth, color, , , interlace] = [data[8], data[9], data[10], data[11], data[12]];
      if (depth !== 8 || color !== 6 || interlace !== 0)
        throw new Error(`unsupported PNG variant (depth ${depth}, color ${color}, interlace ${interlace}) — this throwaway decoder only handles 8-bit RGBA non-interlaced`);
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = 4;
  const stride = w * bpp;
  const px = Buffer.alloc(w * h * bpp);
  const paeth = (a, b, c) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)];
    const rowIn = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const rowOut = px.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? px.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? rowOut[x - bpp] : 0;
      const b = prev ? prev[x] : 0;
      const c = x >= bpp && prev ? prev[x - bpp] : 0;
      let v = rowIn[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) v += paeth(a, b, c);
      else if (filter !== 0) throw new Error(`bad filter ${filter}`);
      rowOut[x] = v & 0xff;
    }
  }
  return { w, h, px };
}

/* ---------------- PNG encode (8-bit RGBA, Paeth-filtered rows) ---------------- */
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
function encodePng(px, w, h) {
  const bpp = 4;
  const stride = w * bpp;
  const paeth = (a, b, c) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 4; // Paeth filter every row: near-optimal for flat art
    const row = px.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? px.subarray((y - 1) * stride, y * stride) : null;
    const out = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? row[x - bpp] : 0;
      const b = prev ? prev[x] : 0;
      const c = x >= bpp && prev ? prev[x - bpp] : 0;
      out[x] = (row[x] - paeth(a, b, c)) & 0xff;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ------------- premultiplied bilinear sample of an affine inverse map ------------- */
/** dst(x,y) <- src(inverse map of (x,y)); src/dst are RGBA buffers. */
function renderAffine(src, sw, sh, dw, dh, invMap) {
  const dst = Buffer.alloc(dw * dh * 4);
  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      const [sx, sy] = invMap(x + 0.5, y + 0.5);
      const fx = sx - 0.5, fy = sy - 0.5;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const tx = fx - x0, ty = fy - y0;
      let r = 0, g = 0, b = 0, a = 0;
      for (let dy = 0; dy <= 1; dy++) {
        for (let dx = 0; dx <= 1; dx++) {
          const xx = x0 + dx, yy = y0 + dy;
          if (xx < 0 || yy < 0 || xx >= sw || yy >= sh) continue; // out of bounds = transparent
          const wgt = (dx ? tx : 1 - tx) * (dy ? ty : 1 - ty);
          const i = (yy * sw + xx) * 4;
          const sa = src[i + 3] * wgt;
          // premultiply: weight color by its own alpha so transparent texels
          // never bleed their (meaningless) RGB into the edge
          r += src[i] * sa;
          g += src[i + 1] * sa;
          b += src[i + 2] * sa;
          a += sa;
        }
      }
      const o = (y * dw + x) * 4;
      if (a > 0.001) {
        dst[o] = Math.round(r / a);
        dst[o + 1] = Math.round(g / a);
        dst[o + 2] = Math.round(b / a);
        dst[o + 3] = Math.round(Math.min(255, a));
      } // else stays 0,0,0,0
    }
  }
  return dst;
}

/* ---------------- main ---------------- */
const { w: SW, h: SH, px: SRC_PX } = decodePng(fs.readFileSync(SRC));
console.log(`decoded source ${SW}x${SH}`);

// Downscale once to the working size.
const DH = TARGET_H;
const DW = Math.round((SW * DH) / SH);
const scale = SH / DH;
const base = renderAffine(SRC_PX, SW, SH, DW, DH, (x, y) => [x * scale, y * scale]);
console.log(`downscaled to ${DW}x${DH}`);

// Measure the figure's transparent side padding so the drift never clips it.
let minX = DW, maxX = 0;
for (let y = 0; y < DH; y++)
  for (let x = 0; x < DW; x++)
    if (base[(y * DW + x) * 4 + 3] > 8) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
const drift = Math.min(MAX_DRIFT, minX, DW - 1 - maxX);
console.log(`alpha bbox x ${minX}..${maxX}; drift clamped to ${drift}px`);

fs.mkdirSync(OUT, { recursive: true });
for (let i = 0; i < FRAMES; i++) {
  const t = i / (FRAMES - 1); // 0 = identity (matches the static hero exactly)
  const ang = (t * MAX_ROT_DEG * Math.PI) / 180;
  const dx = t * drift;
  const cos = Math.cos(-ang), sin = Math.sin(-ang);
  const cx = DW / 2, cy = DH; // pivot: bottom-center, keeps the figure grounded
  const frame =
    t === 0
      ? base
      : renderAffine(base, DW, DH, DW, DH, (x, y) => {
          const rx = x - cx - dx, ry = y - cy;
          return [cx + rx * cos - ry * sin, cy + rx * sin + ry * cos];
        });
  const file = path.join(OUT, `frame-${String(i).padStart(3, "0")}.png`);
  fs.writeFileSync(file, encodePng(frame, DW, DH));
  process.stdout.write(".");
}
console.log(`\nWrote ${FRAMES} transparent frames (${DW}x${DH}) to ${OUT}`);
