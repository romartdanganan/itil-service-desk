"use client";

import { useEffect, useRef } from "react";
import { DisplayMenu } from "@/src/components/display-menu";
import { answer, callerExplains, currentStep, openTool } from "../engine";
import { clock } from "../format";
import { setGame, update, updateLater, useSimulator } from "../store";
import type { State } from "../types";
import { TEAM, TOOLS, getTicket, personById } from "../world";
import { AlexDesk } from "./alex-desk";
import { Guide } from "./guide";
import { Home } from "./home";
import { ToolIcon } from "./icons";
import type { ToolProps } from "./parts";
import { Directory } from "./tools/directory";
import { KnowledgeBase } from "./tools/knowledge";
import { Monitoring } from "./tools/monitoring";
import { PanelList, RemoteAccess } from "./tools/panels";
import { Phone } from "./tools/phone";
import { Terminal } from "./tools/terminal";
import { Tickets } from "./tools/tickets";
import "../simulator.css";

export function Simulator() {
  const { game } = useSimulator();
  if (!game) {
    return (
      <div className="sim">
        <Home />
      </div>
    );
  }
  return (
    <div className="sim">
      <div className="desktop">
        <TopBar state={game} />
        {game.role === "alex" ? <AlexDesk state={game} /> : <Desk state={game} />}
      </div>
    </div>
  );
}

function TopBar({ state }: ToolProps) {
  const who =
    state.role === "alex"
      ? "Alex Rivera, store manager"
      : `${TEAM[state.role].name}, ${TEAM[state.role].job.toLowerCase()}`;
  return (
    <header>
      {state.role !== "alex" && (
        <a href="#open-tool" className="skip">
          Skip to the open tool
        </a>
      )}
      <b>Service desk</b>
      <span className="clock">
        {clock(state.now)}
        {state.lastStep > 0 && <small key={state.now}> +{state.lastStep} min</small>}
      </span>
      <span className="soft who">{who}</span>
      <DisplayMenu />
      <button type="button" className="link" onClick={() => setGame(null)}>
        {state.role === "calls" ? "Leave" : "Switch person"}
      </button>
    </header>
  );
}

function Desk({ state }: ToolProps) {
  const page = useRef<HTMLDivElement>(null);
  const tool = TOOLS.find((item) => item.id === state.tool)!;
  const place = [state.tool, state.current, state.showList, state.person, state.group, state.tab].join();
  const choosingCall = state.role === "calls" && state.tool === "tickets" && !state.current;
  const finished = state.current && state.tickets[state.current]?.status === "done";

  // Start at the top whenever a different page opens inside the tool.
  useEffect(() => {
    page.current?.scrollTo({ top: 0 });
  }, [place, finished]);

  return (
    <>
      <ToolBar state={state} />
      <main id="open-tool" tabIndex={-1}>
        <div className="tool-head">
          <h1>{choosingCall ? "Practice calls" : tool.name}</h1>
          {!choosingCall && (
            <p className="soft">
              <span>{tool.about}</span> <span>{tool.like}</span>
            </p>
          )}
        </div>
        <div aria-live="polite">
          {state.notice && (
            <div className="notice">
              <p>
                <b>{state.notice.from}</b> {state.notice.text}
              </p>
              <button type="button" className="link" onClick={() => update((draft) => void (draft.notice = null))}>
                Close
              </button>
            </div>
          )}
        </div>
        <div className="tool" ref={page}>
          <OpenTool state={state} />
        </div>
      </main>
      <aside aria-label="Guide">
        <Guide state={state} />
      </aside>
      {state.ringing && <Incoming id={state.ringing} />}
    </>
  );
}

function OpenTool({ state }: ToolProps) {
  switch (state.tool) {
    case "tickets":
      return <Tickets state={state} />;
    case "phone":
      return <Phone state={state} />;
    case "directory":
      return <Directory state={state} />;
    case "monitoring":
      return <Monitoring state={state} />;
    case "devices":
    case "cloud":
      return <PanelList state={state} tool={state.tool} />;
    case "remote":
      return <RemoteAccess state={state} />;
    case "terminal":
      return <Terminal state={state} />;
    case "knowledge":
      return <KnowledgeBase state={state} />;
  }
}

function ToolBar({ state }: ToolProps) {
  const bar = useRef<HTMLElement>(null);
  const step = currentStep(state);
  const suggested = step && !state.shift && state.openHint === `${state.current}:${step.index}` ? step.tool : null;

  // On a phone the tools scroll sideways, so keep the open one in view.
  useEffect(() => {
    const open = bar.current?.querySelector<HTMLElement>("[aria-current=page]");
    if (open && bar.current)
      bar.current.scrollLeft = open.offsetLeft - (bar.current.clientWidth - open.offsetWidth) / 2;
  }, [state.tool]);

  return (
    <nav aria-label="Tools" ref={bar}>
      {TOOLS.map((tool) => (
        <button
          key={tool.id}
          type="button"
          aria-current={tool.id === state.tool ? "page" : undefined}
          className={tool.id === suggested ? "suggested" : undefined}
          onClick={() => {
            update((draft) => openTool(draft, tool.id));
            if (window.innerWidth <= 900) document.querySelector(".tool-head")?.scrollIntoView();
          }}
        >
          <ToolIcon tool={tool.id} />
          <span>{tool.name}</span>
        </button>
      ))}
    </nav>
  );
}

function pickUp() {
  if (update((draft: State) => answer(draft))) updateLater("talk", 900, callerExplains);
}

function Incoming({ id }: { id: string }) {
  const ticket = getTicket(id);
  const channel = ticket.channel ?? "PHONE";
  const verb = { PHONE: "is calling", EMAIL: "sent an email", CHAT: "sent you a message" }[channel];
  return (
    <div className="incoming" role="alertdialog" aria-labelledby="incoming-name">
      <ToolIcon tool="phone" />
      <p id="incoming-name">
        <b>{personById(ticket.reporter).name}</b> {verb}
      </p>
      <button type="button" className="btn" onClick={pickUp} autoFocus>
        {channel === "PHONE" ? "Answer" : "Open"}
      </button>
    </div>
  );
}
