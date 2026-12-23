"use client";

import { connect, connected } from "../../engine";
import { update, updateLater } from "../../store";
import { connectedMachine, currentTicket, panelsFor } from "../../world";
import { OpenTicketFirst, SideList, TabbedPanel, type ToolProps } from "../parts";

/** Devices and Cloud admin: choose something, see its settings. */
export function PanelList({ state, tool }: ToolProps & { tool: "devices" | "cloud" }) {
  const panels = panelsFor(state, tool);
  const chosen = state.panel?.tool === tool ? state.panel.index : -1;
  const panel = panels[chosen];
  return (
    <div className="columns">
      <SideList
        items={panels.map((item, index) => ({
          id: String(index),
          title: item.name,
          detail: item.subtitle,
          chosen: index === chosen,
        }))}
        onChoose={(id) =>
          update((draft) => {
            draft.panel = { tool, index: Number(id) };
            draft.tab = 0;
            draft.notice = null;
          })
        }
      />
      {panel ? (
        <div className="pad flat">
          <h2>{panel.name}</h2>
          <TabbedPanel state={state} panel={panel} name={`${tool}${chosen}`} />
        </div>
      ) : (
        <div className="pad soft">Choose one to see more.</div>
      )}
    </div>
  );
}

export function RemoteAccess({ state }: ToolProps) {
  const ticket = currentTicket(state);
  const machine = connectedMachine(state);
  if (!ticket) {
    return <OpenTicketFirst>Open a ticket first, so you know whose computer to connect to.</OpenTicketFirst>;
  }
  if (machine) {
    return (
      <div className="pad">
        <div className="remote-head">
          <p>
            <b>{machine.name}</b> <span className="soft">Connected. You’re using it from your desk.</span>
          </p>
          <button
            type="button"
            className="link"
            onClick={() =>
              update((draft) => {
                draft.machine = null;
                draft.notice = null;
              })
            }
          >
            Disconnect
          </button>
        </div>
        <div className="monitor">
          <TabbedPanel state={state} panel={machine} name={`remote${state.machine}`} />
        </div>
      </div>
    );
  }
  if (!ticket.remote?.length) {
    return (
      <OpenTicketFirst>
        There’s nothing to connect to for this one. Try another tool, or look at the guide.
      </OpenTicketFirst>
    );
  }
  return (
    <div className="pad">
      <h2>Connect to a computer</h2>
      <p className="soft">These are the ones that matter for this ticket.</p>
      <ul className="choices">
        {ticket.remote.map((item, index) => (
          <li key={item.name}>
            <button
              type="button"
              disabled={state.waiting !== null}
              onClick={() => {
                const ready = update((draft) => {
                  draft.notice = null;
                  return connect(draft, index);
                });
                if (ready) updateLater(`connect${index}`, 900, (draft) => connected(draft, index));
              }}
            >
              <span>
                <b>{item.name}</b> <span className="soft">{item.subtitle}</span>
              </span>
              <small>{state.waiting === `connect${index}` ? "Connecting..." : "Connect"}</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
