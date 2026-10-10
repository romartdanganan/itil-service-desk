import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { getActiveUser } from "@/src/lib/session";
import { quickDemoLogin } from "@/src/actions/auth";
import { DEMO_PASSWORD } from "@/src/lib/demo-accounts";
import { LoginForm } from "@/src/components/login-form";
import { ROLE_LABELS } from "@/src/types/itil";
import { Role } from "@/app/generated/prisma/client";

export const dynamic = "force-dynamic";

// Fixed display order for the demo personas — CUSTOMER first (the role
// most visitors will want to try first), then up the support tiers, then
// MANAGER. Prisma has no built-in way to sort by an arbitrary enum order,
// so this is just sorted in JS after the fetch.
const DEMO_ROLE_ORDER: Role[] = [
  Role.CUSTOMER,
  Role.AGENT_L1,
  Role.AGENT_L2,
  Role.AGENT_L3,
  Role.MANAGER,
];

// What each demo role's stub shows on the role picker, and a one-line
// "what you'll do" so a visitor knows which role to pick.
const ROLE_STUB: Record<Role, { code: string; tone: string; does: string }> = {
  [Role.CUSTOMER]: { code: "You", tone: "kb", does: "Report a problem and watch IT work on it." },
  [Role.AGENT_L1]: { code: "L1", tone: "p3", does: "Take new tickets from the front-line queue." },
  [Role.AGENT_L2]: { code: "L2", tone: "p2", does: "Pick up technical issues escalated from L1." },
  [Role.AGENT_L3]: { code: "L3", tone: "p1", does: "Handle the hardest, specialist escalations." },
  [Role.MANAGER]: { code: "Mgr", tone: "p4", does: "Watch SLAs, approve changes and read reports." },
};

export default async function LoginPage() {
  const activeUser = await getActiveUser();
  if (activeUser) {
    redirect("/");
  }

  const demoAccounts = await prisma.user.findMany({ where: { isDemoAccount: true } });
  demoAccounts.sort(
    (a, b) => DEMO_ROLE_ORDER.indexOf(a.role) - DEMO_ROLE_ORDER.indexOf(b.role),
  );

  return (
    <div className="flex flex-1 justify-center bg-zinc-50 dark:bg-black">
      <main className="grid w-full max-w-5xl gap-12 px-5 py-12 sm:px-6 md:grid-cols-[1.1fr_1fr] md:gap-16 md:py-20">
        <section className="flex flex-col gap-6">
          <h1 className="text-4xl text-black sm:text-5xl dark:text-zinc-50">
            Practice IT support on a working service desk.
          </h1>
          <p className="max-w-[46ch] text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Log incidents, work a tiered queue against real SLA clocks,
            escalate what you can&apos;t fix, and take graded practice calls.
            Built on the ITIL processes real IT teams use.
          </p>
          <p className="rounded-r-md border-l-[3px] border-blue-800 bg-blue-50 px-4 py-3 text-sm leading-relaxed text-blue-900 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100">
            New to IT support? Start with{" "}
            <Link href="/training" className="font-semibold underline">
              Training
            </Link>{" "}
            for graded practice calls. Or sign in as{" "}
            <strong>Alex Rivera</strong> to report a problem, then switch to{" "}
            <strong>Jordan Lee</strong> and fix that same ticket yourself.
          </p>
        </section>

        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <div>
              <h2 className="text-lg font-bold text-black dark:text-zinc-50">Pick a role to try</h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                One click, no account needed. Anything you create stays
                private to your browser.
              </p>
            </div>
            <ul className="flex flex-col gap-2.5">
              {demoAccounts.map((account) => {
                const role = ROLE_STUB[account.role];
                return (
                  <li key={account.id}>
                    <form action={quickDemoLogin}>
                      <input type="hidden" name="email" value={account.email} />
                      <input type="hidden" name="password" value={DEMO_PASSWORD} />
                      <button
                        type="submit"
                        className="ticket ticket-compact w-full cursor-pointer text-left"
                        data-tone={role.tone}
                        style={{ gridTemplateColumns: "4.5rem 1fr" }}
                      >
                        <span className="ticket-stub justify-center">
                          <span className="ticket-code" style={{ marginTop: 0 }} data-long={role.code.length > 3 ? "" : undefined}>
                            {role.code}
                          </span>
                        </span>
                        <span className="ticket-body flex flex-col">
                          <span className="font-semibold text-black dark:text-zinc-50">
                            {account.name}
                            <span className="ml-2 text-sm font-normal text-zinc-500 dark:text-zinc-400">
                              {ROLE_LABELS[account.role]}
                            </span>
                          </span>
                          <span className="text-sm text-zinc-600 dark:text-zinc-400">{role.does}</span>
                        </span>
                      </button>
                    </form>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col gap-4 border-t border-black/10 pt-6 dark:border-white/10">
            <div>
              <h2 className="text-lg font-bold text-black dark:text-zinc-50">Or sign in with email</h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Demo accounts all use the password <code className="font-semibold">{DEMO_PASSWORD}</code>.{" "}
                <Link href="/signup" className="font-medium text-[var(--link)] underline">
                  Create a customer account
                </Link>
              </p>
            </div>
            <LoginForm />
          </div>
        </section>
      </main>
    </div>
  );
}
