import type Lenis from "@studio-freight/lenis";

/**
 * The page's one smooth-scroll engine. Nav jumps go through it too, so they
 * share the wheel's feel instead of running a second scroller on top.
 */
let engine: Lenis | null = null;

export const setScrollEngine = (lenis: Lenis | null) => {
    engine = lenis;
};
export const getScrollEngine = () => engine;
