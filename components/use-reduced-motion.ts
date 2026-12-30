"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
    const media = window.matchMedia(QUERY);
    media.addEventListener("change", callback);
    return () => media.removeEventListener("change", callback);
}

/**
 * Whether the visitor asks for reduced motion. Use this where the answer changes
 * what gets rendered: the server can't know it, and framer-motion's hook reads it
 * on the first client render, which then no longer matches the server's HTML.
 * This one answers false while hydrating, then re-renders with the real value.
 */
export function useReducedMotion() {
    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(QUERY).matches,
        () => false,
    );
}
