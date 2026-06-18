/* One-off: bot-farewell.png shipped as opaque RGB with a near-white baked
   background, so it reads as a light box on the dark Contact section. Key the
   EXTERIOR white to transparent via edge flood-fill (preserves the robot's
   cream face, which is interior, not connected to the border), then feather
   the antialiased edge so no bright fringe halos on the dark petrol teal.
   Writes RGBA back to the same path; keeps a *-original.png backup. */
const fs = require("fs");
const zlib = require("zlib");

const SRC = "public/assets/bot-farewell.png";
const BACKUP = "public/assets/bot-farewell-original.png";

const buf = fs.readFileSync(SRC);
const w = buf.readUInt32BE(16);
const h = buf.readUInt32BE(20);
const colorType = buf[25];
const ch = colorType === 6 ? 4 : 3;

// --- gather + inflate IDAT ---
let off = 8;
const idat = [];
while (off < buf.length) {
  const len = buf.readUInt32BE(off);
  const type = buf.toString("ascii", off + 4, off + 8);
  if (type === "IDAT") idat.push(buf.slice(off + 8, off + 8 + len));
  off += 12 + len;
}
const raw = zlib.inflateSync(Buffer.concat(idat));

// --- unfilter to flat RGB(A) buffer ---
const stride = w * ch;
const img = Buffer.alloc(h * stride);
let p = 0;
for (let y = 0; y < h; y++) {
  const f = raw[p++];
  for (let x = 0; x < stride; x++) {
    const v = raw[p++];
    const a = x >= ch ? img[y * stride + x - ch] : 0;
    const b = y > 0 ? img[(y - 1) * stride + x] : 0;
    const c = x >= ch && y > 0 ? img[(y - 1) * stride + x - ch] : 0;
    let val;
    if (f === 0) val = v;
    else if (f === 1) val = v + a;
    else if (f === 2) val = v + b;
    else if (f === 3) val = v + ((a + b) >> 1);
    else {
      const pp = a + b - c;
      const pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c);
      const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      val = v + pr;
    }
    img[y * stride + x] = val & 255;
  }
}

// --- build RGBA, alpha starts fully opaque ---
const out = Buffer.alloc(w * h * 4);
for (let i = 0; i < w * h; i++) {
  out[i * 4] = img[i * ch];
  out[i * 4 + 1] = img[i * ch + 1];
  out[i * 4 + 2] = img[i * ch + 2];
  out[i * 4 + 3] = 255;
}

const lum = (i) => 0.299 * out[i * 4] + 0.587 * out[i * 4 + 1] + 0.114 * out[i * 4 + 2];
const neutralLight = (i) => {
  const r = out[i * 4], g = out[i * 4 + 1], b = out[i * 4 + 2];
  const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
  return mn >= 232 && mx - mn <= 14; // near-white, low saturation
};

// --- flood fill exterior background from the border ---
const bg = new Uint8Array(w * h); // 1 = exterior background
const stack = [];
const push = (x, y) => {
  const i = y * w + x;
  if (!bg[i] && neutralLight(i)) {
    bg[i] = 1;
    stack.push(i);
  }
};
for (let x = 0; x < w; x++) {
  push(x, 0);
  push(x, h - 1);
}
for (let y = 0; y < h; y++) {
  push(0, y);
  push(w - 1, y);
}
while (stack.length) {
  const i = stack.pop();
  const x = i % w, y = (i / w) | 0;
  if (x > 0) push(x - 1, y);
  if (x < w - 1) push(x + 1, y);
  if (y > 0) push(x, y - 1);
  if (y < h - 1) push(x, y + 1);
}

// background -> transparent
for (let i = 0; i < w * h; i++) if (bg[i]) out[i * 4 + 3] = 0;

// --- feather: kept-but-bright edge pixels adjacent to background get
//     partial alpha so the antialiased white ring does not halo on dark ---
const LO = 200, HI = 246;
const alpha = new Uint8Array(w * h);
for (let i = 0; i < w * h; i++) alpha[i] = out[i * 4 + 3];
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (alpha[i] === 0) continue;
    let nearBg = false;
    for (let dy = -1; dy <= 1 && !nearBg; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (bg[ny * w + nx]) { nearBg = true; break; }
      }
    }
    if (!nearBg) continue;
    const L = lum(i);
    if (L >= HI) out[i * 4 + 3] = 0;
    else if (L > LO) out[i * 4 + 3] = Math.round(255 * (HI - L) / (HI - LO));
  }
}

// --- re-encode RGBA (filter 0 per row) ---
const filtered = Buffer.alloc(h * (w * 4 + 1));
let q = 0;
for (let y = 0; y < h; y++) {
  filtered[q++] = 0;
  out.copy(filtered, q, y * w * 4, (y + 1) * w * 4);
  q += w * 4;
}
const compressed = zlib.deflateSync(filtered, { level: 9 });

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])) >>> 0, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(w, 0);
ihdr.writeUInt32BE(h, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // color type RGBA
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", compressed),
  chunk("IEND", Buffer.alloc(0)),
]);

if (!fs.existsSync(BACKUP)) fs.copyFileSync(SRC, BACKUP);
fs.writeFileSync(SRC, png);
const removed = bg.reduce((s, v) => s + v, 0);
console.log(`done: ${w}x${h}, removed ${removed} bg px (${((removed / (w * h)) * 100).toFixed(1)}%), wrote ${png.length} bytes`);
