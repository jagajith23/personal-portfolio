"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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

  // The list closes the box, not each row, so moving between rows slides
  // from one clip to the next instead of closing and reopening.
  const listProps = {
    "data-preview": "",
    onPointerLeave: () => setActive(null),
  };

  const rowProps = (project: Project) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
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

  return { listProps, rowProps, preview: { active, armed, x, y } };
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
}: {
  projects: Project[];
  active: string | null;
  armed: boolean;
  x: ReturnType<typeof useMotionValue<number>>;
  y: ReturnType<typeof useMotionValue<number>>;
}) {
  const reduce = !!useReducedMotion();
  const isBrutal = useIsBrutal();
  const sx = useSpring(x, FOLLOW);
  const sy = useSpring(y, FOLLOW);
  const videos = useRef(new Map<string, HTMLVideoElement>());
  // Where the strip rests. It keeps the last project while closing, so the
  // box shrinks on the clip it showed instead of sliding back to the first.
  const [index, setIndex] = useState(0);
  const at = projects.findIndex((p) => p.slug === active);
  if (at >= 0 && at !== index) setIndex(at);

  // Only the clip on show plays; the others wait where they stopped.
  useEffect(() => {
    videos.current.forEach((el, slug) => {
      if (slug === active && !reduce) el.play().catch(() => {});
      else el.pause();
    });
  }, [active, reduce]);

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
          className="skill-preview relative -translate-x-1/2 -translate-y-1/2 aspect-[16/10] w-72 overflow-hidden rounded-xl bg-zinc-900 shadow-2xl ring-1 ring-white/15"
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
                  {clip && (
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
          className="skill-preview-view -translate-x-1/2 -translate-y-1/2 grid h-20 w-20 place-items-center rounded-full bg-signature-gradient text-sm text-zinc-950"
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
