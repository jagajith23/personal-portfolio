"use client";

import { useMemo } from "react";

/**
 * A speckled pixel field along the bottom edge of the hero (brutalist only).
 */

/** Small seeded generator, so the speckle is the same on server and client. */
function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SPECKS = 90;

/**
 * A dotted field along the bottom of the hero, thickening towards the edge,
 * with a scatter of coloured squares in it. Every square twinkles on its own
 * clock, so the blinking never settles into one spot or rhythm.
 */
export function PixelDust() {
  const specks = useMemo(() => {
    const rand = mulberry(23);
    return Array.from({ length: SPECKS }, () => {
      const size = rand() < 0.2 ? 6 : rand() < 0.5 ? 4 : 3;
      // 3 to 7.5 seconds a cycle, started part way through so they are out
      // of step from the first frame.
      const seconds = 3 + rand() * 4.5;
      return {
        // Density grows towards the bottom edge.
        top: `${Math.round(Math.sqrt(rand()) * 100)}%`,
        left: `${(rand() * 100).toFixed(2)}%`,
        size,
        tone: ["pixel-dust-a", "pixel-dust-b", "pixel-dust-n"][
          Math.floor(rand() * 3)
        ],
        duration: `${seconds.toFixed(2)}s`,
        delay: `${(-rand() * seconds).toFixed(2)}s`,
      };
    });
  }, []);

  return (
    <div
      aria-hidden
      className="pixel-dust pixel-brutal-only pointer-events-none absolute inset-x-0 bottom-0 z-0 h-56"
    >
      <div className="pixel-dust-grid absolute inset-0" />
      {specks.map((s, i) => (
        <span
          key={i}
          className={`pixel-dust-speck pixel-dust-twinkle ${s.tone}`}
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animationDuration: s.duration,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}
