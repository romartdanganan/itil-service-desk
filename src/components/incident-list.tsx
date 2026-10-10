import {
  Flag,
  ListPageHeader,
  TicketCard,
  TicketGroup,
  humanizeStatus,
  priorityTone,
  splitPriorityLabel,
} from "@/src/components/ticket";
import { PRIORITY_LABELS, getSlaRisk } from "@/src/types/itil";
import type { Incident, User } from "@/app/generated/prisma/client";

// Shared between the role-scoped dashboard (app/page.tsx) and the
// search/browse page (app/incidents/page.tsx) so both render tickets the
// same way instead of drifting into two slightly different list styles.
// None of this needs "use client" — these are just functions that return
// JSX, rendered entirely on the server like everything else in this app.

export type IncidentRow = Incident & { assignee: User | null; requester: User };

export function isOpenStatus(status: Incident["status"]): boolean {
  return status !== "RESOLVED" && status !== "CLOSED";
}

export function isOverdue(incident: Incident): boolean {
  return isOpenStatus(incident.status) && getSlaRisk(incident) === "BREACHED";
}

export function isAtRisk(incident: Incident): boolean {
  return isOpenStatus(incident.status) && getSlaRisk(incident) === "AT_RISK";
}

export function IncidentListItem({ incident }: { incident: IncidentRow }) {
  const [code, level] = splitPriorityLabel(PRIORITY_LABELS[incident.priority]);
  return (
    <TicketCard
      href={`/incidents/${incident.id}`}
      number={incident.ticketNumber}
      tone={priorityTone(incident.priority)}
      code={code}
      codeLabel={level}
      title={incident.title}
      flags={
        <>
          {isOverdue(incident) && <Flag tone="red">SLA overdue</Flag>}
          {isAtRisk(incident) && <Flag tone="amber">At risk</Flag>}
        </>
      }
      details={[
        ["Status", humanizeStatus(incident.status)],
        ["Reported by", incident.requester.name],
        ["Assigned to", incident.assignee?.name ?? "Unassigned"],
      ]}
    />
  );
}

export function IncidentGroup({
  title,
  emptyMessage,
  incidents,
}: {
  title: string;
  emptyMessage: string;
  incidents: IncidentRow[];
}) {
  return (
    <TicketGroup title={title} count={incidents.length} emptyMessage={emptyMessage}>
      {incidents.map((incident) => (
        <IncidentListItem key={incident.id} incident={incident} />
      ))}
    </TicketGroup>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <ListPageHeader
      title={title}
      subtitle={subtitle}
      actionHref="/incidents/new"
      actionLabel="Log new incident"
    />
  );
}
