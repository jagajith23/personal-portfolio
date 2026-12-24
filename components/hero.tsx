"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { ArrowUpRight, FolderOpen, GithubLogo } from "@phosphor-icons/react";
import { useState } from "react";
import CompanyMark, { XOME } from "./company-mark";
import { Magnetic, RollButton } from "./creative-button";
import { emitFun } from "./fun/fun-events";
import HeroDoodle from "./hero-doodle";
import StarSky from "./star-sky";
import { PixelDust } from "./pixel-dust";

const RESUME_URL = "/Jagajith B Software Engineer Resume.pdf";

const DRAW_EASE = [0.65, 0, 0.35, 1] as const;

/** Entrance order for the hero's CSS rise (see .hero-in in globals.css). */
const step = (i: number) => ({ "--i": i }) as React.CSSProperties;

export default function Hero() {
  const { scrollY } = useScroll();
  const contentY = useTransform(scrollY, [0, 500], [0, -80]);
  const contentOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <section
      id="home"
      className="relative flex min-h-[100dvh] w-full items-center overflow-hidden bg-black px-6 font-aoboshi lg:px-12"
    >
      <StarSky />
      <PixelDust />
      <div className="ambient-glow pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-signature-fill/10 blur-[140px]" />

      <motion.div
        className="relative mx-auto grid w-full max-w-2xl items-center gap-x-16 pb-24 pt-24 lg:max-w-6xl lg:grid-cols-[minmax(0,1fr)_auto]"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        {/* The copy is in the server HTML at full opacity: the entrance is a
            CSS rise, so it never waits for hydration and still shows without
            scripts. */}
        <div className="flex max-w-2xl flex-col gap-7">
          <div className="hero-in w-fit" style={step(0)}>
            <TiltAvatar />
          </div>

          <div className="hero-in space-y-4" style={step(1)}>
            <p className="font-wind-song text-2xl font-semibold text-zinc-400 md:text-3xl">
              Hey, I am
            </p>
            <h1 className="text-4xl font-semibold tracking-[-0.02em] text-zinc-100 md:text-6xl">
              Jagajith B
            </h1>
            <p className="max-w-xl text-pretty text-lg leading-relaxed text-zinc-300 md:text-xl">
              Software engineer working in{" "}
              <Scribble>Python, .NET and React</Scribble>. At{" "}
              <CompanyMark {...XOME} />, I run the auction platform and build
              the services replacing it.
            </p>
          </div>

          <div className="hero-in pt-1" style={step(2)}>
            <HeroActions />
          </div>
        </div>

        {/* Desktop only: the single column stays as it was on small screens. */}
        <HeroDoodle className="hidden w-[26rem] lg:block xl:w-[30rem]" />
      </motion.div>
    </section>
  );
}

/**
 * Avatar that floats: a slow idle bob with a soft floor light that shrinks
 * and fades as it rises. On hover it tilts toward the cursor on a spring
 * (decorative mouse-tracking should carry momentum, not snap), lifts a little
 * higher and zooms a touch (4%, kept small on purpose). Everything holds
 * still for reduced motion.
 */
const FLOAT = { duration: 5, repeat: Infinity, ease: "easeInOut" } as const;

function TiltAvatar() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 150, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-14, 14]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [12, -12]), spring);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };
  // Below lg the doodle is not shown, so the photo sets off the SIUUU instead.
  const onClick = () => {
    if (window.matchMedia("(max-width: 1023px)").matches) emitFun("fun:siu");
  };

  return (
    <div className="group relative pb-3 [perspective:600px]">
      <motion.div
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={FLOAT}
      >
        {/* Hover lifts it a little further off the "floor". */}
        <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
          <motion.div
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            onClick={onClick}
            style={{ rotateX, rotateY }}
            className="hero-avatar relative max-lg:cursor-pointer h-20 w-20 overflow-hidden rounded-xl shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)] ring-1 ring-white/10 md:h-24 md:w-24"
          >
            <Image
              src="/me-hills.jpg"
              alt="Portrait of Jagajith"
              fill
              sizes="96px"
              loading="eager"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </motion.div>
        </div>
      </motion.div>

      {/* Floor light: on a black canvas a dark shadow is invisible, so a faint
          light pool sells the height instead. It tightens and dims as the
          avatar rises. Hidden in brutal (ambient-glow), which already has a
          hard offset shadow. */}
      <motion.span
        aria-hidden
        className="ambient-glow pointer-events-none absolute bottom-0 left-1/2 h-3 w-16 -translate-x-1/2 rounded-full bg-white/20 blur-lg md:w-20"
        animate={
          reduce
            ? undefined
            : { scaleX: [1, 0.82, 1], opacity: [0.7, 0.4, 0.7] }
        }
        transition={FLOAT}
      />
    </div>
  );
}

/**
 * Phrase with a hand-drawn underline. Draws in once on load; hovering
 * re-scribbles it (a fresh draw-on) and warms it from grey to the accent.
 */
function Scribble({ children }: { children: React.ReactNode }) {
  const [draws, setDraws] = useState(0);
  const firstDraw = draws === 0;

  return (
    <span
      className="group/sq relative inline-block pb-1"
      onMouseEnter={() => setDraws((n) => n + 1)}
    >
      {children}
      <svg
        viewBox="0 0 200 8"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute -bottom-0.5 left-0 h-2 w-full text-zinc-700 transition-colors duration-300 ease-out group-hover/sq:text-signature"
      >
        <motion.path
          // A new key remounts the path so each hover replays the draw-on.
          key={draws}
          d="M1 5.5 C 25 1.5, 45 1.5, 67 4.5 S 110 7.5, 133 4 S 175 1, 199 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          // Slow, pen-like stroke: ease-in-out so it accelerates then settles.
          transition={
            firstDraw
              ? { delay: 1, duration: 1.6, ease: DRAW_EASE }
              : { duration: 1.2, ease: DRAW_EASE }
          }
        />
      </svg>
    </span>
  );
}

/** LinkedIn's bare "in", without the box, to sit beside the solid GitHub cat. */
function LinkedinIn({ size }: { size: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="3 3 18 18"
      fill="currentColor"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z" />
    </svg>
  );
}

const SOCIALS = [
  {
    name: "GitHub",
    url: "https://github.com/jagajith23/",
    icon: <GithubLogo aria-hidden size={26} weight="fill" />,
  },
  {
    name: "LinkedIn",
    url: "https://linkedin.com/in/jagajith23/",
    icon: <LinkedinIn size={21} />,
  },
] as const;

/**
 * Resume is the one button, and the two profiles sit beside it as icons.
 * Every target is at least 44px tall.
 */
function HeroActions() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <RollButton
        href={RESUME_URL}
        hover={
          <FolderOpen
            aria-hidden
            weight="fill"
            className="roll-icon h-6 w-6 text-white"
          />
        }
        target="_blank"
        rel="noopener noreferrer"
        className="hero-cta h-11 rounded-[0.75rem] px-6 text-sm font-medium md:text-base"
      >
        Resume
        <ArrowUpRight aria-hidden weight="bold" className="h-4 w-4" />
      </RollButton>
      <span className="flex items-center">
        {SOCIALS.map(({ name, url, icon }) => (
          <Magnetic key={name}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
              title={name}
              className="hero-cta-icon grid h-11 w-11 place-items-center rounded-full text-zinc-400 transition-colors duration-150 ease-out hover:text-zinc-100"
            >
              {icon}
            </a>
          </Magnetic>
        ))}
      </span>
    </div>
  );
}
