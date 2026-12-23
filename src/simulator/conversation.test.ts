import { describe, expect, it } from "vitest";
import { availableLines, understand } from "./conversation";
import { openTicket as open } from "./test-helpers";
import { TICKETS, firstName } from "./world";

const reply = (id: string, typed: string, speaker?: string) => {
  const ticket = TICKETS.find((item) => item.id === id)!;
  return understand(open(ticket), speaker ?? ticket.reporter, typed);
};
const answer = (id: string, typed: string) => {
  const found = reply(id, typed);
  return "text" in found ? found.text : TICKETS.find((item) => item.id === id)!.lines[found.line].answer;
};

const OFF_TOPIC = [
  "whats the time",
  "What’s the time?",
  "what time is it?",
  "do you know what time it is",
  "how are you?",
  "what's the weather like",
  "what's for lunch?",
  "what are you having for dinner",
  "tell me a joke",
  "are you an AI?",
  "who are you?",
  "where do you live?",
  "when is your birthday?",
  "what's your favourite colour?",
  "what's your favourite website?",
  "do you like pizza",
  "what's the capital of France?",
  "who won the rugby?",
  "what's 2 + 2?",
  "do you have any pets",
  "asdfghjkl",
];

describe("typed questions", () => {
  it.each(TICKETS.map((ticket) => [ticket.id, ticket] as const))(
    "%s gives no clue to an off-topic question",
    (_, ticket) => {
      for (const person of [ticket.reporter, ...(ticket.contacts ?? [])]) {
        for (const typed of OFF_TOPIC) {
          const found = understand(open(ticket), person, typed);
          expect(found, `${firstName(person)}: ${typed}`).toHaveProperty("text");
          expect(
            "text" in found &&
              /staff|^It’s \d{5}|noticed it|still the same|Only me|few of us|Not that I can/.test(found.text),
            typed,
          ).toBe(false);
        }
      }
    },
  );

  it.each(TICKETS.map((ticket) => [ticket.id, ticket] as const))(
    "%s understands its own questions when typed",
    (_, ticket) => {
      const state = open(ticket);
      for (const person of [ticket.reporter, ...(ticket.contacts ?? [])]) {
        for (const line of availableLines(ticket, state.tickets[ticket.id], person)) {
          expect(understand(state, person, line.text), line.text).toEqual({ line: line.index });
        }
      }
    },
  );

  it("answers like a person, then gets back to the problem", () => {
    expect(answer("INC000008", "whats the time")).toMatch(/^It’s 9:\d\d am by my clock\. Can we .+ my password\?$/);
    expect(answer("INC000008", "who are you")).toMatch(/^It’s Harper Nguyen, HR adviser\./);
    expect(reply("INC000008", "whats your staff number")).toEqual({ line: 0 });
    expect(reply("INC000008", "can you verify who you are?")).toEqual({ line: 0 });
  });

  it("still answers ordinary support questions", () => {
    expect(answer("INC000008", "when did it start")).toBe("I noticed it this morning.");
    expect(answer("INC000008", "what's the error message")).toMatch(/we’ve sent you a link/);
    expect(answer("INC000003", "have you got a spare")).toMatch(/spare desktop/);
    expect(answer("CALL-12", "when did it start")).toMatch(/Two days ago/);
    expect(answer("CALL-03", "is it just you")).toMatch(/A few of us/);
    expect(answer("CALL-16", "is it working now")).toBe("no, its still the same, im afraid");
  });

  it("isn't thrown by an off-topic word in a real question", () => {
    expect(reply("CALL-02", "what time is your report due?")).toEqual({ line: 1 });
    expect(reply("CALL-08", "how hot does it get?")).toEqual({ line: 1 });
  });
});
