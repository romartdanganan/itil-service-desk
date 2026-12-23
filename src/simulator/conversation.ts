import { holds } from "./conditions";
import { QUESTION_WORDS, inTheirVoice, isOffTopic, offTopicReply, smallTalk } from "./small-talk";
import type { Line, State, Ticket, TicketState } from "./types";
import { currentTicket, personById } from "./world";

// Works out what someone meant when they type a question instead of
// picking a suggestion. No AI: it compares words with the lines the
// ticket has, then falls back to answers that suit any caller. Questions
// that aren't about the problem are answered in small-talk.ts.

function keywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[’']/g, "")
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 1 && !QUESTION_WORDS.test(word))
      .map((word) => word.replace(/(ing|ed|es|s)$/, "")),
  );
}

export type NumberedLine = Line & { index: number };

/** What the player could say to this person right now. */
export function availableLines(ticket: Ticket, progress: TicketState, speaker: string): NumberedLine[] {
  return ticket.lines
    .map((line, index) => ({ ...line, index }))
    .filter((line) => (line.speaker ?? ticket.reporter) === speaker)
    .filter((line) => !line.after || holds(progress, line.after));
}

export type Reply = { line: number } | { text: string };

export function understand(state: State, speaker: string, typed: string): Reply {
  const reply = findReply(state, speaker, typed);
  return "text" in reply ? { text: inTheirVoice(currentTicket(state)!, speaker, reply.text) } : reply;
}

function findReply(state: State, speaker: string, typed: string): Reply {
  const ticket = currentTicket(state)!;
  const progress = state.tickets[ticket.id];
  const words = keywords(typed);
  const scored = availableLines(ticket, progress, speaker).map((line) => {
    const shared = [...keywords(line.text)].filter((word) => words.has(word)).length;
    const unused = line.flag && !progress.flags[line.flag] ? 0.4 : 0;
    return { ...line, shared, score: shared * 2 + (line.matches.test(typed) ? 1.5 : 0) + unused };
  });
  type Scored = (typeof scored)[number];
  const best = (test: (line: Scored) => boolean): Reply | null => {
    const found = scored.filter(test).sort((a, b) => b.score - a.score)[0];
    return found ? { line: found.index } : null;
  };
  // A line that teaches a lesson needs a clearer match, so nobody trips into it.
  const fits = (line: Scored) => line.score >= 1.5 && (!line.lesson || line.shared > 1);

  if (/pass ?word is|(tell|give|what).{0,12}your password/i.test(typed)) {
    return { text: "I’m not supposed to tell anyone my password, am I?" };
  }
  const chat = smallTalk(state, speaker, typed);
  if (chat) return { text: chat };
  if (/\b(staff|id|employee) ?(number|no|id)\b|\byour (id|number)\b|prove|identity|who you are|(verify|confirm) you/i.test(typed)) {
    return best((l) => /staff number/i.test(l.text)) ?? { text: `It’s ${personById(speaker).staffNumber}.` };
  }
  const clear = best((l) => fits(l) && l.shared > 1);
  if (clear) return clear;
  if (isOffTopic(ticket, typed)) return { text: offTopicReply(state, speaker, typed) };

  const asksIfWorking =
    /work(ing|s)?\b|fixed|better|arrive|did (it|that)|try (it|again|now)|any luck|all good/i.test(typed) &&
    !/when|last|other|else/i.test(typed);
  if (asksIfWorking && speaker === ticket.reporter) {
    return (
      best((l) => l.flag === "tested") ??
      best((l) => Boolean(l.after) && l.matches.test(typed)) ?? {
        text: progress.flags.fixed ? "Yes, it’s working. Thank you!" : "No, it’s still the same, I’m afraid.",
      }
    );
  }
  if (/\b(restart|reboot|turn(ed)? it off|off and on)/i.test(typed)) {
    return (
      best((l) => /restart|unplug|off and on/i.test(l.text) && fits(l)) ?? {
        text: "I’ve tried that already. It didn’t help.",
      }
    );
  }
  if (/when|how long|since|start(ed)?\b/i.test(typed)) {
    return (
      best((l) => !l.lesson && /when did/i.test(l.text)) ??
      best((l) => !l.lesson && /when|since|start/i.test(l.text) && l.matches.test(typed)) ?? {
        text: "I noticed it this morning.",
      }
    );
  }
  if (/just you|only you|anyone|anybody|everyone|other people|else|colleague|team/i.test(typed)) {
    return (
      best((l) => !l.lesson && /anyone|else|other|teammate|only|everyone/i.test(l.text)) ?? {
        text: ticket.impact > 0 ? "A few of us have it, I think." : "Only me, as far as I know.",
      }
    );
  }
  if (/chang|different|new|update|recent/i.test(typed)) {
    return (
      best((l) => !l.lesson && /chang|update|before|wrong/i.test(l.text)) ?? { text: "Not that I can think of." }
    );
  }
  const good = best(fits);
  if (good) return good;

  if (/error|message|say|see|happen|wrong|broken|problem|describe|more|explain/i.test(typed)) {
    return { text: "Just what I told you at the start. Is there something I should look at?" };
  }
  if (/locked/i.test(typed)) {
    const locked = /lock/i.test(ticket.title + ticket.words);
    return { text: locked ? "Yes, completely locked out." : "I don’t think so." };
  }
  if (/urgent|deadline|by when|need it|soon/i.test(typed)) return { text: "As soon as you can, please." };
  if (/^(thanks|thank you|great|ok|okay|no problem|sorry)\b/i.test(typed.trim())) {
    return { text: "Thank you. I’m still here if you need me." };
  }
  return {
    text: "Sorry, I don’t follow. You could ask what I’m seeing, when it started, or if anyone else has it.",
  };
}
