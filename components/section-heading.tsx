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
            <h2 className="section-title text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-zinc-100 md:text-5xl">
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
