/* ==========================================================================
   ⚠️ TEMPORARY DIAGNOSTIC — DELETE THIS FILE WHEN THE GHOST-TEXT BUG IS FIXED
   ==========================================================================
   Added 2026-07-24 to diagnose the mobile ghost-text bug (two or three world
   narrations rendering simultaneously at partial opacity). Three prior fixes
   passed synthetic verification while the real iPhone disagreed, so this probe
   reads the ONLY source of truth: the COMPUTED opacity of the real DOM nodes.
   It never reads a MotionValue's internal value; it recomputes what the scroll
   math SHOULD produce and reports the disagreement.

   REMOVAL: delete this file and the two lines marked "GHOST PROBE" in
   Journey.tsx. Nothing else imports it.

   WHY BOTH rAF AND A TIMER: the failure mode under investigation is a frozen
   framer tween, which happens exactly when rAF is throttled or suspended. A
   pure-rAF probe would freeze alongside the bug and record nothing. The timer
   heartbeat keeps logging through an rAF stall and flags it (`rafStalled`).

   HOW TO READ IT ON AN iPhone (no Mac / no Web Inspector needed): a small
   overlay is drawn top-left. It shows live values and a GHOST counter that
   turns red the moment two or more narrations are visible at once. Tap COPY
   to put the full JSON log on the clipboard (falls back to a full-screen
   selectable textarea if the clipboard API is blocked over plain http).
   ========================================================================== */

import type { MotionValue } from "framer-motion";
import { WORLDS } from "./copy";

/** Master switch. TEMPORARY — remove with the file. */
export const GHOST_PROBE = true;

/** Bump when changing the probe so a log can be tied to a build. */
const PROBE_VERSION = "ghost-probe-1";

/** Effective opacity above this counts as "visible" for ghost detection. */
const VISIBLE_EPS = 0.02;
/** Ring buffer size for changed frames (ghost frames are kept separately). */
const RING = 1500;
/** Heartbeat interval; also the rAF-stall detector window. */
const TICK_MS = 100;

type NodeSample = {
  /** 0 = spark, 1 = surge, 2 = build */
  w: number;
  /** false = not in the DOM at all (unmounted) */
  mounted: boolean;
  /** computed opacity of the <p> (the scroll-linked layer) */
  pOp: number | null;
  /** computed opacity of the inner <span> (the mobile boolean tween) */
  spanOp: number | null;
  /** product of computed opacity up the whole ancestor chain = what the eye sees */
  eff: number | null;
  /** what the scroll math alone says this line's opacity should be at this t */
  expected: number;
  /** the React boolean gate (data-ghost-vis) — "true"/"false"/null */
  gate: string | null;
};

type Frame = {
  /** ms since probe start */
  ms: number;
  /** wall clock, so device logs can be lined up with a screen recording */
  clock: string;
  /** raw input-driven travel target */
  tRaw: number;
  /** spring-smoothed travel value — the one every transform actually reads */
  tSpring: number;
  /** +1 forward, -1 reverse, 0 none yet — last gesture direction */
  dir: number;
  /** true if rAF has not ticked for >3 heartbeats (tween-freezing condition) */
  rafStalled: boolean;
  /** what drove this sample */
  src: "raf" | "tick";
  n: NodeSample[];
  /** 2+ narrations visible at once = the bug */
  ghost: boolean;
  /** round 7: EVERY DOM node carrying a narration string, found by text (throttled) */
  scan?: TextNode[];
  /** how many scanned text nodes are actually rendered (eff > eps) */
  scanVisible?: number;
  /** how many distinct narration text nodes exist in the DOM (expect 3) */
  scanCount?: number;
};

type TextNode = {
  world: number;
  tag: string;
  op: number;
  eff: number;
  tY: string;
  willChange: string;
  vis: string;
  rect: [number, number, number, number];
  path: string;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** The narration fade the desktop path uses, recomputed here from t alone.
    Mirrors WorldLayer's lineOpacityRaw: [a+.22L, a+.42L, a+.72L, a+.92L]
    mapped to [0, 1, 1, 0]. */
function expectedLineOpacity(t: number, a: number, b: number) {
  const L = b - a;
  const k0 = a + 0.22 * L;
  const k1 = a + 0.42 * L;
  const k2 = a + 0.72 * L;
  const k3 = a + 0.92 * L;
  if (t <= k0 || t >= k3) return 0;
  if (t < k1) return clamp01((t - k0) / (k1 - k0));
  if (t <= k2) return 1;
  return clamp01(1 - (t - k2) / (k3 - k2));
}

/** Effective opacity = product of computed opacity up the ancestor chain. */
function effectiveOpacity(el: Element) {
  let o = 1;
  let n: Element | null = el;
  while (n && n !== document.body) {
    o *= parseFloat(getComputedStyle(n).opacity || "1");
    n = n.parentElement;
  }
  return o;
}

function findNarrationNodes() {
  const ps = Array.from(document.querySelectorAll("p"));
  return WORLDS.map((w) => {
    const p = ps.find((el) => (el.textContent || "").trim().startsWith(w.line.slice(0, 18)));
    return p ? { p, span: p.querySelector("span") } : null;
  });
}

/* ---- TEXT SCAN (round 7): find EVERY element carrying a narration string, ---
   by TEXT CONTENT across the whole document, not by the known <p> selector.
   The device shows overlapping narrations while the known <p> reads opacity 0,
   so a second source must be located (a duplicated/exit/portalled node — or,
   if this scan finds only the known <p> at 0, the visible text is NOT a DOM
   node at all = a compositor stale-layer artifact). Reports opacity, effective
   opacity, transform, will-change, visibility, rect and DOM path per node. */
const NARRATION_LINES: string[] = WORLDS.map((wld) => wld.line);
const NARRATION_HEADS: string[] = WORLDS.map((wld) => wld.line.slice(0, 18));

function domPath(el: Element) {
  const out: string[] = [];
  let n: Element | null = el;
  let depth = 0;
  while (n && n !== document.body && depth < 8) {
    const cls =
      typeof n.className === "string" && n.className.trim()
        ? "." + n.className.trim().split(/\s+/).slice(0, 2).join(".")
        : "";
    out.unshift(n.tagName.toLowerCase() + cls);
    n = n.parentElement;
    depth++;
  }
  return out.join(">");
}

function scanNarrationText(): TextNode[] {
  const all = document.getElementsByTagName("*");
  const found: TextNode[] = [];
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (el.childElementCount > 0) continue; // leaf text nodes only
    const txt = (el.textContent || "").trim();
    // match full line OR the 18-char head (covers any wrapper that splits it)
    let world = NARRATION_LINES.indexOf(txt);
    if (world === -1) world = NARRATION_HEADS.findIndex((h) => txt.startsWith(h));
    if (world === -1) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const tm = cs.transform && cs.transform !== "none" ? cs.transform.match(/matrix\(([^)]+)\)/) : null;
    const tY = tm ? (tm[1].split(",")[5] || "0").trim() : "0";
    found.push({
      world,
      tag: el.tagName,
      op: +(+cs.opacity).toFixed(3),
      eff: +effectiveOpacity(el).toFixed(3),
      tY, // translateY in px — nonzero => the element is transformed (layer-promotable)
      willChange: cs.willChange,
      vis: cs.visibility,
      rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      path: domPath(el),
    });
  }
  return found;
}

export function startGhostProbe(
  target: MotionValue<number>,
  spring: MotionValue<number>,
  segments: { spark: [number, number]; surge: [number, number]; build: [number, number] }
) {
  if (!GHOST_PROBE || typeof window === "undefined") return () => {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  if (w.__ghostProbeRunning) return () => {};
  w.__ghostProbeRunning = true;

  const wins: Array<[number, number]> = [segments.spark, segments.surge, segments.build];
  const t0 = performance.now();
  const ring: Frame[] = [];
  const ghosts: Frame[] = [];
  const textAnomalies: Frame[] = [];
  let maxScanCount = 0;
  let maxScanVisible = 0;
  let dir = 0;
  let lastY: number | null = null;
  let lastRaf = performance.now();
  let prevKey = "";
  let frames = 0;

  const onTouchStart = (e: TouchEvent) => {
    lastY = e.touches[0]?.clientY ?? null;
  };
  const onTouchMove = (e: TouchEvent) => {
    const y = e.touches[0]?.clientY;
    if (y == null || lastY == null) return;
    if (Math.abs(lastY - y) > 0.5) dir = lastY - y > 0 ? 1 : -1;
    lastY = y;
  };
  const onWheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaY) > 0.5) dir = e.deltaY > 0 ? 1 : -1;
  };
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: true });
  window.addEventListener("wheel", onWheel, { passive: true });

  // Text scan is heavier (walks the whole element tree), so throttle it to
  // ~8/sec and attach the latest result to every frame.
  let lastScan: TextNode[] = [];
  let lastScanAt = -1e9;
  const sample = (src: "raf" | "tick"): Frame => {
    const now = performance.now();
    const tRaw = target.get();
    const tSpring = spring.get();
    if (now - lastScanAt > 120) {
      lastScan = scanNarrationText();
      lastScanAt = now;
    }
    const scanVisible = lastScan.filter((x) => x.eff > VISIBLE_EPS).length;
    const nodes = findNarrationNodes();
    const n: NodeSample[] = nodes.map((node, i) => {
      const [a, b] = wins[i];
      const expected = +expectedLineOpacity(tSpring, a, b).toFixed(3);
      if (!node || !node.p)
        return { w: i, mounted: false, pOp: null, spanOp: null, eff: null, expected, gate: null };
      const pOp = +parseFloat(getComputedStyle(node.p).opacity || "1").toFixed(3);
      const spanOp = node.span
        ? +parseFloat(getComputedStyle(node.span).opacity || "1").toFixed(3)
        : null;
      const eff = +effectiveOpacity(node.span || node.p).toFixed(3);
      const gate = (node.span || node.p).getAttribute("data-ghost-vis");
      return { w: i, mounted: true, pOp, spanOp, eff, expected, gate };
    });
    const visible = n.filter((x) => (x.eff ?? 0) > VISIBLE_EPS).length;
    return {
      ms: Math.round(now - t0),
      clock: new Date().toISOString().slice(11, 23),
      tRaw: +tRaw.toFixed(4),
      tSpring: +tSpring.toFixed(4),
      dir,
      rafStalled: now - lastRaf > TICK_MS * 3,
      src,
      n,
      ghost: visible >= 2,
      scan: lastScan,
      scanVisible,
      scanCount: lastScan.length,
    };
  };

  const record = (src: "raf" | "tick") => {
    frames++;
    const f = sample(src);
    // Log every frame where ANYTHING changed, plus every ghost frame (never dropped).
    const key =
      f.tSpring.toFixed(3) + "|" + f.n.map((x) => `${x.mounted ? 1 : 0}:${x.eff}`).join(",") + "|" + f.dir;
    if (key !== prevKey) {
      prevKey = key;
      ring.push(f);
      if (ring.length > RING) ring.shift();
    }
    if (f.ghost) {
      const last = ghosts[ghosts.length - 1];
      // collapse identical consecutive ghost states, keep every distinct one
      if (!last || last.tSpring !== f.tSpring || last.n.some((x, i) => x.eff !== f.n[i].eff)) {
        ghosts.push(f);
      }
    }
    // TEXT ANOMALY (round 7): a DOM node actually rendering narration text
    // (scanVisible > 0) — the DOM second-source we're hunting — OR a node count
    // != 3 (a duplicated/missing node). If the device shows the ghost while
    // scanVisible stays 0 and scanCount stays 3, the visible text is NOT any DOM
    // node = a compositor stale-layer artifact.
    if ((f.scanVisible ?? 0) > 0 || (f.scanCount ?? 3) !== 3) {
      const last = textAnomalies[textAnomalies.length - 1];
      if (!last || last.tSpring !== f.tSpring || last.scanVisible !== f.scanVisible) {
        textAnomalies.push(f);
      }
    }
    if ((f.scanCount ?? 0) > maxScanCount) maxScanCount = f.scanCount ?? 0;
    if ((f.scanVisible ?? 0) > maxScanVisible) maxScanVisible = f.scanVisible ?? 0;
    return f;
  };

  let live: Frame = sample("tick");
  const rafLoop = () => {
    if (!w.__ghostProbeRunning) return;
    lastRaf = performance.now();
    live = record("raf");
    paint(live);
    requestAnimationFrame(rafLoop);
  };
  requestAnimationFrame(rafLoop);

  // Heartbeat: keeps logging through an rAF stall (the very condition that
  // freezes a framer tween), so the probe can never go blind at the moment
  // the bug happens.
  const timer = window.setInterval(() => {
    if (performance.now() - lastRaf > TICK_MS * 1.5) {
      live = record("tick");
      paint(live);
    }
  }, TICK_MS);

  /* ---------------------------- on-screen overlay ---------------------------- */
  const box = document.createElement("div");
  box.setAttribute("data-ghost-probe", "");
  box.style.cssText =
    "position:fixed;left:4px;top:4px;z-index:2147483647;background:rgba(0,0,0,.86);color:#0f0;" +
    "font:10px/1.35 ui-monospace,Menlo,monospace;padding:5px 6px;border-radius:6px;max-width:62vw;" +
    "white-space:pre;pointer-events:auto;-webkit-user-select:none;user-select:none";
  const pre = document.createElement("div");
  const btns = document.createElement("div");
  btns.style.cssText = "margin-top:4px;display:flex;gap:4px";
  const mkBtn = (label: string, fn: () => void) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.style.cssText =
      "font:10px ui-monospace,monospace;padding:4px 7px;border-radius:4px;border:1px solid #0f0;" +
      "background:#000;color:#0f0;min-height:26px";
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      fn();
    });
    return b;
  };
  const dump = () =>
    JSON.stringify(
      {
        probe: PROBE_VERSION,
        bundle: performance
          .getEntriesByType("resource")
          .map((r) => r.name)
          .filter((u) => /assets\/index-.*\.js/.test(u))
          .map((u) => u.split("/").pop()),
        viewport: { w: window.innerWidth, h: window.innerHeight, dpr: devicePixelRatio },
        ua: navigator.userAgent,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        narrowMq: window.matchMedia("(max-width: 639px)").matches,
        segments,
        framesSeen: frames,
        ghostFrames: ghosts.length,
        // ROUND 7 text-scan verdict:
        //  maxScanCount 3 + maxScanVisible 0 while the ghost is visible on
        //  screen  => NO DOM node renders the text => compositor stale-layer.
        //  maxScanVisible > 0 or maxScanCount > 3 => a real DOM second-source
        //  (see textAnomalies for the offending node's path/opacity/transform).
        textScan: { maxScanCount, maxScanVisible, anomalyFrames: textAnomalies.length },
        latestScan: live.scan,
        textAnomalies,
        ghosts,
        changed: ring,
      },
      null,
      1
    );
  const copy = () => {
    const text = dump();
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText =
        "position:fixed;inset:0;z-index:2147483647;width:100vw;height:100vh;font:11px monospace";
      const close = mkBtn("CLOSE", () => {
        ta.remove();
        close.remove();
      });
      close.style.cssText += ";position:fixed;right:8px;bottom:8px;z-index:2147483647";
      document.body.append(ta, close);
      ta.focus();
      ta.select();
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        pre.textContent = "COPIED " + text.length + " chars";
      }, fallback);
    } else fallback();
  };
  btns.append(
    mkBtn("COPY", copy),
    mkBtn("CLR", () => {
      ring.length = 0;
      ghosts.length = 0;
    }),
    mkBtn("×", () => box.remove())
  );
  box.append(pre, btns);
  document.body.appendChild(box);

  let lastPaint = 0;
  function paint(f: Frame) {
    const now = performance.now();
    if (now - lastPaint < 100) return; // overlay repaint is capped, logging is not
    lastPaint = now;
    const rows = f.n
      .map(
        (x) =>
          `w${x.w} eff=${x.eff ?? "-"} exp=${x.expected} p=${x.pOp ?? "-"} d=${
            x.eff == null ? "-" : Math.abs(x.eff - x.expected) > 0.25 ? "MISMATCH" : "ok"
          }`
      )
      .join("\n");
    const vis = f.n.filter((x) => (x.eff ?? 0) > VISIBLE_EPS).length;
    // DOM text-scan line: txt = distinct DOM nodes carrying narration copy
    // (expect 3), vis = how many are actually rendered (expect 0 unless a real
    // DOM node is the ghost). If you SEE ghost text while txtVis=0, it is a
    // compositor artifact, not a DOM node.
    const anom = (f.scanVisible ?? 0) > 0 || (f.scanCount ?? 3) !== 3;
    box.style.background = anom ? "rgba(160,60,0,.94)" : vis >= 2 ? "rgba(120,0,0,.92)" : "rgba(0,0,0,.86)";
    pre.textContent =
      `${PROBE_VERSION} ${f.src}${f.rafStalled ? " RAF-STALL" : ""}\n` +
      `t=${f.tSpring.toFixed(3)} raw=${f.tRaw.toFixed(3)} dir=${f.dir}\n` +
      rows +
      `\nvisible=${vis} ghostFrames=${ghosts.length}` +
      `\ntxt=${f.scanCount ?? "-"} txtVis=${f.scanVisible ?? "-"} anom=${textAnomalies.length}`;
  }

  w.__ghostLog = dump;
  w.__ghostGhosts = () => ghosts;

  return () => {
    w.__ghostProbeRunning = false;
    window.clearInterval(timer);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("wheel", onWheel);
    box.remove();
  };
}
