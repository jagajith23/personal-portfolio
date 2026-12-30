"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { type Project, projectPath } from "@/app/constants";
import { revealInView } from "@/lib/motion";
import { ROW, ROW_LIST, RowArrow } from "./list-row";
import { SkillPreview, useSkillPreview } from "./skill-preview";

/** The line under each name. */
const LINES: Record<string, string> = {
  "ai-interview-coach": "Remembers your weak topics and grades each answer",
  "codebase-duplication-analyzer":
    "Finds duplicated components in a GitHub repo and plans the refactor",
  "warranty-keeper": "Shows what is still covered when something at home breaks",
  "live-auction-dashboard": "Lets stakeholders follow and manage live auctions",
  "paprika-butchery": "Orders and invoices for a butchery supplying retail branches",
  ignite: "Employees submit, track and manage ideas",
};

const tagLabel = (tag: Project["tag"]) =>
  tag.charAt(0) + tag.slice(1).toLowerCase();

/**
 * The smaller projects as a numbered index. Hovering a row dims the others,
 * and with a mouse the row's clip and a View badge follow the pointer (the
 * same preview as the Skills rows). Touch and keyboard get the plain links.
 */
export default function MoreProjects({ projects }: { projects: Project[] }) {
  const { listProps, rowProps, preview } = useSkillPreview();

  return (
    <div className="mt-24">
      <motion.h3
        {...revealInView()}
        className="mb-8 text-2xl font-semibold tracking-[-0.01em] text-zinc-100 md:text-3xl"
      >
        More projects
      </motion.h3>

      <motion.ol
        {...revealInView(1)}
        {...listProps}
        className={`more-list ${ROW_LIST}`}
      >
        {projects.map((p, i) => (
          <li key={p.slug} {...rowProps(p)} className={`more-item ${ROW}`}>
            <Link
              href={projectPath(p)}
              className="more-row group grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 py-6 md:grid-cols-[3.5rem_minmax(0,1fr)_auto] md:py-7"
            >
              <span
                aria-hidden
                className="more-num text-sm tabular-nums text-zinc-400"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="more-row-title block font-bricolage text-xl font-medium text-zinc-100 md:text-3xl md:tracking-[-0.01em]">
                  {p.title}
                </span>
                <span className="mt-1.5 block text-sm text-zinc-400 md:text-base">
                  {LINES[p.slug] ?? p.description}
                </span>
              </span>
              <span className="col-start-2 inline-flex items-center gap-1.5 text-sm text-zinc-400 md:col-start-3">
                <RowArrow>
                  {tagLabel(p.tag)}
                  {p.vibeCoded && " · Vibe coded"}
                </RowArrow>
              </span>
            </Link>
          </li>
        ))}
      </motion.ol>
      <SkillPreview projects={projects} lines={LINES} size="lg" {...preview} />
    </div>
  );
}
