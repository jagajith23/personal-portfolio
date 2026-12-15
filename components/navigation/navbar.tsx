"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { smoothScrollTo } from "./smooth-scroll";
import DesignToggle from "@/components/design-toggle";
import { useIntroDone } from "../use-intro-done";

const Navbar = () => {
    const [activeTab, setActiveTab] = useState<string>("about");
    const [hoveredTab, setHoveredTab] = useState<string | null>(null);

    const currentTab = hoveredTab ?? activeTab;

    const links = [
        { id: "about", label: "About" },
        { id: "career", label: "Career" },
        { id: "projects", label: "Projects" },
        { id: "skills", label: "Skills" },
        { id: "contact", label: "Contact" },
    ];

    // A section is "active" while it crosses a thin band 40% down the
    // viewport (same trigger line as before), observed instead of polled.
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) setActiveTab(entry.target.id);
                }
            },
            { rootMargin: "-40% 0px -59% 0px" },
        );

        for (const link of links) {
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
          w-[95%] max-w-md justify-between gap-1 px-3
          /* Desktop: Compact & Centered */
          md:max-w-3xl md:w-auto md:justify-center md:gap-5 md:px-6 
          
          py-3 rounded-full border border-white/10 bg-zinc-950/50 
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
            pr-2 pb-1 text-lg 
            md:pr-6 md:pl-6 md:text-xl 
            text-zinc-200 transition-colors hover:text-white font-wind-song font-bold tracking-wide
          "
                >
                    Jagajith
                </Link>

                <div className="hidden sm:block h-4 w-px bg-white/10 shrink-0" />

                <ul className="relative flex items-center gap-px sm:gap-1 md:gap-2 font-aoboshi">
                    {links.map((link) => {
                        const isActive = currentTab === link.id;

                        return (
                            <li key={link.id} className="relative">
                                {isActive && (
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

                                <button
                                    onClick={() =>
                                        smoothScrollTo(`#${link.id}`)
                                    }
                                    onMouseEnter={() => setHoveredTab(link.id)}
                                    onMouseLeave={() => setHoveredTab(null)}
                                    className="
                    relative z-10 cursor-pointer
                    px-1.5 py-1.5 text-xs
                    md:px-4 md:text-sm
                    font-medium transition-colors
                    text-zinc-400 hover:text-white
                  "
                                >
                                    {link.label}
                                </button>
                            </li>
                        );
                    })}
                </ul>

                <div className="h-4 w-px bg-white/10 shrink-0" />

                <DesignToggle />
            </nav>
        </motion.header>
    );
};

export default Navbar;
