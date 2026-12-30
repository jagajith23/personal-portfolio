"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
  wrap,
} from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { ROW, ROW_LIST, RowArrow } from "./list-row";
import SectionHeading from "./section-heading";
import { SkillPreview, useSkillPreview } from "./skill-preview";
import { useReducedMotion } from "./use-reduced-motion";
import { PROJECTS, projectPath } from "@/app/constants";
import { revealInView } from "@/lib/motion";
import {
  ClaudeAI,
  CloudflareWorkers,
  CSharp,
  CSS,
  Dart,
  Docker,
  Ember,
  ExpressjsDark,
  FlaskDark,
  FlaskLight,
  Flutter,
  FramerDark,
  FramerLight,
  Git,
  GitHubCopilotDark,
  GitHubDark,
  GitHubLight,
  HTML5,
  Java,
  JavaScript,
  Kubernetes,
  Linux,
  MariaDB,
  MicrosoftAzure,
  MicrosoftNET,
  MicrosoftSQLServer,
  MongoDBDark,
  Nextjs,
  Nginx,
  Nodejs,
  OpenAIDark,
  OpenAILight,
  PostgreSQL,
  Python,
  ReactDark,
  Redis,
  Sass,
  SQLite,
  SocketIODark,
  SocketIOLight,
  TailwindCSS,
  TanStack,
  TypeScript,
} from "@ridemountainpig/svgl-react";

const projectById = (id: number) => {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) throw new Error(`No project ${id}`);
  return p;
};
const MODERNIZED = projectById(2);
const RIDERS = projectById(1);
const LEGACY = projectById(7);
const PREVIEWED = [MODERNIZED, RIDERS, LEGACY];

/** What I work in most, each with the project that shows it best. */
const CORE = [
  { name: "C#", icon: "csharp", project: MODERNIZED },
  { name: ".NET 10", icon: ".net", project: MODERNIZED },
  { name: "React", icon: "react", project: RIDERS },
  { name: "TypeScript", icon: "typescript", project: RIDERS },
  { name: "SQL Server", icon: "sqlserver", project: MODERNIZED },
  { name: "Redis", icon: "redis", project: MODERNIZED },
  { name: "Azure Service Bus", icon: "azure", project: MODERNIZED },
  { name: "SignalR", icon: "signalr", project: MODERNIZED },
  { name: "Docker", icon: "docker", project: RIDERS },
  { name: "Python", icon: "python", project: LEGACY },
];

// Names without an icon here have no logo in the icon set; they show as text.
const ALSO_USED: { name: string; icon?: string }[] = [
  { name: "EF Core" },
  { name: "Dapper" },
  { name: "Celery" },
  { name: "Flask", icon: "flask" },
  { name: "RabbitMQ", icon: "rabbitmq" },
  { name: "PostgreSQL", icon: "postgres" },
  { name: "MongoDB", icon: "mongo" },
  { name: "MariaDB", icon: "mariadb" },
  { name: "TanStack Query", icon: "tanstack" },
  { name: "Next.js", icon: "nextjs" },
  { name: "Node.js", icon: "nodejs" },
  { name: "Express", icon: "express" },
  { name: "JavaScript", icon: "javascript" },
  { name: "Tailwind", icon: "tailwind" },
  { name: "Sass", icon: "sass" },
  { name: "Ember.js", icon: "ember" },
  { name: "Java", icon: "java" },
  { name: "Azure", icon: "azure" },
  { name: "Kubernetes", icon: "kubernetes" },
  { name: "Nginx", icon: "nginx" },
  { name: "Socket.IO", icon: "socket" },
  { name: "Git", icon: "git" },
  { name: "Linux", icon: "linux" },
  { name: "Flutter", icon: "flutter" },
  { name: "Dart", icon: "dart" },
  { name: "Claude Code", icon: "claude" },
  { name: "GitHub Copilot", icon: "copilot" },
];

export default function Skills() {
  const { listProps, rowProps, preview } = useSkillPreview();
  return (
    <section
      id="skills"
      className="mx-auto w-full max-w-7xl bg-black px-6 py-16 font-aoboshi md:px-12 md:py-24"
    >
      <SectionHeading title="Skills" />

      <motion.ul
        {...revealInView(1)}
        {...listProps}
        className={`grid grid-cols-1 ${ROW_LIST} md:grid-cols-2 md:gap-x-12`}
      >
        {CORE.map((skill) => (
          <li
            key={skill.name}
            {...rowProps(skill.project)}
            className={`flex flex-wrap items-center gap-x-4 ${ROW} py-3 max-sm:pb-0`}
          >
            <span aria-hidden className="h-7 w-7 shrink-0">
              <TechIcon icon={skill.icon} />
            </span>
            <span className="whitespace-nowrap text-lg text-zinc-100 md:text-xl">
              {skill.name}
            </span>
            <Link
              href={projectPath(skill.project)}
              // On phones the project drops under the name, so neither wraps.
              className="group inline-flex min-h-11 items-center gap-1 text-sm text-zinc-400 transition-colors hover:text-signature max-sm:w-full max-sm:pl-11 sm:ml-auto sm:text-right"
            >
              <RowArrow>{skill.project.title}</RowArrow>
            </Link>
          </li>
        ))}
      </motion.ul>
      <SkillPreview projects={PREVIEWED} {...preview} />

      <motion.div {...revealInView(2)} className="mt-10">
        <AlsoUsed />
      </motion.div>
    </section>
  );
}

/** Pixels a second: slow enough to read each name as it passes. */
const SPEED = 28;
const COPIES = 3;

/**
 * One slow row of the other tools. It stops while the pointer or keyboard
 * focus is on it, and the button stops it for good. With reduced motion it is
 * a plain wrapped list instead.
 */
function AlsoUsed() {
  const reduce = useReducedMotion();
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const copyRef = useRef<HTMLUListElement>(null);
  const width = useRef(0);
  const offset = useMotionValue(0);
  // Held at zero with reduced motion: wrap() turns a resting 0 into -width,
  // which would push the wrapped list off the screen on the next render.
  const x = useTransform(offset, (v) =>
    !reduce && width.current ? wrap(-width.current, 0, v) : 0,
  );

  useEffect(() => {
    const el = copyRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      width.current = entry.borderBoxSize?.[0]?.inlineSize ?? el.offsetWidth;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (reduce || stopped || hovered || focused || !width.current) return;
    offset.set(offset.get() - SPEED * (delta / 1000));
  });

  const items = ALSO_USED.map((skill) => (
    <AlsoUsedItem key={skill.name} {...skill} />
  ));

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h3 className="text-sm text-zinc-400">Also used</h3>
        <button
          type="button"
          onClick={() => setStopped((v) => !v)}
          aria-pressed={stopped}
          className="also-used-toggle -my-2 inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-xs text-zinc-400 transition-colors duration-200 hover:text-zinc-100 motion-reduce:hidden"
        >
          {stopped ? (
            <Play size={14} weight="fill" aria-hidden />
          ) : (
            <Pause size={14} weight="fill" aria-hidden />
          )}
          {stopped ? "Play" : "Pause"}
          <span className="sr-only"> the tools carousel</span>
        </button>
      </div>

      {/* Moving row. Only the first copy is read out; the rest only fill the
          loop. It takes focus so a keyboard user can hold it still too. With
          reduced motion the first copy wraps in place and the rest go. Keeping
          one list matters: logos share SVG ids between copies, and a copy
          hidden earlier in the page would take their gradients with it. */}
      <div
        tabIndex={reduce ? undefined : 0}
        role="region"
        aria-label="Also used"
        className="also-used-track -mx-6 overflow-hidden py-2 outline-offset-[-2px] md:-mx-12 motion-reduce:mx-0 motion-reduce:md:mx-0 motion-reduce:overflow-visible"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <motion.div className="flex w-max motion-reduce:w-auto" style={{ x }}>
          {Array.from({ length: COPIES }, (_, i) => (
            <ul
              key={i}
              ref={i === 0 ? copyRef : undefined}
              aria-hidden={i > 0 ? true : undefined}
              className={`flex shrink-0 items-center gap-12 pr-12 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:gap-x-8 motion-reduce:gap-y-4 motion-reduce:pr-0 ${i > 0 ? "motion-reduce:hidden" : ""}`}
            >
              {items}
            </ul>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function AlsoUsedItem({ name, icon }: { name: string; icon?: string }) {
  return (
    <li className="also-used-item group/skill flex shrink-0 items-center gap-3 whitespace-nowrap">
      {icon && (
        <span
          aria-hidden
          className="h-7 w-7 shrink-0 md:h-8 md:w-8"
        >
          <TechIcon icon={icon} />
        </span>
      )}
      <span className="text-lg text-zinc-400 transition-colors duration-300 ease-out group-hover/skill:text-zinc-100 md:text-xl">
        {name}
      </span>
    </li>
  );
}

// Detects brutalist mode from the <html data-design> attribute so it works even
// on pages without the DesignProvider (e.g. /project/[id]).
function useIsBrutal() {
  const [isBrutal, setIsBrutal] = useState(false);
  useEffect(() => {
    const read = () =>
      setIsBrutal(
        document.documentElement.getAttribute("data-design") === "brutal",
      );
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-design"],
    });
    return () => observer.disconnect();
  }, []);
  return isBrutal;
}

const MONO_ICONS = new Set(["express", "copilot"]);

export const TechIcon = ({ icon }: { icon: string }) => {
  const isBrutal = useIsBrutal();
  const paths: Record<string, React.ReactNode> = {
    python: <Python />,
    azure: <MicrosoftAzure />,
    docker: <Docker />,
    tailwind: <TailwindCSS />,
    javascript: <JavaScript />,
    react: <ReactDark />,
    typescript: <TypeScript />,
    // The mark draws its circle in the inherited fill and the N in white, so
    // pin the circle to black, then invert it on the dark theme: a white
    // circle with a black N, as Next.js shows it on dark backgrounds.
    nextjs: (
      <Nextjs style={{ fill: "#000" }} className={isBrutal ? "" : "invert"} />
    ),
    csharp: <CSharp />,
    postgres: <PostgreSQL />,
    css: <CSS />,
    socket: isBrutal ? <SocketIOLight /> : <SocketIODark />,
    html: <HTML5 />,
    java: <Java />,
    git: <Git />,
    mongo: <MongoDBDark />,
    mariadb: <MariaDB />,
    tanstack: <TanStack />,
    linux: <Linux />,
    nginx: <Nginx />,
    flask: isBrutal ? <FlaskLight /> : <FlaskDark />,
    rabbitmq: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
        <path
          fill="#ff6600"
          d="M119.517 51.188H79.291a3.641 3.641 0 0 1-3.64-3.642V5.62A5.605 5.605 0 0 0 70.028 0H55.66a5.606 5.606 0 0 0-5.627 5.62v41.646a3.913 3.913 0 0 1-3.92 3.925l-13.188.047c-2.176 0-3.972-1.75-3.926-3.926l.094-41.687A5.606 5.606 0 0 0 23.467 0H9.1a5.61 5.61 0 0 0-5.626 5.625V122.99c0 2.737 2.22 5.01 5.01 5.01h111.033a5.014 5.014 0 0 0 5.008-5.011V56.195a4.975 4.975 0 0 0-5.008-5.007zM100.66 95.242a6.545 6.545 0 0 1-6.525 6.524H82.791a6.545 6.545 0 0 1-6.523-6.524V83.9a6.545 6.545 0 0 1 6.523-6.524h11.343a6.545 6.545 0 0 1 6.525 6.523zm0 0"
        />
      </svg>
    ),
    redis: <Redis />,
    claude: <ClaudeAI />,
    copilot: <GitHubCopilotDark />,
    signalr: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18">
        <defs>
          <radialGradient
            id="signalr-gradient"
            cx="9"
            cy="9"
            r="8.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0.18" stopColor="#5ea0ef" />
            <stop offset="1" stopColor="#0078d4" />
          </radialGradient>
          <clipPath id="signalr-clip">
            <path
              d="M14.21,15.72A8.5,8.5,0,0,1,3.79,2.28l.09-.06a8.5,8.5,0,0,1,10.33,13.5"
              fill="none"
            />
          </clipPath>
        </defs>
        <path
          d="M14.21,15.72A8.5,8.5,0,0,1,3.79,2.28l.09-.06a8.5,8.5,0,0,1,10.33,13.5"
          fill="url(#signalr-gradient)"
        />
        <g clipPath="url(#signalr-clip)">
          <path
            d="M4.13,7.05a.28.28,0,0,0,.2.48h6.12A1.55,1.55,0,0,1,11.6,8a1.61,1.61,0,0,1,.43.92,1.43,1.43,0,0,1-.36,1.15,1.41,1.41,0,0,1-1.12.54H8.44a.08.08,0,0,0-.09.06L7.81,12c-.12.29-.25.59-.37.89a.08.08,0,0,0,0,.09L9,14.48l2.59,2.59.46.49,2.14-1.19L13.72,16l-1.43-1.44L10.74,13l-.07,0,0,0,.52-.07A3.84,3.84,0,0,0,14,10.65a3.85,3.85,0,0,0,0-3.08,3.93,3.93,0,0,0-.73-1.12,3.67,3.67,0,0,0-1.24-.89,4,4,0,0,0-1.66-.34h-3V4.05A.14.14,0,0,0,7.18,4Z"
            fill="#f2f2f2"
          />
        </g>
      </svg>
    ),
    framer: isBrutal ? <FramerLight /> : <FramerDark />,
    ".net": <MicrosoftNET />,
    sass: <Sass />,
    nodejs: <Nodejs />,
    express: <ExpressjsDark />,
    flutter: <Flutter />,
    dart: <Dart />,
    sqlserver: <MicrosoftSQLServer />,
    kubernetes: <Kubernetes />,
    ember: <Ember />,
    cloudflare: <CloudflareWorkers />,
    sqlite: <SQLite />,
    openai: isBrutal ? <OpenAILight /> : <OpenAIDark />,
    github: isBrutal ? <GitHubLight /> : <GitHubDark />,
  };

  const content = paths[icon] || <circle cx="12" cy="12" r="10" />;
  // svgl's light/dark variant names aren't reliable for these single-colour
  // marks, so use the white version and invert it on the paper theme.
  const invert = isBrutal && MONO_ICONS.has(icon);

  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-full h-full fill-current ${invert ? "invert" : ""}`}
    >
      {content}
    </svg>
  );
};
