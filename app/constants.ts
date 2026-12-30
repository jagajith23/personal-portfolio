type ProjectTag = "Freelance" | "Side Project" | "Internal";

export type ProjectVideo = {
  mp4: string;
  webm: string;
  poster: string;
  /** The clip has a sound track: the project page offers a button for it. */
  sound?: boolean;
};

export type Project = {
  id: number;
  /** The readable part of the project's URL. Old /project/<id> URLs redirect. */
  slug: string;
  title: string;
  description: string;
  /**
   * Static cover; also used for Open Graph. With a video, use its poster.
   * Without one the card shows a type-only cover built from the stack.
   */
  imageUrl?: string;
  /** Shown on the type-only cover. */
  year?: string;
  /** Optional muted looping clip shown in place of the image. */
  video?: ProjectVideo;
  /** A version of the clip made for cards, without captions. */
  cover?: ProjectVideo;
  /** Replacements shown in brutalist mode. */
  brutal?: { video: ProjectVideo; cover: ProjectVideo };
  /** Optional in-browser demo rendered on the project page. */
  playground?: "mystic";
  /**
   * A full case study: the write-up is open by default and an architecture
   * diagram sits above it.
   */
  caseStudy?: { diagram: "auction" };
  /**
   * The project's one outward link. `demo` points at the recorded demo on the
   * project's own page instead of an outside address.
   */
  link?: ProjectLink;
  /** One line on the project page saying how the link relates to the work. */
  context?: string;
  isInternal?: boolean;
  tag: ProjectTag;
  /** Built mostly by prompting an AI coding assistant; shown as a second tag. */
  vibeCoded?: boolean;
  details?: ProjectDetails;
};

type ProjectLink =
  | { label: string; url: string }
  | { label: string; demo: true };

type ProjectDetails = {
  role?: string;
  /** Three or four one-line takeaways, shown ahead of the full write-up. */
  highlights?: string[];
  techStack: {
    icon: string;
    name: string;
    url?: string;
  }[];
  /** Left out while it would only repeat the highlights. */
  detailedDescription?: string;
};

const clip = (name: string): ProjectVideo => ({
  mp4: `/projects/${name}.mp4`,
  webm: `/projects/${name}.webm`,
  poster: `/projects/${name}-poster.jpg`,
});

// Order is the order on the page: the first is the featured card, the first
// four are the main cards and the rest are the More projects list.
export const PROJECTS: Project[] = [
  {
    id: 2,
    slug: "auction-modernization",
    title: "Auction System (Modernized)",
    description:
      ".NET 10 microservices replacing the Python auction platform. Handles 2M+ API requests a day.",
    imageUrl: "/projects/auction-modern-card-poster.jpg",
    video: clip("auction-modern"),
    cover: clip("auction-modern-card"),
    brutal: {
      video: clip("auction-modern-brutal"),
      cover: clip("auction-modern-brutal-card"),
    },
    link: { label: "Live on xome.com", url: "https://www.xome.com/" },
    context: "Backend for auctions and offers on xome.com.",
    caseStudy: { diagram: "auction" },
    tag: "Internal",
    details: {
      role: "Software Development Engineer I",
      techStack: [
        { name: "C#", icon: "csharp" },
        { name: ".NET 10", icon: ".net" },
        { name: "SQL Server", icon: "sqlserver" },
        { name: "Redis", icon: "redis" },
        { name: "Azure", icon: "azure" },
        { name: "SignalR", icon: "signalr" },
        {
          name: "EF Core",
          icon: "efcore",
          url: "https://api.nuget.org/v3-flatcontainer/microsoft.entityframeworkcore/9.0.0/icon",
        },
        {
          name: "Dapper",
          icon: "dapper",
          url: "https://api.nuget.org/v3-flatcontainer/dapper/2.1.66/icon",
        },
        { name: "Docker", icon: "docker" },
      ],
      highlights: [
        "File processing rebuilt as an event-driven pipeline that finishes in under a second.",
        "One service split into Auction and Offer services, with redesigned SQL Server schemas.",
        "Offer workflows run as sagas with compensating rollbacks, behind role-based access control.",
      ],
      detailedDescription:
        "## Problem\n\nThe auction and offer platform behind xome.com ran on a Python system. Auctions and offers lived in a single service with duplicated data, and file processing ran inside that system.\n\n## Constraints\n\n- xome.com had to keep working while traffic moved over, so nothing could switch in one go.\n- Notifications had to behave exactly as they did in the Python system.\n- Data from the Python system had to arrive complete and correct before go-live.\n- Bids placed at the same moment must never race each other.\n\n## Decisions\n\n- Split the single service into independent Auction and Offer microservices on .NET 10, with redesigned SQL Server schemas and no duplicated data.\n- Move traffic off the Python system step by step with strangler-fig routing driven by Azure App Configuration.\n- Refactor the API and 10 worker services to Clean Architecture, recorded in architecture decision records.\n- Run approvals, rejections, counter-offers, e-signatures and contract execution as multi-step sagas with compensating rollbacks, behind permission-based access control.\n- Use per-auction locks and row-level re-checks against bid races, and make Service Bus consumers idempotent.\n- Rebuild file processing as an event-driven Azure Service Bus pipeline, and send live updates over SignalR through Azure API Management.\n- Rebuild notifications as a declarative rule catalog at parity with the Python system, and set auction end times with a rules engine that corrects for daylight saving and holidays.\n\n## Result\n\n- More than 2 million API requests a day across more than 30 REST controllers.\n- File processing finishes in under a second.\n- A config-driven ETL tool, built with .NET 10 and React 19, reconciled 438K rows across 16 tables and caught 70K orphaned bids before go-live.\n\n## Testing\n\nNetArchTest architecture tests enforce the Clean Architecture boundaries between layers, alongside the architecture decision records that explain them.\n\n## Ownership\n\nI owned the technical side: gathering requirements from stakeholders, unblocking integrations with other teams, reviewing pull requests and mentoring a junior developer. I also reviewed the design of the auction service, wrote a phased roadmap and drove the fixes.",
    },
  },
  {
    id: 1,
    slug: "riders-management-system",
    title: "Riders Management System",
    description:
      "Multi-company rider operations platform covering onboarding, payroll and compliance. Cut dispatch time by 40%.",
    imageUrl: "/projects/portfolio-riders-poster.jpg",
    video: {
      mp4: "/projects/portfolio-riders.mp4",
      webm: "/projects/portfolio-riders.webm",
      poster: "/projects/portfolio-riders-poster.jpg",
    },
    link: { label: "Watch demo", demo: true },
    tag: "Freelance",
    details: {
      role: "Full Stack Developer",
      techStack: [
        { name: "Next.js", icon: "nextjs" },
        { name: "TypeScript", icon: "typescript" },
        { name: "React", icon: "react" },
        { name: "Tailwind", icon: "tailwind" },
        { name: "TanStack Query", icon: "tanstack" },
        { name: "Docker", icon: "docker" },
        { name: "C#", icon: "csharp" },
        { name: ".NET Core", icon: ".net" },
        {
          name: "Dapper",
          icon: "dapper",
          url: "https://api.nuget.org/v3-flatcontainer/dapper/2.1.66/icon",
        },
        {
          name: "SFTP",
          icon: "sftp",
          url: "/ftp.png",
        },
      ],
      highlights: [
        "One dashboard for riders, attendance, payroll, EMIs, fines and compliance.",
        "Workflow onboarding that updates a rider's status as each task is completed.",
        "Role-based access across multiple companies.",
        "Dockerized and running in production.",
      ],
      detailedDescription:
        "## Overview\n\nAn admin app for running delivery riders across several companies. Two other developers and I built it from scratch. One dashboard shows rider status, attendance, payroll, orders, pending EMIs, traffic fines and compliance alerts.\n\n## Onboarding\n\nRiders, companies, vehicles and documents each have an onboarding flow split into tasks. Finishing a task updates the rider's status, so HR has less to chase by hand.\n\n## Payroll and finance\n\nIt handles attendance, leave approvals and payroll for full-time and part-time riders. Advances, fines and garage costs are tracked too, and car EMIs show tenure, interest and what is due each month.\n\n## Access\n\nWhat you can see or change depends on your role and your company. Admin, HR, finance and operations have separate permissions.\n\n## The hard part\n\nRiders deliver on accounts each client issues, and a rider can cover someone else's account for a while. Changes to who held which account were written from three different services, so an account and its history could disagree. When they did, the order import credited orders to the wrong rider. We first patched the one endpoint that caused it. Later I moved every assignment change into a single service, with one transaction per change and database rules that stop a rider or an account from having two active assignments. When an account changes hands mid-month, the import now gives the month's orders to whoever covered it for the most days instead of failing.",
    },
  },
  {
    id: 7,
    slug: "auction-legacy",
    title: "Auction System (Legacy)",
    description:
      "The original Python platform for auctions, bids and offers. I run releases, support and data fixes on my own.",
    imageUrl: "/projects/auction-legacy-card-poster.jpg",
    video: clip("auction-legacy"),
    cover: clip("auction-legacy-card"),
    brutal: {
      video: clip("auction-legacy-brutal"),
      cover: clip("auction-legacy-brutal-card"),
    },
    link: { label: "Live on xome.com", url: "https://www.xome.com/" },
    tag: "Internal",
    details: {
      role: "Software Development Engineer I",
      techStack: [
        { name: "Azure", icon: "azure" },
        { name: "Python", icon: "python" },
        { name: "Flask", icon: "flask" },
        { name: "Celery", icon: "celery", url: "/celery.png" },
        { name: "RabbitMQ", icon: "rabbitmq" },
        { name: "PostgreSQL", icon: "postgres" },
        { name: "Redis", icon: "redis" },
        { name: "Docker", icon: "docker" },
        { name: "Nginx", icon: "nginx" },
        { name: "Socket.IO", icon: "socket" },
        { name: "Sass", icon: "sass" },
        { name: "JavaScript", icon: "javascript" },
        {
          name: "Handlebars",
          icon: "handlebars",
          url: "https://img.icons8.com/scribby/50/handlebar-mustache.png",
        },
        {
          name: "Ember.js",
          icon: "emberjs",
          url: "/emberjs.png",
        },
      ],
      highlights: [
        "Sole engineer running it since the original team left.",
        "Covers the auction lifecycle: bidders, events, scheduling, assets and live monitoring.",
        "Queues and background workers behind real-time updates.",
      ],
      detailedDescription:
        "## Overview\n\nThe internal Python platform that operations teams use to run auctions, from bidder onboarding and scheduling to assets and live monitoring.\n\n## Ownership\n\nThe original team has moved on, so production support, new features and reliability are my job. Knowing why it was built this way makes the move to .NET safer.\n\n## Architecture\n\nBackground workers handle asset processing, notifications and alerts. RabbitMQ carries the messages, Redis caches, and PostgreSQL stores the data. The services run in Docker on Azure.\n\n## Testing and Security\n\nI raised test coverage of the user module to 98%. I also remediated Fortify and container CVE findings across 4 Python services, shipped a Socket.IO authentication hotfix, and fixed Redis TLS failures and hangs that were silently dropping emails.",
    },
  },
  {
    id: 4,
    slug: "mystic",
    title: "Mystic",
    description:
      "A small programming language with closures, implemented twice: in Java and in Python.",
    imageUrl: "/projects/mystic-playground-poster.jpg",
    video: {
      mp4: "/projects/mystic-playground.mp4",
      webm: "/projects/mystic-playground.webm",
      poster: "/projects/mystic-playground-poster.jpg",
    },
    link: { label: "View code", url: "https://github.com/jagajith23/mystic" },
    playground: "mystic",
    tag: "Side Project",
    details: {
      techStack: [
        { name: "Java", icon: "java" },
        { name: "Python", icon: "python" },
      ],
      highlights: [
        "A dynamically typed language with closures, written by hand.",
        "Scanner, recursive descent parser, resolver and a tree-walking interpreter.",
        "Written twice, in Java and Python, and checked against the same example programs in CI.",
      ],
      detailedDescription:
        "## Overview\n\nMystic is a small, dynamically typed programming language I built to understand how interpreters work. I started from the design in Crafting Interpreters and wrote the whole pipeline by hand, twice: once in Java and once in Python.\n\n## How it works\n\nSource code passes through a scanner, a recursive descent parser that builds a syntax tree, a resolver that binds each variable to its scope before the program runs, and a tree-walking interpreter. The resolver is what lets closures capture the right variable.\n\n## What I added\n\nOn top of the base design I added break and continue (checked before the program runs), a ternary operator, string and number concatenation, and a division-by-zero error. Both implementations run the same example programs in CI and must print identical output.",
    },
  },
  {
    id: 8,
    slug: "ai-interview-coach",
    title: "AI Interview Coach",
    description:
      "An interview-prep agent that remembers your weak topics, built on Cloudflare Durable Objects and Llama 3.3.",
    imageUrl: "/projects/ai-interview-coach-poster.jpg",
    video: {
      mp4: "/projects/ai-interview-coach.mp4",
      webm: "/projects/ai-interview-coach.webm",
      poster: "/projects/ai-interview-coach-poster.jpg",
    },
    link: {
      label: "View code",
      url: "https://github.com/jagajith23/cf_ai_interview_coach",
    },
    year: "2026",
    tag: "Side Project",
    vibeCoded: true,
    details: {
      techStack: [
        { name: "TypeScript", icon: "typescript" },
        { name: "React", icon: "react" },
        { name: "Workers AI", icon: "cloudflare" },
        { name: "Durable Objects", icon: "cloudflare" },
        { name: "SQLite", icon: "sqlite" },
      ],
      highlights: [
        "Each user gets a Durable Object with SQLite memory of their weak topics.",
        "Llama 3.3 grades each answer, then replies, using tool calling.",
        "At first the chat model decided when to save a score, and it sometimes skipped one. Grading is now its own step, and the code always saves the result.",
      ],
    },
  },
  {
    id: 9,
    slug: "codebase-duplication-analyzer",
    title: "Codebase Duplication Analyzer",
    description:
      "Uses the GitHub API and OpenAI GPT to find duplicated components in a codebase and plan refactors.",
    // An animated walk-through of the flow; the tool itself is internal.
    imageUrl: "/projects/duplication-analyzer-card-poster.jpg",
    video: clip("duplication-analyzer"),
    cover: clip("duplication-analyzer-card"),
    year: "2026",
    tag: "Internal",
    vibeCoded: true,
    details: {
      techStack: [
        { name: "React", icon: "react" },
        { name: "Next.js", icon: "nextjs" },
        { name: "GitHub API", icon: "github" },
        { name: "OpenAI GPT API", icon: "openai" },
      ],
      highlights: [
        "Reads a repository through the GitHub API and analyzes its ASTs.",
        "OpenAI GPT finds duplicated components and plans the refactors.",
      ],
    },
  },
  {
    id: 10,
    slug: "warranty-keeper",
    title: "Warranty Keeper",
    description:
      "An Android app for warranties, bills and insurance. Tap what broke and see whether it is still covered.",
    imageUrl: "/projects/warranty-keeper-card-poster.jpg",
    video: { ...clip("warranty-keeper"), sound: true },
    cover: clip("warranty-keeper-card"),
    link: {
      label: "View code",
      url: "https://github.com/jagajith23/warranty-keeper",
    },
    year: "2026",
    tag: "Side Project",
    vibeCoded: true,
    details: {
      techStack: [
        { name: "Flutter", icon: "flutter" },
        { name: "Dart", icon: "dart" },
        { name: "SQLite", icon: "sqlite" },
      ],
      highlights: [
        "The appliances are small 3D models drawn in code, with no 3D engine or model files.",
        "No internet permission, account or server: what you enter stays on the phone.",
        "Reminders fire before a warranty ends, and a backup is one password-protected file.",
      ],
    },
  },
  {
    id: 3,
    slug: "live-auction-dashboard",
    title: "Live Auction Dashboard",
    description:
      "Minimal dashboard for stakeholders to monitor & manage auctions.",
    imageUrl: "/projects/live-dashboard-card-poster.jpg",
    video: clip("live-dashboard"),
    cover: clip("live-dashboard-card"),
    tag: "Internal",
    details: {
      role: "Frontend Developer",
      techStack: [
        { name: "Next.js", icon: "nextjs" },
        { name: "Sass", icon: "sass" },
        { name: "Tanstack", icon: "tanstack" },
        {
          name: "Slickgrid",
          icon: "slickgrid",
          url: "https://img.icons8.com/parakeet/48/grid.png",
        },
        {
          name: "Zustand",
          icon: "zustand",
          url: "https://zustand-demo.pmnd.rs/logo192.png",
        },
        {
          name: "Socket",
          icon: "socket",
        },
        { name: "Docker", icon: "docker" },
      ],
      highlights: [
        "Another engineer and I wrote it from scratch in a short window.",
        "An auction dashboard plus role-based access, kept deliberately small.",
        "Data-dense live tables on SlickGrid, state in Zustand, updates over sockets.",
      ],
      detailedDescription:
        "## Overview\n\nA small dashboard for internal stakeholders to follow ongoing and scheduled auctions without opening the full auction system. It has an auction dashboard and role-based access, and nothing more on purpose.\n\n## Scope\n\nTables and summaries show the key details of each auction, with filters and status views.\n\n## How we worked\n\nAnother engineer and I wrote it from scratch in a short window, covering the frontend setup, architecture, state management and UI.\n\n## Frontend\n\nIt runs on Next.js. TanStack handles data fetching and caching, Zustand holds global state, SlickGrid draws the dense auction tables, and Sass styles it.\n\n## Deployment\n\nIt runs in Docker in an internal environment.",
    },
  },
  {
    id: 5,
    slug: "paprika-butchery",
    title: "Paprika Butchery",
    description:
      "Freelanced an order and invoice management app for a butchery supplying retail branches.",
    imageUrl: "/projects/paprika-butchery-poster.jpg",
    video: {
      mp4: "/projects/paprika-butchery.mp4",
      webm: "/projects/paprika-butchery.webm",
      poster: "/projects/paprika-butchery-poster.jpg",
    },
    link: { label: "Watch demo", demo: true },
    tag: "Freelance",
    details: {
      role: "Full Stack Developer",
      techStack: [
        { name: "Next.js", icon: "nextjs" },
        { name: "TypeScript", icon: "typescript" },
        { name: "React", icon: "react" },
        { name: "Tailwind", icon: "tailwind" },
        { name: "TanStack Query", icon: "tanstack" },
        { name: "C#", icon: "csharp" },
        { name: ".NET Core", icon: ".net" },
        {
          name: "Dapper",
          icon: "dapper",
          url: "https://api.nuget.org/v3-flatcontainer/dapper/2.1.66/icon",
        },
        { name: "MariaDB", icon: "mariadb" },
        { name: "Docker", icon: "docker" },
      ],
      highlights: [
        "Branch-wise orders turn into invoices through a simple Pending to Completed flow.",
        "Returns are capped to what is still returnable and show as negative rows in the ledger.",
        "Money is handled to three decimals, so totals always reconcile.",
        "Weekly and monthly reports export to Excel and PDF.",
      ],
      detailedDescription:
        "## Overview\n\nAn order and invoice app for a butchery that supplies companies and their retail branches. Staff raise branch-wise orders from a product catalogue, turn them into invoices, process returns and track operating expenses. A dashboard sums up orders, companies, items and net revenue.\n\n## Orders & Invoicing\n\nOrders move through a deliberately simple state machine, Pending to Completed, and completing an order generates its invoice number. Each line carries SKU and supplier SKU, ordered versus received quantity, unit cost and a percentage discount. Money is handled to three decimals (KWD) with fixed rounding rules, so line totals, discounts and refunds always reconcile. Order numbers run in a sequence per branch, and any invoice prints as a clean A4 document or exports as a PDF.\n\n## Returns & Reporting\n\nReturns can only be raised against completed orders, are capped to the stock still returnable, and refund each line at its final per-unit cost. Every return is recorded as its own event and shown in the order ledger as negative rows, so the net total is always visible next to the original invoice. Weekly and monthly reports break sales down by branch with discounts and returns, and export to Excel, alongside an expenses ledger with Excel and PDF export.\n\n## Architecture & Security\n\nThe API is a .NET web service in four clean layers (Domain, Application, Infrastructure, API) using Dapper on MariaDB and FluentValidation for request rules. Authentication uses JWT with BCrypt-hashed passwords and role-based access for administrators, managers and staff. The front end is a Next.js (App Router) and TypeScript app: TanStack Query owns server state, React Hook Form with Zod handles forms, and Tailwind with Radix primitives keeps the dense, table-heavy screens consistent. Structured Serilog logging is shipped to a remote server for diagnostics.\n\n## Deployment\n\nThe API and database run in Docker containers, and the front end is configured per environment for QA and production, so releases can be promoted without code changes.",
    },
  },
  {
    id: 6,
    slug: "ignite",
    title: "Ignite",
    description: "A portal to submit, track and manage ideas for employees.",
    imageUrl: "/projects/ignite-card-poster.jpg",
    video: clip("ignite"),
    cover: clip("ignite-card"),
    tag: "Internal",
    details: {
      role: "Full Stack Developer",
      techStack: [
        { name: "React", icon: "react" },
        { name: "Sass", icon: "sass" },
        { name: "Node.js", icon: "nodejs" },
        { name: "Express.js", icon: "express" },
        { name: "MongoDB", icon: "mongo" },
      ],
      highlights: [
        "Employees submit ideas, vote, and track them from submission to implementation.",
        "A role-based admin panel for moderators.",
        "I redesigned the MongoDB schema for normalization and query efficiency.",
      ],
      detailedDescription:
        "## Overview\n\nAn internal portal where employees share ideas.\n\n## How it works\n\nEmployees submit proposals, vote on features and track each idea from submission to implementation. A role-based admin panel lets moderators categorize ideas, manage statuses and oversee engagement.\n\n## Data\n\nI redesigned the MongoDB schema for better normalization and faster queries.",
    },
  },
  // {
  //   id: 6,
  //   title: "Evnzon",
  //   description: "Freelanced an event booking platform powered by Flutter.",
  //   imageUrl:
  //     "https://images.unsplash.com/photo-1530762312300-888baa333d74?q=80&w=600&auto=format&fit=crop",
  //   tag: "Freelance",
  //   details: {
  //     role: "Mobile Application Developer",
  //     techStack: [
  //       { name: "Flutter", icon: "flutter" },
  //       { name: "Dart", icon: "dart" },
  //     ],
  //     detailedDescription: `
  //       Built a cross-platform mobile application for discovering local events and connecting users with listed event agents.

  //       The app allows users to browse events, view agent profiles, and book calls directly with agents for inquiries and coordination. Implemented structured navigation, responsive layouts, and state management using Flutter Provider to ensure a smooth and consistent experience across both iOS and Android devices.
  //     `,
  //   },
  // },
];

/** Where a project's page lives. */
export const projectPath = (p: Pick<Project, "slug">) => `/project/${p.slug}`;

/** Where a project's link goes, and whether that is another site. */
export function projectLink(p: Project) {
  if (!p.link) return null;
  return "url" in p.link
    ? { label: p.link.label, href: p.link.url, external: true }
    : { label: p.link.label, href: `${projectPath(p)}#demo`, external: false };
}

export const DURATION = 1.2;
export const DELAY = 0.4;
export const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
