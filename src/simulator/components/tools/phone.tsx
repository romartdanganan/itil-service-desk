"use client";

import { useEffect, useRef, useState } from "react";
import { availableLines } from "../../conversation";
import { chatKey, helloBack, progressOf, say, sayHello } from "../../engine";
import { update, updateLater } from "../../store";
import type { State } from "../../types";
import { currentTicket, firstName, personById } from "../../world";
import { Explain } from "../explain";
import { OpenTicketFirst, PinButton, SideList, type ToolProps } from "../parts";

function speak(state: State, person: string, typed: string, line?: number) {
  const reply = update((draft) => {
    draft.notice = null;
    return say(draft, person, typed, line);
  });
  if (reply) updateLater("talk", 850, reply);
}

export function Phone({ state }: ToolProps) {
  const [text, setText] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const ticket = currentTicket(state);
  const progress = progressOf(state);
  const person = state.contact ?? ticket?.reporter ?? "";
  const messages = state.chats[chatKey(state, person)] ?? [];
  const waiting = state.waiting === "talk";

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
    // On a phone the whole page scrolls, so bring the newest message into view.
    if (messages.length && window.innerWidth <= 900) {
      list.current?.lastElementChild?.scrollIntoView({ block: "center" });
    }
  }, [messages.length, waiting, person]);

  if (!ticket || !progress) {
    return <OpenTicketFirst>Open a ticket first, then you can talk to the person who reported it.</OpenTicketFirst>;
  }

  const contacts = [ticket.reporter, ...(ticket.contacts ?? [])];
  const isReporter = person === ticket.reporter;
  const introduced = !isReporter || progress.flags.met;
  const asked = new Set(messages.map((message) => message.line));
  // Lines that only just became possible matter most, so they go first.
  const suggestions = availableLines(ticket, progress, person)
    .filter((line) => !asked.has(line.index))
    .sort((a, b) => Number(Boolean(b.after)) - Number(Boolean(a.after)))
    .slice(0, 5);

  return (
    <div className={contacts.length > 1 ? "columns talk" : "talk"}>
      {contacts.length > 1 && (
        <SideList
          items={contacts.map((id) => ({
            id,
            title: personById(id).name,
            detail: personById(id).job,
            chosen: id === person,
          }))}
          onChoose={(id) =>
            update((draft) => {
              draft.contact = id;
            })
          }
        />
      )}
      <div className="chat">
        <p className="chat-head">
          <b>{personById(person).name}</b> <span className="soft">{personById(person).job}</span>
        </p>
        <div className="messages" ref={list} role="log">
          {isReporter && !ticket.rings && state.role !== "calls" && (
            <div className="message">
              <b>{firstName(person)}</b>
              <span>
                <Explain>{ticket.words}</Explain>
              </span>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={message.from === "me" ? "message mine" : "message"}>
              <b>{message.from === "me" ? "You" : firstName(message.from)}</b>
              <span>{message.from === "me" ? message.text : <Explain>{message.text}</Explain>}</span>
              <PinButton state={state} fact={message.fact} />
            </div>
          ))}
          {waiting && (
            <div className="message soft">
              <b>{firstName(person)}</b>
              <span>{ticket.channel === "PHONE" || ticket.rings ? "Thinking..." : "Typing..."}</span>
            </div>
          )}
        </div>
        {progress.status === "done" ? null : !introduced ? (
          <div className="say">
            <button
              type="button"
              className="btn"
              onClick={() => {
                update(sayHello);
                updateLater("talk", 800, helloBack);
              }}
            >
              Say hello
            </button>
          </div>
        ) : (
          <div className="say">
            {suggestions.length > 0 && <p className="soft">Ask something, or type your own.</p>}
            {suggestions.map((line) => (
              <button
                key={line.index}
                type="button"
                className="suggestion"
                disabled={waiting}
                onClick={() => speak(state, person, "", line.index)}
              >
                {line.text}
              </button>
            ))}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!text.trim() || waiting) return;
                speak(state, person, text.trim());
                setText("");
              }}
            >
              <label htmlFor="message" className="hidden-label">
                Your message
              </label>
              <input
                id="message"
                type="text"
                autoComplete="off"
                placeholder={`Type to ${firstName(person)}`}
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
              <button className="btn quiet">Send</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
