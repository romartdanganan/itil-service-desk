"use client";

import Link from "next/link";
import { useActionState } from "react";
import { gradeReply } from "@/src/actions/simulator";

/** Optional: write the reply yourself, and have AI mark it. */
export function ReplyPractice({ ticket, prompt }: { ticket: string; prompt: string }) {
  const [result, submit, pending] = useActionState(gradeReply.bind(null, ticket), undefined);
  return (
    <details className="writing">
      <summary>Practise writing it yourself</summary>
      <form action={submit}>
        <label htmlFor="reply">{prompt}</label>
        <textarea id="reply" name="reply" rows={4} maxLength={2000} required defaultValue={result?.reply} />
        <button className="btn quiet" disabled={pending}>
          {pending ? "Reading it..." : "Mark my reply"}
        </button>
      </form>
      <div role="status">
        {result?.problem === "signed-out" && (
          <p>
            AI marking needs an account, so it isn’t overused.{" "}
            <Link href="/login">Sign in with one click</Link>, then come back. Your place is kept.
          </p>
        )}
        {result?.problem === "unavailable" && (
          <p>
            AI marking isn’t available right now. Check it yourself: is it short, free of IT words, and clear about what
            happens next?
          </p>
        )}
        {result?.grade && (
          <dl>
            <dt>Score</dt>
            <dd>{result.grade.score} out of 5</dd>
            <dt>What worked</dt>
            <dd>{result.grade.strengths}</dd>
            <dt>Try this next time</dt>
            <dd>{result.grade.improvements}</dd>
            <dt>A strong answer</dt>
            <dd>{result.grade.exemplarAnswer}</dd>
          </dl>
        )}
      </div>
    </details>
  );
}
