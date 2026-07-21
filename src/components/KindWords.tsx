/* ==========================================================================
   SECTION 5 — "Kind Words". Calm social proof. Three real quotes (Lakshana,
   Srobona Choudhury, Tamanna Sakhala — newest first), understated text-only
   attribution, warm palette.

   Treatment: each quote sits in a restrained, barely-there warm card (soft
   rounded corners, faint fill, the lightest lift, no heavy border) that quietly
   evokes a social post without becoming loud UI. Deliberately LIGHTER, smaller,
   and quieter than the Selected Work image-cards so the two never read as the
   same card style. Quotes set in upright Spectral; the words are the object.
   A soft quotation-mark accent and a name-only caption inside each card.
   The CARD STYLING IS UNCHANGED from the earlier 3-across grid.

   LAYOUT — horizontal PEEK CAROUSEL (replaces the 3-across grid, which read
   as dense/cluttered at three cards). One card holds the frame; the next card's
   edge is visible at the right. That peek is the ONE signal that there is more
   to read; everything else stays quiet.

   ENGINE — native CSS scroll-snap (`snap-x snap-mandatory` + `snap-start`), NOT
   a JS animation library. Reasons: native momentum and rubber-banding on touch,
   no spring/bounce physics to tune (springy carousels read as generated), the
   browser handles interruption for free, and scroll containers are keyboard
   operable by default. JS only adds what CSS cannot: pointer-drag for mouse
   users, the active-index readout for the dots, and click-a-peeked-card.

   ACCESSIBILITY (the gesture is never the only route):
   - dots are real <button>s with 44px hit areas, aria-label + aria-current
   - the track is focusable with ArrowLeft/ArrowRight/Home/End and a visible ring
   - every slide stays in the DOM and in reading order for screen readers
   - prefers-reduced-motion swaps smooth scrolling for instant jumps

   NOTE: the quotes/attributions are REAL and verbatim.
   ========================================================================== */
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import Reveal from "./Reveal";

type Quote = { words: string; name: string };

// Real quotes, equal weight. Order is NEWEST FIRST — Lakshana (current
// colleague) leads, then Srobona, then Tamanna.
const QUOTES: Quote[] = [
  {
    words:
      "Rafiq has a way of bringing clarity to complex situations. He is dependable, consistent, and someone people can trust. He leads through his actions and follows through on what he says.",
    name: "Lakshana",
  },
  {
    words:
      "Rafiq stayed calm under real pressure, valued the team's input, and made room for creativity. Under his leadership we delivered some of our most successful projects.",
    name: "Srobona Choudhury",
  },
  {
    words:
      "During our highest-stakes campaigns, Rafiq was the one we turned to for content that actually moved people. His attention to detail and the way he built our online community were exceptional.",
    name: "Tamanna Sakhala",
  },
];

/** Pointer travel (px) before a press counts as a drag rather than a click. */
const DRAG_THRESHOLD = 8;
/** How long to leave snapping off after a drag release, so the settle animates. */
const SNAP_RESTORE_MS = 450;

export default function KindWords() {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLUListElement | null>(null);
  const slideRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);

  // Pointer-drag bookkeeping. Kept in a ref so a drag never re-renders per move.
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  // Set when a release ended a real drag, so the click that follows the drag is
  // swallowed. Consumed once, and cleared on every fresh press, so it can never
  // go stale and eat a later genuine click.
  const suppressClick = useRef(false);
  const rafRef = useRef(0);
  const snapTimer = useRef(0);

  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";

  /** Index of the slide whose left edge sits closest to the track's snap line. */
  const nearestIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const line = track.getBoundingClientRect().left + padLeft;
    let best = 0;
    let bestDist = Infinity;
    slideRefs.current.forEach((slide, i) => {
      if (!slide) return;
      const dist = Math.abs(slide.getBoundingClientRect().left - line);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }, []);

  /** Scroll slide `i` to the snap line. Measured, so padding/gaps can change freely. */
  const goTo = useCallback(
    (i: number, how: ScrollBehavior = behavior) => {
      const track = trackRef.current;
      const slide = slideRefs.current[i];
      if (!track || !slide) return;
      const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const delta =
        slide.getBoundingClientRect().left - track.getBoundingClientRect().left - padLeft;
      track.scrollTo({ left: track.scrollLeft + delta, behavior: how });
    },
    [behavior],
  );

  // Keep the dots in step with wherever the reader has scrolled to, however
  // they got there (touch swipe, drag, keyboard, trackpad).
  const handleScroll = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      setActive(nearestIndex());
    });
  }, [nearestIndex]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (snapTimer.current) window.clearTimeout(snapTimer.current);
    },
    [],
  );

  /* ---- pointer drag (mouse/pen only; touch uses the native scroll) ---------
     Touch is deliberately left to the browser so vertical page scrolling and
     the OS back-swipe are never captured by this carousel. */
  const onPointerDown = (e: React.PointerEvent<HTMLUListElement>) => {
    // Cleared for every pointer type, including touch, so a stale flag from an
    // earlier mouse drag can never swallow a tap.
    suppressClick.current = false;
    drag.current.moved = false;
    if (e.pointerType === "touch") return;
    const track = trackRef.current;
    if (!track) return;
    drag.current = { active: true, startX: e.clientX, startScroll: track.scrollLeft, moved: false };
    // Snapping fights imperative scrollLeft writes, so it is off for the drag
    // and restored once the release has settled.
    track.style.scrollSnapType = "none";
    track.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    if (!drag.current.active) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > DRAG_THRESHOLD) drag.current.moved = true;
    track.scrollLeft = drag.current.startScroll - dx;
  };

  const endDrag = (e: React.PointerEvent<HTMLUListElement>) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    suppressClick.current = drag.current.moved;
    const track = trackRef.current;
    setDragging(false);
    if (track?.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    const target = nearestIndex();
    setActive(target);
    goTo(target);
    // Restore snapping only after the settle scroll finishes, so the browser
    // does not hard-jump on top of it.
    if (snapTimer.current) window.clearTimeout(snapTimer.current);
    snapTimer.current = window.setTimeout(
      () => {
        if (trackRef.current) trackRef.current.style.scrollSnapType = "";
      },
      reduce ? 0 : SNAP_RESTORE_MS,
    );
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const last = QUOTES.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = Math.min(active + 1, last);
    else if (e.key === "ArrowLeft") next = Math.max(active - 1, 0);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    goTo(next);
  };

  return (
    <section
      id="kind-words"
      className="relative bg-oatmeal-deep px-6 py-28 sm:px-10 sm:py-36 lg:py-40"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* Section label — shared site-wide eyebrow treatment. */}
        <Reveal>
          <h2
            id="kind-words-title"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-[0.24em] text-teal-deep"
          >
            People who were there
          </h2>
        </Reveal>

        <Reveal className="mt-12 sm:mt-14">
          <div role="group" aria-roledescription="carousel" aria-labelledby="kind-words-title">
            {/* The track bleeds past the section gutters so the peeked card runs
                off the edge of the page rather than stopping at a margin. Inner
                padding + scroll-padding put the first card back on the eyebrow's
                vertical line. */}
            <ul
              ref={trackRef}
              tabIndex={0}
              aria-label="Testimonials. Use the left and right arrow keys to browse."
              onScroll={handleScroll}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={onKeyDown}
              className={`-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-6 px-6 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep focus-visible:ring-offset-4 focus-visible:ring-offset-oatmeal-deep sm:-mx-10 sm:gap-6 sm:scroll-px-10 sm:px-10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                dragging ? "cursor-grabbing select-none" : "lg:cursor-grab"
              }`}
            >
              {QUOTES.map((q, i) => (
                <li
                  key={q.name}
                  ref={(el) => (slideRefs.current[i] = el)}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${QUOTES.length}`}
                  // Clicking a peeked card pulls it into frame. Suppressed after a
                  // drag so releasing a swipe never counts as a click.
                  onClick={() => {
                    if (suppressClick.current) {
                      suppressClick.current = false;
                      return;
                    }
                    if (i === active) return;
                    setActive(i);
                    goTo(i);
                  }}
                  className={`shrink-0 grow-0 basis-[88%] sm:basis-[80%] lg:basis-[75%] ${
                    i === active ? "" : "cursor-pointer"
                  }`}
                >
                  {/* Restrained card: soft rounded corners, barely-there warm fill,
                      the faintest lift. Intentionally lighter and quieter than the
                      Selected Work cards. No heavy border, no loud social UI.
                      UNCHANGED from the pre-carousel grid. */}
                  <figure className="relative flex h-full flex-col rounded-[1.75rem] bg-brown/[0.05] p-8 shadow-[0_1px_2px_rgba(58,46,38,0.04)] sm:p-10">
                    {/* Soft quotation-mark accent, decorative only. */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-6 top-4 select-none font-display leading-none text-sage/25 text-[5rem]"
                    >
                      &ldquo;
                    </span>
                    <blockquote className="relative font-display font-medium leading-[1.2] text-balance text-ink text-[clamp(1.35rem,2.2vw,1.8rem)]">
                      {q.words}
                    </blockquote>
                    {/* Understated attribution: name only, quiet muted sans.
                        mt-auto sits it on the card floor so all attributions share
                        one baseline regardless of quote length.
                        COLOR: text-ink/75, NOT the old text-brown/80 — that
                        measured 2.45:1 on this card fill, well under WCAG AA.
                        The attribution now reads as secondary through SIZE (14px
                        vs the 28px quote), WEIGHT (400) and FAMILY (sans vs
                        display) rather than by being washed out. */}
                    <figcaption className="mt-auto pt-7 font-sans text-sm tracking-[0.02em] text-ink/75">
                      {q.name}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>

            {/* Position dots. Small and quiet, but real buttons: 44px hit areas,
                labelled, and the only non-gestural way to jump a card. */}
            <div className="mt-6 flex items-center sm:mt-8">
              {QUOTES.map((q, i) => (
                <button
                  key={q.name}
                  type="button"
                  onClick={() => {
                    setActive(i);
                    goTo(i);
                  }}
                  aria-label={`Show testimonial ${i + 1} of ${QUOTES.length}, ${q.name}`}
                  aria-current={i === active ? "true" : undefined}
                  className="-ml-2 flex h-11 w-10 items-center justify-center rounded-full first:-ml-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep focus-visible:ring-offset-2 focus-visible:ring-offset-oatmeal-deep"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full transition-[transform,background-color] duration-200 ease-out motion-reduce:transition-none ${
                      i === active ? "scale-100 bg-teal-deep" : "scale-75 bg-brown/25"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
