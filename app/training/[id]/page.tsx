import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { getActiveUser } from "@/src/lib/session";
import { submitTrainingAnswer } from "@/src/actions/training";
import { TrainingCall } from "@/src/components/training-call";
import { WrittenResponseStep } from "@/src/components/written-response-step";

export const dynamic = "force-dynamic";

export default async function TrainingScenarioPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ answered?: string; attempt?: string }>;
}) {
  const { id } = await params;
  const { answered, attempt: attemptId } = await searchParams;

  const [scenario, activeUser] = await Promise.all([
    prisma.trainingScenario.findUnique({
      where: { id },
      include: { choices: { orderBy: { order: "asc" } } },
    }),
    getActiveUser(),
  ]);

  if (!scenario) {
    notFound();
  }
  if (!activeUser) {
    redirect("/login");
  }

  const priorAttempts = await prisma.trainingAttempt.count({
    where: { userId: activeUser.id, scenarioId: scenario.id },
  });

  // Once a choice has been submitted, `answered` holds its id — look it
  // up among this scenario's own choices (not a fresh DB query) so we
  // can't accidentally reveal a choice belonging to a different scenario.
  const answeredChoice = answered
    ? scenario.choices.find((choice) => choice.id === answered)
    : undefined;

  // The written step only shows once the multiple-choice question has
  // been answered, the scenario actually has one, and the attempt in the
  // URL is real and owned by whoever's signed in (a stale/tampered
  // attempt id just makes this step not render, not crash).
  const writtenAttempt =
    answeredChoice && scenario.writtenPrompt && attemptId
      ? await prisma.trainingAttempt.findUnique({
          where: { id: attemptId },
          include: { writtenResponse: true },
        })
      : null;
  const showWrittenStep = writtenAttempt && writtenAttempt.userId === activeUser.id;

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-2xl flex-col gap-6 py-16 px-6">
        <Link href="/training" className="text-sm text-zinc-500 underline dark:text-zinc-400">
          ← Back to training
        </Link>

        <TrainingCall
          scenario={scenario}
          answeredChoice={answeredChoice}
          formAction={submitTrainingAnswer}
          hiddenFields={{ scenarioId: scenario.id }}
          metaBadge={priorAttempts > 0 ? `Attempt #${priorAttempts + 1}` : undefined}
        />

        {showWrittenStep && scenario.writtenPrompt && (
          <WrittenResponseStep
            channel={scenario.channel}
            writtenPrompt={scenario.writtenPrompt}
            attemptId={writtenAttempt.id}
            response={writtenAttempt.writtenResponse ?? undefined}
          />
        )}

        {answeredChoice && (
          <div className="flex gap-3">
            <Link
              href={`/training/${scenario.id}`}
              className="rounded-md border border-black/10 bg-white px-4 py-1.5 text-sm font-medium transition-colors hover:border-black/25 dark:bg-zinc-900 dark:hover:border-white/25 dark:border-white/10"
            >
              Try again
            </Link>
            <Link
              href="/training"
              className="rounded-md bg-foreground px-4 py-1.5 text-sm font-semibold text-background transition-colors hover:bg-zinc-700 dark:hover:bg-zinc-300"
            >
              Next call
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
