# ITIL Service Desk Simulator

**Live demo: [itil-service-desk.vercel.app](https://itil-service-desk.vercel.app/)**. No sign-in needed: pick a practice call or a person, and start.

Learn IT support by doing it. You sit down at an IT analyst's computer, the phone rings, and you work out what's wrong with tools that behave like the real ones, with a guide beside you that says what to do next and why.

## The simulator

The home page is a pretend work computer with nine tools:

| Tool | Works like |
| --- | --- |
| Tickets | ServiceNow, Jira Service Management |
| Phone and chat | Teams and a desk phone. Pick a question or type your own |
| Directory | Active Directory, Microsoft Entra ID |
| Monitoring | Azure Monitor, Datadog, PRTG |
| Devices | Microsoft Intune |
| Cloud admin | Microsoft 365 admin center |
| Remote access | Quick Assist, Remote Desktop |
| Terminal | Windows, Linux and network switch commands |
| Knowledge base | The team's how-to articles |

- **18 practice calls** by phone, email and chat, from beginner to advanced. Take any one with the guide, or five in a row without it.
- **Five people to be:** Jordan (first line), Sam (second line), Casey (third line), Morgan (the manager), and Alex, who isn't in IT and reports the problems.
- **You find the answer.** Ask questions, look around, pin what matters as evidence, make the fix, then check with the person before closing.
- **Never lost.** Each step says why it matters, "Show me how" says exactly where to go, and IT words can be tapped to see what they mean.
- **Mistakes teach.** Skipping approval or a test is allowed, and comes up in the review at the end.

**Display** in the top corner of every page has seven themes (including high contrast, and gentler choices than plain white or black), three text sizes, an easier-to-read font and a less-movement setting. Choices are remembered in the browser. Colours live in `app/themes.css`, so a new theme is one block of colours.

It runs entirely in the browser. A ticket is plain data (`src/simulator/data/`) that one engine plays, so a new ticket needs no new code, and a test plays every ticket from start to finish.

## The full ticket system

At `/queue` is the multi-user system the simulator grew out of: a real ITIL workflow with logging, priorities, SLA tracking and L1/L2/L3 escalation, on a relational database. Sign in with one click as any role. (Every demo account uses the password `password123`, shown on the login page itself.)

**Docs:** [`docs/BUILD_LOG.md`](docs/BUILD_LOG.md) is a stage-by-stage history of how this project was built and why.

## ITIL Framework Concepts Simulated

- **Incident Management** — the lifecycle of an unplanned service interruption, from `NEW` → `IN_PROGRESS` → (`ON_HOLD`) → `RESOLVED` → `CLOSED`.
- **Impact vs. Urgency vs. Priority** — Impact (how much of the business is affected) and Urgency (how fast it needs fixing) are captured independently and combined via a priority matrix to derive Priority (P1–P4). See `src/types/itil.ts`.
- **SLA (Service Level Agreement) tracking** — each priority level has a target response time and resolution time; every incident stores its own SLA due dates, calculated at creation. Response and Resolution are tracked as two separate promises, each with its own permanent breached/met verdict recorded the moment it's actually met (`respondedAt`/`slaResponseBreached` on first contact, `resolvedAt`/`slaResolveBreached` on resolution) rather than staying a countdown that goes stale once the moment has passed. A manager's dashboard surfaces a proactive **"SLA at risk"** view — tickets already breached, plus tickets in the last 20% of their SLA window regardless of priority (a P1 with 10 minutes left and a P4 with 10 hours left can both be "at risk" relative to their own window) — see `getSlaRisk` in `src/types/itil.ts`.
- **Support Tiers (L1 / L2 / L3) & Escalation** — incidents are assigned to Level 1 (service desk), Level 2 (technical support), or Level 3 (specialist/engineering) agents. Escalating a ticket always moves it UP a tier (never back to the customer) and hands it to that tier's queue rather than one named person — see `getNextTier` in `src/types/itil.ts`.
- **Role-scoped dashboards** — `/queue` is a different view depending on who's signed in: a customer sees only the tickets they reported, an agent sees their own claimed tickets plus their tier's unclaimed queue, and a manager sees everything. The `currentTier` field on each incident is what makes an unassigned, escalated ticket still routable to the right tier's queue.
- **Real authentication** — email/password accounts with bcrypt-hashed passwords and a signed session (JWT in an HttpOnly cookie, verified on every request — see `src/lib/session.ts`), not a cookie you could edit in devtools to become anyone. Self-registration always creates a Customer account; L1/L2/L3 and Manager accounts are provisioned internally, the same way a real IT department doesn't let anyone sign themselves up as a support agent.
- **Per-visitor demo sandboxing**: every seeded demo account (including Manager) is a single shared row anyone can sign into with one click, so without this, one visitor's real submitted tickets would be visible to every other stranger who happens to click the same account. A separate, long-lived browser cookie (`demo_session`, distinct from the login cookie, see `src/lib/demo-session.ts`) tags everything a visitor creates. Switching roles in the same browser still shows your own work; a different visitor, even signed into the exact same shared account, never sees it. The app's built-in seed and generated baseline content stays visible to everyone, only what a visitor personally adds is private.
- **Search & filter** — `/incidents` lets you search by text (ticket number, title, description) and filter by status/priority/category, still bounded by the same role visibility as the dashboard — an L1 agent searching can't surface a ticket they have no reason to see.
- **Resolve vs. Close as separate steps** — Resolving records the fix; Closing is a separate confirmation (by the requester or a manager) that the fix actually held. A `RESOLVED` ticket can't be closed by just anyone, and the SLA-breach flag is calculated and permanently recorded the moment a ticket is resolved.
- **Audit trail** — every status change, assignment, escalation, resolution, closure, and comment on an incident is recorded as an `IncidentActivity`, so a ticket's full history is visible on its detail page.
- **Simulated email notifications** — `/inbox` is what the service desk would have emailed you in a real deployment (no real email is ever sent). An agent gets notified the moment a ticket is assigned to them; a customer gets notified the first time their ticket is picked up, if it's escalated, resolved, or closed on their behalf; comments notify whoever's on the other side of the conversation. Deliberately not spammy — a ticket bouncing between agents after an escalation only notifies the customer once, on the actual first response, not every hand-off.
- **Simulated incoming tickets** — a real support queue never sits empty; without something refilling it, a practice queue does. Any agent or manager can click **"Simulate new tickets arriving"** to inject a fresh batch of realistic tickets (`src/data/incident-templates.ts`, 18 templates across every category), each attributed to one of a small pool of fictional employees (`src/data/npc-employees.ts`) rather than the same one repeated name. New tickets always start at the L1 tier — matching real ITIL, and matching how they'd need to actually be escalated up by hand to reach L2/L3, not pre-placed there.
- **In-app guidance, not just docs** — each dashboard (customer, agent, manager) opens with a plain-language explanation of what that role is for and what to do next, with ITSM terms defined inline rather than assumed. The goal is that someone with zero prior ITSM vocabulary can open the app and understand what they're looking at without reading external documentation first.

This project builds one ITIL process completely before expanding to the next; five processes are now built (Incident, Problem, Change, Service Request, Knowledge Management).

## Problem Management

`/problems` (agent and manager only, never customer-facing, since real Problem Management is an internal process) is where recurring or serious incidents get investigated at the root cause level instead of fixed one ticket at a time. Flag any incident as a new problem, or link it to one already being tracked, since many incidents can trace back to a single underlying cause. Investigation runs through its own status lifecycle, `NEW`, `INVESTIGATING`, `KNOWN_ERROR` (once a workaround is recorded), `RESOLVED` (once the root cause is found and permanently fixed), `CLOSED` (a manager-only governance step, since unlike an incident there is no customer confirmation to wait on). The real payoff shows up on the incident itself: once a linked problem becomes a Known Error, the incident page shows the documented workaround directly, and any agent already assigned to a linked, still-open incident gets notified the moment that workaround is recorded, so they can apply it instead of re-diagnosing something already understood. See `Problem` / `ProblemActivity` in `prisma/schema.prisma` and `src/actions/problem-workflow.ts` for the lifecycle logic.

## Change Management

`/changes` (agent and manager only, never customer-facing) is where a Problem's permanent fix actually gets delivered: a formal, planned modification, complete with an implementation plan, a required backout plan (what to do if it goes wrong), a planned window, and a risk level. Raise one standalone or straight from a resolved Problem (`?fromProblemId=`, auto-linked, shown on both the Change and the Problem it addresses). Three change types behave genuinely differently, not just as labels: `STANDARD` (routine, auto-approved at creation, no manager action needed), `NORMAL` (starts `REQUESTED`, needs a manager's approval before it can start), and `EMERGENCY` (can start implementation immediately from `REQUESTED`, no waiting, but still needs approval recorded retroactively before it can be marked complete, the real ITIL nuance behind an emergency change rather than just a priority label). Outcomes are tracked honestly: `COMPLETED` and `FAILED` are both real, distinct endings, since not every change succeeds, and a `backoutPlan` only means something if failure is an outcome that actually gets recorded. `CLOSED` is a manager-only governance step, same as Problem. See `Change` / `ChangeActivity` in `prisma/schema.prisma` and `src/actions/change-workflow.ts` for the lifecycle logic.

## Service Request Management

`/requests` is customer-facing, same as Incident, unlike Problem/Change: anyone can ask IT for something routine, a password reset, a new laptop, access to a shared folder, without anything actually being broken. That distinction from Incident Management is the point of this process existing at all. A small catalog of common, named requests (`src/data/service-request-catalog.ts`) pre-fills the form with the right category and approval requirement already decided, or describe something outside the catalog and it defaults to needing sign-off, since only pre-approved, standard asks skip that step. `STANDARD` requests (a password reset, a routine software install) go straight from `SUBMITTED` to the shared fulfillment queue; `APPROVAL_REQUIRED` requests (new hardware, non-standard access) sit in `PENDING_APPROVAL` until a manager approves or rejects them, a real third variant of "does this need sign-off" alongside Incident's tiered escalation and Change's Standard/Normal/Emergency split. No L1/L2/L3 ladder here on purpose: real service desks fulfill routine requests directly rather than escalating them through the same skill tiers used for troubleshooting an actual fault. See `ServiceRequest` / `ServiceRequestActivity` in `prisma/schema.prisma` and `src/actions/service-request-workflow.ts` for the lifecycle logic.

## Knowledge Management

`/knowledge-base` (agent and manager only, never customer-facing) is a searchable library of documented fixes and answers, so the next agent who runs into something already answered doesn't start from scratch. This is a genuinely different thing from a Problem's Known Error, not a duplicate of it: a Known Error only exists once a formal root-cause investigation is already underway, while most of what a real service desk writes up (how to map a network drive, how to request VPN access) never needed one at all, it's just a common question worth answering once and reusing forever. An article can be written up directly, or from a resolved Problem's own page (its workaround or root cause pre-fills the draft), tracked with its own lifecycle: `DRAFT` (being written, not yet searchable or linkable), `PUBLISHED` (live and reusable), and `RETIRED` (outdated, kept on record rather than deleted, and can be re-published later). The real payoff shows up on the incident itself, same idea as Problem's workaround-linking: once an agent links a published article to an open ticket, its solution text shows up directly on that ticket's page, and the assigned agent gets notified if someone else made the link. See `KnowledgeArticle` / `KnowledgeArticleActivity` in `prisma/schema.prisma` and `src/actions/knowledge.ts` / `src/actions/knowledge-workflow.ts` for the lifecycle logic.

## Quick quiz

`/training` is a multiple-choice practice mode, separate from the real ticket queue: a report comes in, written the way it would actually arrive, including some vagueness on purpose, you pick your first diagnostic step from a set of multiple-choice options, and immediately see whether that choice was right (with an explanation either way) followed by how the issue was actually resolved. Attempts are tracked per user (retrying is expected, the goal is getting it right eventually, not on the first try), so `/training` also shows a running score. 18 scenarios across every incident category (Network, Software, Hardware, Access, Account, Other) and all three difficulty levels, each teaching a distinct triage or security-awareness lesson, including one about pushing back on a senior executive pressuring for a policy exception, and one about recovering a lost authenticator instead of just disabling two-factor auth. See `prisma/schema.prisma` (`TrainingScenario` / `TrainingChoice` / `TrainingAttempt`) and `src/data/training-scenarios.ts` for the content.

**Three channels, not just phone calls:** a real service desk fields email and chat too, and each calls for a genuinely different response, not just the same explanation in a different box. `TrainingScenario.channel` (`PHONE` / `EMAIL` / `CHAT`) drives both the transcript UI (a phone call reads as a transcript, an email shows a subject line and a proper written body, a chat shows a fast, casual message thread) and the written-response grading rubric below it. The triage question and multiple-choice reveal are identical across channels, that's the same skill regardless of how the report arrived, only the reply format and its grading criteria change.

**Written-response grading:** each scenario also has a second, different question after the multiple-choice reveal, not "what would you do" but how to actually respond in that channel (explain it to the caller, write the email reply, write the chat reply). That's graded by a real LLM (Google's Gemini API, chosen because it has a genuinely free tier) rather than matched against a fixed answer, since judging whether a response is clear and complete isn't a keyword-matching problem, and the grading rubric itself is channel-aware: an email reply is judged on having a proper greeting and sign-off, a chat reply is judged on being short and immediately useful (a long, formal chat message is a real flaw there, not a strength). The trainee gets a score out of 5, one specific thing that worked, one specific thing to improve, and a concrete exemplar answer from the same grading call, so "better" has a real example to compare against, not just a verdict. Optional, not a gate, "Next call" is always available either way. Set `GEMINI_API_KEY` in `.env` to enable it (see `.env.example`); every other part of the app runs fine without it. See `src/lib/grade-written-answer.ts` and the `WrittenResponse` model in `prisma/schema.prisma`.

**Shift Mode** (`/shift/[id]`) is the closer-to-an-actual-job version: start a shift from `/training` and get 5 rounds queued back-to-back (a mix of calls, emails, and chats), with **no retries once you answer**, a real shift doesn't let you rewind a call that already happened, and that one-shot pressure is the whole point versus freeform practice. Ends in a summary (score, time taken, a per-round breakdown linking back to each scenario to review afterward). See `Shift` in `prisma/schema.prisma`. (Written-response grading is freeform-practice only for now, not part of Shift Mode's fast pace.)

## Reports

`/reports` is manager-only, and unlike everywhere else in the app, it isn't hands-on ticket work: it's the analytics/leadership side of the job, watching SLA compliance, spotting where the backlog is piling up, and reporting on how the desk is doing overall. Every number is computed live from the same Incident/Problem/Change/Service Request/Knowledge Base data the rest of the app already generates, no separate mock dataset: SLA compliance overall and broken down by priority, average resolution time by priority, ticket volume by category, current unclaimed backlog by support tier, the escalation rate (what share of tickets an L1 agent couldn't resolve alone), and a summary row across the other four processes (active Known Errors, change success rate, requests awaiting approval, average request fulfillment time, published/draft knowledge base articles). Rendered as plain server-side percentage-width bars, no charting library and no client JavaScript, consistent with the rest of the app. See `app/(site)/reports/page.tsx` and `src/components/bar-chart.tsx`.

## Tech Stack

- **Framework:** Next.js (App Router) + React Server Components
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL (Prisma Postgres), accessed through **Prisma ORM** (v7, driver-adapter based)
- **Domain logic:** Strongly-typed ITIL rules in `src/types/itil.ts` (priority matrix, SLA policy), kept separate from the database schema

## Project Architecture / Directory Map

```
proxy.ts                    # Assigns every browser its demo_session cookie on first visit
app/
  page.tsx                  # Home page: the simulator, no sign-in or database
  layout.tsx                 # Root HTML layout, fonts and page title
app/(site)/                 # The full ticket system. The folder name isn't part of the URL
  layout.tsx                 # Header with menu, signed-in user, sign out, unread inbox badge
  queue/page.tsx              # Personal "my work" dashboard, role-scoped (requires sign-in)
  login/page.tsx              # Sign-in form + one-click "quick demo sign-in" for each seeded role
  signup/page.tsx              # Customer self-registration
  inbox/page.tsx               # Simulated email notifications — viewing it marks everything read
  incidents/
    page.tsx                    # Search/browse every incident visible to your role, with filters
    new/page.tsx                 # "Log a new incident" form
    [id]/page.tsx                 # Ticket detail page — SLA panel, role-gated action forms, activity timeline
  problems/                     # Agent/manager only, never customer-facing
    page.tsx                    # Search/browse every problem, plus an "unowned" queue
    new/page.tsx                 # "Log a new problem" form, optionally pre-filled from a source incident
    [id]/page.tsx                 # Problem detail page, lifecycle actions, linked incidents/changes, activity timeline
  changes/                      # Agent/manager only, never customer-facing
    page.tsx                    # Search/browse every change, plus an "awaiting approval" queue
    new/page.tsx                 # "Log a new change" form, optionally pre-filled from a source problem
    [id]/page.tsx                 # Change detail page, lifecycle actions, activity timeline
  requests/                     # Customer-facing, same as incidents/
    page.tsx                    # Catalog + search/browse, plus "awaiting approval"/"unclaimed queue"
    new/page.tsx                 # "Log a new request" form, pre-filled from a catalog item via ?catalog=
    [id]/page.tsx                 # Request detail page, approval/fulfillment actions, activity timeline
  knowledge-base/                # Agent/manager only, never customer-facing
    page.tsx                    # Search/browse every article, plus a "drafts awaiting publish" queue
    new/page.tsx                 # "Write a knowledge base article" form, optionally pre-filled from a problem
    [id]/page.tsx                 # Article detail page, publish/retire/edit, linked incidents, activity timeline
  reports/
    page.tsx                    # Manager-only KPI dashboard: SLA compliance, backlog, volume, escalation rate
  training/
    page.tsx                     # Quick quiz home — every scenario + your score + "Start a shift"
    [id]/page.tsx                  # One "call": transcript, multiple-choice question, then the reveal
  shift/
    [id]/page.tsx                  # Shift Mode: 5 rounds back-to-back, no retries, ends in a summary
prisma/
  schema.prisma              # Database schema: User, Incident, IncidentActivity, Problem, ProblemActivity,
                               # Change, ChangeActivity, ServiceRequest, ServiceRequestActivity,
                               # KnowledgeArticle, KnowledgeArticleActivity, Notification, Shift, Training* models
  seed.ts                     # Demo data: one hashed-password user per role, sample incidents,
                                # a worked problem/change/service-request/knowledge-article example, training scenarios
  migrations/                 # Versioned history of schema changes
src/
  simulator/
    data/                      # Every ticket, call, person, system, article and glossary word
    types.ts                    # What a ticket is made of
    engine.ts                    # Plays any ticket: talking, fixing, escalating, closing
    conditions.ts                 # The small "is this step done?" language tickets use
    conversation.ts                # Matches what you type to something the person can answer
    terminal.ts                     # The commands and what they print
    alex.ts                          # Reporting a problem, as Alex
    store.ts                          # The running game, kept in the browser tab
    play.test.ts                       # Plays every ticket from start to finish
    components/                         # The screen: shell, guide, and one file per tool
  lib/
    display.ts                 # Theme, text size, font and movement choices
    prisma.ts                  # Shared Prisma client instance (with the PostgreSQL driver adapter)
    session.ts                  # Signs/verifies the session JWT cookie -> current User
    password.ts                  # bcrypt hash/verify helpers
    demo-accounts.ts              # The shared password every seeded demo persona uses
    notifications.ts              # Builds a Notification-create operation for use inside a $transaction
    random.ts                     # Shared Fisher-Yates shuffle (Shift Mode + the ticket generator)
    demo-session.ts                # Reads the demo_session cookie; the per-visitor visibility filter
    sequential-number.ts            # Derives the next INC/PRB/CHG number from the highest existing one
    grade-written-answer.ts        # Grades a written training answer via the Gemini API
  actions/
    simulator.ts                # Server Action: AI marking of a reply written in the simulator
    auth.ts                     # Server Actions: login, signup, quick demo sign-in, logout
    incidents.ts                 # Server Action: create a new incident (derives priority + SLA dates)
    incident-workflow.ts          # Server Actions for the rest of the lifecycle: take, reassign,
                                    # escalate, hold/resume, resolve, close, comment — and the
                                    # notifications each of those fires
    problems.ts                   # Server Actions: raise a new problem (optionally from a source
                                    # incident), link an existing incident to an existing problem
    problem-workflow.ts            # Server Actions for the problem lifecycle: take, reassign, record
                                     # a workaround, resolve, close, comment
    changes.ts                    # Server Action: raise a new change (optionally from a source problem)
    change-workflow.ts             # Server Actions for the change lifecycle: approve, reject, start,
                                     # complete, fail, close, comment
    service-requests.ts            # Server Action: submit a new service request (from the catalog or custom)
    service-request-workflow.ts     # Server Actions for the request lifecycle: approve, reject, take,
                                     # reassign, fulfill, close, cancel, comment
    knowledge.ts                   # Server Actions: author a new article (optionally from a source problem),
                                     # link a published article to an incident
    knowledge-workflow.ts           # Server Actions for the article lifecycle: publish, retire, edit content
    training.ts                   # Server Actions: record a freeform training attempt, grade a
                                    # written-response follow-up answer
    shift.ts                      # Server Actions: start a shift, answer the current call in one
    generate-tickets.ts            # Server Action: simulate a fresh batch of incoming tickets
  components/
    display-menu.tsx              # The Display button and its panel
    login-form.tsx                # Client Component — inline error display via useActionState
    signup-form.tsx                # Same pattern, for self-registration
    incident-list.tsx               # Shared ticket-list rendering (used by the dashboard and search page)
    problem-list.tsx                # Shared problem-list rendering (used by the /problems search page)
    change-list.tsx                 # Shared change-list rendering (used by /changes and the Problem page)
    service-request-list.tsx         # Shared request-list rendering (used by the /requests page)
    knowledge-article-list.tsx       # Shared article-list rendering (used by /knowledge-base and the Problem page)
    training-call.tsx               # Shared call/question/reveal UI (used by freeform practice and Shift Mode)
    written-response-step.tsx        # The graded written-answer step, freeform practice only
    bar-chart.tsx                   # Plain server-rendered percentage-width bars, used on /reports
  data/
    training-scenarios.ts          # Training Simulator content — call transcripts, choices, resolutions
    incident-templates.ts           # "Incoming tickets" content bank — realistic titles/descriptions
    npc-employees.ts                # Fictional employee pool generated tickets are attributed to
    service-request-catalog.ts      # Common named requests, each pre-classified standard vs. needs-approval
  types/itil.ts                    # ITIL business rules: impact/urgency -> priority matrix, SLA targets,
                                     # escalation-tier logic, role/label lookups
```

## Local Quickstart Guide

Requirements: Node.js (v20+ recommended) and a PostgreSQL database — see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for provisioning a free one on Prisma Postgres in a couple of minutes if you don't already have one.

```bash
# 1. Clone the repo
git clone https://github.com/romartdanganan/itil-service-desk.git
cd itil-service-desk

# 2. Install dependencies (this also runs `prisma generate` via postinstall)
npm install

# 3. Set up your local environment file, then fill in DATABASE_URL and
#    SESSION_SECRET (generate one with `openssl rand -base64 32`).
#    GEMINI_API_KEY is optional, only needed for written-response grading
#    in the Training Simulator, get a free one at aistudio.google.com.
cp .env.example .env

# 4. Apply the schema to your database
npx prisma migrate deploy

# 5. Load demo data (users + sample incidents + training scenarios)
npx prisma db seed

# 6. Run the dev server
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) and sign in — either create a customer account at `/signup`, or use one of the "Quick demo sign-in" buttons on `/login` (every seeded account shares the password `password123`).

To browse the database visually, run `npx prisma studio` and open the URL it prints.

## Deployment

Live at **[itil-service-desk.vercel.app](https://itil-service-desk.vercel.app/)** — deployed on **Vercel**, backed by **Prisma Postgres**. Requires `DATABASE_URL` and `SESSION_SECRET` set as environment variables in the Vercel project (a session secret shared with local dev would let anyone who's seen this repo's history forge a production login — use a separately-generated one for production), plus `GEMINI_API_KEY` for written-response grading to work on the live demo. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the full setup, including why SQLite (used earlier in development) doesn't work on a serverless host and a real cross-database bug the switch surfaced.

## Tests

The ITIL business rules (`src/types/itil.ts`) — the priority matrix, SLA windows, escalation-tier logic, and SLA risk classification — have a unit test suite in `src/types/itil.test.ts`, run with [Vitest](https://vitest.dev):

```bash
npm test          # run once
npm run test:watch # re-run on file changes
```

Workflow behavior (take/escalate/resolve/close, role visibility, tier routing) is currently verified manually against the real dev database rather than with automated integration tests — see the testing notes in `docs/BUILD_LOG.md` for how each feature was checked.
