import type { MetadataRoute } from "next";
import { PROJECTS, projectPath } from "./constants";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: siteUrl("/"), changeFrequency: "monthly", priority: 1 },
        ...PROJECTS.map((p) => ({
            url: siteUrl(projectPath(p)),
            changeFrequency: "yearly" as const,
            priority: 0.7,
        })),
    ];
}
