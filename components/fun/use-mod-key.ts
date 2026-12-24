"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * Returns the platform's command-key label: "⌘" on macOS/iOS, otherwise "Ctrl".
 * The server snapshot is "Ctrl", so the first client render matches the HTML;
 * Apple devices then read "⌘" without a setState in an effect.
 */
export function useModKey(): "⌘" | "Ctrl" {
    return useSyncExternalStore(
        noop,
        () => (/mac|iphone|ipad|ipod/i.test(navigator.userAgent) ? "⌘" : "Ctrl"),
        () => "Ctrl",
    );
}
