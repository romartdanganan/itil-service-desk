"use client";

import { useState } from "react";
import { holds } from "../../conditions";
import { PRACTICE_CALLS } from "../../data/practice-calls";
import {
  escalate,
  newState,
  nextCall,
  nextTicket,
  openTicket,
  progressOf,
  resolve,
  secondLineFixes,
  showList,
  startCall,
  startShift,
  take,
  wasClean,
} from "../../engine";
import { clock, duration } from "../../format";
import { recordScore, setGame, update, updateLater, useSimulator } from "../../store";
import type { Channel, Level, Role, State } from "../../types";
import { FACTS, PRIORITY, TEAM, currentTicket, firstName, fixBy, getTicket, personById, ticketsFor } from "../../world";
import { Explain } from "../explain";
import { Rows, Settings, type ToolProps } from "../parts";
import { ReplyPractice } from "../reply-practice";

const STATUS = { new: "New", open: "In progress", done: "Resolved" };
const LEVEL_NAMES = ["Low", "Medium", "High"];
const CHANNELS: Record<Channel, string> = { PHONE: "Phone call", EMAIL: "Email", CHAT: "Chat" };
const LEVELS: Record<Level, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export function Tickets({ state }: ToolProps) {
  if (state.current && !state.showList) return <TicketRecord key={state.current} state={state} />;
  if (state.role === "calls") return state.shift?.ended ? <ShiftResult state={state} /> : <CallList />;
  return <Queue state={state} role={state.role as Role} />;
}

/* ---------- a shift: the queue ---------- */

function Queue({ state, role }: { state: State; role: Role }) {
  const isDone = (id: string) => state.tickets[id].status === "done";
  const tickets = ticketsFor(role).sort((a, b) => Number(isDone(a.id)) - Number(isDone(b.id)) || fixBy(a) - fixBy(b));
  const finished = tickets.every((ticket) => isDone(ticket.id));
  return (
    <div className="pad">
      <h2>{finished ? "Everything’s done" : "Your queue"}</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>What’s wrong</th>
              <th>From</th>
              <th>Priority</th>
              <th>State</th>
              <th>Time left</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td>{ticket.id}</td>
                <td>
                  <button
                    type="button"
                    className="link strong"
                    onClick={() => update((draft) => openTicket(draft, ticket.id))}
                  >
                    {ticket.title}
                  </button>
                </td>
                <td>{personById(ticket.reporter).name}</td>
                <td>
                  {ticket.priority} {PRIORITY[ticket.priority]}
                </td>
                <td>{STATUS[state.tickets[ticket.id].status]}</td>
                <td>{isDone(ticket.id) ? "" : duration(fixBy(ticket) - state.now)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {finished ? (
        <ShiftDone state={state} role={role} />
      ) : (
        <p className="soft note">Open a ticket to start. The one with the least time left is at the top.</p>
      )}
    </div>
  );
}

const NEXT_ROLE: Record<Role, [Role, string]> = {
  jordan: ["sam", "Work as Sam, second line"],
  sam: ["casey", "Work as Casey, third line"],
  casey: ["morgan", "Work as Morgan, the manager"],
  morgan: ["calls", "Try the practice calls"],
  calls: ["jordan", "Work as Jordan, first line"],
};

function ShiftDone({ state, role }: { state: State; role: Role }) {
  const all = Object.values(state.tickets);
  const clean = all.filter(wasClean).length;
  const [next, label] = NEXT_ROLE[role];
  return (
    <div className="box">
      <h3>You finished at {clock(state.now)}.</h3>
      <p>
        {all.length} people helped, {clean === all.length ? "all" : clean || "none"} without a slip.
      </p>
      <div className="bar">
        <button type="button" className="btn" onClick={() => setGame(newState(next))}>
          {label}
        </button>
        <button type="button" className="btn quiet" onClick={() => setGame(null)}>
          Back to the start
        </button>
      </div>
    </div>
  );
}

/* ---------- practice calls ---------- */

const fiveAtRandom = () =>
  PRACTICE_CALLS.map((call) => ({ id: call.id, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, 5)
    .map((call) => call.id);

const beginShift = () => {
  const ids = fiveAtRandom();
  update((draft) => startShift(draft, ids));
};

const beginCall = (id: string) =>
  update((draft) => {
    draft.shift = null;
    startCall(draft, id);
  });

const leaveCall = () => setGame(newState("calls"));

function CallList() {
  const { scores } = useSimulator();
  const solved = PRACTICE_CALLS.filter((call) => scores[call.id]).length;
  return (
    <div className="pad calls">
      <div className="calls-head">
        <div>
          <h2>Pick a call to start</h2>
          <p className="soft">
            {solved
              ? `${solved} of ${PRACTICE_CALLS.length} solved.`
              : "New to this? Take the first one. The guide helps you through."}
          </p>
        </div>
        <button type="button" className="btn quiet" onClick={beginShift}>
          Take five, without the guide
        </button>
      </div>
      {(Object.keys(LEVELS) as Level[]).map((level) => (
        <section key={level}>
          <h3>{LEVELS[level]}</h3>
          <ul className="choices">
            {PRACTICE_CALLS.filter((call) => call.level === level).map((call) => (
              <li key={call.id}>
                <button type="button" onClick={() => beginCall(call.id)}>
                  <b>{call.title}</b>
                  <span className="soft">
                    {CHANNELS[call.channel!]}
                    {scores[call.id] && (scores[call.id] === "clean" ? ", solved cleanly" : ", solved")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const COUNTS = ["No calls", "One call", "Two calls", "Three calls", "Four calls", "All five calls"];

function ShiftResult({ state }: ToolProps) {
  const { ids, results } = state.shift!;
  const clean = ids.filter((id) => results[id]).length;
  return (
    <div className="pad calls">
      <h2>{COUNTS[clean]} solved without a slip.</h2>
      <p className="soft">
        {clean === 5
          ? "You’d do well on a real desk."
          : "Try any of these again with the guide to see what you missed."}
      </p>
      <ul className="choices">
        {ids.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => beginCall(id)}>
              <b>{getTicket(id).title}</b>
              <span className="soft">{results[id] ? "Clean" : "Something to learn"}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="bar">
        <button type="button" className="btn" onClick={beginShift}>
          Another five
        </button>
        <button type="button" className="btn quiet" onClick={leaveCall}>
          All practice calls
        </button>
      </div>
    </div>
  );
}

/* ---------- one ticket ---------- */

function TicketRecord({ state }: ToolProps) {
  const ticket = currentTicket(state)!;
  const progress = progressOf(state)!;
  const done = progress.status === "done";
  const isCall = state.role === "calls";
  const canEscalate = isCall || state.role === "jordan";
  const toggle = (form: State["form"]) => () =>
    update((draft) => {
      draft.form = draft.form === form ? null : form;
      draft.notice = null;
    });

  return (
    <div className="pad">
      <button type="button" className="link" onClick={isCall ? leaveCall : () => update(showList)}>
        {!isCall ? "All tickets" : state.shift ? "Stop and see all calls" : "All practice calls"}
      </button>
      <h2>
        <Explain>{ticket.title}</Explain>
      </h2>

      <p className="soft">
        {[
          STATUS[progress.status],
          `${PRIORITY[ticket.priority]} priority`,
          `${personById(ticket.reporter).name}, ${personById(ticket.reporter).department}`,
        ].join(" · ")}
      </p>
      {!done && (
        <blockquote>
          <Explain>{ticket.words}</Explain>
        </blockquote>
      )}

      {progress.status === "new" && (
        <div className="bar">
          <button
            type="button"
            className="btn"
            onClick={() =>
              update((draft) => {
                take(draft);
                draft.tool = "phone";
                draft.notice = null;
              })
            }
          >
            Assign to me
          </button>
        </div>
      )}
      {progress.status === "open" && (
        <div className="bar">
          <button
            type="button"
            className="btn quiet"
            aria-expanded={state.form === "resolve"}
            onClick={toggle("resolve")}
          >
            Resolve
          </button>
          {canEscalate && (
            <button
              type="button"
              className="btn quiet"
              aria-expanded={state.form === "escalate"}
              onClick={toggle("escalate")}
            >
              Escalate
            </button>
          )}
        </div>
      )}
      {!done && state.form === "resolve" && <ResolveForm state={state} />}
      {!done && state.form === "escalate" && <EscalateForm state={state} />}
      {done && <Review state={state} />}

      {!done &&
        ticket.panels
          ?.filter((panel) => !panel.hiddenWhen || !holds(progress, panel.hiddenWhen))
          .map((panel) => (
            <section key={panel.name} className="box">
              <h3>{panel.name}</h3>
              {panel.intro && <p className="soft">{panel.intro}</p>}
              <Rows state={state} rows={panel.rows} />
              <Settings state={state} form={panel.form} name={`${ticket.id}:${panel.name}:`} />
            </section>
          ))}

      <details className="more">
        <summary>Ticket details</summary>
        <dl className="facts">
          <Fact label="Number">{ticket.id}</Fact>
          <Fact label="State">{STATUS[progress.status]}</Fact>
          <Fact label="Reported by">
            {personById(ticket.reporter).name}, {personById(ticket.reporter).department}
          </Fact>
          <Fact label="Assigned to">
            {progress.status === "new" ? "Nobody yet" : isCall ? "You" : TEAM[state.role as Role].name}
          </Fact>
          <Fact label="Impact">
            {LEVEL_NAMES[ticket.impact]}: {["one person", "a team", "many people"][ticket.impact]}
          </Fact>
          <Fact label="Urgency">
            {LEVEL_NAMES[ticket.urgency]}: {["can wait", "needed today", "needed now"][ticket.urgency]}
          </Fact>
          <Fact label="Priority">
            {ticket.priority} {PRIORITY[ticket.priority]}, from impact and urgency
          </Fact>
          {!isCall && <Fact label="Fix by">{clock(fixBy(ticket))}</Fact>}
        </dl>
        {progress.log.length > 0 && (
          <>
            <h3>Activity</h3>
            <ul className="events">
              {progress.log.toReversed().map((entry, index) => (
                <li key={index}>
                  <small>{clock(entry.at)}</small>
                  <p>{entry.text}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </details>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function ResolveForm({ state }: ToolProps) {
  const ticket = currentTicket(state)!;
  const [choice, setChoice] = useState<number | null>(null);
  const [error, setError] = useState("");
  return (
    <form
      className="box"
      onSubmit={(event) => {
        event.preventDefault();
        if (choice === null) return setError("Choose a message first.");
        const result = update((draft) => {
          resolve(draft, choice);
          const progress = progressOf(draft)!;
          return progress.status === "done" ? wasClean(progress) : null;
        });
        if (typeof result === "boolean" && state.role === "calls") recordScore(ticket.id, result);
      }}
    >
      <h3>What will you tell {firstName(ticket.reporter)}?</h3>
      {ticket.closings.map((closing, index) => (
        <label key={closing.text} className="tick">
          <input type="radio" name="closing" checked={choice === index} onChange={() => setChoice(index)} />
          <span>{closing.text}</span>
        </label>
      ))}
      <p className="error" role="alert">
        {error}
      </p>
      <button className="btn">Send and resolve</button>
    </form>
  );
}

function EscalateForm({ state }: ToolProps) {
  const { pins } = progressOf(state)!;
  return (
    <form
      className="box"
      onSubmit={(event) => {
        event.preventDefault();
        if (update(escalate)) updateLater("escalate", 1100, secondLineFixes);
      }}
    >
      <h3>Send to second line</h3>
      <p className="soft">
        {pins.length
          ? "These notes go with it:"
          : "You haven’t pinned any evidence yet, so second line will have nothing to go on."}
      </p>
      <ul className="bullets">
        {pins.map((fact) => (
          <li key={fact}>{FACTS[fact]}</li>
        ))}
      </ul>
      <button className="btn">Escalate</button>
    </form>
  );
}

function Review({ state }: ToolProps) {
  const ticket = currentTicket(state)!;
  const progress = progressOf(state)!;
  return (
    <div className="box review">
      <h3>{progress.lessons.length ? "Resolved, with a few lessons." : "Resolved, and done properly."}</h3>
      <p>
        <b>{firstName(ticket.reporter)} said:</b> {progress.reply}
      </p>
      <dl>
        <dt>What was wrong</dt>
        <dd>
          <Explain>{ticket.cause}</Explain>
        </dd>
        <dt>On the job</dt>
        <dd>
          <Explain>{ticket.advice}</Explain>
        </dd>
        <dt>The real tools</dt>
        <dd>{ticket.realTools}</dd>
        {progress.lessons.length > 0 && <dt>Next time</dt>}
        {progress.lessons.map((lesson) => (
          <dd key={lesson}>{lesson}</dd>
        ))}
      </dl>
      {ticket.writingPrompt && <ReplyPractice ticket={ticket.id} prompt={ticket.writingPrompt} />}
      <NextButtons state={state} />
    </div>
  );
}

function NextButtons({ state }: ToolProps) {
  if (state.shift) {
    const last = state.shift.index === state.shift.ids.length - 1;
    return (
      <div className="bar">
        <button type="button" className="btn" onClick={() => update(nextCall)}>
          {last ? "See how you did" : "Next call"}
        </button>
      </div>
    );
  }
  if (state.role === "calls") {
    const at = PRACTICE_CALLS.findIndex((call) => call.id === state.current);
    const next = PRACTICE_CALLS[(at + 1) % PRACTICE_CALLS.length];
    return (
      <div className="bar">
        <button type="button" className="btn" onClick={() => beginCall(next.id)}>
          Next call
        </button>
        <button type="button" className="btn quiet" onClick={() => beginCall(state.current!)}>
          Do it again
        </button>
        <button type="button" className="btn quiet" onClick={leaveCall}>
          All practice calls
        </button>
      </div>
    );
  }
  const next = nextTicket(state);
  return (
    <div className="bar">
      <button
        type="button"
        className="btn"
        onClick={() => update((draft) => (next ? openTicket(draft, next.id) : showList(draft)))}
      >
        {next ? "Next ticket" : "Finish your shift"}
      </button>
    </div>
  );
}
