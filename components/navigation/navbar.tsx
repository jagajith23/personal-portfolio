"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { smoothScrollTo } from "./smooth-scroll";
import DesignToggle from "@/components/design-toggle";
import { useIntroDone } from "../use-intro-done";
import { EASE_OUT } from "@/lib/motion";

// w: the widest the drawing gets while it spins, in px. dx: how far right of
// the frame's centre it sits. Equal 48px slots would leave the gaps between
// icons uneven (a thin badge next to a wide atom), so each slot is sized to
// its drawing instead and the space between drawings comes out the same.
const LINKS = [
    { id: "about", label: "About", w: 32, dx: 0 },
    { id: "career", label: "Career", w: 20, dx: 0 },
    { id: "projects", label: "Projects", w: 22, dx: 2 },
    { id: "skills", label: "Skills", w: 34, dx: 0 },
    { id: "contact", label: "Contact", w: 30, dx: 0 },
] as const;

// Each icon is a turntable sprite sheet: 12 frames of 48px in a row.
const FRAMES = 12;
const SIZE = 48;
const SPIN_MS = 750;
const ICON_PAD = 8; // clear space either side of each drawing

function NavItem({
    id,
    label,
    w,
    dx,
    active,
}: {
    id: string;
    label: string;
    w: number;
    dx: number;
    active: boolean;
}) {
    const inset = (w + ICON_PAD * 2 - SIZE) / 2;
    const sprite = useRef<HTMLSpanElement>(null);
    const running = useRef<Animation | null>(null);
    const reduce = useReducedMotion();

    // One full turn, in whole frames so it never shows a blurred in-between.
    const spin = useCallback(() => {
        const el = sprite.current;
        if (reduce || !el || running.current?.playState === "running") return;
        running.current = el.animate(
            [
                { backgroundPositionX: "0px" },
                { backgroundPositionX: `${-SIZE * FRAMES}px` },
            ],
            { duration: SPIN_MS, easing: `steps(${FRAMES})` },
        );
    }, [reduce]);

    // Spin when this section becomes the current one (not on first paint).
    const mounted = useRef(false);
    useEffect(() => {
        if (!mounted.current) {
            mounted.current = true;
            return;
        }
        if (active) spin();
    }, [active, spin]);

    return (
        <li className="relative">
            {active && (
                <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/10"
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
            )}

            <button
                type="button"
                aria-label={label}
                aria-current={active ? "location" : undefined}
                onClick={() => smoothScrollTo(`#${id}`)}
                onMouseEnter={spin}
                onFocus={spin}
                className={`nav-dock-btn group relative z-10 flex cursor-pointer items-center rounded-[999px] outline-none focus-visible:ring-2 focus-visible:ring-white/40 transition-transform duration-150 ease-out active:scale-[0.96] ${
                    // The pill gets a little extra room round the drawing.
                    active ? "px-1" : "px-0"
                }`}
            >
                <span
                    ref={sprite}
                    aria-hidden
                    className="nav-sprite block size-12 shrink-0"
                    style={{
                        marginLeft: inset - dx,
                        marginRight: inset + dx,
                        backgroundImage: `url(/nav-icons/${id}.png)`,
                        backgroundSize: `${SIZE * FRAMES}px ${SIZE}px`,
                        imageRendering: "pixelated",
                    }}
                />

                {/* The current section names itself next to its icon. */}
                <AnimatePresence initial={false}>
                    {active && (
                        <motion.span
                            key="label"
                            aria-hidden
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: "auto", opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: EASE_OUT }}
                            className="hidden overflow-hidden whitespace-nowrap md:block"
                        >
                            <span className="block pr-3 text-sm font-medium text-zinc-100">
                                {label}
                            </span>
                        </motion.span>
                    )}
                </AnimatePresence>

                {/* The others name themselves on hover, like the theme toggle. */}
                {!active && (
                    <span
                        aria-hidden
                        className="design-toggle-label pointer-events-none absolute left-1/2 top-full mt-3 origin-top -translate-x-1/2 scale-[0.97] whitespace-nowrap rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 font-aoboshi text-xs text-zinc-300 opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
                    >
                        {label}
                    </span>
                )}
            </button>
        </li>
    );
}

const Navbar = () => {
    const [activeTab, setActiveTab] = useState<string>("about");

    // A section is "active" while it crosses a thin band 40% down the
    // viewport, observed instead of polled.
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) setActiveTab(entry.target.id);
                }
            },
            { rootMargin: "-40% 0px -59% 0px" },
        );

        for (const link of LINKS) {
            const el = document.getElementById(link.id);
            if (el) observer.observe(el);
        }

        return () => observer.disconnect();
    }, []);

    const introDone = useIntroDone();

    return (
        <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={introDone ? { y: 0, opacity: 1 } : undefined}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            className="fixed top-6 left-0 right-0 z-30 flex items-center justify-center pointer-events-none"
        >
            <nav
                className="
          pointer-events-auto flex items-center
          /* Mobile: Wide & Spread out */
          w-[95%] max-w-md justify-between gap-1 px-1.5
          /* Desktop: Compact & Centered */
          sm:w-auto sm:max-w-3xl sm:justify-center sm:gap-3 sm:pl-6

          py-1.5 rounded-full border border-white/10 bg-zinc-950/50
          backdrop-blur-xl shadow-2xl shadow-black/50
        "
            >
                <Link
                    href="/"
                    onClick={(e) => {
                        e.preventDefault();
                        smoothScrollTo("body");
                    }}
                    className="
            nav-logo
            hidden sm:block
            cursor-pointer
            pr-2 pb-1 text-lg md:text-xl
            text-zinc-200 transition-colors hover:text-white font-wind-song font-bold tracking-wide
          "
                >
                    Jagajith
                </Link>

                <div className="hidden sm:block h-4 w-px bg-white/10 shrink-0" />

                {/* On phones the list dissolves into the bar, so the icons and the
                    toggle share one even spread. */}
                <ul className="contents font-aoboshi sm:relative sm:flex sm:items-center sm:gap-0.5">
                    {LINKS.map((link) => (
                        <NavItem
                            key={link.id}
                            id={link.id}
                            label={link.label}
                            w={link.w}
                            dx={link.dx}
                            active={activeTab === link.id}
                        />
                    ))}
                </ul>

                <div className="hidden sm:block h-4 w-px bg-white/10 shrink-0" />

                <div className="grid h-12 w-9 shrink-0 place-items-center sm:w-12">
                    <DesignToggle />
                </div>
            </nav>
        </motion.header>
    );
};

export default Navbar;
