"use client";

import { useEffect, useState } from "react";
import { GLOSSARY } from "../data/glossary";

const TERMS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);

// "log" is a diary, but "log in" isn't, and "escalate" has several endings.
const pattern = (term: string) => {
  if (term === "escalate") return "escalat(?:e|ed|es|ing)";
  if (term === "log") return "logs?(?! (?:in|into|on|out|off)\\b)";
  return `${term}s?`;
};
const FINDER = new RegExp(`(?<![\\w.@/_-])(${TERMS.map(pattern).join("|")})(?![\\w@/_-])`, "gi");

function termFor(match: string): string | undefined {
  const text = match.toLowerCase();
  return (
    TERMS.find((term) => term.toLowerCase() === text) ??
    TERMS.find((term) => `${term.toLowerCase()}s` === text) ??
    (text.startsWith("escalat") ? "escalate" : undefined)
  );
}

function Term({ term, children }: { term: string; children: string }) {
  const [at, setAt] = useState<{ left: number; top: number; width: number } | null>(null);

  useEffect(() => {
    if (!at) return;
    const close = () => setAt(null);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("scroll", close, true);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [at]);

  return (
    <>
      <button
        type="button"
        className="term-word"
        aria-expanded={at !== null}
        onBlur={() => setAt(null)}
        onClick={(event) => {
          if (at) return setAt(null);
          const box = event.currentTarget.getBoundingClientRect();
          const width = Math.min(320, window.innerWidth - 32);
          const left = Math.max(16, Math.min(box.left, window.innerWidth - width - 16));
          setAt({ left, top: box.bottom + 8, width });
        }}
      >
        {children}
      </button>
      {at && (
        <span role="status" className="term-meaning" style={at}>
          <b>{GLOSSARY[term].term}</b> {GLOSSARY[term].meaning}
        </span>
      )}
    </>
  );
}

/** Shows text with the first use of each IT word as something you can tap. */
export function Explain({ children }: { children: string }) {
  const parts: React.ReactNode[] = [];
  const used = new Set<string>();
  let from = 0;
  for (const match of children.matchAll(FINDER)) {
    const term = termFor(match[0]);
    if (!term || used.has(term)) continue;
    used.add(term);
    parts.push(
      children.slice(from, match.index),
      <Term key={match.index} term={term}>
        {match[0]}
      </Term>,
    );
    from = match.index + match[0].length;
  }
  parts.push(children.slice(from));
  return <>{parts}</>;
}
