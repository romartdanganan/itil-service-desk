// The shapes behind the simulator. A ticket is plain data: who to talk to,
// what each tool shows, and which steps count as done. The engine
// (engine.ts) knows how to play any ticket, so adding one means writing
// data, not code.

export type Role = "jordan" | "sam" | "casey" | "morgan" | "calls";

export type Tool =
  | "tickets"
  | "phone"
  | "directory"
  | "monitoring"
  | "devices"
  | "cloud"
  | "remote"
  | "terminal"
  | "knowledge";

/**
 * A tiny condition language, checked by `holds` in engine.ts.
 * `fixed` is a flag, `pin:err` is pinned evidence, `!` means not,
 * `&` binds tighter than `|`. Example: "code & old | fixed".
 */
export type Condition = string;

/** Text that can change as the ticket moves along. */
export type Live<T> = T | ((ticket: TicketState) => T);

/** Label, value, and the fact this row proves (if any). */
export type Row = [label: string, value: Live<string>, fact?: string];

export type Requirement = { condition: Condition; message: string; lesson?: string };

export type Action = {
  label: string;
  minutes?: number;
  requires?: Requirement[];
  flag?: string;
  /** Set when this is the wrong thing to do. Shown in the review at the end. */
  lesson?: string;
  from?: string;
  reply?: string;
  log?: string;
  /** Id of the system that's healthy again afterwards. */
  restores?: string;
};

export type Field = { id: string; label: string; hint?: string; options: string[]; fact?: string };

export type SettingsForm = {
  fields: Field[];
  /** Field id to the option index that's right. */
  correct: Record<string, number>;
  mistakes?: Record<string, Record<number, { from?: string; message: string }>>;
  mistakeLesson?: string;
  requires?: Requirement[];
  from?: string;
  unchanged: string;
  success: string;
  flag: string;
  button?: string;
  log?: string;
};

export type Tab = {
  title: string;
  intro?: Live<string>;
  rows?: Live<Row[]>;
  form?: SettingsForm;
  actions?: Action[];
  terminal?: boolean;
};

export type Command = {
  example: string;
  description: string;
  matches: RegExp;
  output: Live<string>;
  explanation?: Live<string>;
  fact?: string;
  action?: Action;
  sets?: string;
  setsWhen?: Condition;
};

/** One device, computer or service, as a tool shows it. */
export type Panel = {
  name: string;
  subtitle: string;
  tabs: Tab[];
  unreachable?: string;
  computer?: string;
  prompt?: string;
  commands?: Command[];
};

/** Extra section on the ticket itself, such as a change request. */
export type TicketPanel = {
  name: string;
  intro?: string;
  hiddenWhen?: Condition;
  rows?: Row[];
  form?: SettingsForm;
};

export type Person = {
  name: string;
  job: string;
  department: string;
  staffNumber?: string;
  email?: string;
  password: string;
  groups: string[];
  service?: boolean;
};

export type Group = { description: string; owner: string; recentChange?: string; fact?: string };

export type System = {
  id: string;
  name: string;
  host: string;
  description: string;
  /** The last 12 hours, oldest first. 1 is fine, 0 is failing. */
  history: string;
  problem?: string;
  events: [when: string, what: string][];
  fact?: string;
  ownedBy?: Role;
  actions?: Action[];
  /** Only offer the actions while working on this ticket. */
  actionsIn?: string;
};

export type PlannedWork = { when: string; what: string; outcome: string; fact?: string };

export type Article = { title: string; steps: string[]; fact?: string; ticket?: string };

export type Line = {
  text: string;
  matches: RegExp;
  answer: string;
  speaker?: string;
  after?: Condition;
  fact?: string;
  flag?: string;
  minutes?: number;
  lesson?: string;
  log?: string;
  restores?: string;
};

export type Step = {
  title: string;
  why?: string;
  how: string;
  tool: Tool;
  doneWhen: Condition;
};

export type Closing = { text: string; reply: string; best?: boolean };

export type Channel = "PHONE" | "EMAIL" | "CHAT";
export type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export type Ticket = {
  id: string;
  role: Role;
  channel?: Channel;
  level?: Level;
  reporter: string;
  contacts?: string[];
  title: string;
  /** What they want sorted, in their words: "Can we sort my password?" */
  about: string;
  priority: number;
  impact: number;
  urgency: number;
  /** Minutes after midnight. */
  openedAt: number;
  rings?: boolean;
  words: string;
  opening?: string;
  people?: Record<string, Person>;
  facts?: Record<string, string>;
  lines: Line[];
  systems?: System[];
  plannedWork?: PlannedWork[];
  commands?: Command[];
  remote?: Panel[];
  devices?: Panel[];
  cloud?: Panel[];
  panels?: TicketPanel[];
  recovery?: { person: string; correct: string; fact: string };
  accountDetails?: Record<string, Row[]>;
  accountActions?: Record<string, Action[]>;
  groupAccess?: {
    person: string;
    group: string;
    fact?: string;
    lesson: string;
    from: string;
    reply: string;
  };
  escalation?: { evidence: string[]; minimum: number; restores: string; log: string; reply: string };
  /** When the fix takes several parts. Otherwise the `fixed` flag is set directly. */
  fixedWhen?: Condition;
  fixRestores?: string;
  testedLog?: string;
  steps: Step[];
  closings: Closing[];
  cause: string;
  advice: string;
  realTools: string;
  writingPrompt?: string;
};

export type TicketState = {
  status: "new" | "open" | "done";
  pins: string[];
  /** Facts that can be pinned from what's open right now. */
  onScreen: string[];
  flags: Record<string, true>;
  /** Chosen option per form field. */
  values: Record<string, number>;
  lessons: string[];
  log: { at: number; text: string }[];
  reply?: string;
  helped?: boolean;
  hintedStep?: number;
};

export type Message = { from: string; text: string; fact?: string; line?: number };
export type TerminalEntry = { command: string; output: string; explanation: string; fact?: string };

export type Shift = { ids: string[]; index: number; results: Record<string, boolean>; ended: boolean };

export type AlexState = {
  stage: "pick" | "write" | "ask" | "test" | "done";
  report: number;
  told: number[];
  log: { from: string; text: string; at: number }[];
  questions: number;
  sharedPassword: boolean;
  asked?: number;
  actual?: number;
};

export type State = {
  role: Role | "alex";
  /** Minutes after midnight on the made-up day. */
  now: number;
  lastStep: number;
  tool: Tool;
  current: string | null;
  showList: boolean;
  ringing: string | null;
  tickets: Record<string, TicketState>;
  groups: Record<string, string[]>;
  addedGroups: string[];
  chats: Record<string, Message[]>;
  restored: Record<string, number>;
  contact: string | null;
  person: string | null;
  group: string | null;
  identityResult: { person: string; text: string } | null;
  system: string | null;
  monitoringTab: "systems" | "planned";
  panel: { tool: "devices" | "cloud"; index: number } | null;
  machine: number | null;
  tab: number;
  article: number | null;
  terminal: TerminalEntry[];
  remoteTerminal: TerminalEntry[];
  notice: { from: string; text: string } | null;
  form: "resolve" | "escalate" | null;
  openHint: string | null;
  /** Something is on its way: a reply, a connection. */
  waiting: string | null;
  shift: Shift | null;
  alex: AlexState | null;
};
