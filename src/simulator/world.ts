import {
  ARTICLES,
  DEFAULT_CLOUD,
  DEFAULT_DEVICES,
  GROUPS,
  PEOPLE,
  PLANNED_WORK,
  SHARED_FACTS,
  SYSTEMS,
} from "./data/company";
import { PRACTICE_CALLS } from "./data/practice-calls";
import { CASEY_TICKETS } from "./data/tickets-casey";
import { JORDAN_TICKETS } from "./data/tickets-jordan";
import { MORGAN_TICKETS } from "./data/tickets-morgan";
import { SAM_TICKETS } from "./data/tickets-sam";
import type { Command, Panel, Person, PlannedWork, Role, State, System, Ticket, Tool } from "./types";

// Looks things up in the data, taking the open ticket into account: a
// ticket can bring its own people, systems and devices with it.

export const TICKETS: Ticket[] = [
  ...JORDAN_TICKETS,
  ...SAM_TICKETS,
  ...CASEY_TICKETS,
  ...MORGAN_TICKETS,
  ...PRACTICE_CALLS,
];

const byId = new Map(TICKETS.map((ticket) => [ticket.id, ticket]));

export function getTicket(id: string): Ticket {
  const ticket = byId.get(id);
  if (!ticket) throw new Error(`Unknown ticket ${id}`);
  return ticket;
}

export const ticketsFor = (role: Role) => TICKETS.filter((ticket) => ticket.role === role);

export const FACTS: Record<string, string> = Object.assign(
  {},
  SHARED_FACTS,
  ...TICKETS.map((ticket) => ticket.facts ?? {}),
);

export const TEAM: Record<Role, { name: string; first: string; job: string; computer: string }> = {
  jordan: { name: "Jordan Lee", first: "Jordan", job: "First line", computer: "JORDAN-PC" },
  sam: { name: "Sam Patel", first: "Sam", job: "Second line", computer: "SAM-PC" },
  casey: { name: "Casey Kim", first: "Casey", job: "Third line", computer: "CASEY-PC" },
  morgan: { name: "Morgan Diaz", first: "Morgan", job: "Service desk manager", computer: "MORGAN-PC" },
  calls: { name: "Practice calls", first: "", job: "First line", computer: "DESK-PC" },
};

export const TOOLS: { id: Tool; name: string; about: string; /** The real products it copies. */ like: string }[] = [
  {
    id: "tickets",
    name: "Tickets",
    about: "Every job IT does is recorded here.",
    like: "Like ServiceNow or Jira Service Management",
  },
  { id: "phone", name: "Phone and chat", about: "Ask before you guess.", like: "Like Teams and a desk phone" },
  {
    id: "directory",
    name: "Directory",
    about: "Every account, and what it’s allowed to open.",
    like: "Like Active Directory or Microsoft Entra ID",
  },
  {
    id: "monitoring",
    name: "Monitoring",
    about: "Shows which systems are healthy.",
    like: "Like Azure Monitor, Datadog or PRTG",
  },
  {
    id: "devices",
    name: "Devices",
    about: "Every work laptop, what’s on it, and what you can send to it.",
    like: "Like Microsoft Intune or Jamf",
  },
  {
    id: "cloud",
    name: "Cloud admin",
    about: "The online services everyone uses.",
    like: "Like the Microsoft 365 admin center and Azure portal",
  },
  {
    id: "remote",
    name: "Remote access",
    about: "See and use another computer from yours.",
    like: "Like Quick Assist, TeamViewer or Remote Desktop",
  },
  {
    id: "terminal",
    name: "Terminal",
    about: "Type a command, press Enter.",
    like: "Like the Command Prompt that comes with Windows",
  },
  {
    id: "knowledge",
    name: "Knowledge base",
    about: "Someone has often solved it before.",
    like: "Like Confluence or ServiceNow Knowledge",
  },
];

export const toolName = (id: Tool) => TOOLS.find((tool) => tool.id === id)!.name;

/** Minutes allowed to fix a ticket, by priority. */
export const FIX_MINUTES: Record<number, number> = { 1: 240, 2: 480, 3: 1440, 4: 4320 };
export const PRIORITY: Record<number, string> = { 1: "Critical", 2: "High", 3: "Medium", 4: "Low" };
export const fixBy = (ticket: Ticket) => ticket.openedAt + FIX_MINUTES[ticket.priority];

export const currentTicket = (state: State) => (state.current ? getTicket(state.current) : null);

export function peopleFor(ticket: Ticket | null): Record<string, Person> {
  return { ...PEOPLE, ...ticket?.people };
}

const allPeople: Record<string, Person> = Object.assign({}, PEOPLE, ...TICKETS.map((t) => t.people ?? {}));
export const personById = (id: string) => allPeople[id];
export const firstName = (id: string) => allPeople[id].name.split(" ")[0];
/** The name an account signs in with, such as alex.rivera. */
export const loginName = (person: Person) => person.name.toLowerCase().replace(" ", ".");

export const groupsOf = (state: State, id: string) => state.groups[id] ?? allPeople[id].groups;

const HEALTHY: Pick<System, "history" | "problem" | "events" | "fact"> = {
  history: "1".repeat(12),
  problem: undefined,
  events: [["9:00 am", "Working normally"]],
  fact: undefined,
};

export function systemsFor(state: State): System[] {
  const ticket = currentTicket(state);
  // The CRM and payroll are only down on the shifts where that's the story.
  const down: Record<string, boolean> = {
    crm: state.role === "jordan" || state.role === "sam",
    pay: state.role === "jordan" || state.role === "sam" || state.role === "morgan",
  };
  return [
    ...(ticket?.systems ?? []),
    ...SYSTEMS.map((system) => (system.problem && !down[system.id] ? { ...system, ...HEALTHY } : system)),
  ];
}

export function plannedWorkFor(state: State): PlannedWork[] {
  const ticket = currentTicket(state);
  if (ticket?.plannedWork) return ticket.plannedWork;
  if (state.role === "jordan" || state.role === "sam") return PLANNED_WORK;
  return [{ when: "Tonight, 10:00 pm", what: "Email: storage upgrade", outcome: "Not started" }];
}

export function panelsFor(state: State, tool: "devices" | "cloud"): Panel[] {
  const own = currentTicket(state)?.[tool] ?? [];
  const rest = tool === "devices" ? DEFAULT_DEVICES : DEFAULT_CLOUD;
  return [...own, ...rest.filter((panel) => !own.some((mine) => mine.name === panel.name))];
}

export function connectedMachine(state: State): Panel | null {
  if (state.machine === null) return null;
  return currentTicket(state)?.remote?.[state.machine] ?? null;
}

type Suggestion = Pick<Command, "example" | "description">;

export function suggestedCommands(state: State, remote: boolean): Suggestion[] {
  if (remote) return connectedMachine(state)?.commands ?? [];
  const access = currentTicket(state)?.groupAccess;
  const person = access ? allPeople[access.person] : PEOPLE.jamie;
  return [
    ...(currentTicket(state)?.commands ?? [
      { example: "ping files.acmeco.example", description: "Is that server switched on?" },
    ]),
    { example: `net user ${loginName(person)} /domain`, description: "Show an account and its groups" },
    { example: `net group "${access?.group ?? "Team-Share-Edit"}" /domain`, description: "Show who’s in a group" },
    { example: "ipconfig", description: "This computer’s address" },
  ];
}

export { ARTICLES, GROUPS };
