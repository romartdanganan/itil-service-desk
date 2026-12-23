"use client";

import { useState } from "react";
import { live } from "../../conditions";
import {
  addToGroup,
  checkIdentity,
  groupNames,
  isInGroup,
  progressOf,
  removeFromGroup,
  saveRecoveryEmail,
} from "../../engine";
import { update } from "../../store";
import type { State } from "../../types";
import { GROUPS, currentTicket, groupsOf, peopleFor, personById } from "../../world";
import { Explain } from "../explain";
import { Actions, PinButton, SideList, type ToolProps } from "../parts";

export function Directory({ state }: ToolProps) {
  const [search, setSearch] = useState("");
  if (state.group) return <GroupPage state={state} name={state.group} />;
  const people = peopleFor(currentTicket(state));
  const matches = Object.entries(people).filter(([, person]) =>
    `${person.name} ${person.department}`.toLowerCase().includes(search.toLowerCase()),
  );
  // Whoever you're helping comes first.
  const reporter = currentTicket(state)?.reporter;
  matches.sort(([a], [b]) => Number(b === reporter) - Number(a === reporter));
  return (
    <div className="columns">
      <SideList
        items={matches.map(([id, person]) => ({
          id,
          title: person.name,
          detail: person.department,
          chosen: id === state.person,
        }))}
        onChoose={(id) =>
          update((draft) => {
            draft.person = id;
            draft.identityResult = null;
            draft.notice = null;
          })
        }
      >
        <label htmlFor="find" className="hidden-label">
          Find someone
        </label>
        <input
          id="find"
          type="text"
          autoComplete="off"
          placeholder="Find someone"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {!matches.length && <p className="soft">Nobody by that name.</p>}
      </SideList>
      {state.person && people[state.person] ? (
        <Account key={state.person} state={state} id={state.person} />
      ) : (
        <div className="pad soft">Choose someone to see their account.</div>
      )}
    </div>
  );
}

function Account({ state, id }: { state: State; id: string }) {
  const person = personById(id);
  const ticket = currentTicket(state);
  const progress = progressOf(state);
  const details = ticket?.accountDetails?.[id] ?? [];
  const has = (label: string) => details.some(([name]) => name.startsWith(label));
  const verified = progress?.flags.verified && id === ticket?.reporter;
  const groups = groupsOf(state, id);
  const access = ticket?.groupAccess;
  const missing = access?.fact && access.person === id && !groups.includes(access.group);

  return (
    <div className="pad">
      <h2>{person.name}</h2>
      <p className="soft">
        {person.job}, {person.department}
      </p>
      <dl className="facts">
        {!has("Account") && <Detail label="Account">On, not locked</Detail>}
        {details.map(([label, value, fact]) => (
          <Detail key={label} label={label}>
            {live(value, progress)} <PinButton state={state} fact={fact} />
          </Detail>
        ))}
        <Detail label="Password">
          {person.password} {person.service && state.role === "sam" && <PinButton state={state} fact="rotated" />}
        </Detail>
        {!person.service && (
          <>
            <Detail label="Staff number">
              {verified ? `${person.staffNumber}, checked` : "Hidden. Use the identity check"}
            </Detail>
            {!has("Two") && <Detail label="Two-step sign-in (MFA)">On</Detail>}
          </>
        )}
      </dl>

      {!person.service && <IdentityCheck state={state} id={id} />}
      {ticket?.recovery?.person === id && <RecoveryEmail state={state} id={id} />}
      <Actions state={state} actions={ticket?.accountActions?.[id]} />

      <h3>Groups</h3>
      <p className="soft">What this account can open. Press one to see it.</p>
      <ul className="groups">
        {groups.map((name) => (
          <li key={name}>
            {GROUPS[name] ? (
              <button type="button" className="link" onClick={() => update((draft) => void (draft.group = name))}>
                {name}
              </button>
            ) : (
              name
            )}
            {state.addedGroups.includes(`${id}:${name}`) && (
              <button
                type="button"
                className="link soft"
                aria-label={`Remove from ${name}`}
                onClick={() => update((draft) => removeFromGroup(draft, id, name))}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {missing && (
        <p className="observation">
          {access.group} isn’t in this list. <PinButton state={state} fact={access.fact} />
        </p>
      )}
      {!person.service && <AddToGroup state={state} id={id} />}
    </div>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function IdentityCheck({ state, id }: { state: State; id: string }) {
  const [typed, setTyped] = useState("");
  const result = state.identityResult?.person === id ? state.identityResult.text : "";
  return (
    <form
      className="inline-form"
      onSubmit={(event) => {
        event.preventDefault();
        update((draft) => {
          draft.notice = null;
          checkIdentity(draft, id, typed);
        });
      }}
    >
      <label htmlFor="identity">Identity check</label>
      <div>
        <input
          id="identity"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Staff number they gave you"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        <button className="btn quiet">Check</button>
      </div>
      <p role="status">{result}</p>
    </form>
  );
}

function RecoveryEmail({ state, id }: { state: State; id: string }) {
  const recovery = currentTicket(state)!.recovery!;
  const corrected = progressOf(state)?.flags.mail;
  const [typed, setTyped] = useState(corrected ? recovery.correct : (personById(id).email ?? ""));
  return (
    <form
      className="inline-form"
      onSubmit={(event) => {
        event.preventDefault();
        update((draft) => saveRecoveryEmail(draft, id, typed));
      }}
    >
      <label htmlFor="recovery">
        Recovery email <small>Where password reset links are sent</small>
      </label>
      <div>
        <input
          id="recovery"
          type="text"
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        <button className="btn quiet">Save</button>
      </div>
      {!corrected && <PinButton state={state} fact={recovery.fact} />}
    </form>
  );
}

function AddToGroup({ state, id }: { state: State; id: string }) {
  const options = groupNames.filter((name) => !isInGroup(state, id, name));
  return (
    <details className="more">
      <summary>Add to a group</summary>
      <form
        className="inline-form"
        onSubmit={(event) => {
          event.preventDefault();
          const group = String(new FormData(event.currentTarget).get("group"));
          update((draft) => addToGroup(draft, id, group));
        }}
      >
        <label htmlFor="add-group" className="hidden-label">
          Group
        </label>
        <div>
          <select id="add-group" name="group">
            {options.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <button className="btn quiet">Add</button>
        </div>
      </form>
    </details>
  );
}

function GroupPage({ state, name }: { state: State; name: string }) {
  const group = GROUPS[name];
  const people = peopleFor(currentTicket(state));
  const members = Object.keys(people).filter((id) => isInGroup(state, id, name));
  return (
    <div className="pad">
      <button type="button" className="link" onClick={() => update((draft) => void (draft.group = null))}>
        Back to people
      </button>
      <h2>{name}</h2>
      <p>{group.description}.</p>
      <dl className="facts">
        <Detail label="Owner, who approves access">{personById(group.owner).name}</Detail>
        <Detail label="Members you know">{members.map((id) => people[id].name).join(", ") || "Nobody here"}</Detail>
      </dl>
      {group.recentChange && (
        <>
          <h3>Recent changes</h3>
          <p className="observation">
            <Explain>{`${group.recentChange}.`}</Explain>
            <PinButton state={state} fact={group.fact} />
          </p>
        </>
      )}
    </div>
  );
}
