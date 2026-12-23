"use server";

import { getActiveUser } from "@/src/lib/session";
import { gradeWrittenAnswer, type WrittenGrade } from "@/src/lib/grade-written-answer";
import { TICKETS } from "@/src/simulator/world";

export type ReplyResult =
  | { reply: string; grade?: WrittenGrade; problem?: "signed-out" | "unavailable" }
  | undefined;

const MAX_LENGTH = 2000;

/**
 * Marks the reply someone wrote after a practice call. Only signed-in
 * visitors can use it (demo sign-in is one click), because every call
 * spends some of the free Gemini allowance. The facts come from the
 * ticket on the server, never from the browser.
 */
export async function gradeReply(
  ticketId: string,
  _previous: ReplyResult,
  formData: FormData,
): Promise<ReplyResult> {
  const reply = String(formData.get("reply") ?? "").trim().slice(0, MAX_LENGTH);
  const ticket = TICKETS.find((item) => item.id === ticketId);
  if (!reply || !ticket?.writingPrompt) return { reply, problem: "unavailable" };
  if (!(await getActiveUser())) return { reply, problem: "signed-out" };

  try {
    const grade = await gradeWrittenAnswer(
      {
        title: ticket.title,
        category: "IT support",
        channel: ticket.channel ?? "PHONE",
        correctChoiceText: ticket.steps.map((step) => step.title).join(", then "),
        correctChoiceExplanation: ticket.advice,
        resolutionSteps: ticket.cause,
        writtenPrompt: ticket.writingPrompt,
      },
      reply,
    );
    return { reply, grade };
  } catch (error) {
    console.error("Marking a practice reply failed", error);
    return { reply, problem: "unavailable" };
  }
}
