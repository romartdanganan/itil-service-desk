import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { getActiveUser } from "@/src/lib/session";
import { CATEGORY_LABELS } from "@/src/types/itil";
import { TRAINING_DIFFICULTY_LABELS, TRAINING_CHANNEL_LABELS } from "@/src/data/training-scenarios";
import { ChannelIcon } from "@/src/components/channel-icon";
import { startShift } from "@/src/actions/shift";

export const dynamic = "force-dynamic";

// The Training Simulator's home: every scenario ("call") available,
// with a per-scenario status once a user is picked. Deliberately its own
// top-level route (not folded into the main dashboard) — this is a
// practice tool, not part of the real ticket queue, and keeping them
// visually separate matters so nobody mistakes a training call for an
// actual incident.
export default async function TrainingHomePage() {
  const activeUser = await getActiveUser();
  if (!activeUser) {
    redirect("/login");
  }

  const [scenarios, attempts] = await Promise.all([
    prisma.trainingScenario.findMany({
      orderBy: [{ difficulty: "asc" }, { createdAt: "asc" }],
    }),
    // Ordered newest-first, then only the first attempt seen per scenario
    // is kept below — that's the user's most recent try, which is what
    // "have they resolved this yet" should reflect (see the
    // TrainingAttempt schema comment on why every attempt is kept instead
    // of just overwriting one row).
    prisma.trainingAttempt.findMany({
      where: { userId: activeUser.id },
      orderBy: { createdAt: "desc" },
      select: { scenarioId: true, wasCorrect: true },
    }),
  ]);

  const latestAttemptByScenario = new Map<string, { wasCorrect: boolean }>();
  for (const attempt of attempts) {
    if (!latestAttemptByScenario.has(attempt.scenarioId)) {
      latestAttemptByScenario.set(attempt.scenarioId, attempt);
    }
  }

  const resolvedCount = [...latestAttemptByScenario.values()].filter(
    (a) => a.wasCorrect,
  ).length;

  const difficulties = Object.keys(TRAINING_DIFFICULTY_LABELS) as (keyof typeof TRAINING_DIFFICULTY_LABELS)[];

  return (
    <div className="flex flex-1 justify-center bg-zinc-50 dark:bg-black">
      <main className="flex w-full max-w-4xl flex-col gap-10 px-5 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-5 border-b border-black/10 pb-8 dark:border-white/10">
          <h1 className="text-3xl text-black sm:text-[2.35rem] dark:text-zinc-50">Training</h1>
          <p className="max-w-[62ch] leading-relaxed text-zinc-600 dark:text-zinc-400">
            Practice reports come in by phone, email and chat, just like
            on a real desk. Read past the noise, pick your first
            diagnostic step, then see how it was actually resolved. Wrong
            answers teach as much as right ones: every choice explains why.
          </p>

          {/* Progress as a strip of ticket stubs, one per scenario. */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-black dark:text-zinc-50">
              {resolvedCount} of {scenarios.length} resolved
            </p>
            <div className="flex flex-wrap gap-1" role="img" aria-label={`${resolvedCount} of ${scenarios.length} scenarios resolved`}>
              {scenarios.map((scenario) => {
                const attempt = latestAttemptByScenario.get(scenario.id);
                const tone = attempt?.wasCorrect
                  ? "bg-emerald-600 dark:bg-emerald-400"
                  : attempt
                    ? "bg-amber-400 dark:bg-amber-500"
                    : "bg-zinc-200 dark:bg-zinc-800";
                return <span key={scenario.id} className={`h-5 w-3.5 rounded-[3px] ${tone}`} />;
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 rounded-xl bg-black p-6 text-zinc-50 sm:flex-row sm:items-center sm:justify-between dark:bg-zinc-900 dark:ring-1 dark:ring-white/10">
          <div className="max-w-[52ch]">
            <h2 className="text-xl font-bold">Work a full shift</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
              Five rounds back to back, a mix of calls, emails and chats.
              No retries once you answer, the same as a real shift.
            </p>
          </div>
          <form action={startShift} className="shrink-0">
            <button
              type="submit"
              className="rounded-md bg-[var(--p3-tint)] px-5 py-2.5 text-sm font-bold text-black transition-colors hover:bg-white dark:text-[#121b33]"
            >
              Start a shift
            </button>
          </form>
        </div>

        {difficulties.map((difficulty) => {
          const group = scenarios.filter((s) => s.difficulty === difficulty);
          if (group.length === 0) return null;
          return (
            <section key={difficulty} className="flex flex-col gap-3">
              <h2 className="text-lg font-bold text-black dark:text-zinc-50">
                {TRAINING_DIFFICULTY_LABELS[difficulty]}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {group.map((scenario) => {
                  const attempt = latestAttemptByScenario.get(scenario.id);
                  return (
                    <li key={scenario.id}>
                      <Link
                        href={`/training/${scenario.id}`}
                        className="flex h-full flex-col gap-2 rounded-lg border border-black/10 bg-white p-4 transition-colors hover:border-black/25 dark:border-white/10 dark:bg-zinc-900 dark:hover:border-white/25"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          <span className="flex items-center gap-1.5">
                            <ChannelIcon channel={scenario.channel} size={15} />
                            {TRAINING_CHANNEL_LABELS[scenario.channel]}
                            <span className="text-zinc-300 dark:text-zinc-600" aria-hidden="true">/</span>
                            {CATEGORY_LABELS[scenario.category]}
                          </span>
                          {attempt && (
                            <span
                              className={
                                attempt.wasCorrect
                                  ? "rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                  : "rounded-full bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                              }
                            >
                              {attempt.wasCorrect ? "Resolved" : "Try again"}
                            </span>
                          )}
                        </div>
                        <p className="font-semibold leading-snug text-black dark:text-zinc-50">
                          {scenario.title.replace(/^(Email|Chat): /, "")}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </main>
    </div>
  );
}
