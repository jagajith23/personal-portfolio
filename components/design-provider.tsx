"use client";

import { flushSync } from "react-dom";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

type Design = "refined" | "brutal";

/** Viewport point the theme change should grow out of (the clicked toggle). */
type Origin = { x: number; y: number };

type DesignContextValue = {
  design: Design;
  toggle: (origin?: Origin) => void;
  setDesign: (d: Design, origin?: Origin) => void;
};

const DesignContext = createContext<DesignContextValue | null>(null);

const listeners = new Set<() => void>();

// A view transition commits the new theme a beat after the click (the browser
// snapshots the page first). A second click in that gap used to read the old
// theme and flip to the same one, so it did nothing. Remember the theme we are
// heading to, and settle any reveal still running so the next one starts clean.
let pendingDesign: Design | null = null;
let activeTransition: ViewTransition | null = null;
// Each change gets a number; a late callback from a superseded one is ignored.
let latestChange = 0;
// When the toggle was last tapped. Continuous tapping keeps pushing it forward.
let lastTapAt = -Infinity;
const REVEAL_COOLDOWN_MS = 1200;

function readStoredDesign(): Design {
  try {
    return localStorage.getItem("design") === "brutal" ? "brutal" : "refined";
  } catch {
    return "refined";
  }
}

function applyAttribute(d: Design) {
  if (typeof document === "undefined") return;
  if (d === "brutal") {
    document.documentElement.setAttribute("data-design", "brutal");
  } else {
    document.documentElement.removeAttribute("data-design");
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function DesignProvider({ children }: { children: React.ReactNode }) {
  // useSyncExternalStore reads the persisted value without a setState-in-effect
  // and stays hydration-safe (server snapshot is always "refined", matching the
  // initial HTML; the no-flash script applies the attribute before paint).
  const design = useSyncExternalStore(
    subscribe,
    readStoredDesign,
    () => "refined" as Design,
  );

  const setDesign = useCallback((d: Design, origin?: Origin) => {
    pendingDesign = d;
    const change = ++latestChange;
    // Within the cooldown of the previous tap (or while a reveal is running)
    // the change is instant. Otherwise every second tap of a burst would start
    // a new full-page snapshot.
    const now = performance.now();
    const interrupting =
      activeTransition !== null || now - lastTapAt < REVEAL_COOLDOWN_MS;
    lastTapAt = now;
    activeTransition?.skipTransition();
    activeTransition = null;
    const commit = () => {
      if (change !== latestChange) return;
      try {
        localStorage.setItem("design", d);
      } catch {}
      applyAttribute(d);
      listeners.forEach((l) => l());
      if (pendingDesign === d) pendingDesign = null;
    };

    // Only a pointer click on the toggle passes an origin. Keyboard and
    // command-palette changes are repeated, deliberate actions: no motion.
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Tapping again mid-reveal swaps the theme at once. Stacking a fresh
    // full-page snapshot on top of a running one, tap after tap, exhausts
    // the renderer (it crashed in the embedded browser).
    if (!origin || reduce || interrupting || !document.startViewTransition) {
      commit();
      return;
    }

    // The browser snapshots the old page, runs this (React must commit
    // inside it, hence flushSync), snapshots the new page, then we reveal
    // the new snapshot through a circle growing from the toggle.
    const { x, y } = origin;
    // On mobile the snapshot covers the largest viewport (browser bars
    // retracted), which can be taller than innerHeight. Measure the
    // biggest candidate and pad the radius so the far corner (bottom
    // left, from the top-right toggle) is covered well before the
    // animation settles, instead of lingering and snapping at the end.
    const vv = window.visualViewport;
    const w = Math.max(
      window.innerWidth,
      document.documentElement.clientWidth,
      vv?.width ?? 0,
    );
    const h = Math.max(
      window.innerHeight,
      document.documentElement.clientHeight,
      vv?.height ?? 0,
      window.screen?.height ?? 0,
    );
    const radius =
      Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.15 + 48;
    const transition = document.startViewTransition(() => {
      flushSync(commit);
    });
    activeTransition = transition;
    transition.finished
      .catch(() => {})
      .finally(() => {
        if (activeTransition === transition) activeTransition = null;
      });
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 900,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
  }, []);

  const toggle = useCallback(
    (origin?: Origin) => {
      const current = pendingDesign ?? readStoredDesign();
      setDesign(current === "brutal" ? "refined" : "brutal", origin);
    },
    [setDesign],
  );

  // While a reveal runs, the browser paints snapshots over the page and the
  // live DOM can't be hit-tested: elementFromPoint returns <html>, so a tap on
  // the toggle never reaches the button and it feels dead until the reveal
  // ends. Taps that land on <html> mid-reveal are matched to the toggle by
  // position instead.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!activeTransition || e.button !== 0) return;
      if (e.target !== document.documentElement) return;
      for (const el of document.querySelectorAll(".design-toggle")) {
        const r = el.getBoundingClientRect();
        if (
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
        ) {
          toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
          return;
        }
      }
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [toggle]);

  return (
    <DesignContext.Provider value={{ design, toggle, setDesign }}>
      {children}
    </DesignContext.Provider>
  );
}

export function useDesign() {
  const ctx = useContext(DesignContext);
  if (!ctx) throw new Error("useDesign must be used within a DesignProvider");
  return ctx;
}
