"use client";

import { useSyncExternalStore } from "react";

export const INTRO_DONE = "intro:done";

function subscribe(callback: () => void) {
    window.addEventListener(INTRO_DONE, callback);
    return () => window.removeEventListener(INTRO_DONE, callback);
}

/**
 * False while the intro still covers the page, so entrances can wait for it.
 * The server render is always false.
 */
export function useIntroDone() {
    return useSyncExternalStore(
        subscribe,
        () => document.documentElement.dataset.intro !== "play",
        () => false,
    );
}
