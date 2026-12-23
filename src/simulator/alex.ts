import { REPORTS } from "./data/reports";
import type { State } from "./types";

// Alex isn't in IT. This side shows how much a good report speeds things up.

/** Impact and urgency (0 to 2 each) to a priority from 1 to 4. */
export const priorityOf = (impact: number, urgency: number) =>
  [
    [4, 4, 3],
    [4, 3, 2],
    [3, 2, 1],
  ][impact][urgency];

export function chooseReport(state: State, report: number) {
  Object.assign(state.alex!, { stage: "write", report });
}

export function sendDetails(state: State, details: number[], priority?: { impact: number; urgency: number }) {
  const alex = state.alex!;
  const report = REPORTS[alex.report];
  alex.told.push(...details);
  const says = details.map((index) =>
    report.details[index].helps < 0 ? "My password is (hidden)" : report.details[index].text,
  );
  if (details.some((index) => report.details[index].helps < 0)) alex.sharedPassword = true;
  alex.log.push({ from: "me", text: `${[...(priority ? [report.title] : []), ...says].join(". ")}.`, at: state.now });
  if (priority) {
    alex.asked = priorityOf(priority.impact, priority.urgency);
    alex.actual = priorityOf(report.impact, report.urgency);
  }
  // The first look takes 12 minutes. Every question after that finds Alex away from the desk.
  state.now += priority ? 12 : 40;
  const useful = alex.told.filter((index) => report.details[index].helps > 0).length;
  if (useful >= 3) {
    state.now += 8;
    alex.log.push({ from: "Jordan", text: report.fixed, at: state.now });
    alex.stage = "test";
  } else {
    alex.questions += 1;
    alex.log.push({ from: "Jordan", text: report.followUp, at: state.now });
    alex.stage = "ask";
  }
}

export function confirmFixed(state: State) {
  state.now += 3;
  state.alex!.log.push({ from: "me", text: "It’s working. Thank you!", at: state.now });
  state.alex!.stage = "done";
}
