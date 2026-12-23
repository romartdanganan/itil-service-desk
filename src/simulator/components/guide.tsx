"use client";

import { useState } from "react";
import { askForHelp, currentStep, foundButNotPinned, openTool, progressOf, togglePin } from "../engine";
import { clock, duration } from "../format";
import { update } from "../store";
import type { Level, Role } from "../types";
import { FACTS, TEAM, currentTicket, fixBy, getTicket, toolName } from "../world";
import { Explain } from "./explain";
import type { ToolProps } from "./parts";

const WELCOME: Record<Exclude<Role, "calls">, string> = {
  jordan: "You’re on first line. People come to you first.",
  sam: "You’re on second line. You get what first line can’t fix.",
  casey: "You’re on third line. You find out why things keep breaking, and stop them.",
  morgan: "You’re the manager. You don’t fix the problems yourself. You make sure the right person can.",
};
const LEVELS: Record<Level, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

/** The panel on the right: what to do next, and what you've found so far. */
export function Guide({ state }: ToolProps) {
  const ticket = currentTicket(state);
  if (!ticket) return state.role === "calls" ? <BeforeCall state={state} /> : <Welcome state={state} />;
  return (
    <>
      <h2 className="working-on">{ticket.title}</h2>
      {state.role === "calls" ? (
        <p className="soft small">
          {state.shift ? `Call ${state.shift.index + 1} of ${state.shift.ids.length}` : LEVELS[ticket.level!]}
        </p>
      ) : (
        <Deadline state={state} />
      )}
      <NextStep state={state} />
      <Evidence state={state} />
    </>
  );
}

function Welcome({ state }: ToolProps) {
  const role = state.role as Exclude<Role, "calls">;
  return (
    <>
      <h2>Welcome, {TEAM[role].first}.</h2>
      <p>{WELCOME[role]}</p>
      <p className="soft">
        This is your computer. The tools are on the left, and this panel tells you what to do next.{" "}
        {state.ringing ? "Your phone is ringing, so start there." : "Open a ticket to begin."}
      </p>
    </>
  );
}

function BeforeCall({ state }: ToolProps) {
  const channel = state.ringing && getTicket(state.ringing).channel;
  const title = channel
    ? { PHONE: "Phone call", EMAIL: "Email", CHAT: "Chat" }[channel] + " coming in."
    : "Practice calls";
  const { shift } = state;
  return (
    <>
      <h2>{title}</h2>
      <p>
        {shift && !shift.ended
          ? `${shift.index + 1} of ${shift.ids.length}. You’re on your own, but you can ask for help.`
          : "You’re on the front desk. Someone gets in touch, you ask questions, use your tools and fix it."}
      </p>
      <p className="soft">Nothing is timed.</p>
    </>
  );
}

function Deadline({ state }: ToolProps) {
  const ticket = currentTicket(state)!;
  const deadline = fixBy(ticket);
  const left = deadline - state.now;
  const used = ((state.now - ticket.openedAt) / (deadline - ticket.openedAt)) * 100;
  const at = `${Math.max(0, Math.min(100, used))}%`;
  const done = progressOf(state)!.status === "done";
  return (
    <div className="deadline">
      <div className="deadline-line" aria-hidden="true">
        <i style={{ left: at }} />
        <b style={{ left: `clamp(6px, ${at}, 100% - 6px)` }} />
      </div>
      <p>
        <b>{done ? "Resolved" : left < 0 ? `${duration(left)} late` : `${duration(left)} left`}</b>
        <span>Fix by {clock(deadline)}</span>
      </p>
    </div>
  );
}

function NextStep({ state }: ToolProps) {
  const progress = progressOf(state)!;
  const step = currentStep(state);
  if (!step) {
    return (
      <div className="next-step">
        <h3>All done.</h3>
        <p>Read what you learned in the ticket.</p>
      </div>
    );
  }
  if (state.shift && progress.hintedStep !== step.index) {
    return (
      <div className="next-step">
        <h3>What would you do next?</h3>
        <p>Ask, look, fix, then check with them.</p>
        <button type="button" className="link" onClick={() => update(askForHelp)}>
          I’m stuck. Show me the next step
        </button>
      </div>
    );
  }
  const hint = `${state.current}:${step.index}`;
  const found = foundButNotPinned(progress, step);
  return (
    <div className="next-step">
      <p className="soft small">
        Step {step.index + 1} of {currentTicket(state)!.steps.length}
      </p>
      <h3>{step.title}</h3>
      {/* One instruction at a time: once it's on screen, pinning it is all that's left. */}
      {found ? (
        <p className="found">It’s on this screen. Press ‘Pin this’ next to it to keep it as evidence.</p>
      ) : (
        step.why && (
          <p>
            <Explain>{step.why}</Explain>
          </p>
        )
      )}
      {state.openHint === hint ? (
        <>
          <p className="how">{step.how}</p>
          {step.tool !== state.tool && (
            <button type="button" className="btn quiet" onClick={() => update((draft) => openTool(draft, step.tool))}>
              Open {toolName(step.tool)}
            </button>
          )}
        </>
      ) : (
        <button type="button" className="link" onClick={() => update((draft) => void (draft.openHint = hint))}>
          Show me how
        </button>
      )}
    </div>
  );
}

const SHOWN = 3;

function Evidence({ state }: ToolProps) {
  const { pins } = progressOf(state)!;
  // Folded away on a phone, where it would push the tool off the screen.
  const [startsOpen] = useState(() => window.innerWidth > 900);
  const [all, setAll] = useState(false);
  if (!pins.length) return null;
  const newestFirst = pins.toReversed();
  return (
    <details className="evidence" open={startsOpen}>
      <summary>
        Your evidence <span className="soft">{pins.length}</span>
      </summary>
      <ul>
        {(all ? newestFirst : newestFirst.slice(0, SHOWN)).map((fact) => (
          <li key={fact}>
            <span>{FACTS[fact]}</span>
            <button
              type="button"
              className="unpin"
              title="Unpin"
              aria-label={`Unpin: ${FACTS[fact]}`}
              onClick={() => update((draft) => togglePin(draft, fact))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      {pins.length > SHOWN && (
        <button type="button" className="link small" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${pins.length}`}
        </button>
      )}
    </details>
  );
}
