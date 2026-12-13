"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
    const observer = new MutationObserver(callback);
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-design"],
    });
    return () => observer.disconnect();
}

/**
 * Whether brutalist mode is on, read from <html data-design> so it also works on
 * pages without the DesignProvider. The server render is always refined.
 */
export function useIsBrutal() {
    return useSyncExternalStore(
        subscribe,
        () => document.documentElement.getAttribute("data-design") === "brutal",
        () => false,
    );
}
