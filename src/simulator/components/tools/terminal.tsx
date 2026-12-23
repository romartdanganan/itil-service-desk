"use client";

import { useEffect, useRef, useState } from "react";
import { typeCommand } from "../../engine";
import { update } from "../../store";
import type { State } from "../../types";
import { TEAM, connectedMachine, suggestedCommands } from "../../world";
import { PinButton } from "../parts";

export function Terminal({ state, remote = false }: { state: State; remote?: boolean }) {
  const [text, setText] = useState("");
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const entries = remote ? state.remoteTerminal : state.terminal;
  const own = state.role === "alex" ? "" : TEAM[state.role].computer;
  const prompt = remote ? (connectedMachine(state)?.prompt ?? ">") : `C:\\Users\\${state.role}>`;

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [entries.length]);

  return (
    <div className="terminal">
      <div className="terminal-screen" ref={screen}>
        <div role="log">
          {entries.map((entry, index) => (
            <div key={index}>
              <pre>
                <span>{prompt}</span> <b>{entry.command}</b>
                {entry.output && `\n${entry.output}`}
              </pre>
              {entry.explanation && <p className="terminal-note">{entry.explanation}</p>}
              {index === entries.length - 1 && <PinButton state={state} fact={entry.fact} />}
            </div>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update((draft) => typeCommand(draft, text, remote));
            setText("");
          }}
        >
          <label htmlFor="command">{prompt}</label>
          <input
            id="command"
            ref={input}
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={`Type a command on ${remote ? (connectedMachine(state)?.computer ?? "it") : own}`}
          />
          <button className="run">Run</button>
        </form>
      </div>
      <div className="terminal-help">
        <p>Commands to try. Press one to type it, then Run.</p>
        {suggestedCommands(state, remote).map((command) => (
          <button
            key={command.example}
            type="button"
            onClick={() => {
              setText(command.example);
              input.current?.focus({ preventScroll: true });
            }}
          >
            <code>{command.example}</code>
            <small>{command.description}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
