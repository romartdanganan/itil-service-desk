import {
  Flag,
  ListPageHeader,
  TicketCard,
  TicketGroup,
  humanizeStatus,
  type TicketTone,
} from "@/src/components/ticket";
import type { Change, User } from "@/app/generated/prisma/client";

// Sibling to problem-list.tsx / incident-list.tsx, not an extension of
// either: a Change has its own fields (a planned window, an approval
// chain, a backout plan) that don't map onto either of those.

export type ChangeRow = Change & { requestedBy: User };

const STATUS_TONE: Record<Change["status"], "neutral" | "blue" | "red" | "amber" | "green"> = {
  REQUESTED: "neutral",
  APPROVED: "blue",
  REJECTED: "red",
  IN_PROGRESS: "amber",
  COMPLETED: "green",
  FAILED: "red",
  CLOSED: "neutral",
};

// Risk drives the colour, the same way priority does for incidents.
const RISK_TONE: Record<Change["risk"], TicketTone> = {
  HIGH: "p1",
  MEDIUM: "p2",
  LOW: "p4",
};

export function ChangeListItem({ change }: { change: ChangeRow }) {
  return (
    <TicketCard
      href={`/changes/${change.id}`}
      number={change.changeNumber}
      tone={RISK_TONE[change.risk]}
      code={humanizeStatus(change.changeType)}
      codeLabel={`${humanizeStatus(change.risk)} risk`}
      title={change.title}
      flags={<Flag tone={STATUS_TONE[change.status]}>{humanizeStatus(change.status)}</Flag>}
      details={[
        ["Requested by", change.requestedBy.name],
        ["Planned", change.plannedStart.toLocaleDateString("en-NZ")],
      ]}
    />
  );
}

export function ChangeGroup({
  title,
  emptyMessage,
  changes,
}: {
  title: string;
  emptyMessage: string;
  changes: ChangeRow[];
}) {
  return (
    <TicketGroup title={title} count={changes.length} emptyMessage={emptyMessage}>
      {changes.map((change) => (
        <ChangeListItem key={change.id} change={change} />
      ))}
    </TicketGroup>
  );
}

export function ChangePageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <ListPageHeader title={title} subtitle={subtitle} actionHref="/changes/new" actionLabel="Log new change" />
  );
}
