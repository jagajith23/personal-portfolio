"use client";

import {
    animate,
    motion,
    useMotionValue,
    useReducedMotion,
} from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { XOME } from "@/components/company-mark";
import { REVEAL_RISE, revealTransition } from "@/lib/motion";

export type Role = {
    id: string;
    role: string;
    period: string;
    photo: string;
    /** A finished role: its photo is shown in black and white. */
    past?: boolean;
    backTitle: string;
    back: React.ReactNode;
};

// Roughly how far the middle of the badge hangs below the top of its strap, so
// a drag turns it about as far as the pointer has moved.
const HANG_LENGTH = 430;
const MAX_SWING = 18;

/**
 * A staff badge on a lanyard. It sways, swings when dragged, and turns over on
 * click to show what the role involved. Styles are under "Career badges" in
 * globals.css.
 */
export default function CareerBadge({
    entry,
    index,
}: {
    entry: Role;
    index: number;
}) {
    const reduce = useReducedMotion();
    const angle = useMotionValue(0);
    const [flipped, setFlipped] = useState(false);
    const dragged = useRef(false);
    const byKeyboard = useRef(false);
    const photo = useRef<HTMLDivElement>(null);
    const frontButton = useRef<HTMLButtonElement>(null);
    const backButton = useRef<HTMLButtonElement>(null);

    // The face that turns away is inert, so keyboard focus has to follow.
    useEffect(() => {
        if (!byKeyboard.current) return;
        byKeyboard.current = false;
        (flipped ? backButton : frontButton).current?.focus();
    }, [flipped]);

    // A finished role is in black and white. Colour spreads out from where the
    // pointer comes in and draws back in towards where it leaves.
    const colour = (on: boolean) => (e: React.PointerEvent) => {
        const el = photo.current;
        if (!entry.past || !el || e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--x", `${e.clientX - r.left}px`);
        el.style.setProperty("--y", `${e.clientY - r.top}px`);
        el.dataset.on = String(on);
    };

    const settle = () =>
        animate(angle, 0, { type: "spring", stiffness: 60, damping: 4 });

    const top = (
        <div className="badge-top">
            <Image
                src={XOME.logo}
                alt={XOME.name}
                width={XOME.width}
                height={XOME.height}
                sizes="48px"
            />
            <span className="tabular-nums">{entry.period}</span>
        </div>
    );

    return (
        <motion.li
            className="badge-hang"
            style={{ rotate: angle }}
            // A push as it first scrolls into view.
            onViewportEnter={() => {
                if (reduce || angle.get() !== 0) return;
                angle.set(index % 2 ? -7 : 7);
                settle();
            }}
            viewport={{ once: true, amount: 0.4 }}
            initial={reduce ? false : { opacity: 0, y: -REVEAL_RISE }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{
                ...revealTransition(index),
                duration: 0.8,
            }}
        >
            <div
                className="badge-sway"
                style={{ animationDelay: `${index * -2.4}s` }}
            >
                <span aria-hidden className="badge-strap" />
                <span aria-hidden className="badge-clip" />
                <span aria-hidden className="badge-hook" />

                <motion.div
                    className={`badge ${entry.past ? "" : "badge-current"}`}
                    onPointerEnter={colour(true)}
                    onPointerLeave={colour(false)}
                    onPointerDown={() => (dragged.current = false)}
                    onPanStart={() => {
                        dragged.current = true;
                        angle.stop();
                    }}
                    onPan={(_, info) => {
                        if (reduce) return;
                        const turn =
                            (Math.atan2(info.offset.x, HANG_LENGTH) * 180) /
                            Math.PI;
                        // Clockwise is positive, which carries the badge left.
                        angle.set(
                            Math.max(-MAX_SWING, Math.min(MAX_SWING, -turn)),
                        );
                    }}
                    onPanEnd={() => {
                        if (!reduce) settle();
                    }}
                    onClick={(e) => {
                        if (dragged.current) return;
                        byKeyboard.current = e.detail === 0;
                        setFlipped((f) => !f);
                    }}
                >
                    <div className="badge-card" data-flipped={flipped}>
                        <div className="badge-face" inert={flipped}>
                            {top}
                            <div
                                ref={photo}
                                className={`badge-photo ${entry.past ? "badge-photo-past" : ""}`}
                            >
                                <Image
                                    src={entry.photo}
                                    alt="Portrait of Jagajith"
                                    width={290}
                                    height={290}
                                    draggable={false}
                                />
                                {entry.past && (
                                    <div aria-hidden className="badge-colour">
                                        <Image
                                            src={entry.photo}
                                            alt=""
                                            width={290}
                                            height={290}
                                            draggable={false}
                                        />
                                    </div>
                                )}
                            </div>
                            <p className="badge-name">Jagajith B</p>
                            <h3 className="badge-role">
                                {!entry.past && (
                                    <span aria-hidden className="badge-live" />
                                )}
                                {entry.role}
                            </h3>
                            <button
                                ref={frontButton}
                                type="button"
                                className="badge-flip font-wind-song"
                                aria-label={`Show what I did as ${entry.role}`}
                            >
                                flip me
                            </button>
                        </div>

                        <div
                            className="badge-face badge-back"
                            inert={!flipped}
                        >
                            {top}
                            <p className="badge-title font-wind-song">
                                {entry.backTitle}
                            </p>
                            {entry.back}
                            <button
                                ref={backButton}
                                type="button"
                                className="badge-flip font-wind-song"
                                aria-label={`Back to the front of the ${entry.role} badge`}
                            >
                                flip back
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.li>
    );
}
