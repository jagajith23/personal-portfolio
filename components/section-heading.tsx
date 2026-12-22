"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { revealInView } from "@/lib/motion";

export default function SectionHeading({
    title,
    subtitle,
    className,
}: {
    title: string;
    subtitle?: string;
    className?: string;
}) {
    return (
        <motion.div
            {...revealInView()}
            className={cn("section-heading mb-12 space-y-3", className)}
        >
            <h2 className="section-title pb-1.5 text-4xl font-bold leading-[1.15] text-zinc-100 font-wind-song md:text-5xl">
                {title}
            </h2>
            {subtitle && (
                <p className="max-w-md text-sm text-zinc-400 md:text-base">
                    {subtitle}
                </p>
            )}
        </motion.div>
    );
}
