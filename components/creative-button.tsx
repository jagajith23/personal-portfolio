"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useRef } from "react";

/**
 * A pill whose hover fills it from the bottom with a rising curve while the
 * label rolls up and a second copy, in the fill's colour, rolls in under it.
 * Styles live with .roll-btn in globals.css.
 */
export function RollButton({
  tone,
  className = "",
  children,
  ...props
}: {
  tone: "primary" | "secondary";
  children: React.ReactNode;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...props} className={`roll-btn roll-btn-${tone} ${className}`}>
      <span aria-hidden className="roll-fill" />
      <span className="roll-label">
        <span className="roll-line">{children}</span>
        {/* The copy is decoration; the first line carries the name. */}
        <span aria-hidden className="roll-line roll-copy">
          {children}
        </span>
      </span>
    </a>
  );
}

const PULL = { stiffness: 150, damping: 15, mass: 0.1 };

/**
 * Leans its child toward the pointer while the pointer is over it, and springs
 * back when it leaves. Still for reduced motion and for touch.
 */
export function Magnetic({
  strength = 0.6,
  children,
}: {
  strength?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), PULL);
  const y = useSpring(useMotionValue(0), PULL);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ x, y }}
      className="inline-grid"
    >
      {children}
    </motion.span>
  );
}
