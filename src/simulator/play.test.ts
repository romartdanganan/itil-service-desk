import { describe, expect, it } from "vitest";
import { factsIn, holds, live } from "./conditions";
import { availableLines } from "./conversation";
import { GLOSSARY } from "./data/glossary";
import * as engine from "./engine";
import type { Action, Command, State, Tab, Ticket } from "./types";
import { FACTS, PRIORITY, TEAM, TICKETS, connectedMachine, currentTicket, panelsFor, personById, systemsFor } from "./world";

// Plays every ticket the way a careful person would: do what the guide
// asks, try whatever each tool offers, and leave the wrong options alone.
// If a step can't be finished, the ticket's data is broken.

const progress = (state: State) => engine.progressOf(state)!;

/** Is this a sensible thing to do now, rather than wrong or too early? */
function sensible(state: State, action: Action) {
  const ready = (action.requires ?? []).every(({ condition }) => holds(progress(state), condition));
  return ready && !action.lesson && !(action.flag && progress(state).flags[action.flag]);
}

function act(state: State, actions: Action[] = []) {
  for (const action of actions) if (sensible(state, action)) engine.perform(state, action);
}

function runCommands(state: State, commands: Command[] = [], remote: boolean) {
  for (const { example, action } of commands) {
    if (!action || sensible(state, action)) engine.typeCommand(state, example, remote);
  }
}

function workThroughTab(state: State, tab: Tab, key: string) {
  live(tab.rows ?? [], progress(state));
  if (tab.form && (tab.form.requires ?? []).every(({ condition }) => holds(progress(state), condition))) {
    engine.saveSettings(state, tab.form, key, tab.form.correct);
  }
  act(state, tab.actions);
}

function talk(state: State, ticket: Ticket) {
  if (!progress(state).flags.met && !ticket.rings && ticket.role !== "calls") {
    engine.sayHello(state);
    engine.helloBack(state);
  }
  for (const person of [ticket.reporter, ...(ticket.contacts ?? [])]) {
    const said = new Set<number>();
    for (;;) {
      const line = availableLines(ticket, progress(state), person).find((item) => !item.lesson && !said.has(item.index));
      if (!line) break;
      said.add(line.index);
      engine.say(state, person, "", line.index)(state);
    }
  }
}

function lookUpPeople(state: State, ticket: Ticket) {
  engine.checkIdentity(state, ticket.reporter, personById(ticket.reporter).staffNumber ?? "");
  const { recovery, groupAccess } = ticket;
  if (recovery) engine.saveRecoveryEmail(state, recovery.person, recovery.correct);
  const step = engine.currentStep(state);
  if (groupAccess && /^(Add|Put)/.test(step?.title ?? "")) {
    engine.addToGroup(state, groupAccess.person, groupAccess.group);
  }
  for (const actions of Object.values(ticket.accountActions ?? {})) act(state, actions);
}

function tryEverything(state: State, ticket: Ticket) {
  talk(state, ticket);
  lookUpPeople(state, ticket);
  for (const system of systemsFor(state)) {
    if (!system.actionsIn || system.actionsIn === ticket.id) act(state, system.actions);
  }
  for (const tool of ["devices", "cloud"] as const) {
    panelsFor(state, tool).forEach((panel, at) =>
      panel.tabs.forEach((tab, index) => workThroughTab(state, tab, `${ticket.id}:${tool}${at}:${index}:`)),
    );
  }
  ticket.remote?.forEach((machine, at) => {
    if (machine.unreachable || !engine.connect(state, at)) return;
    engine.connected(state, at);
    runCommands(state, connectedMachine(state)?.commands, true);
    machine.tabs.forEach((tab, index) => workThroughTab(state, tab, `${ticket.id}:remote${at}:${index}:`));
  });
  runCommands(state, ticket.commands, false);
  for (const panel of ticket.panels ?? []) {
    const hidden = panel.hiddenWhen && holds(progress(state), panel.hiddenWhen);
    if (panel.form && !hidden) engine.saveSettings(state, panel.form, `${ticket.id}:${panel.name}:`, panel.form.correct);
  }
  if (ticket.escalation && engine.currentStep(state)?.tool === "tickets") {
    for (const fact of ticket.escalation.evidence) {
      if (!progress(state).pins.includes(fact)) engine.togglePin(state, fact);
    }
    if (engine.escalate(state)) engine.secondLineFixes(state);
  }
}

function open(ticket: Ticket): State {
  const state = engine.newState(ticket.role);
  if (ticket.role === "calls") {
    engine.startCall(state, ticket.id);
    engine.answer(state);
    engine.callerExplains(state);
  } else {
    if (state.ringing) engine.answer(state);
    engine.openTicket(state, ticket.id);
    engine.take(state);
  }
  return state;
}

describe("every ticket", () => {
  it.each(TICKETS.map((ticket) => [ticket.id, ticket] as const))("%s can be finished cleanly", (_, ticket) => {
    const state = open(ticket);
    expect(currentTicket(state)).toBe(ticket);

    let previous = -1;
    let repeats = 0;
    for (;;) {
      const step = engine.currentStep(state);
      if (!step || step.title.startsWith("Close")) break;
      repeats = step.index === previous ? repeats + 1 : 0;
      expect(repeats, `stuck on "${step.title}"`).toBeLessThan(4);
      previous = step.index;
      for (const fact of factsIn(step.doneWhen)) {
        if (!progress(state).pins.includes(fact)) engine.togglePin(state, fact);
      }
      tryEverything(state, ticket);
    }

    engine.resolve(state, ticket.closings.findIndex((closing) => closing.best));
    expect(progress(state).status).toBe("done");
    expect(progress(state).lessons).toEqual([]);
  });

  it.each(TICKETS.map((ticket) => [ticket.id, ticket] as const))("%s only mentions things that exist", (_, ticket) => {
    for (const person of [ticket.reporter, ...(ticket.contacts ?? [])]) expect(personById(person)).toBeDefined();
    for (const fact of ticket.steps.flatMap((step) => factsIn(step.doneWhen))) expect(FACTS).toHaveProperty(fact);
    for (const line of ticket.lines) if (line.fact) expect(FACTS).toHaveProperty(line.fact);
    expect(PRIORITY).toHaveProperty(String(ticket.priority));
    expect(ticket.closings.filter((closing) => closing.best)).toHaveLength(1);
  });
});

describe("mistakes", () => {
  it("won't close a ticket that isn't fixed", () => {
    const state = open(TICKETS.find((ticket) => ticket.id === "CALL-01")!);
    engine.resolve(state, 0);
    expect(progress(state).status).toBe("open");
    expect(state.notice).not.toBeNull();
  });
});

describe("the team and glossary", () => {
  it("has work for everyone", () => {
    for (const role of Object.keys(TEAM)) expect(TICKETS.some((ticket) => ticket.role === role)).toBe(true);
  });
  it("explains every word in at most 40 words", () => {
    for (const { term, meaning } of Object.values(GLOSSARY)) {
      expect(meaning.split(" ").length, term).toBeLessThanOrEqual(40);
    }
  });
});
