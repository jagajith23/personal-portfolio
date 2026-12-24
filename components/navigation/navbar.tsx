"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import { smoothScrollTo } from "./smooth-scroll";
import DesignToggle from "@/components/design-toggle";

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

/**
 * One section link: its pixel icon with the name always written beside it
 * from md up, and under it on phones. The current section sits in a pill.
 */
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
        <li className="relative flex">
            {active && (
                <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/10"
                    transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 35,
                    }}
                />
            )}

            <a
                href={`#${id}`}
                aria-current={active ? "location" : undefined}
                onClick={(e) => {
                    e.preventDefault();
                    smoothScrollTo(`#${id}`);
                }}
                onMouseEnter={spin}
                onFocus={spin}
                className={`nav-dock-btn relative z-10 flex cursor-pointer flex-col items-center rounded-[999px] outline-none transition-[color,transform] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-white/40 active:scale-[0.96] min-w-11 max-md:px-1.5 md:flex-row md:pr-3.5 ${
                    active ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-100"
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
                <span className="whitespace-nowrap pb-1.5 text-[11px] font-medium leading-none md:-ml-1 md:pb-0 md:text-sm">
                    {label}
                </span>
            </a>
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

    return (
        <header className="nav-in fixed top-6 left-0 right-0 z-30 flex items-center justify-center pointer-events-none">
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

                <div className="grid h-12 w-11 shrink-0 place-items-center sm:w-12">
                    <DesignToggle />
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
