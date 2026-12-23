"use client";

import { clock } from "../../format";
import { update } from "../../store";
import type { State, System } from "../../types";
import { TEAM, plannedWorkFor, systemsFor } from "../../world";
import { Explain } from "../explain";
import { Actions, PinButton, type ToolProps } from "../parts";

export function Monitoring({ state }: ToolProps) {
  const show = (tab: State["monitoringTab"]) => () =>
    update((draft) => {
      draft.monitoringTab = tab;
      draft.notice = null;
    });
  return (
    <div className="pad">
      <div className="tabs">
        <button type="button" aria-current={state.monitoringTab === "systems"} onClick={show("systems")}>
          Systems
        </button>
        <button type="button" aria-current={state.monitoringTab === "planned"} onClick={show("planned")}>
          Planned work
        </button>
      </div>
      {state.monitoringTab === "planned" ? <PlannedWork state={state} /> : <Systems state={state} />}
    </div>
  );
}

function Systems({ state }: ToolProps) {
  return (
    <>
      <div className="systems">
        {systemsFor(state).map((system) => (
          <SystemRow key={system.id} state={state} system={system} />
        ))}
      </div>
      <p className="soft note">
        Each strip is the last 12 hours. Red means it was failing. Choose a system to see more.
      </p>
    </>
  );
}

function SystemRow({ state, system }: { state: State; system: System }) {
  const open = state.system === system.id;
  const restoredAt = state.restored[system.id];
  const failing = Boolean(system.problem) && !restoredAt;
  // On Jordan's shift payroll is someone else's job, and the other way round.
  const someoneElse =
    failing && system.ownedBy && system.ownedBy !== state.role && state.role !== "morgan"
      ? `. ${TEAM[system.ownedBy].job} is on it`
      : "";
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() =>
          update((draft) => {
            draft.system = open ? null : system.id;
            draft.notice = null;
          })
        }
      >
        <span>
          <b>{system.name}</b>
          <small className={failing ? "hot" : undefined}>
            {failing ? `${system.problem}${someoneElse}` : "Healthy"}
          </small>
        </span>
        <span className="history" aria-hidden="true">
          {[...system.history, failing ? "0" : "1"].map((hour, index) => (
            <i key={index} className={hour === "0" ? "failing" : undefined} />
          ))}
        </span>
      </button>
      {open && (
        <section className="system">
          <p className="soft">
            {system.host}. <Explain>{`${system.description}.`}</Explain>
          </p>
          <ul className="events">
            {restoredAt && (
              <li>
                <small>{clock(restoredAt)}</small>
                <p>Working normally again</p>
              </li>
            )}
            {system.events.map(([when, what], index) => (
              <li key={when + what}>
                <small>{when}</small>
                <p>
                  <Explain>{what}</Explain>
                </p>
                {index === 0 && <PinButton state={state} fact={system.fact} />}
              </li>
            ))}
          </ul>
          {!restoredAt && (!system.actionsIn || system.actionsIn === state.current) && (
            <Actions state={state} actions={system.actions} />
          )}
        </section>
      )}
    </>
  );
}

function PlannedWork({ state }: ToolProps) {
  return (
    <ul className="events">
      {plannedWorkFor(state).map((work) => (
        <li key={work.when + work.what}>
          <small>{work.when}</small>
          <p>
            <b>
              <Explain>{work.what}</Explain>
            </b>
            <br />
            <Explain>{work.outcome}</Explain>
          </p>
          <PinButton state={state} fact={work.fact} />
        </li>
      ))}
    </ul>
  );
}
