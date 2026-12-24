import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import MagneticButton from "./magnetic-button";
import MoreProjects from "./more-projects";
import ProjectMedia from "./project-media";
import SectionHeading from "./section-heading";
import { Project, PROJECTS, projectLink, projectPath } from "@/app/constants";
import { revealVariants } from "@/lib/motion";

// The first project is featured full width, the next three sit under it as
// cards, and everything after them is the More projects list.
const [FEATURED, ...REST] = PROJECTS;
const MAIN = REST.slice(0, 3);
const MORE = REST.slice(3);

const cardVariants: Variants = revealVariants;

const ProjectSection = () => (
    <section
        className="mx-auto w-full max-w-7xl bg-black px-6 py-16 font-aoboshi md:px-12 md:py-24"
        id="projects"
    >
        <SectionHeading title="Projects" />

        <motion.div
            variants={cardVariants}
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
        >
            <ProjectCard project={FEATURED} featured />
        </motion.div>

        <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {MAIN.map((p, i) => (
                <motion.div
                    key={p.id}
                    variants={cardVariants}
                    custom={i + 1}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                    // Two columns leave the third card alone, so it spans both.
                    className={i === 2 ? "md:max-lg:col-span-2" : undefined}
                >
                    <ProjectCard project={p} />
                </motion.div>
            ))}
        </div>

        {MORE.length > 0 && <MoreProjects projects={MORE} />}
    </section>
);

const ProjectCard = ({
    project,
    featured = false,
}: {
    project: Project;
    featured?: boolean;
}) => {
    const { title, description, imageUrl, video, cover, brutal, tag } = project;
    const href = projectPath(project);
    const link = projectLink(project);
    const router = useRouter();
    const openLink = () => {
        if (!link) return;
        if (link.external) window.open(link.href, "_blank", "noopener");
        else router.push(link.href);
    };
    // The featured tile is wider, so ask Unsplash for a larger rendition.
    const src = featured ? imageUrl?.replace("w=600", "w=1400") : imageUrl;

    const media = (
        <div
            className={`group/media relative w-full overflow-hidden rounded-xl bg-zinc-900 ${
                featured ? "aspect-[16/10] lg:aspect-auto lg:h-full" : "aspect-[16/10]"
            }`}
        >
            <Link href={href} tabIndex={-1} aria-hidden className="relative block h-full w-full">
                <ProjectMedia
                    imageUrl={src}
                    video={cover ?? video}
                    brutalVideo={brutal?.cover}
                    sizes={featured ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                    className="transition-transform duration-500 ease-out group-hover/media:scale-[1.03]"
                    fallback={<TypeCover project={project} />}
                />
            </Link>
            {link && (
                // Magnetic link button on hover for pointer devices only.
                // The text link below is the keyboard and screen reader path.
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-black/30 opacity-0 transition-opacity duration-300 group-hover/media:opacity-100 [@media(hover:hover)]:flex">
                    <div className="pointer-events-auto">
                        <MagneticButton
                            tabIndex={-1}
                            ariaLabel={`${link.label}: ${title}`}
                            onClick={openLink}
                            arrowHoverDirection={link.external ? "north-east" : "south-east"}
                        />
                    </div>
                </div>
            )}
        </div>
    );

    const body = (
        <div className="flex flex-col gap-3">
            <div
                className={
                    featured
                        ? "flex flex-col-reverse items-start gap-4"
                        : "flex items-center justify-between gap-4"
                }
            >
                <h3 className={featured ? "text-2xl font-semibold text-zinc-100 md:text-3xl" : "text-lg font-semibold text-zinc-100"}>
                    <Link href={href} className="-my-3 inline-block py-3 transition-colors hover:text-signature">
                        {title}
                    </Link>
                </h3>
                <span className="w-fit shrink-0 rounded-full bg-white/[0.08] px-3 py-0.5 text-xs font-medium tracking-wide text-zinc-300 ring-1 ring-white/10">
                    {tag}
                </span>
            </div>

            <p className={featured ? "max-w-[50ch] text-base leading-relaxed text-zinc-400" : "text-sm text-zinc-400"}>
                {description}
            </p>

            <div className="-my-2 flex flex-wrap items-center gap-x-6 text-sm">
                {project.playground && (
                    <Link
                        href={`${href}#playground`}
                        className="group inline-flex min-h-11 items-center gap-1 text-zinc-300 transition-colors hover:text-signature"
                    >
                        Try it
                        <span className="sr-only"> in the {title} playground</span>
                        <ArrowRight
                            size={14}
                            weight="bold"
                            aria-hidden
                            className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                    </Link>
                )}
                <Link
                    href={href}
                    className="group inline-flex min-h-11 items-center gap-1 text-zinc-300 underline underline-offset-4 transition-colors hover:text-white"
                >
                    Read more
                    <span className="sr-only"> about {title}</span>
                    <ArrowRight
                        size={14}
                        weight="bold"
                        aria-hidden
                        className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                </Link>
                {link && (
                    // Always-visible link so touch users can reach it too.
                    <a
                        href={link.href}
                        {...(link.external
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                        className="group inline-flex min-h-11 items-center gap-1 text-zinc-400 transition-colors hover:text-signature"
                    >
                        {link.label}
                        {link.external ? (
                            <ArrowUpRight
                                size={14}
                                weight="bold"
                                aria-hidden
                                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                        ) : (
                            <ArrowRight
                                size={14}
                                weight="bold"
                                aria-hidden
                                className="transition-transform duration-200 group-hover:translate-x-1"
                            />
                        )}
                    </a>
                )}
            </div>
        </div>
    );

    if (featured) {
        return (
            <article className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-stretch lg:gap-12">
                <div className="lg:min-h-[22rem]">{media}</div>
                <div className="flex flex-col justify-center">{body}</div>
            </article>
        );
    }

    return (
        <article className="flex flex-col gap-5">
            {media}
            {body}
        </article>
    );
};

/**
 * Cover for a project with no recording yet: its year and stack, set in type
 * on the card surface, so the picture still says something about the work.
 */
const TypeCover = ({ project }: { project: Project }) => (
    <div className="project-type-cover absolute inset-0 flex flex-col justify-between p-6 md:p-8">
        <span className="font-mono text-sm text-zinc-400">
            {project.year ?? project.tag}
        </span>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xl font-semibold tracking-[-0.01em] text-zinc-300 md:text-2xl">
            {project.details?.techStack.map((t) => (
                <li key={t.name}>{t.name}</li>
            ))}
        </ul>
    </div>
);

export default ProjectSection;
