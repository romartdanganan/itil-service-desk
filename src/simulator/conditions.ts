import type { Condition, Live, TicketState } from "./types";

function check(ticket: TicketState, term: string): boolean {
  if (term.startsWith("!")) return !check(ticket, term.slice(1));
  if (term.startsWith("pin:")) return ticket.pins.includes(term.slice(4));
  if (term === "taken") return ticket.status !== "new";
  if (term === "done") return ticket.status === "done";
  return Boolean(ticket.flags[term]);
}

/** Checks a condition such as "code & old | fixed". See `Condition` in types.ts. */
export function holds(ticket: TicketState, condition: Condition): boolean {
  return condition
    .split("|")
    .some((option) => option.split("&").every((term) => check(ticket, term.trim())));
}

const EMPTY: TicketState = { status: "new", pins: [], onScreen: [], flags: {}, values: {}, lessons: [], log: [] };
export const newTicketState = (): TicketState => structuredClone(EMPTY);

/** Reads text or rows that may depend on how far the ticket has got. */
export function live<T>(value: Live<T>, ticket: TicketState | null): T {
  return typeof value === "function" ? (value as (t: TicketState) => T)(ticket ?? EMPTY) : value;
}

/** Facts named in a condition, so the guide can say "you've found it, now pin it". */
export const factsIn = (condition: Condition): string[] =>
  [...condition.matchAll(/pin:(\w+)/g)].map((match) => match[1]);
