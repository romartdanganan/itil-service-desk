"use client";

import { useEffect } from "react";
import { live } from "../conditions";
import { markOnScreen, perform, progressOf, saveSettings, togglePin } from "../engine";
import { update } from "../store";
import type { Action, Live, Panel, Row, SettingsForm, State } from "../types";
import { FACTS } from "../world";
import { Explain } from "./explain";
import { Terminal } from "./tools/terminal";

// The pieces every tool is made of: facts you can pin, rows, settings and
// buttons. They draw whatever the ticket's data describes.

export type ToolProps = { state: State };

export function PinButton({ state, fact }: { state: State; fact?: string }) {
  const progress = progressOf(state);
  const usable = Boolean(fact && FACTS[fact] && progress && progress.status !== "done");
  const ticket = state.current;

  // Tell the guide this can be pinned from here, for as long as it can.
  useEffect(() => {
    if (!usable || !ticket) return;
    update((draft) => markOnScreen(draft, ticket, fact!, true));
    return () => void update((draft) => markOnScreen(draft, ticket, fact!, false));
  }, [usable, ticket, fact]);

  if (!usable) return null;
  const pinned = progress!.pins.includes(fact!);
  return (
    <button type="button" className="pin" aria-pressed={pinned} onClick={() => update((d) => togglePin(d, fact!))}>
      {pinned ? "Pinned" : "Pin this"}
    </button>
  );
}

export function Rows({ state, rows }: { state: State; rows?: Live<Row[]> }) {
  if (!rows) return null;
  const progress = progressOf(state);
  return (
    <dl className="rows">
      {live(rows, progress).map(([label, value, fact]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <Explain>{live(value, progress)}</Explain>
          </dd>
          <PinButton state={state} fact={fact} />
        </div>
      ))}
    </dl>
  );
}

export function Actions({ state, actions }: { state: State; actions?: Action[] }) {
  const progress = progressOf(state);
  if (!actions?.length || !progress || progress.status === "done") return null;
  return (
    <div className="actions">
      {actions.map((action) => {
        const done = Boolean(action.flag && progress.flags[action.flag]);
        return (
          <button
            key={action.label}
            type="button"
            className="btn quiet"
            disabled={done}
            onClick={() => update((draft) => perform(draft, action))}
          >
            {done && <span aria-label="Done: ">✓ </span>}
            {action.label}
          </button>
        );
      })}
    </div>
  );
}

export function Settings({ state, form, name }: { state: State; form?: SettingsForm; name: string }) {
  const progress = progressOf(state);
  if (!form || !progress || progress.status === "done") return null;
  return (
    <form
      className="settings"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const chosen = Object.fromEntries(form.fields.map((field) => [field.id, Number(data.get(field.id))]));
        update((draft) => saveSettings(draft, form, name, chosen));
      }}
    >
      {form.fields.map((field) => (
        <div key={field.id} className="field">
          <label htmlFor={`${name}${field.id}`}>
            {/^[A-Z_]+$/.test(field.label) ? (
              // A setting's raw name means little yet, so its meaning leads.
              <>
                {field.hint} <small className="raw">{field.label}</small>
              </>
            ) : (
              <>
                {field.label}
                {field.hint && <small> {field.hint}</small>}
              </>
            )}
          </label>
          <div className="field-value">
            <select id={`${name}${field.id}`} name={field.id} defaultValue={progress.values[name + field.id] ?? 0}>
              {field.options.map((option, index) => (
                <option key={option} value={index}>
                  {option}
                </option>
              ))}
            </select>
            <PinButton state={state} fact={field.fact} />
          </div>
        </div>
      ))}
      <button className="btn">{form.button ?? "Save"}</button>
    </form>
  );
}

export function TabbedPanel({ state, panel, name }: { state: State; panel: Panel; name: string }) {
  const index = Math.min(state.tab, panel.tabs.length - 1);
  const tab = panel.tabs[index];
  const key = `${state.current}:${name}:${index}:`;
  return (
    <>
      {panel.tabs.length > 1 && (
        <div className="tabs">
          {panel.tabs.map((item, position) => (
            <button
              key={item.title}
              type="button"
              aria-current={position === index}
              onClick={() =>
                update((draft) => {
                  draft.tab = position;
                  draft.notice = null;
                })
              }
            >
              {item.title}
            </button>
          ))}
        </div>
      )}
      <div className="panel-body">
        {tab.intro && <p className="soft">{live(tab.intro, progressOf(state))}</p>}
        {tab.terminal && <Terminal state={state} remote />}
        <Rows state={state} rows={tab.rows} />
        <Settings key={key} state={state} form={tab.form} name={key} />
        <Actions state={state} actions={tab.actions} />
      </div>
    </>
  );
}

/** A list on the left, and whatever you chose from it on the right. */
export function SideList({
  items,
  onChoose,
  children,
}: {
  items: { id: string; title: string; detail?: string; chosen: boolean }[];
  onChoose: (id: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="side">
      {children}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" aria-current={item.chosen} onClick={() => onChoose(item.id)}>
              <b>{item.title}</b>
              {item.detail && <small>{item.detail}</small>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OpenTicketFirst({ children }: { children: string }) {
  return (
    <div className="pad">
      <p className="soft">{children}</p>
    </div>
  );
}
