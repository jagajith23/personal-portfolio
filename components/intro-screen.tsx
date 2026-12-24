"use client";

import { useEffect, useRef } from "react";
import { INTRO_DONE } from "./use-intro-done";

// When the screen starts to lift. Matches the delay on .intro in globals.css.
// The whole intro (write, lift) is over in under a second.
const LIFT_AT = 550;

const SKIP_ON = ["pointerdown", "keydown", "wheel", "touchstart"] as const;

/**
 * The loading screen: the name writes itself, then the screen lifts away,
 * all in under a second. Any click, key or scroll skips it. It is plain CSS, so it runs before the page has hydrated and still leaves if
 * scripts fail. layout.tsx decides whether it plays (once per visit).
 */
export default function IntroScreen() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = document.documentElement;
        if (root.dataset.intro !== "play") return;

        // The animation may already be part-way through, or over.
        const elapsed = ref.current?.getAnimations()[0]?.currentTime;
        const finish = (how: "done" | "skip") => {
            clearTimeout(timer);
            SKIP_ON.forEach((type) => window.removeEventListener(type, skip));
            if (root.dataset.intro !== "play") return;
            root.dataset.intro = how;
            window.dispatchEvent(new Event(INTRO_DONE));
        };
        const skip = () => finish("skip");
        const timer = setTimeout(
            () => finish("done"),
            Math.max(0, LIFT_AT - Number(elapsed ?? LIFT_AT)),
        );
        SKIP_ON.forEach((type) =>
            window.addEventListener(type, skip, { passive: true }),
        );
        return () => {
            clearTimeout(timer);
            SKIP_ON.forEach((type) => window.removeEventListener(type, skip));
        };
    }, []);

    return (
        <div ref={ref} aria-hidden className="intro">
            <div className="w-fit">
                <p className="intro-name font-wind-song px-2 text-6xl font-semibold text-zinc-100 md:text-8xl">
                    Jagajith
                </p>
                <svg
                    viewBox="0 0 200 8"
                    preserveAspectRatio="none"
                    className="intro-line h-3 w-full text-signature"
                >
                    <path
                        d="M1 5.5 C 25 1.5, 45 1.5, 67 4.5 S 110 7.5, 133 4 S 175 1, 199 4"
                        pathLength={1}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                </svg>
            </div>
        </div>
    );
}
