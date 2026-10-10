import Link from "next/link";
import type { ReactNode } from "react";

// Shared visual building blocks for every list in the app (incidents,
// problems, changes, service requests, knowledge articles). Each record
// type still has its own *-list.tsx deciding WHAT to show; this file only
// decides how it looks, so the five lists can't drift into five styles.
//
// The look is a torn-off ticket stub: a tinted stub on the left carrying
// the record number and its most important triage fact (priority, risk,
// category), a perforated edge, then the title and details. Styles live
// in app/globals.css under "Ticket stub".

export type TicketTone = "p1" | "p2" | "p3" | "p4" | "kb";

// "P1_CRITICAL" -> "p1". Problems and incidents share the same enum.
export function priorityTone(priority: string): TicketTone {
  const level = priority.slice(0, 2).toLowerCase();
  return (["p1", "p2", "p3", "p4"].includes(level) ? level : "p4") as TicketTone;
}

// "P3 — Medium" -> ["P3", "Medium"]
export function splitPriorityLabel(label: string): [string, string] {
  const [code, ...rest] = label.split(" — ");
  return [code, rest.join(" — ")];
}

// "IN_PROGRESS" -> "In progress", so statuses read as words, not enums.
export function humanizeStatus(status: string): string {
  const words = status.toLowerCase().replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function TicketCard({
  href,
  number,
  tone,
  code,
  codeLabel,
  title,
  flags,
  details,
  excerpt,
}: {
  href: string;
  number: string;
  tone: TicketTone;
  code: string;
  codeLabel?: string;
  title: string;
  flags?: ReactNode;
  details: [label: string, value: ReactNode][];
  excerpt?: string;
}) {
  // Short codes like "P1" get the big expanded treatment; longer words
  // like "Emergency" or "Access / Permissions" drop to a condensed size
  // so they still fit the stub.
  const isLong = code.length > 3;
  return (
    <li>
      <Link href={href} className="ticket" data-tone={tone}>
        <div className="ticket-stub">
          <span className="ticket-number">{number}</span>
          <span className="ticket-code" data-long={isLong ? "" : undefined}>
            {code}
          </span>
          {codeLabel && <span className="ticket-code-label">{codeLabel}</span>}
        </div>
        <div className="ticket-body">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <p className="text-[1.02rem] font-semibold leading-snug text-black dark:text-zinc-50">
              {title}
            </p>
            {flags && <div className="flex shrink-0 flex-wrap gap-1.5 text-xs font-medium">{flags}</div>}
          </div>
          {excerpt && (
            <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{excerpt}</p>
          )}
          <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.8rem]">
            {details.map(([label, value]) => (
              <div key={label} className="flex gap-1.5">
                <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
                <dd className="font-medium text-zinc-700 dark:text-zinc-300">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Link>
    </li>
  );
}

// Small rounded flag for urgent states (SLA overdue, known error...).
export function Flag({
  tone,
  children,
}: {
  tone: "red" | "amber" | "green" | "blue" | "neutral";
  children: ReactNode;
}) {
  const tones = {
    red: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    blue: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    neutral: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  };
  return <span className={`rounded-full px-2 py-0.5 ${tones[tone]}`}>{children}</span>;
}

export function TicketGroup({
  title,
  count,
  emptyMessage,
  children,
}: {
  title: string;
  count: number;
  emptyMessage: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-baseline gap-2 text-base font-bold text-black dark:text-zinc-50">
        {title}
        <span className="rounded-md bg-zinc-200/70 px-1.5 text-sm font-semibold tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {count}
        </span>
      </h2>
      {count === 0 ? (
        <p className="rounded-lg border border-dashed border-black/15 px-4 py-5 text-sm text-zinc-500 dark:border-white/15 dark:text-zinc-400">
          {emptyMessage}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">{children}</ul>
      )}
    </section>
  );
}

export const PRIMARY_BUTTON_CLASS =
  "inline-flex items-center justify-center rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-zinc-700 dark:hover:bg-zinc-300";

export function ListPageHeader({
  title,
  subtitle,
  actionHref,
  actionLabel,
}: {
  title: string;
  subtitle: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-5 dark:border-white/10">
      <div>
        <h1 className="text-3xl text-black sm:text-[2.35rem] dark:text-zinc-50">{title}</h1>
        <p className="mt-2 text-[0.95rem] text-zinc-600 dark:text-zinc-400">{subtitle}</p>
      </div>
      {actionHref && actionLabel && (
        <Link href={actionHref} className={PRIMARY_BUTTON_CLASS}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
