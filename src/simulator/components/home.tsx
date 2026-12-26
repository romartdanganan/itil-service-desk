"use client";

import Link from "next/link";
import { DisplayMenu } from "@/src/components/display-menu";
import { PRACTICE_CALLS } from "../data/practice-calls";
import { newState } from "../engine";
import { clock } from "../format";
import { resumeGame, setGame, useSimulator } from "../store";
import type { Role, State } from "../types";
import { TEAM, ticketsFor } from "../world";

const PEOPLE: { role: Role | "alex"; about: string }[] = [
  { role: "jordan", about: "First line. Hear about every problem first." },
  { role: "sam", about: "Second line. Get onto the servers and fix what first line can’t." },
  { role: "casey", about: "Third line. Find out why it keeps happening, and stop it." },
  { role: "morgan", about: "The manager. Decide who does what, and what’s safe to change." },
  { role: "alex", about: "Not in IT. Report a problem, and see what it’s like to wait." },
];

const nameOf = (role: State["role"]) =>
  role === "calls" ? "Practice calls" : role === "alex" ? "Alex Rivera" : TEAM[role].name;

export function Home() {
  const { scores, paused } = useSimulator();
  const solved = PRACTICE_CALLS.filter((call) => scores[call.id]).length;
  return (
    <main className="home">
      <div className="home-top">
        <a href="https://romart-danganan.vercel.app/#projects" className="back">
          ← Romart’s projects
        </a>
        <DisplayMenu />
      </div>
      <h1>Sit down at an IT analyst’s computer.</h1>
      <p className="lede">
        The phone rings, tickets come in, and the tools are in front of you. Find out what’s wrong and fix it. A guide
        tells you what each tool is for, and what to do next.
      </p>

      {paused && (
        <>
          <h2>Carry on</h2>
          <ul className="people">
            <li>
              <button type="button" onClick={resumeGame}>
                <b>{nameOf(paused.role)}</b>
                <span>Pick up where you left off.</span>
                <small>{clock(paused.now)}</small>
              </button>
            </li>
          </ul>
        </>
      )}

      <h2>Start with one call</h2>
      <ul className="people">
        <li>
          <button type="button" onClick={() => setGame(newState("calls"))}>
            <b>Practice calls</b>
            <span>
              {PRACTICE_CALLS.length} short problems by phone, email and chat. Pick any, or take five in a row.
            </span>
            <small>{solved ? `${solved} of ${PRACTICE_CALLS.length} solved` : "New to IT? Start here"}</small>
          </button>
        </li>
      </ul>

      <h2>Or work a whole shift as someone</h2>
      <ul className="people">
        {PEOPLE.map(({ role, about }) => (
          <li key={role}>
            <button type="button" onClick={() => setGame(newState(role))}>
              <b>{nameOf(role)}</b>
              <span>{about}</span>
              <small>{role === "alex" ? "Two problems" : `${ticketsFor(role).length} tickets`}</small>
            </button>
          </li>
        ))}
      </ul>
      <p className="soft">Nothing here is real, so you can’t break anything.</p>

      <h2>Or run a whole service desk</h2>
      <p className="soft">
        The <Link href="/queue">full ticket system</Link> has incidents, requests, problems, changes, a knowledge base
        and reports, with nobody guiding you.
      </p>
    </main>
  );
}
