import Link from "next/link";
import { prisma } from "@/src/lib/prisma";
import { getActiveUser } from "@/src/lib/session";
import { DisplayMenu } from "@/src/components/display-menu";
import { logout } from "@/src/actions/auth";
import { ROLE_LABELS, isAgentRole } from "@/src/types/itil";
import { Role } from "@/app/generated/prisma/client";

const NAV_LINK_CLASS =
  "rounded-md px-2 py-1 text-sm font-medium text-zinc-600 transition-colors hover:bg-black/5 hover:text-black dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50";

// The header and menu around the full ticket system (everything except the
// simulator on the home page). It's `async`: layouts and pages are allowed to be async
// functions in the App Router, and `await`-ing here is what lets us read
// the request's session cookie before the HTML is built, on every
// request.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const activeUser = await getActiveUser();
  const unreadCount = activeUser
    ? await prisma.notification.count({ where: { recipientId: activeUser.id, read: false } })
    : 0;

  // Rendered twice below (once as the horizontal desktop row, once
  // stacked in the mobile dropdown), so the link list lives here once
  // rather than being written out twice and risking the two copies
  // drifting apart. The mobile/desktop split itself is plain CSS (a
  // hidden checkbox + peer-checked, see the header markup below), no
  // client JavaScript needed for a menu toggle, same as the rest of this
  // app's forms-over-fetch approach.
  const navLinks = (
    <>
      <Link href="/incidents" className={NAV_LINK_CLASS}>
        Search
      </Link>
      {activeUser && (
        <Link href="/requests" className={NAV_LINK_CLASS}>
          Requests
        </Link>
      )}
      {activeUser && isAgentRole(activeUser.role) && (
        <Link href="/problems" className={NAV_LINK_CLASS}>
          Problems
        </Link>
      )}
      {activeUser && isAgentRole(activeUser.role) && (
        <Link href="/changes" className={NAV_LINK_CLASS}>
          Changes
        </Link>
      )}
      {activeUser && isAgentRole(activeUser.role) && (
        <Link href="/knowledge-base" className={NAV_LINK_CLASS}>
          Knowledge Base
        </Link>
      )}
      {activeUser && activeUser.role === Role.MANAGER && (
        <Link href="/reports" className={NAV_LINK_CLASS}>
          Reports
        </Link>
      )}
      <Link href="/training" className={NAV_LINK_CLASS}>
        Quick quiz
      </Link>
      {activeUser && (
        <Link href="/inbox" className={`flex items-center gap-1.5 ${NAV_LINK_CLASS}`}>
          Inbox
          {unreadCount > 0 && (
            <span className="rounded-full bg-red-600 px-1.5 text-xs font-semibold tabular-nums text-white">
              {unreadCount}
            </span>
          )}
        </Link>
      )}
    </>
  );

  const accountBlock = activeUser ? (
    <>
      <span className="flex flex-col text-right leading-tight">
        <span className="text-sm font-semibold text-black dark:text-zinc-50">{activeUser.name}</span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">{ROLE_LABELS[activeUser.role]}</span>
      </span>
      <form action={logout}>
        <button type="submit" className={NAV_LINK_CLASS}>
          Sign out
        </button>
      </form>
    </>
  ) : (
    <Link
      href="/login"
      className="rounded-md bg-foreground px-4 py-1.5 text-sm font-semibold text-background transition-colors hover:bg-zinc-700 dark:hover:bg-zinc-300"
    >
      Sign in
    </Link>
  );

  return (
    <>
        <header className="sticky top-0 z-20 border-b border-black/10 bg-[var(--background)]/90 backdrop-blur dark:border-white/10">
          {/* Hidden checkbox driving the mobile menu, pure CSS (no
              client component / JavaScript needed): the label below
              toggles it, and peer-checked below shows the stacked menu.
              Sits outside both flex rows so it's a shared ancestor's
              child of everything that reacts to it. */}
          <input type="checkbox" id="nav-toggle" className="peer sr-only lg:hidden" />

          <div className="flex items-center justify-between gap-6 px-4 py-2.5 sm:px-6">
            {/* The way out stays visible on phones, not inside the menu. */}
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-zinc-600 hover:underline dark:text-zinc-400"
              >
                ← Simulator
              </Link>
              <Link href="/queue" className="hidden text-[1.05rem] font-semibold text-black sm:block dark:text-zinc-50">
                Service desk
              </Link>
            </div>
            <div className="ml-auto lg:order-last lg:ml-0">
              <DisplayMenu />
            </div>

            {/* Desktop: everything in one row, unchanged from before. */}
            <div className="ml-auto hidden items-center gap-1 lg:flex">
              <nav className="flex items-center gap-0.5">{navLinks}</nav>
              <div className="ml-3 flex items-center gap-3 border-l border-black/10 pl-4 dark:border-white/10">
                {accountBlock}
              </div>
            </div>

            {/* Mobile: a hamburger toggle instead of squeezing every
                link/badge/name into one row, which is what used to wrap
                and overlap on narrow screens. */}
            <label
              htmlFor="nav-toggle"
              className="flex cursor-pointer items-center rounded-md border border-black/15 px-3 py-1.5 text-sm font-medium text-zinc-700 dark:border-white/15 dark:text-zinc-300 lg:hidden"
            >
              Menu
            </label>
          </div>

          {/* Mobile dropdown, stacked, hidden until the checkbox above is
              checked. */}
          <div className="hidden flex-col items-start gap-1 border-t border-black/10 px-4 py-3 peer-checked:flex dark:border-white/10 lg:hidden">
            <Link href="/queue" className={`sm:hidden ${NAV_LINK_CLASS}`}>
              Ticket queue
            </Link>
            {navLinks}
            <div className="mt-2 flex w-full items-center justify-between gap-4 border-t border-black/10 pt-3 dark:border-white/10 [&>span]:text-left">
              {accountBlock}
            </div>
          </div>
        </header>
        {children}
    </>
  );
}
