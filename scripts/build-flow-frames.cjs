#!/usr/bin/env node
/* Targeted optical-flow interpolation of the hero scrub (R12).
   Interpolates ONLY the fast-motion segments (where cross-fade haze lived) to
   3x density; keeps the slow/held segments at their existing real density.
   Frames are interpolated FROM the already-graded close-set frames (flattened
   over the flat bg, RGB interpolated, then the exact static alpha feather
   re-applied), so the color grade + feather are byte-preserved and the
   interpolated frames sit seamlessly beside the untouched real frames.

   In:  assets-src/hero-frames-1080-close/  (138 real frames 000..137)
   Out: public/assets/hero-frames-1080-flow/   (sequential, mixed density)
*/
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const FF = "node_modules/ffmpeg-static/ffmpeg";
// BUILD INPUT — lives OUTSIDE public/ so its 138 frames (6.1M) never ship to
// dist/. The browser only ever requests the OUT set below. Moved here from
// public/assets/ on 2026-07-21; nothing at runtime references this folder.
const SRC = "assets-src/hero-frames-1080-close";
const OUT = "public/assets/hero-frames-1080-flow";
const TMP = "/private/tmp/claude-501/-Users-rafiq-Downloads-3D-Experiment/b0ccfd6d-00e7-4a0b-a9f9-7c119703f4f7/scratchpad/flowbuild";
const BG = "0xF0E9D8"; // FLAT_BG_1080
const W = 1046, H = 1080;
const Q = 82; // WebP quality, matches the originals
const N_SRC = 138;

// Fast segments [a,b] inclusive to interpolate at 3x; everything else stays 1x.
const FAST = [ [40, 62], [78, 92] ];

// SOURCE-DAMAGED frames (R12b): the source mp4 is frame-rate-converted AI
// video, and its own converter produced sheared garbage frames at the fastest
// beat (row-striped forearm/hand — close-057 badly, close-059 mildly). They
// were feeding the optical-flow interpolation as inputs, which smeared the
// damage across the synthesized neighbors (the "glitch frame" seen in the
// laptop-lowering). EXCLUDE them from interpolation input (the flow bridges
// 56->58->60 cleanly; remaining inputs treated as evenly spaced) and never
// emit them raw.
const BAD = new Set([57, 59]);

const sh = (c) => execSync(c, { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1e9 });
const src = (i) => `${SRC}/frame-${String(i).padStart(3, "0")}.webp`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

// 1. Extract the static alpha feather once (identical on every frame).
const ALPHA = `${TMP}/alpha.png`;
sh(`${FF} -y -v error -i ${src(0)} -vf alphaextract ${ALPHA}`);

const isFast = (i) => FAST.some(([a, b]) => i >= a && i <= b);

// 2. Interpolate each fast segment -> opaque PNGs, remember counts.
const segInterp = {}; // key "a-b" -> [png paths in order]
for (const [a, b] of FAST) {
  const sdir = `${TMP}/s_${a}_${b}`, idir = `${TMP}/i_${a}_${b}`;
  fs.mkdirSync(sdir, { recursive: true });
  fs.mkdirSync(idir, { recursive: true });
  // flatten the graded frames over the flat bg (opaque, grade preserved),
  // skipping source-damaged frames (BAD) so they never feed the flow
  let n = 0;
  for (let i = a; i <= b; i++) {
    if (BAD.has(i)) continue;
    sh(`${FF} -y -v error -i ${src(i)} -f lavfi -i color=${BG}:s=${W}x${H} ` +
       `-filter_complex "[1][0]overlay=shortest=1,format=rgb24" -frames:v 1 ` +
       `${sdir}/f-${String(n).padStart(3, "0")}.png`);
    n++;
  }
  // 30fps -> 90fps optical-flow interpolation (real synthesized poses)
  sh(`${FF} -y -v error -framerate 30 -i ${sdir}/f-%03d.png ` +
     `-vf "minterpolate=fps=90:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" ` +
     `-start_number 0 ${idir}/i-%03d.png`);
  const files = fs.readdirSync(idir).filter((f) => f.endsWith(".png")).sort();
  segInterp[`${a}-${b}`] = files.map((f) => `${idir}/${f}`);
  console.log(`  fast ${a}..${b}: ${b - a + 1} real -> ${files.length} interpolated`);
}

// 3. Assemble the final sequence in order.
let out = 0;
const emitReal = (i) => { fs.copyFileSync(src(i), `${OUT}/frame-${String(out).padStart(3, "0")}.webp`); out++; };
const emitInterp = (png) => {
  // re-apply the exact static alpha feather, encode WebP q82
  sh(`${FF} -y -v error -i "${png}" -i ${ALPHA} -filter_complex "[0][1]alphamerge" ` +
     `-c:v libwebp -quality ${Q} -frames:v 1 ${OUT}/frame-${String(out).padStart(3, "0")}.webp`);
  out++;
};

let i = 0;
while (i < N_SRC) {
  const seg = FAST.find(([a]) => a === i);
  if (seg) {
    for (const png of segInterp[`${seg[0]}-${seg[1]}`]) emitInterp(png);
    i = seg[1] + 1; // fast segment consumed frames a..b
  } else {
    if (!BAD.has(i)) emitReal(i); // damaged source frames are never emitted
    i++;
  }
}
console.log(`TOTAL OUTPUT FRAMES: ${out}  (update SCRUB_FRAMES_1080 length in HeroScrub.tsx)`);
