"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { smoothScrollTo } from "./smooth-scroll";
import DesignToggle from "@/components/design-toggle";

const LINKS = [
  { id: "about", label: "About" },
  { id: "career", label: "Career" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

/** One section link. The current section sits in a pill. */
function NavItem({
  id,
  label,
  active,
}: {
  id: string;
  label: string;
  active: boolean;
}) {
  return (
    <li className="relative flex">
      {active && (
        <motion.div
          layoutId="nav-pill"
          className="nav-pill absolute inset-0 rounded-[0.75rem] bg-white/10"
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
        className={`relative z-10 flex min-h-11 min-w-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-[0.75rem] px-1 text-xs font-medium outline-none transition-[color,transform] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-white/40 active:scale-[0.97] sm:px-3.5 sm:text-sm ${
          active ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-100"
        }`}
      >
        {label}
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
          w-[95%] max-w-md justify-between gap-0 px-1.5
          /* Desktop: Compact & Centered */
          sm:w-auto sm:max-w-3xl sm:justify-center sm:gap-3 sm:pl-6

          py-1.5 rounded-[1.125rem] border border-white/10 bg-zinc-950/20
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

        {/* On phones the list dissolves into the bar, so the links and the
                    toggle share one even spread. */}
        <ul className="contents font-aoboshi sm:relative sm:flex sm:items-center sm:gap-0.5">
          {LINKS.map((link) => (
            <NavItem
              key={link.id}
              id={link.id}
              label={link.label}
              active={activeTab === link.id}
            />
          ))}
        </ul>

        <div className="hidden sm:block h-4 w-px bg-white/10 shrink-0" />

        <div className="grid size-11 shrink-0 place-items-center">
          <DesignToggle />
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
