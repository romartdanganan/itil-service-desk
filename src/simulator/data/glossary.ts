// Plain-English meanings for the IT words people meet in the simulator.
// The key is what to look for in the text.
export const GLOSSARY: Record<string, { term: string; meaning: string }> = {
  CRM: {
    term: "CRM",
    meaning:
      "Customer relationship management. The shared list of customers and deals that a sales team works from.",
  },
  VPN: {
    term: "VPN",
    meaning:
      "Virtual private network. A private connection that lets a computer at home reach the office network safely.",
  },
  "network switch": {
    term: "Network switch",
    meaning:
      "A box that joins lots of cables together, so the devices in one place can talk to each other. Nothing to do with a light switch.",
  },
  router: { term: "Router", meaning: "The box that joins a home, shop or office to the internet." },
  modem: {
    term: "Modem",
    meaning:
      "The box from your internet company that brings the internet into a building. Often the router as well.",
  },
  server: {
    term: "Server",
    meaning:
      "A computer that does one job for lots of other computers, such as storing files or running a website.",
  },
  database: {
    term: "Database",
    meaning: "An organised store of information that programs read from and write to.",
  },
  "service account": {
    term: "Service account",
    meaning: "An account a program uses to sign in, not a person.",
  },
  svc_payroll: {
    term: "svc_payroll",
    meaning:
      "The account the payroll system uses to sign in to its database. ‘svc’ is short for service.",
  },
  POS: {
    term: "POS",
    meaning: "Point of sale. Where a shop takes your money: the till and the card machine.",
  },
  dock: {
    term: "Dock",
    meaning:
      "A box on a desk that connects a laptop to the screen, keyboard and mouse with one cable.",
  },
  hotspot: { term: "Hotspot", meaning: "Sharing your phone’s internet with another device." },
  passthrough: {
    term: "Passthrough",
    meaning: "A setting that lets one kind of traffic go through a modem without being blocked.",
  },
  firewall: {
    term: "Firewall",
    meaning: "A guard that decides which connections are let in and out.",
  },
  firmware: {
    term: "Firmware",
    meaning: "The built-in software that runs a device like a switch or a printer.",
  },
  workaround: {
    term: "Workaround",
    meaning: "A quick way to get people going again before the real cause is fixed.",
  },
  "known problem": {
    term: "Known problem",
    meaning: "A fault that keeps coming back and has been written up, often with a workaround.",
  },
  "first line": {
    term: "First line, or L1",
    meaning: "The people who hear about every problem first, and fix the common ones.",
  },
  "second line": {
    term: "Second line, or L2",
    meaning: "Technical support. They take the problems first line can’t fix.",
  },
  "third line": {
    term: "Third line, or L3",
    meaning: "Specialists. They take the hardest problems, and stop them coming back.",
  },
  terminal: {
    term: "Terminal",
    meaning:
      "A window where you type commands instead of clicking. Not to be confused with a card terminal, the machine you tap your card on.",
  },
  "card terminal": {
    term: "Card terminal",
    meaning: "The machine you tap or insert your card in to pay.",
  },
  backup: {
    term: "Backup",
    meaning: "A spare copy of files, kept in case the originals are lost.",
  },
  "planned work": {
    term: "Planned work",
    meaning:
      "Changes IT schedules ahead of time, such as updates. The first place to look when something breaks overnight.",
  },
  log: { term: "Log", meaning: "The diary a program keeps of everything it does, with times." },
  MFA: {
    term: "MFA or 2FA",
    meaning:
      "Multi-factor or two-factor authentication. Signing in with a code as well as a password.",
  },
  "two-factor": { term: "Two-factor", meaning: "Signing in with a code as well as a password. The directory calls it two-step sign-in (MFA)." },
  authenticator: {
    term: "Authenticator app",
    meaning: "A phone app that makes the codes for two-factor sign-in.",
  },
  "admin rights": {
    term: "Admin rights",
    meaning: "Permission to change anything on a computer, including installing software.",
  },
  "access denied": {
    term: "Access denied",
    meaning: "The thing exists, but your account isn’t on the list of people allowed in.",
  },
  "shared drive": {
    term: "Shared drive",
    meaning: "A folder on the office network that a whole team uses.",
  },
  "team share": {
    term: "Team share",
    meaning: "A folder on the office network that a whole team uses. Also called a shared drive.",
  },
  quota: { term: "Quota", meaning: "The most space a folder or person is allowed to use." },
  phishing: {
    term: "Phishing",
    meaning: "A fake message that tries to trick you into giving away a password or money.",
  },
  escalate: {
    term: "Escalate",
    meaning: "Pass a ticket up to someone with more access or deeper knowledge.",
  },
};
