import type { Article, Group, Panel, Person, PlannedWork, System } from "../types";

// The made-up company everyone in the simulator works for: its people,
// systems and how-to articles. Tickets add their own people and systems on top.
export const PEOPLE: Record<string, Person> = {
  alex: {
    name: "Alex Rivera",
    job: "Store manager",
    department: "Retail",
    staffNumber: "31862",
    email: "alex.rivera@mail.example",
    password: "Changed 6 weeks ago",
    groups: ["All staff", "Store managers"],
  },
  harper: {
    name: "Harper Nguyen",
    job: "HR adviser",
    department: "HR",
    staffNumber: "40417",
    email: "h.nguyen@oldmail.example",
    password: "Expired today, 7:00 am",
    groups: ["All staff", "HR"],
  },
  jamie: {
    name: "Jamie Chen",
    job: "Sales lead",
    department: "Sales",
    staffNumber: "28850",
    email: "jamie.chen@mail.example",
    password: "Changed 2 weeks ago",
    groups: ["All staff", "Sales", "CRM users", "Team-Share-Edit", "Projects-Share-Edit"],
  },
  riley: {
    name: "Riley Ortiz",
    job: "Payroll officer",
    department: "Finance",
    staffNumber: "22019",
    email: "riley.ortiz@mail.example",
    password: "Changed 3 weeks ago",
    groups: ["All staff", "Finance", "Payroll users", "Team-Share-Edit"],
  },
  morgan: {
    name: "Morgan Diaz",
    job: "Service desk manager",
    department: "IT",
    staffNumber: "10233",
    email: "morgan.diaz@mail.example",
    password: "Changed 1 week ago",
    groups: ["All staff", "IT", "Team-Share-Edit"],
  },
  svc: {
    name: "svc_payroll",
    job: "Service account",
    department: "IT",
    password: "Changed today, 2:00 am",
    groups: ["Payroll database"],
    service: true,
  },
  sam: {
    name: "Sam Patel",
    job: "Second line analyst",
    department: "IT",
    staffNumber: "10871",
    email: "sam.patel@mail.example",
    password: "Changed 5 weeks ago",
    groups: ["All staff", "IT"],
  },
  jordan: {
    name: "Jordan Lee",
    job: "First line analyst",
    department: "IT",
    staffNumber: "10954",
    email: "jordan.lee@mail.example",
    password: "Changed 5 weeks ago",
    groups: ["All staff", "IT"],
  },
  casey: {
    name: "Casey Kim",
    job: "Third line engineer",
    department: "IT",
    staffNumber: "10502",
    email: "casey.kim@mail.example",
    password: "Changed 5 weeks ago",
    groups: ["All staff", "IT"],
  },
};

export const GROUPS: Record<string, Group> = {
  "Team-Share-Edit": {
    description: "Opens the Team folder on the file server",
    owner: "morgan",
    recentChange:
      "2:00 am today: clean-up removed 4 people who hadn’t opened the folder for 60 days",
    fact: "removed",
  },
  "CRM users": { description: "Lets people sign in to the CRM", owner: "jamie" },
  "Payroll users": { description: "Lets people sign in to payroll", owner: "riley" },
  Finance: { description: "Opens the Finance folder", owner: "priya" },
  HR: { description: "Opens the HR folder", owner: "harper" },
  Sales: { description: "Opens the Sales folder", owner: "jamie" },
  "Projects-Share-Edit": {
    description: "Opens the Projects folder on the file server",
    owner: "jamie",
    recentChange: "Yesterday: an access review removed 6 people. Kit Lawson was one of them",
    fact: "c4rev",
  },
};

export const SYSTEMS: System[] = [
  {
    id: "crm",
    name: "CRM",
    host: "crm.acmeco.example",
    description: "The customer list Sales and Support work from",
    history: "111100000000",
    problem: "503, not answering",
    events: [
      ["11:04 pm", "Stopped after an update and didn’t start again"],
      ["11:00 pm", "Update installed"],
    ],
    fact: "crm503",
    ownedBy: "jordan",
    actions: [
      {
        label: "Restart the CRM",
        requires: [
          {
            condition: "never",
            message:
              "First line can’t restart servers. If it needs restarting, escalate it to second line.",
          },
        ],
      },
    ],
    actionsIn: "INC000004",
  },
  {
    id: "files",
    name: "File server",
    host: "files.acmeco.example",
    description: "Shared folders",
    history: "111111111111",
    events: [["9:00 am", "212 people connected, no errors"]],
  },
  {
    id: "mail",
    name: "Email",
    host: "mail.acmeco.example",
    description: "Everyone’s email",
    history: "111111111111",
    events: [["9:00 am", "Sending and receiving normally"]],
  },
  {
    id: "vpn",
    name: "VPN",
    host: "vpn.acmeco.example",
    description: "Lets people reach the office from home",
    history: "111111111111",
    events: [["9:00 am", "140 people connected"]],
  },
  {
    id: "pay",
    name: "Payroll",
    host: "payroll.acmeco.example",
    description: "Works out everyone’s wages",
    history: "111111100000",
    problem: "Running, but it can’t sign in to its database",
    events: [["2:00 am", "Login failed for user ‘svc_payroll’, repeating every minute"]],
    fact: "since2",
    ownedBy: "sam",
  },
  {
    id: "sql",
    name: "Database server",
    host: "sql01.acmeco.example",
    description: "Stores data for payroll, HR and others",
    history: "111111111111",
    events: [
      ["9:00 am", "HR database: 38 people working normally"],
      ["9:00 am", "Space: 41% free"],
    ],
    fact: "dbok",
    actions: [
      {
        label: "Restart the database server",
        minutes: 12,
        lesson:
          "You restarted a healthy server that other people were using. Check who depends on something before you restart it.",
        from: "HR",
        reply:
          "Our system just disappeared for ten minutes! Was that you? Payroll still has the same error, by the way.",
      },
    ],
    actionsIn: "INC000007",
  },
];

// What the overnight schedule shows on a shift as Jordan or Sam.
export const PLANNED_WORK: PlannedWork[] = [
  {
    when: "Last night, 11:00 pm",
    what: "CRM: monthly update",
    outcome: "Finished. Not checked afterwards.",
    fact: "patch",
  },
  {
    when: "Last night, 1:00 am",
    what: "Building: power test on floor 5",
    outcome: "Finished. Power was off for an hour.",
    fact: "powertest",
  },
  {
    when: "Last night, 2:00 am",
    what: "Access clean-up: remove people from groups they no longer use",
    outcome: "Finished. 4 people removed from Team-Share-Edit.",
    fact: "removed",
  },
  {
    when: "Last night, 2:00 am",
    what: "Security: change service account passwords",
    outcome: "Finished. svc_payroll changed. Payroll wasn’t on the list of systems to update.",
    fact: "rotated",
  },
  { when: "Tonight, 10:00 pm", what: "Email: storage upgrade", outcome: "Not started" },
];

export const SHARED_FACTS: Record<string, string> = {
  dbok: "The database server is fine. HR are using it.",
  powertest: "The power on floor 5 was off for an hour last night, for a test.",
};

export const ARTICLES: Article[] = [
  {
    title: "Someone can’t open a shared folder",
    steps: [
      "Ask if anyone else has the same trouble. If they do, check the file server in Monitoring.",
      "If it’s one person, open them in Directory and compare their groups with someone it works for.",
      "The group’s page shows who owns the folder. Ask the owner before you add anyone.",
      "Add the person to the group, then have them sign out and back in.",
    ],
  },
  {
    title: "Someone is locked out or can’t reset their password",
    steps: [
      "Check who you’re talking to first. Ask for their staff number and check it in Directory.",
      "Check the recovery email. Reset links go there.",
      "Send a reset link. Never choose a password for someone, and never ask for theirs.",
    ],
  },
  {
    title: "A website or system is down for lots of people",
    steps: [
      "Look at it in Monitoring. Error numbers starting with 5 mean the server has a problem, not the person’s computer.",
      "Look at Planned work for anything that changed.",
      "First line can’t restart servers. Escalate to second line with what you’ve found.",
    ],
  },
  {
    title: "Login failed for a service account",
    steps: [
      "Names starting with svc_ belong to programs, not people.",
      "Check Directory to see when the account’s password was last changed.",
      "Update the password in the program’s environment settings. The current one is in the password vault.",
      "Restart the program so it reads the new settings, then check its log.",
    ],
  },
  {
    title: "A dock has stopped working",
    steps: [
      "Signs: the screen says ‘No signal’, and the keyboard on the same dock is dead too.",
      "This dock (model D3) can freeze after a power cut.",
      "Plug the monitor straight into the laptop. If it works, the dock is the problem.",
      "Unplug the dock’s power for 30 seconds, then plug it back in.",
    ],
    fact: "docknote",
    ticket: "INC000006",
  },
  {
    title: "Downtown shop: card terminals keep dropping",
    steps: [
      "Known problem PRB000001. Third line is looking for the cause.",
      "Check in Monitoring that the shop’s router is up but its network switch isn’t answering.",
      "Have someone in the shop unplug the network switch, count to ten, and plug it back in. The steps are also on a card by the register.",
      "The terminals come back in about two minutes.",
    ],
    fact: "work",
    ticket: "INC000001",
  },
  {
    title: "Maker’s notes: shop network switch, version 4.2",
    steps: [
      "4.2.3: fixes a fault where the switch stops passing traffic after seven days without a restart.",
      "4.2.2: small fixes.",
      "4.2.1: has the seven-day fault. Update as soon as you can.",
      "Updating restarts the switch. Allow ten minutes.",
    ],
    fact: "fault",
    ticket: "INC000010",
  },
  {
    title: "Someone lost the phone they sign in with",
    steps: [
      "Check who you’re talking to first.",
      "Never turn off two-step sign-in, even for a day.",
      "In Directory, give them a one-time code. It works once, for ten minutes.",
      "If the phone is gone for good, remove it and add the new one.",
    ],
  },
  {
    title: "Someone asks for administrator rights",
    steps: [
      "Ask what they’re trying to do. It’s nearly always one program.",
      "If Security has checked the program, install it for them from Devices.",
      "Nobody gets administrator rights over the phone, whatever their job title.",
    ],
  },
  {
    title: "Someone got a suspicious email",
    steps: [
      "Tell them not to click, and ask if they already have.",
      "Look at the part of the address after the @. That’s the part that’s hard to fake.",
      "In Cloud admin, see who else got it. Block the sender, then remove it from every inbox.",
      "Thank them for reporting it.",
    ],
  },
  {
    title: "Someone needs access to a folder",
    steps: [
      "Look in Directory for their manager, or the folder’s owner.",
      "Ask that person, and wait for a yes.",
      "Add the person to the group, then have them sign out and back in.",
    ],
  },
  {
    title: "Useful commands",
    steps: [
      "ping name: is that computer switched on and answering?",
      "curl -I address: what does that website’s server say?",
      "net user name /domain: show an account and its groups.",
      'net group "name" /domain: show who’s in a group.',
      "ipconfig: show this computer’s network address.",
    ],
  },
];

export const DEFAULT_DEVICES: Panel[] = [
  {
    name: "Alex’s laptop",
    subtitle: "ALEX-LT12",
    tabs: [
      {
        title: "About",
        rows: [
          ["Last seen", "Yesterday"],
          ["Windows updates", "Up to date"],
          ["Encrypted", "Yes"],
        ],
      },
    ],
  },
  {
    name: "Jamie’s computer",
    subtitle: "JAMIE-PC",
    tabs: [
      {
        title: "About",
        rows: [
          ["Last seen", "Just now"],
          ["Windows updates", "Up to date"],
          ["Encrypted", "Yes"],
        ],
      },
    ],
  },
];

export const DEFAULT_CLOUD: Panel[] = [
  {
    name: "Service health",
    subtitle: "Are the online apps we use working?",
    tabs: [
      {
        title: "Today",
        rows: [
          ["Email", "Healthy"],
          ["Video calls", "Healthy"],
          ["Expenses", "Healthy"],
          ["File storage", "Healthy"],
        ],
      },
    ],
  },
  {
    name: "Cloud servers",
    subtitle: "Computers we rent from a cloud company",
    tabs: [
      {
        title: "Today",
        rows: [
          ["Company website", "Running"],
          ["Test website", "Stopped at night to save money"],
          ["This month’s bill", "On track"],
        ],
      },
    ],
  },
];
