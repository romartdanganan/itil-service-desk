"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { DEFAULT_DISPLAY, DISPLAY_KEY, SIZES, THEMES, applyDisplay, type Display } from "@/src/lib/display";

const listeners = new Set<() => void>();
let current: Display | null = null;

function read(): Display {
  if (current) return current;
  try {
    current = { ...DEFAULT_DISPLAY, ...JSON.parse(localStorage.getItem(DISPLAY_KEY) ?? "{}") };
  } catch {
    current = DEFAULT_DISPLAY;
  }
  return current!;
}

function save(change: Partial<Display>) {
  current = { ...read(), ...change };
  try {
    localStorage.setItem(DISPLAY_KEY, JSON.stringify(current));
  } catch {
    // Private windows can refuse storage, so there's nothing to keep.
  }
  applyDisplay(DISPLAY_KEY);
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** The Display button, and the panel of themes and reading options it opens. */
export function DisplayMenu() {
  const display = useSyncExternalStore(subscribe, read, () => DEFAULT_DISPLAY);
  const dialog = useRef<HTMLDialogElement>(null);

  // Follow the device if it switches between light and dark.
  useEffect(() => {
    const device = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyDisplay(DISPLAY_KEY);
    device.addEventListener("change", follow);
    return () => device.removeEventListener("change", follow);
  }, []);

  return (
    <>
      <button type="button" className="display-button" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="7.25" />
          <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5Z" />
        </svg>
        Display
      </button>
      <dialog
        ref={dialog}
        className="display-panel"
        aria-labelledby="display-title"
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      >
        <div className="display-body">
          <div className="display-head">
            <h2 id="display-title">Display</h2>
            <button type="button" onClick={() => dialog.current?.close()}>
              Done
            </button>
          </div>

          <fieldset>
            <legend>Theme</legend>
            {THEMES.map(({ id, name, about }) => (
              <label key={id} className="display-theme">
                <input type="radio" name="theme" checked={display.theme === id} onChange={() => save({ theme: id })} />
                <Swatch theme={id} />
                <span>
                  {name}
                  <small>{about}</small>
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="display-sizes">
            <legend>Text size</legend>
            {SIZES.map(({ id, name }) => (
              <label key={id}>
                <input type="radio" name="size" checked={display.size === id} onChange={() => save({ size: id })} />
                {name}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Reading</legend>
            <label className="display-option">
              <input
                type="checkbox"
                checked={display.readable}
                onChange={(event) => save({ readable: event.target.checked })}
              />
              <span>
                Easier-to-read font
                <small>Letters that are harder to mix up</small>
              </span>
            </label>
            <label className="display-option">
              <input
                type="checkbox"
                checked={display.still}
                onChange={(event) => save({ still: event.target.checked })}
              />
              <span>
                Less movement
                <small>The phone doesn’t shake when it rings</small>
              </span>
            </label>
          </fieldset>
        </div>
      </dialog>
    </>
  );
}

/** A tiny page in the theme's own colours. */
function Swatch({ theme }: { theme: Display["theme"] }) {
  const halves = theme === "device" ? ["light", "dusk"] : [theme];
  return (
    <span className="display-swatch" aria-hidden="true">
      {halves.map((half) => (
        <span key={half} data-theme={half}>
          Aa
        </span>
      ))}
    </span>
  );
}
