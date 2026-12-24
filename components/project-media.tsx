"use client";

import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { ProjectVideo } from "@/app/constants";
import { useIsBrutal } from "./use-is-brutal";

/**
 * A project's cover: a muted looping clip when the project has one, otherwise
 * its image. Fills its (positioned) parent. The clip downloads and plays only
 * while it is on screen, and stays on its poster for reduced motion.
 */
export default function ProjectMedia({
    imageUrl,
    video,
    brutalVideo,
    sizes,
    priority = false,
    className = "",
    fallback,
}: {
    imageUrl?: string;
    video?: ProjectVideo;
    brutalVideo?: ProjectVideo;
    sizes: string;
    priority?: boolean;
    className?: string;
    /** Shown when there is neither a clip nor an image. */
    fallback?: React.ReactNode;
}) {
    const ref = useRef<HTMLVideoElement>(null);
    const reduce = useReducedMotion();
    const isBrutal = useIsBrutal();
    const clip = isBrutal && brutalVideo ? brutalVideo : video;

    useEffect(() => {
        const el = ref.current;
        if (!el || reduce) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    // Autoplay can be refused (e.g. low-power mode); the
                    // poster then simply stays up.
                    el.play().catch(() => {});
                } else {
                    el.pause();
                }
            },
            { threshold: 0.25 },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [reduce, clip?.mp4]);

    if (!clip) {
        if (!imageUrl) return <>{fallback}</>;
        return (
            <Image
                src={imageUrl}
                alt=""
                fill
                sizes={sizes}
                priority={priority}
                className={`object-cover ${className}`}
            />
        );
    }

    return (
        <video
            // A new element per clip, so switching theme loads the new sources.
            key={clip.mp4}
            ref={ref}
            poster={clip.poster}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            // Screen recordings keep their headings at the top edge, so a
            // wider frame crops (and hover-scales) from the bottom instead.
            className={`absolute inset-0 h-full w-full origin-top object-cover object-top ${className}`}
        >
            <source src={clip.webm} type="video/webm" />
            <source src={clip.mp4} type="video/mp4" />
        </video>
    );
}
