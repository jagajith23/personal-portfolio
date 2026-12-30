"use client";

import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import {
  DOODLE_PUPILS,
  DOODLE_SIZE,
  DOODLE_STROKES,
} from "./hero-doodle-paths";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * The hero portrait again, bleeding off the bottom of the footer. It sits
 * behind a clip, rises into place over the last stretch of scrolling (so it
 * peeks up from the page edge). It is already drawn, because only the hero
 * sketches itself on. Decorative: the hero already carries the portrait for
 * assistive tech.
 */
export default function FooterDoodle({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  // 0 when the clip's top edge reaches the bottom of the viewport, 1 when its
  // bottom edge does, i.e. when the page can scroll no further.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const rise = useSpring(useTransform(scrollYProgress, [0, 1], [74, 0]), {
    stiffness: 110,
    damping: 24,
    mass: 0.5,
  });
  const y = useTransform(rise, (v) => (reduce ? "0%" : `${v}%`));

  return (
    <div
      ref={ref}
      aria-hidden
      // The caller sets the width and an explicit height, shorter than the
      // drawing where the shoulders should run off the bottom (aspect-ratio
      // let the clip grow to its content in WebKit).
      className={`overflow-hidden ${className ?? ""}`}
    >
      <motion.div style={{ y }} className="will-change-transform">
        <svg
          viewBox={`0 0 ${DOODLE_SIZE} ${DOODLE_SIZE}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          // Phones keep the hero's fade on the shoulders. Wider screens drop
          // it, because there the page edge crops them.
          className="hero-doodle hero-doodle-still block w-full md:[-webkit-mask-image:none]! md:[mask-image:none]!"
        >
          {DOODLE_STROKES.map(([d], i) => (
            <path key={i} d={d} />
          ))}
          <g className="hero-doodle-pupils">
            {DOODLE_PUPILS.map(([cx, cy, r]) => (
              <circle
                key={cx}
                cx={cx}
                cy={cy}
                r={r}
                fill="currentColor"
                stroke="none"
              />
            ))}
          </g>
        </svg>
      </motion.div>
    </div>
  );
}
