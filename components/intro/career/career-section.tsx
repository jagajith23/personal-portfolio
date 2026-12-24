"use client";

import { motion } from "framer-motion";
import SectionHeading from "@/components/section-heading";
import { revealInView } from "@/lib/motion";
import CareerBadge, { type Role } from "./career-badge";

function Node({
    name,
    detail,
    stat,
}: {
    name: string;
    detail: string;
    stat?: string;
}) {
    return (
        <div className="badge-node">
            {stat && <b>{stat}</b>}
            {name}
            <small>{detail}</small>
        </div>
    );
}

const Wire = ({ label }: { label: string }) => (
    <div className="badge-wire">{label}</div>
);

// From the resume. The same facts are on the back of the current badge.
const PROOF = [
    ".NET 10 services handling 2M+ API requests a day",
    "Sole engineer on the Python auction platform, with user-module test coverage raised to 98%",
    "Split one service into separate Auction and Offer services",
    "Reconciled 438K rows across 16 tables, catching 70K orphaned bids before go-live",
];

// Drawn from the resume (Sep 2026).
const CAREER: Role[] = [
    {
        id: "xome-sde",
        role: "Software Development Engineer I",
        period: "Jul 2024 - Now",
        photo: "/career/current.png",
        backTitle: "What I run",
        back: (
            <>
                <Node
                    name="xome.com"
                    detail="React 19, daily users"
                    stat="16K"
                />
                <Wire label="SignalR" />
                <Node
                    name=".NET 10 services"
                    detail="API requests a day"
                    stat="2M+"
                />
                <Wire label="events and data" />
                <div className="grid grid-cols-2 gap-2">
                    <Node name="Service Bus" detail="file pipeline" />
                    <Node name="SQL Server" detail="with Redis" />
                </div>
                <div className="mt-2">
                    <Node
                        name="Legacy Python platform"
                        detail="Flask and Celery, I run it solo"
                    />
                </div>
                <p className="badge-note">
                    Split one service into two.
                </p>
            </>
        ),
    },
    {
        id: "xome-intern",
        role: "Software Engineer Intern",
        period: "Jan - Jun 2024",
        photo: "/career/intern.png",
        past: true,
        backTitle: "Where I started",
        back: (
            <>
                <Node name="Responsive screens" detail="React and SCSS" />
                <Wire label="CRUD features" />
                <Node name="MongoDB" detail="better schemas, faster queries" />
                <p className="badge-note">
                    Six months of building and modernizing interfaces before
                    joining full time.
                </p>
            </>
        ),
    },
];

const Career = () => (
    <section
        id="career"
        className="relative w-full overflow-hidden bg-black font-aoboshi"
    >
        {/* Heading beside the badges on wide screens, above them otherwise. */}
        <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-6 py-16 md:px-12 md:py-24 xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-16">
            <div className="self-start xl:max-w-md xl:self-center">
                <SectionHeading
                    title="Career"
                    subtitle="Intern to SDE I at Xome, working across Python, .NET and React."
                    className="mb-0"
                />
                {/* The headline numbers, readable without flipping a badge. */}
                <motion.ul
                    {...revealInView(1)}
                    className="mt-8 max-w-xl border-b border-zinc-800 text-base leading-snug text-zinc-300"
                >
                    {PROOF.map((line) => (
                        <li key={line} className="text-pretty border-t border-zinc-800 py-3">
                            {line}
                        </li>
                    ))}
                </motion.ul>
            </div>
            <ul className="flex flex-col items-center gap-10 md:flex-row md:items-start md:justify-center md:gap-10 xl:-mt-24 xl:gap-16">
                {CAREER.map((entry, i) => (
                    <CareerBadge key={entry.id} entry={entry} index={i} />
                ))}
            </ul>
        </div>
    </section>
);

export default Career;
