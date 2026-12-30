"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { projectPath, type Project } from "@/app/constants";
import { useIsBrutal } from "./use-is-brutal";

// A soft trail behind the pointer, so the box glides rather than sticks. The
// View badge stays pinned under the pointer itself, which is drawn over it.
const FOLLOW = { stiffness: 260, damping: 32, mass: 0.6 };

/**
 * A small clip of a project, with a View badge, that follows a mouse over the
 * rows; a click anywhere on the row opens the project. Touch and keyboard
 * keep the plain link.
 */
export function useSkillPreview() {
  const router = useRouter();
  const [active, setActive] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, FOLLOW);
  const sy = useSpring(y, FOLLOW);
  const open = useRef(false);
  const list = useRef<Element | null>(null);

  const close = useCallback(() => {
    open.current = false;
    setActive(null);
  }, []);

  // The browser's leave events can't be relied on once the page scrolls under
  // the mouse, which leaves the box open far from its list. So while it is
  // open, look up what is really under the pointer.
  const showing = active !== null;
  useEffect(() => {
    if (!showing) return;
    const sync = (under: Element | null) => {
      const row = under?.closest<HTMLElement>("[data-preview-row]");
      if (row && row.parentElement === list.current)
        setActive(row.dataset.previewRow!);
      else close();
    };
    const onScroll = () => sync(document.elementFromPoint(x.get(), y.get()));
    const onMove = (e: PointerEvent) => sync(e.target as Element);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, [showing, close, x, y]);

  // The list closes the box, not each row, so moving between rows slides
  // from one clip to the next instead of closing and reopening.
  const listProps = {
    "data-preview": "",
    onPointerLeave: close,
  };

  const rowProps = (project: Project) => ({
    "data-preview-row": project.slug,
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      // Opening from closed: start the box at the pointer. Rows scrolled
      // under a still mouse send no moves, so a box left to glide in from
      // where it last was (or the corner) would stay there.
      if (!open.current) {
        sx.jump(e.clientX);
        sy.jump(e.clientY);
        open.current = true;
      }
      list.current = e.currentTarget.parentElement;
      setArmed(true);
      setActive(project.slug);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
    },
    // The link itself already navigates; this covers the rest of the row.
    onClick: (e: React.MouseEvent) => {
      if ((e.target as Element).closest("a")) return;
      router.push(projectPath(project));
    },
  });

  return { listProps, rowProps, preview: { active, armed, x, y, sx, sy } };
}

/** The open/close and slide curves of the reference gallery. */
const SLIDE = [0.76, 0, 0.24, 1] as const;
const CLOSE = [0.32, 0, 0.67, 0] as const;

export function SkillPreview({
  projects,
  active,
  armed,
  x,
  y,
  sx,
  sy,
  size = "sm",
  lines,
}: {
  projects: Project[];
  active: string | null;
  armed: boolean;
  x: ReturnType<typeof useMotionValue<number>>;
  y: ReturnType<typeof useMotionValue<number>>;
  /** x and y with a soft trail, for the box. */
  sx: ReturnType<typeof useSpring>;
  sy: ReturnType<typeof useSpring>;
  /** sm for the Skills rows, lg for the bigger More projects rows. */
  size?: "sm" | "lg";
  /** A line to show, with the name, for a project that has no clip yet. */
  lines?: Record<string, string>;
}) {
  const reduce = !!useReducedMotion();
  const isBrutal = useIsBrutal();
  const videos = useRef(new Map<string, HTMLVideoElement>());
  // Where the strip rests. It keeps the last project while closing, so the
  // box shrinks on the clip it showed instead of sliding back to the first.
  const [index, setIndex] = useState(0);
  const at = projects.findIndex((p) => p.slug === active);
  if (at >= 0 && at !== index) setIndex(at);
  // A clip is fetched the first time its row is hovered; until then, and for
  // the rows never hovered, the column holds only posters.
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  if (active && !seen.has(active)) setSeen(new Set(seen).add(active));

  // Only the clip on show plays; the others wait where they stopped.
  useEffect(() => {
    videos.current.forEach((el, slug) => {
      if (slug === active && !reduce) el.play().catch(() => {});
      else el.pause();
    });
  }, [active, reduce, seen]);

  // Nothing loads until the first hover. It lives on <body>: a transformed
  // ancestor (the section's reveal) would pin a fixed box to itself instead
  // of to the screen.
  if (!armed) return null;

  const open = active !== null;

  const pop = reduce
    ? { duration: 0 }
    : { duration: 0.4, ease: open ? SLIDE : CLOSE };

  return createPortal(
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50"
        style={{ x: reduce ? x : sx, y: reduce ? y : sy }}
      >
        <motion.div
          className={`skill-preview relative -translate-x-1/2 -translate-y-1/2 aspect-[16/10] ${size === "lg" ? "w-96" : "w-72"} overflow-hidden rounded-xl bg-zinc-900 shadow-2xl ring-1 ring-white/15`}
          initial={false}
          animate={{ scale: open ? 1 : 0, opacity: open ? 1 : 0 }}
          transition={pop}
        >
          {/* Every clip in one column; moving to another project slides the
            column so the next clip scrolls into the frame. */}
          <motion.div
            className="h-full w-full"
            initial={false}
            animate={{ y: `${-index * 100}%` }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.5, ease: SLIDE }
            }
          >
            {projects.map((p) => {
              const clip = (isBrutal && p.brutal?.cover) || p.cover || p.video;
              return (
                <div key={p.slug} className="relative h-full w-full">
                  {clip && !seen.has(p.slug) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={clip.poster}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover object-top"
                    />
                  )}
                  {!clip && (
                    // No recording yet: the name and its line, nothing made up.
                    <div className="skill-preview-plain flex h-full flex-col justify-end gap-1.5 p-5">
                      <span className="text-lg font-semibold tracking-[-0.01em] text-zinc-100">
                        {p.title}
                      </span>
                      {lines?.[p.slug] && (
                        <span className="text-xs text-zinc-400">
                          {lines[p.slug]}
                        </span>
                      )}
                    </div>
                  )}
                  {clip && seen.has(p.slug) && (
                    <video
                      key={clip.mp4}
                      ref={(el) => {
                        if (el) videos.current.set(p.slug, el);
                        else videos.current.delete(p.slug);
                      }}
                      poster={clip.poster}
                      muted
                      loop
                      playsInline
                      preload="auto"
                      className="absolute inset-0 h-full w-full object-cover object-top"
                    >
                      <source src={clip.webm} type="video/webm" />
                      <source src={clip.mp4} type="video/mp4" />
                    </video>
                  )}
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50"
        style={{ x, y }}
      >
        <motion.div
          className="skill-preview-view -translate-x-1/2 -translate-y-1/2 grid h-14 w-14 place-items-center rounded-full bg-signature-gradient font-bricolage text-xs font-semibold on-gradient"
          initial={false}
          animate={{ scale: open ? 1 : 0 }}
          transition={pop}
        >
          View
        </motion.div>
      </motion.div>
    </>,
    document.body,
  );
}
