import { useEffect } from "react";

/**
 * Freeze the background page while an overlay is open, preserving the exact
 * scroll position. Uses the position:fixed technique (plain overflow:hidden
 * resets the root scroller to 0 in some browsers) and scrolls back on release.
 *
 * Driven by a boolean (route-derived) rather than a component's unmount, so
 * restore is deterministic and not coupled to exit-animation timing.
 */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    const body = document.body;
    const scrollY = window.scrollY;
    const prev = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";

    return () => {
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.width = prev.width;
      body.style.overflow = prev.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [locked]);
}
