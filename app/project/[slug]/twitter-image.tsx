import { PROJECTS } from "@/app/constants";
import { ogCard } from "@/lib/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Project preview";

export function generateStaticParams() {
    return PROJECTS.map((p) => ({ slug: p.slug }));
}

export default async function Image({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const project = PROJECTS.find((p) => p.slug === slug);
    if (!project) return ogCard({ title: "Project not found" });

    return ogCard({
        title: project.title,
        kicker: project.tag,
        body: project.description,
        imageUrl: project.imageUrl,
    });
}
