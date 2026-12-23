"use client";

import { useState } from "react";
import { chooseReport, confirmFixed, sendDetails } from "../alex";
import { REPORTS } from "../data/reports";
import { newState } from "../engine";
import { clock, duration } from "../format";
import { setGame, update } from "../store";
import type { State } from "../types";
import { PRIORITY } from "../world";

const startAgain = () => setGame(newState("alex"));

/** Alex's side: report a problem, and see how much the wording matters. */
export function AlexDesk({ state }: { state: State }) {
  const alex = state.alex!;
  return (
    <main className="alex">
      <div className="home">
        {alex.stage === "pick" && <PickProblem />}
        {alex.stage === "write" && <WriteReport state={state} />}
        {(alex.stage === "ask" || alex.stage === "test" || alex.stage === "done") && <Conversation state={state} />}
      </div>
    </main>
  );
}

function PickProblem() {
  return (
    <>
      <h1>You’re Alex, and something’s broken.</h1>
      <p className="lede">
        You’re not in IT. You manage a shop and want to get on with your day. What you tell IT decides how fast they can
        help.
      </p>
      <h2>What’s gone wrong?</h2>
      <ul className="choices">
        {REPORTS.map((report, index) => (
          <li key={report.id}>
            <button type="button" onClick={() => update((draft) => chooseReport(draft, index))}>
              <b>{report.title}</b>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Details({
  report,
  skip,
  chosen,
  onChange,
}: {
  report: number;
  skip: number[];
  chosen: number[];
  onChange: (chosen: number[]) => void;
}) {
  return REPORTS[report].details.map((detail, index) =>
    skip.includes(index) ? null : (
      <label key={detail.text} className="tick">
        <input
          type="checkbox"
          checked={chosen.includes(index)}
          onChange={() =>
            onChange(chosen.includes(index) ? chosen.filter((item) => item !== index) : [...chosen, index])
          }
        />
        <span>{detail.text}</span>
      </label>
    ),
  );
}

const WHO = ["Just me", "My team", "The whole company"];
const SOON = ["It can wait", "Today", "Right now"];

function WriteReport({ state }: { state: State }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [impact, setImpact] = useState(0);
  const [urgency, setUrgency] = useState(0);
  const [error, setError] = useState("");
  const report = REPORTS[state.alex!.report];
  return (
    <>
      <button type="button" className="link" onClick={startAgain}>
        Pick something else
      </button>
      <h1>{report.title}</h1>
      <p className="lede">{report.story}</p>
      <div className="monitor">
        <div className="panel-body">
          <div className="dialog">
            <b>{report.screen.title}</b>
            <p>{report.screen.message}</p>
          </div>
        </div>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!chosen.length) return setError("Tick at least one thing.");
          update((draft) => sendDetails(draft, chosen, { impact, urgency }));
        }}
      >
        <h2>What will you tell IT?</h2>
        <p className="soft">Tick what would help someone who can’t see your screen.</p>
        <Details report={state.alex!.report} skip={[]} chosen={chosen} onChange={setChosen} />
        <Choice id="impact" label="Who does it affect?" options={WHO} value={impact} onChange={setImpact} />
        <Choice id="urgency" label="How soon do you need it?" options={SOON} value={urgency} onChange={setUrgency} />
        <p className="error" role="alert">
          {error}
        </p>
        <button className="btn">Send to IT</button>
      </form>
    </>
  );
}

function Choice(props: {
  id: string;
  label: string;
  options: string[];
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="field">
      <label htmlFor={props.id}>{props.label}</label>
      <select id={props.id} value={props.value} onChange={(event) => props.onChange(Number(event.target.value))}>
        {props.options.map((option, index) => (
          <option key={option} value={index}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function Conversation({ state }: { state: State }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [error, setError] = useState("");
  const alex = state.alex!;
  const report = REPORTS[alex.report];
  const title =
    alex.stage === "done"
      ? `Fixed, ${duration(state.now - 540)} after you reported it.`
      : alex.stage === "test"
        ? "IT think they’ve fixed it."
        : "Jordan needs to know more.";
  return (
    <>
      <h1>{title}</h1>
      <div className="alex-log">
        {alex.log.map((entry, index) => (
          <div key={index} className={entry.from === "me" ? "message mine" : "message"}>
            <b>
              {entry.from === "me" ? "You" : entry.from}
              <small>{clock(entry.at)}</small>
            </b>
            <span>{entry.text}</span>
          </div>
        ))}
      </div>
      {alex.stage === "ask" && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!chosen.length) return setError("Tick at least one thing.");
            update((draft) => sendDetails(draft, chosen));
            setChosen([]);
            setError("");
          }}
        >
          <h2>Reply to Jordan</h2>
          <p className="soft">Tick what answers the question.</p>
          <Details report={alex.report} skip={alex.told} chosen={chosen} onChange={setChosen} />
          <p className="error" role="alert">
            {error}
          </p>
          <button className="btn">Send</button>
        </form>
      )}
      {alex.stage === "test" && (
        <>
          <h2>Is it working?</h2>
          <p className="soft">A ticket isn’t finished until the person who reported it says so.</p>
          <button type="button" className="btn" onClick={() => update(confirmFixed)}>
            {report.test}
          </button>
        </>
      )}
      {alex.stage === "done" && <WhatYouLearned state={state} />}
    </>
  );
}

function WhatYouLearned({ state }: { state: State }) {
  const alex = state.alex!;
  const { why } = REPORTS[alex.report];
  const actual = PRIORITY[alex.actual!];
  const waited = alex.questions * 40;
  return (
    <div className="box review">
      <h3>What you learned</h3>
      <dl>
        <dt>Your report</dt>
        <dd>
          {alex.questions
            ? `Jordan had to come back to you ${alex.questions > 1 ? `${alex.questions} times` : "once"}, and you were out on the shop floor. That added ${duration(waited)}.`
            : "You told Jordan everything the first time, so there was no waiting on questions."}
        </dd>
        {alex.sharedPassword && (
          <>
            <dt>Your password</dt>
            <dd>
              You put your password in the ticket. Never send it to anyone, including IT. They don’t need it, and
              everyone who opens the ticket can read it.
            </dd>
          </>
        )}
        <dt>How urgent it was</dt>
        <dd>
          {alex.asked! < alex.actual!
            ? `You asked for ${PRIORITY[alex.asked!].toLowerCase()} priority. Jordan changed it to ${actual.toLowerCase()}, because ${why}.`
            : `${actual} priority: ${why}.`}
        </dd>
        <dt>On the job</dt>
        <dd>
          A good report says what you were using, what it said, when it started and what it’s stopping you from doing.
          When you’re on the desk, those are the first four things to ask.
        </dd>
      </dl>
      <div className="bar">
        <button type="button" className="btn" onClick={() => setGame(newState("jordan"))}>
          Now fix tickets as Jordan
        </button>
        <button type="button" className="btn quiet" onClick={startAgain}>
          Report something else
        </button>
      </div>
    </div>
  );
}
