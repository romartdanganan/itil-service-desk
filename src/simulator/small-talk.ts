import { clock } from "./format";
import type { State, Ticket } from "./types";
import { currentTicket, personById } from "./world";

// What callers say when a question has nothing to do with their problem.
// Like the rest of the conversation it's written in advance, not AI: a short
// natural answer, then a nudge back to what they called about.

/** Small words that hold a question together. "What's" must never count as a match on its own. */
export const QUESTION_WORDS =
  /^(the|and|you|your|youre|yours|can|could|would|should|please|that|thats|this|these|those|what|whats|when|whens|where|wheres|which|who|whos|whose|why|whys|how|hows|does|did|have|has|had|are|was|for|with|its|it|is|do|to|of|on|in|me|my|im|ive|now|there|theres|just|any|hi|hello|been)$/;

/** Words that could be about any job on a service desk. Matched from the start of the word. */
const WORK_WORDS = new RegExp(
  "^(" +
    "error|messag|screen|display|happen|wrong|broke|problem|issue|trouble|fault|notic|begin|began|start|stop|finish|fail|spill|spilt|drop|touch|mov(e|ing)|big$|spare|borrow|restart|reboot|turn|" +
    "unplug|plug|power|cable|cord|wire|light|button|click|press|type|typing|open|clos|sign|log|password|account|e?mail|" +
    "inbox|link|internet|network|wi|vpn|server|computer|laptop|pc|machine|device|phone|mobile|hotspot|monitor|printer|" +
    "print|keyboard|mouse|dock|browser|apps?$|program|software|version|updat|upgrad|install|setting|system|website|" +
    "page|file|folder|drive|shar|sav|access|permission|group|owner|manager|colleague|teammate|coworker|everyone|" +
    "everybody|anyone|anybody|urgent|deadline|chang|connect|disconnect|online|offline|slow|speed|freez|froze|crash|" +
    "stuck|load|code|token|mfa|2fa|authenticat|battery|charg|hot$|heat|warm|fan$|loud|noise|sound|camera|video|" +
    "remote|database|backup|cop(y|i)|delet|lost|cloud|payroll|card|payment|lock|unlock|staff|fix|work|try|tried|test|" +
    "check|unavailable|den(y|ied)|expir|reset|domain|address|router|modem|switch|space|size|request|approv|spam|scam" +
    ")",
);

/** Words that don't show what a question is about, whichever way it goes. */
const NEUTRAL_WORDS = new RegExp(
  "^(" +
    "a|i|am|an|as|at|be|by|he|she|him|her|if|so|or|no|yes|we|us|he|they|them|their|our|but|not|from|out|up|down|off|" +
    "over|about|into|all|some|more|much|many|one|two|only|also|too|very|really|actually|exactly|other|else|again|" +
    "before|after|first|last|next|since|long|often|ever|still|yet|already|soon|late|latest|today|yesterday|tomorrow|" +
    "tonight|morning|afternoon|night|week|day|month|hour|minute|second|time|new|old|recent|recently|different|same|" +
    "having|same|ask|asked|asking|doing|hold|wait|moment|tell|say|said|see|seeing|look|looking|show|showing|know|think|thought|want|need|help|get|got|getting|go|going|" +
    "gone|come|came|make|made|let|use|using|used|put|take|give|ask|feel|mean|thing|anything|something|everything|" +
    "nothing|anywhere|somebody|someone|people|person|team|office|floor|desk|home|please|thanks|thank|sorry|okay|ok|" +
    "right|good|great|hey|well|describe|explain|detail|details|like|maybe|kind|sort|will|ill|been|being|were|seem|" +
    "able|unable|cant|wont|dont|doesnt|didnt|isnt|arent|havent|hasnt|couldnt" +
    ")$",
);

/** True when a question is about something this caller wouldn't expect IT to ask. */
export function isOffTopic(ticket: Ticket, typed: string): boolean {
  if (/\d\s*[-+x*/×÷]\s*\d+\W*$/.test(typed)) return true;
  const split = (text: string) =>
    text
      .toLowerCase()
      .replace(/[’']/g, "")
      .match(/[a-z0-9]+/g) ?? [];
  const stem = (word: string) => word.replace(/(ing|ed|es|s)$/, "");
  const fromTicket = new Set(
    split([ticket.title, ticket.words, ...ticket.lines.map((line) => line.text)].join(" ")).map(stem),
  );
  const telling = split(typed).filter(
    (word) => word.length > 1 && !NEUTRAL_WORDS.test(word) && !QUESTION_WORDS.test(word),
  );
  return telling.length > 0 && !telling.some((word) => WORK_WORDS.test(word) || fromTicket.has(stem(word)));
}

/** Gets back to the point, in the words of whoever is speaking. */
function backToWork(state: State, speaker: string, seed: number): string {
  const ticket = currentTicket(state)!;
  if (speaker !== ticket.reporter) return "What did you need from me?";
  if (state.tickets[ticket.id].flags.fixed) return "Was there anything else you needed from me?";
  const nudges = [`Can we sort ${ticket.about}?`, `Can we get back to ${ticket.about}?`];
  return nudges[seed % nudges.length];
}

/** Always the same reply to the same words, but not the same reply twice in a row. */
function seedFor(state: State, speaker: string, typed: string): number {
  const said = state.chats[`${state.current}:${speaker}`]?.length ?? 0;
  return typed.length + Math.floor(said / 2);
}

export function offTopicReply(state: State, speaker: string, typed: string): string {
  const seed = seedFor(state, speaker, typed);
  const openers = ["Um, not sure.", "I couldn’t tell you, sorry.", "Ha, that’s a new one.", "No idea, to be honest."];
  return `${openers[seed % openers.length]} ${backToWork(state, speaker, seed)}`;
}

/** Answers everyday chat, or returns null if the question should be looked at properly. */
export function smallTalk(state: State, speaker: string, typed: string): string | null {
  const ticket = currentTicket(state)!;
  const person = personById(speaker);
  const text = typed.toLowerCase().replace(/[’']/g, "").trim();
  const back = backToWork(state, speaker, seedFor(state, speaker, typed));
  const isReporter = speaker === ticket.reporter;
  const fixed = Boolean(state.tickets[ticket.id].flags.fixed);

  if (
    /\b(whats|what is|got|have|know|tell me|check) the (current )?time( is it| it is)?( now| please| there)*\W*$|\bwhat time is it( now| please| there| right)*\W*$|\bwhat time it is\W*$|^time\W*$/.test(
      text,
    )
  ) {
    return `It’s ${clock(state.now)} by my clock. ${back}`;
  }
  if (/\bwhat (day|date|year|month) is it\b|\b(whats|what is) (the|todays) (day|date|year)\b/.test(text)) {
    return `Today? I’ve lost track, it’s been that sort of morning. ${back}`;
  }
  if (
    /\b(are|r) (you|u) (an? |really |actually |even )*(ai|bot|robot|chatbot|human|real|person|computer|machine|chatgpt|claude|gemini)\b|\bis this (an? )?(ai|bot|recording)\b/.test(
      text,
    )
  ) {
    return `No AI here. I’m a practice caller, and my answers were written in advance. ${back}`;
  }
  if (
    /\bhow (are|r) (you|u|things)\b(?! (connect|getting|sign|log|try|open|us|print|plug))|\bhows (it going|your (day|morning|week))\b|\bhow is your (day|morning|week)\b|\b(you|u) (ok|okay|alright)\W*$/.test(
      text,
    )
  ) {
    return isReporter && !fixed ? `Been better, to be honest. ${back}` : `I’m good, thanks. ${back}`;
  }
  if (/\b(prove|verify|confirm)\b/.test(text)) return null;
  if (/\bwho (are you|is this|am i (speaking|talking))|\b(whats|what is) your( full| first| last)? name\b/.test(text)) {
    return `It’s ${person.name}, ${/^[A-Z]{2}/.test(person.job) ? person.job : person.job.toLowerCase()}. ${back}`;
  }
  if (/\b(whats|what is|give me) your (phone|mobile|cell|telephone) ?(number|no)\b/.test(text)) {
    return `This is the best way to reach me. ${back}`;
  }
  if (/\bwhere (are you\W*$|do you (work|live)|are you (from|based|sitting))/.test(text)) {
    return `I work in ${person.department}. ${back}`;
  }
  if (/\bwhat do you do( here| for work| for a living)?\W*$|\b(whats|what is) your job\W*$/.test(text)) {
    return `${person.job}, in ${person.department}. ${back}`;
  }
  if (/\bjoke\b|\bfunny\b/.test(text)) return `I’m not much good at jokes. ${back}`;
  if (/\b(weather|raining|sunny|snowing)\b/.test(text)) return `I haven’t looked outside all morning. ${back}`;
  if (/\b(idiot|stupid|dumb|shut up|hate you|fuck\w*|shit\w*|bitch|useless)\b/.test(text)) {
    return `There’s no need for that. ${back}`;
  }
  const personal =
    /\b(favou?rite|lucky|birthday|married|girlfriend|boyfriend)\b|\bwhat are you (doing|up to) (tonight|tomorrow|later|after)|\bhow old are you\b/;
  const leisure = /\b(kids|pets?|football|rugby|weekend|holiday|lunch|dinner|breakfast|coffee|pizza|movies?|music)\b/;
  if (personal.test(text) || (leisure.test(text) && isOffTopic(ticket, typed))) {
    return `Ha, ask me another time. ${back}`;
  }
  if (/^(hi|hello|hey|hiya|yo|good (morning|afternoon)|kia ora)( there| again)?( \w+)?\W*$/.test(text)) {
    return `Hi! ${back}`;
  }
  if (
    /^(hold on|hang on|wait|one (sec|second|moment|minute)|bear with me|just a|give me a (sec|second|moment|minute)|let me (check|look|see|have a look))\b[^?]*$/.test(
      text,
    )
  ) {
    return "No problem, I’ll wait.";
  }
  if (/^(bye|goodbye|see (you|ya)|have a (good|nice|great) (day|one))\b/.test(text)) {
    return isReporter && !fixed ? `Wait, don’t go yet. ${back}` : "Bye, and thank you!";
  }
  return null;
}

/** People on chat don't bother with capitals and full stops. */
export function inTheirVoice(ticket: Ticket, speaker: string, text: string): string {
  if (ticket.channel !== "CHAT" || speaker !== ticket.reporter) return text;
  return text.toLowerCase().replace(/[’']/g, "").replace(/\.$/, "");
}
