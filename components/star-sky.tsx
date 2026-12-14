"use client";

import { useEffect, useRef } from "react";

const SPARKLES = 14;
const DOTS = 20;

const between = (min: number, max: number) => min + Math.random() * (max - min);

function move(star: HTMLElement) {
    star.style.left = `${between(0, 100)}%`;
    star.style.top = `${between(0, 100)}%`;
}

/**
 * Refined mode's night sky: stars that fade in, blink, fade out and come back
 * somewhere else. It fills its positioned parent, behind whatever follows it
 * (see .sky in globals.css).
 */
export default function StarSky() {
    const ref = useRef<HTMLDivElement>(null);

    // Scattered after mount, so the server and browser never disagree.
    useEffect(() => {
        ref.current?.querySelectorAll<HTMLElement>(".star").forEach((star) => {
            const sparkle = star.classList.contains("star-sparkle");
            const seconds = between(3.5, 8);
            move(star);
            star.style.setProperty("--size", `${sparkle ? between(22, 56) : between(2, 4.5)}px`);
            star.style.animationDuration = `${seconds}s`;
            // Negative, so they start out of step with each other.
            star.style.animationDelay = `${-between(0, seconds)}s`;
        });
    }, []);

    return (
        <div
            ref={ref}
            aria-hidden
            className="sky"
            // A cycle ends with the star invisible, which is when it moves.
            onAnimationIteration={(e) => move(e.target as HTMLElement)}
        >
            {Array.from({ length: SPARKLES + DOTS }, (_, i) => (
                <span key={i} className={`star ${i < SPARKLES ? "star-sparkle" : "star-dot"}`} />
            ))}
        </div>
    );
}
