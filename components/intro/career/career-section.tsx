"use client";

import SectionHeading from "@/components/section-heading";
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
            <SectionHeading
                title="Career"
                subtitle="The places I've worked and the problems I've helped solve."
                className="mb-0 self-start xl:self-center"
            />
            <ul className="flex flex-col items-center gap-10 md:flex-row md:items-start md:justify-center md:gap-10 xl:-mt-24 xl:gap-16">
                {CAREER.map((entry, i) => (
                    <CareerBadge key={entry.id} entry={entry} index={i} />
                ))}
            </ul>
        </div>
    </section>
);

export default Career;
