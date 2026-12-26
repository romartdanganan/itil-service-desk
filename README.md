# Service Desk Shift

**Live demo: [service-desk-shift.vercel.app](https://service-desk-shift.vercel.app/)**. No sign-in needed: pick a practice call or a person, and start.

Learn IT support by doing it. You sit down at an IT analyst's computer, the phone rings, and you work out what's wrong with tools that behave like the real ones, with a guide beside you that says what to do next and why.

[![The simulator with an incoming call from Harper Nguyen, over a monitoring screen that shows two systems failing](https://romart-danganan.vercel.app/img/service-desk-call.webp)](https://service-desk-shift.vercel.app/)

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

At `/queue` is the multi-user system the simulator grew out of: a realistic workflow with logging, priorities, SLA tracking and L1/L2/L3 escalation, on a relational database. Sign in with one click as any role. (Every demo account uses the password `password123`, shown on the login page itself.)

It covers five common IT service management processes: incidents, problems, changes, service requests and a knowledge base, plus a manager's reports page. **[How the ticket system works](docs/TICKET_SYSTEM.md)** has the detail and a map of the code, and the **[build log](docs/BUILD_LOG.md)** shows how it was built, stage by stage.

## Built with

Next.js, React, TypeScript, Tailwind CSS, and PostgreSQL through Prisma. Hosted on Vercel.

## Run it yourself

Requirements: Node.js (v20+ recommended) and a PostgreSQL database — see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for provisioning a free one on Prisma Postgres in a couple of minutes if you don't already have one.

```bash
# 1. Clone the repo
git clone https://github.com/romartdanganan/service-desk-shift.git
cd service-desk-shift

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

Live at **[service-desk-shift.vercel.app](https://service-desk-shift.vercel.app/)** — deployed on **Vercel**, backed by **Prisma Postgres**. Requires `DATABASE_URL` and `SESSION_SECRET` set as environment variables in the Vercel project (a session secret shared with local dev would let anyone who's seen this repo's history forge a production login — use a separately-generated one for production), plus `GEMINI_API_KEY` for written-response grading to work on the live demo. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the full setup, including why SQLite (used earlier in development) doesn't work on a serverless host and a real cross-database bug the switch surfaced.

## Tests

The business rules (`src/types/itil.ts`) — the priority matrix, SLA windows, escalation-tier logic, and SLA risk classification — have a unit test suite in `src/types/itil.test.ts`, run with [Vitest](https://vitest.dev):

```bash
npm test          # run once
npm run test:watch # re-run on file changes
```

Workflow behaviour (take/escalate/resolve/close, role visibility, tier routing) is currently verified manually against the real dev database rather than with automated integration tests — see the testing notes in `docs/BUILD_LOG.md` for how each feature was checked.

## A note on ITIL

The processes follow ideas described in ITIL, which is a registered trade mark of the PeopleCert group. This is a personal learning project. It is not affiliated with, endorsed by or accredited by PeopleCert.
