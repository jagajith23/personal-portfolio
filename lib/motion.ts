import type { Transition, Variants } from "framer-motion";

/**
 * One motion vocabulary for the whole page, so sections feel like they belong
 * to the same site: a single entrance curve, one rise distance, one cadence.
 */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * Section content scrolling into view: it rises and settles. Only the
 * position moves, never the opacity, so the text is readable in the server
 * HTML and before any script runs.
 */
export const REVEAL_DURATION = 0.6;
export const REVEAL_RISE = 24;
/** Gap between siblings that enter together. */
export const REVEAL_STAGGER = 0.08;

export const revealTransition = (index = 0): Transition => ({
    duration: REVEAL_DURATION,
    delay: index * REVEAL_STAGGER,
    ease: EASE_OUT,
});

/** For `variants` use; pass the sibling index as `custom`. */
export const revealVariants: Variants = {
    hidden: { y: REVEAL_RISE },
    visible: (index: number = 0) => ({
        y: 0,
        transition: revealTransition(index),
    }),
};

/** Props for a plain "reveal once when it scrolls in" wrapper. */
export const revealInView = (index = 0) =>
    ({
        initial: { y: REVEAL_RISE },
        whileInView: { y: 0 },
        viewport: { once: true, margin: "-60px" },
        transition: revealTransition(index),
    }) as const;
