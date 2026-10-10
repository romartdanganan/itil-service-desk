import type { Metadata } from "next";
import Link from "next/link";
// Archivo, self-hosted from npm rather than fetched from Google at build
// time. Its width axis does a lot of the visual work: wide for page
// titles, condensed for ticket stubs, normal for body text.
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import { prisma } from "@/src/lib/prisma";
import { getActiveUser } from "@/src/lib/session";
import { logout } from "@/src/actions/auth";
import { ROLE_LABELS, isAgentRole } from "@/src/types/itil";
import { Role } from "@/app/generated/prisma/client";

export const metadata: Metadata = {
  title: "ITIL Service Desk Simulator",
  description:
    "Practice IT support the way a real service desk runs it: incidents, SLAs, escalation, problems, changes and graded training calls.",
};

const NAV_LINK_CLASS =
  "rounded-md px-2 py-1 text-sm font-medium text-zinc-600 transition-colors hover:bg-black/5 hover:text-black dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50";

// The wordmark's little ticket: the same torn-off stub every list in the
// app uses, in the four priority carbon-copy colours.
function TicketMark() {
  return (
    <svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true" className="shrink-0">
      <path
        d="M3 0h24a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3Z"
        fill="currentColor"
      />
      <rect x="2" y="2" width="7" height="4" rx="1" fill="#f19bb0" />
      <rect x="2" y="6" width="7" height="4" fill="#f4bf7c" />
      <rect x="2" y="10" width="7" height="4" fill="#efd96a" />
      <rect x="2" y="14" width="7" height="4" rx="1" fill="#a9c1f2" />
      <path d="M11 2v16" stroke="var(--background)" strokeWidth="1.4" strokeDasharray="2 2" />
      <circle cx="11" cy="0" r="2.2" fill="var(--background)" />
      <circle cx="11" cy="20" r="2.2" fill="var(--background)" />
    </svg>
  );
}

// This layout is now `async` — layouts and pages are allowed to be async
// functions in the App Router, and `await`-ing here is what lets us read
// the request's session cookie before the HTML is built, on every
// request (the root page below already opted the app into dynamic
// rendering, which is what makes "every request" true here too).
export default async function RootLayout({ children }: LayoutProps<"/">) {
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
        Training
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
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <header className="sticky top-0 z-20 border-b border-black/10 bg-[var(--background)]/90 backdrop-blur dark:border-white/10">
          {/* Hidden checkbox driving the mobile menu, pure CSS (no
              client component / JavaScript needed): the label below
              toggles it, and peer-checked below shows the stacked menu.
              Sits outside both flex rows so it's a shared ancestor's
              child of everything that reacts to it. */}
          <input type="checkbox" id="nav-toggle" className="peer hidden" />

          <div className="flex items-center justify-between gap-6 px-4 py-2.5 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[1.05rem] font-extrabold text-black [font-stretch:120%] dark:text-zinc-50"
            >
              <TicketMark />
              <span>
                Service Desk
                <span className="ml-1.5 font-medium text-zinc-500 [font-stretch:100%] dark:text-zinc-400">
                  simulator
                </span>
              </span>
            </Link>

            {/* Desktop: everything in one row, unchanged from before. */}
            <div className="hidden items-center gap-1 lg:flex">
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
              aria-label="Toggle menu"
              className="flex cursor-pointer items-center rounded-md border border-black/15 px-3 py-1.5 text-sm font-medium text-zinc-700 dark:border-white/15 dark:text-zinc-300 lg:hidden"
            >
              Menu
            </label>
          </div>

          {/* Mobile dropdown, stacked, hidden until the checkbox above is
              checked. */}
          <div className="hidden flex-col items-start gap-1 border-t border-black/10 px-4 py-3 peer-checked:flex dark:border-white/10 lg:hidden">
            {navLinks}
            <div className="mt-2 flex w-full items-center justify-between gap-4 border-t border-black/10 pt-3 dark:border-white/10 [&>span]:text-left">
              {accountBlock}
            </div>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
