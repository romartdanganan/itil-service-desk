import {
  Flag,
  ListPageHeader,
  TicketCard,
  TicketGroup,
  humanizeStatus,
  priorityTone,
  splitPriorityLabel,
} from "@/src/components/ticket";
import { PRIORITY_LABELS } from "@/src/types/itil";
import type { Problem, User } from "@/app/generated/prisma/client";

// Sibling to incident-list.tsx, not an extension of it: a Problem and an
// Incident are different records with different fields (no SLA, an owner
// instead of an assignee/tier), so sharing one file would mean branching
// on "which kind of row is this" throughout instead of two small,
// single-purpose files.

export type ProblemRow = Problem & {
  owner: User | null;
  raisedBy: User;
  _count: { incidents: number };
};

export function isOpenProblemStatus(status: Problem["status"]): boolean {
  return status !== "RESOLVED" && status !== "CLOSED";
}

export function ProblemListItem({ problem }: { problem: ProblemRow }) {
  const [code, level] = splitPriorityLabel(PRIORITY_LABELS[problem.priority]);
  const linked = problem._count.incidents;
  return (
    <TicketCard
      href={`/problems/${problem.id}`}
      number={problem.problemNumber}
      tone={priorityTone(problem.priority)}
      code={code}
      codeLabel={level}
      title={problem.title}
      flags={problem.status === "KNOWN_ERROR" && <Flag tone="amber">Known error</Flag>}
      details={[
        ["Status", humanizeStatus(problem.status)],
        ["Owner", problem.owner?.name ?? "Unowned"],
        ["Linked", `${linked} incident${linked === 1 ? "" : "s"}`],
      ]}
    />
  );
}

export function ProblemGroup({
  title,
  emptyMessage,
  problems,
}: {
  title: string;
  emptyMessage: string;
  problems: ProblemRow[];
}) {
  return (
    <TicketGroup title={title} count={problems.length} emptyMessage={emptyMessage}>
      {problems.map((problem) => (
        <ProblemListItem key={problem.id} problem={problem} />
      ))}
    </TicketGroup>
  );
}

export function ProblemPageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <ListPageHeader title={title} subtitle={subtitle} actionHref="/problems/new" actionLabel="Log new problem" />
  );
}
