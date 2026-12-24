/**
 * The modernized auction platform at a glance: traffic comes in from
 * xome.com, strangler-fig routing sends it to the legacy platform or the new
 * .NET services, and those sit on Service Bus, SQL Server with Redis, and
 * SignalR. Plain HTML, so it reads without scripts and to screen readers.
 * Styles are under "Architecture diagram" in globals.css.
 */

type NodeProps = {
    name: string;
    detail: string;
    tone?: "new" | "old";
};

function Node({ name, detail, tone }: NodeProps) {
    return (
        <div className={`arch-node ${tone ? `arch-node-${tone}` : ""}`}>
            <p className="arch-name">{name}</p>
            <p className="arch-detail">{detail}</p>
        </div>
    );
}

/** A wire between two rows; `split` fans out to (or gathers from) 3 columns. */
const Wire = ({
    label,
    split,
    net,
}: {
    label?: string;
    split?: boolean;
    /** Only the .NET services (middle and right columns) feed the next row. */
    net?: boolean;
}) => (
    <div
        aria-hidden
        className={`arch-wire ${split ? "arch-wire-split" : ""} ${net ? "arch-wire-net" : ""}`}
    >
        {label && <span className="arch-wire-label">{label}</span>}
    </div>
);

export default function ArchitectureDiagram() {
    return (
        <figure className="arch">
            <div className="arch-row arch-row-1">
                <Node name="xome.com" detail="React 19 front end" />
            </div>
            <Wire label="every request" />
            <div className="arch-row arch-row-1">
                <Node
                    name="Strangler-fig routing"
                    detail="driven by Azure App Configuration"
                />
            </div>
            <Wire split />
            <div className="arch-row arch-row-3">
                <Node
                    name="Legacy platform"
                    detail="Python, Flask, Celery. Traffic moves off it step by step"
                    tone="old"
                />
                <Node
                    name="Auction service"
                    detail=".NET 10, Clean Architecture"
                    tone="new"
                />
                <Node
                    name="Offer service"
                    detail=".NET 10, sagas with compensating rollbacks"
                    tone="new"
                />
            </div>
            <Wire split net />
            <div className="arch-row arch-row-3">
                <Node
                    name="Azure Service Bus"
                    detail="event-driven file pipeline, idempotent consumers"
                />
                <Node
                    name="SQL Server + Redis"
                    detail="redesigned schemas, no duplicated data"
                />
                <Node
                    name="SignalR via Azure APIM"
                    detail="live updates back to the browser"
                />
            </div>
            <figcaption className="arch-caption">
                Requests from xome.com pass through strangler-fig routing,
                which sends each one to the legacy Python platform or to the
                new .NET 10 Auction and Offer services. The new services use
                Azure Service Bus for events, SQL Server with Redis for data,
                and SignalR through Azure API Management for live updates.
            </figcaption>
        </figure>
    );
}
