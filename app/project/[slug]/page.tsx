import type { Metadata } from "next";
import { PROJECTS, projectPath } from "@/app/constants";
import ProjectView from "./project-view";

// Only the known projects; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
    return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const project = PROJECTS.find((p) => p.slug === slug);
    if (!project) return { title: "Project not found" };

    return {
        title: project.title,
        description: project.description,
        alternates: { canonical: projectPath(project) },
        openGraph: {
            title: project.title,
            description: project.description,
        },
    };
}

export default async function Page({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    return <ProjectView slug={slug} />;
}
