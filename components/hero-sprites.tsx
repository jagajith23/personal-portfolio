"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import { useIntroDone } from "./use-intro-done";

/**
 * Pixel-art props that float around the hero (drag them, poke them), plus a
 * speckled pixel field along the bottom edge. Each sprite is a tiny character
 * map drawn as crisp SVG rects, so there are no image files to load.
 */

const PALETTE: Record<string, string> = {
  // Ink, paper and screen swap with the theme (see .pixel-sprite-art): on a
  // dark page an ink outline would vanish.
  k: "var(--px-k, #f2efe6)",
  w: "var(--px-w, #d6d3c8)",
  g: "var(--px-g, #16161a)",
  y: "#ffd400", // yellow
  b: "#7a4a21", // coffee
  s: "#b8b4a8", // steam
  r: "#ff5a36", // red-orange
  u: "#2f5bff", // blue
};

type Sprite = {
  name: string;
  map: string[];
  /** Rendered pixel size, in CSS px. */
  px: number;
  /** Where it sits in the hero, and how it leans. */
  place: string;
  rotate: number;
  float: { y: number; duration: number; delay: number };
};

const SPRITES: Sprite[] = [
  {
    name: "Laptop",
    px: 6,
    place: "left-[42%] top-[24%]",
    rotate: -6,
    float: { y: 8, duration: 5.2, delay: 0 },
    map: [
      "..kkkkkkkkkk..",
      "..kggggggggk..",
      "..kgyggggggk..",
      "..kggygggggk..",
      "..kgyggyyggk..",
      "..kggggggggk..",
      "..kkkkkkkkkk..",
      ".kwwwwwwwwwwk.",
      ".kkkkkkkkkkkk.",
    ],
  },
  {
    name: "Coffee",
    px: 6,
    place: "left-[44%] top-[74%]",
    rotate: 5,
    float: { y: 7, duration: 4.6, delay: 0.6 },
    map: [
      "..s..s......",
      "...s..s.....",
      "............",
      ".kkkkkkkk...",
      ".kbbbbbbkkk.",
      ".kwwwwwwk.k.",
      ".kwwwwwwk.k.",
      ".kwwwwwwkkk.",
      "..kwwwwwk...",
      "..kkkkkkk...",
    ],
  },
  {
    name: "Bug",
    px: 5,
    place: "left-[67%] top-[15%]",
    rotate: 12,
    float: { y: 6, duration: 3.8, delay: 1.1 },
    map: [
      "..k......k..",
      "...k....k...",
      "....kkkk....",
      "..kkrrrrkk..",
      "kkkrrkkrrkkk",
      "..krrkkrrk..",
      "kkkrrrrrrkkk",
      "..krrkkrrk..",
      "...krrrrk...",
      "....kkkk....",
    ],
  },
  {
    name: "Floppy disk",
    px: 6,
    place: "left-[85%] bottom-[13%]",
    rotate: -9,
    float: { y: 9, duration: 5.8, delay: 0.3 },
    map: [
      "kkkkkkkkkkk.",
      "kuukkkkkuukk",
      "kuukwwwkuuk.",
      "kuukwwwkuuk.",
      "kuukkkkkuuk.",
      "kuuuuuuuuuk.",
      "kuwwwwwwwuk.",
      "kuwkkkkkwuk.",
      "kuwwwwwwwuk.",
      "kuwkkkkkwuk.",
      "kuuuuuuuuuk.",
      "kkkkkkkkkkk.",
    ],
  },
];

/** One row at a time: runs of the same colour become a single rect. */
function rects(map: string[]) {
  const out: { x: number; y: number; w: number; c: string }[] = [];
  map.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let w = 1;
      while (row[x + w] === ch) w++;
      if (ch !== "." && PALETTE[ch]) out.push({ x, y, w, c: PALETTE[ch] });
      x += w;
    }
  });
  return out;
}

function PixelArt({ map, px }: { map: string[]; px: number }) {
  const w = Math.max(...map.map((r) => r.length));
  return (
    <svg
      aria-hidden
      width={w * px}
      height={map.length * px}
      viewBox={`0 0 ${w} ${map.length}`}
      shapeRendering="crispEdges"
      className="pixel-sprite-art block"
    >
      {rects(map).map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          style={{ fill: r.c }}
        />
      ))}
    </svg>
  );
}

export function HeroSprites() {
  const reduce = useReducedMotion();
  const introDone = useIntroDone();

  return (
    <div className="pointer-events-none absolute inset-0 z-[1] hidden lg:block">
      <div className="relative mx-auto h-full w-full max-w-6xl">
        {SPRITES.map((s, i) => (
          <motion.div
            key={s.name}
            className={`pointer-events-auto absolute cursor-grab active:cursor-grabbing ${s.place} `}
            drag
            dragMomentum
            dragElastic={0.2}
            // Let go and it keeps gliding a little, then eases to a stop.
            dragTransition={{
              power: 0.35,
              timeConstant: 420,
              bounceStiffness: 140,
              bounceDamping: 18,
            }}
            initial={reduce ? false : { scale: 0, rotate: s.rotate - 25 }}
            animate={
              introDone
                ? { scale: 1, rotate: s.rotate }
                : { scale: 0, rotate: s.rotate - 25 }
            }
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 14,
              delay: reduce ? 0 : 1.1 + i * 0.12,
            }}
            whileHover={{ scale: 1.12, rotate: s.rotate + 6 }}
            whileDrag={{ scale: 1.18, zIndex: 30 }}
            title={s.name}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -s.float.y, 0] }}
              transition={{
                duration: s.float.duration,
                delay: s.float.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <PixelArt map={s.map} px={s.px} />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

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
 * with a scatter of coloured squares in it. A few of them twinkle.
 */
export function PixelDust() {
  const specks = useMemo(() => {
    const rand = mulberry(23);
    return Array.from({ length: SPECKS }, (_, i) => {
      const size = rand() < 0.2 ? 6 : rand() < 0.5 ? 4 : 3;
      return {
        // Density grows towards the bottom edge.
        top: `${Math.round(Math.sqrt(rand()) * 100)}%`,
        left: `${(rand() * 100).toFixed(2)}%`,
        size,
        tone: ["pixel-dust-a", "pixel-dust-b", "pixel-dust-n"][
          Math.floor(rand() * 3)
        ],
        twinkle: i % 7 === 0,
        delay: `${(rand() * 4).toFixed(2)}s`,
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
          className={`pixel-dust-speck ${s.tone} ${s.twinkle ? "pixel-dust-twinkle" : ""}`}
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}
