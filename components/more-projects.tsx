"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type Project, projectPath } from "@/app/constants";
import { revealInView } from "@/lib/motion";
import { ROW, ROW_LIST, RowArrow } from "./list-row";
import { useIsBrutal } from "./use-is-brutal";

/** The line under each name. */
const LINES: Record<string, string> = {
  "ai-interview-coach": "Remembers your weak topics and grades each answer",
  "codebase-duplication-analyzer":
    "Finds duplicated components in a GitHub repo and plans the refactor",
  "live-auction-dashboard": "Lets stakeholders follow and manage live auctions",
  "paprika-butchery": "Orders and invoices for a butchery supplying retail branches",
  ignite: "Employees submit, track and manage ideas",
};

/** Shown before anything is hovered, so the panel is never empty. */
const FIRST = "live-auction-dashboard";

const tagLabel = (tag: Project["tag"]) =>
  tag.charAt(0) + tag.slice(1).toLowerCase();

/**
 * The smaller projects as rows. On a wide screen with a mouse, a fixed 16:10
 * panel beside them plays the card clip of the row under the pointer or
 * keyboard focus, and keeps the last one when the pointer leaves.
 */
export default function MoreProjects({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(
    projects.some((p) => p.slug === FIRST) ? FIRST : projects[0].slug,
  );
  // Clips are fetched only once their row has been hovered or focused.
  const [wanted, setWanted] = useState<Set<string>>(() => new Set());

  const show = (slug: string) => {
    setActive(slug);
    setWanted((prev) => (prev.has(slug) ? prev : new Set(prev).add(slug)));
  };

  return (
    <div className="mt-24">
      <motion.h3
        {...revealInView()}
        className="mb-8 text-2xl font-semibold tracking-[-0.01em] text-zinc-100 md:text-3xl"
      >
        More projects
      </motion.h3>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <motion.ul {...revealInView(1)} className={ROW_LIST}>
          {projects.map((p) => (
            <li key={p.slug} className={ROW}>
              <Link
                href={projectPath(p)}
                onPointerEnter={() => show(p.slug)}
                onFocus={() => show(p.slug)}
                className="more-row group -mx-3 flex items-center justify-between gap-6 px-3 py-5"
              >
                <span className="min-w-0">
                  <span className="more-row-title block text-lg text-zinc-100 transition-colors duration-200 md:text-xl">
                    {p.title}
                  </span>
                  <span className="mt-1 block text-sm text-zinc-400">
                    {LINES[p.slug] ?? p.description}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm text-zinc-400 transition-colors duration-200 group-hover:text-signature">
                  <RowArrow>{tagLabel(p.tag)}</RowArrow>
                </span>
              </Link>
            </li>
          ))}
        </motion.ul>

        <Panel projects={projects} active={active} wanted={wanted} />
      </div>
    </div>
  );
}

function Panel({
  projects,
  active,
  wanted,
}: {
  projects: Project[];
  active: string;
  wanted: Set<string>;
}) {
  const reduce = !!useReducedMotion();
  const isBrutal = useIsBrutal();
  const videos = useRef(new Map<string, HTMLVideoElement>());

  // Only the clip on show plays.
  useEffect(() => {
    videos.current.forEach((el, slug) => {
      if (slug === active && !reduce) el.play().catch(() => {});
      else el.pause();
    });
  }, [active, reduce, wanted]);

  return (
    // Desktop with a mouse only; on touch the rows are enough.
    <div
      aria-hidden
      className="more-panel relative hidden aspect-[16/10] w-full overflow-hidden rounded-xl bg-zinc-900 lg:block [@media(hover:none)]:!hidden"
    >
      {projects.map((p) => {
        const clip = (isBrutal && p.brutal?.cover) || p.cover || p.video;
        const on = p.slug === active;
        return (
          <div
            key={p.slug}
            className="absolute inset-0 transition-opacity duration-300 ease-out"
            style={{ opacity: on ? 1 : 0 }}
          >
            {clip ? (
              wanted.has(p.slug) && !reduce ? (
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
                  className="h-full w-full object-cover object-top"
                >
                  <source src={clip.webm} type="video/webm" />
                  <source src={clip.mp4} type="video/mp4" />
                </video>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={clip.poster}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              )
            ) : (
              // No recording yet: the name and its line, nothing made up.
              <div className="more-panel-plain flex h-full flex-col justify-end gap-2 p-8">
                <span className="text-2xl font-semibold tracking-[-0.01em] text-zinc-100">
                  {p.title}
                </span>
                <span className="max-w-sm text-sm text-zinc-400">
                  {LINES[p.slug] ?? p.description}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
