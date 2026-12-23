import type { Row, Ticket, TicketState } from "../types";

// Casey's tickets: third line, finding out why things keep breaking.
export const CASEY_TICKETS: Ticket[] = [
  {
    id: "INC000010",
    role: "casey",
    reporter: "sam",
    title: "Card terminals have dropped three times this month",
    about: "the card terminals",
    priority: 3,
    impact: 1,
    urgency: 1,
    openedAt: 525,
    words:
      "The downtown terminals went down again today. Restarting the network switch brings them back, but that’s three times this month and the shop is fed up.",
    facts: {
      seven: "Each drop came exactly seven days after the switch last restarted.",
      v421: "The switch runs software version 4.2.1.",
      fault:
        "The maker’s notes: 4.2.1 stops working after seven days without a restart. Fixed in 4.2.3.",
      undo: "If it goes wrong, Casey can put the saved copy back in ten minutes.",
    },
    lines: [
      {
        text: "Does anything else at the shop go down with them?",
        matches: /anything else|other|office/i,
        answer: "The office computer, every time. So it’s everything on that switch.",
      },
      {
        text: "Has the switch been replaced before?",
        matches: /replace|old|age/i,
        answer: "No, it’s the original. It’s only two years old.",
      },
      {
        text: "What time of day does it happen?",
        matches: /time|when|day/i,
        answer: "Always first thing in the morning.",
      },
      {
        text: "The update is booked for 7 pm. Can you warn the shop, and keep the workaround handy until then?",
        matches: /warn|shop|7|tonight|tell|update/i,
        answer: "Will do. They close at six, so nobody will notice. Thank you!",
        after: "fixed",
        flag: "tested",
      },
    ],
    systems: [
      {
        id: "sw",
        name: "Downtown shop switch",
        host: "downtown-sw1",
        description: "Joins the shop’s terminals and computer together",
        history: "111111111110",
        events: [
          ["Today, 8:56 am", "Stopped answering. Restarted by the shop at 9:01."],
          ["7 days ago, 8:55 am", "Stopped answering. Restarted by the shop."],
          ["14 days ago, 8:55 am", "Stopped answering. Restarted by an engineer."],
          ["All month", "Power to the shop: steady"],
        ],
        fact: "seven",
      },
    ],
    remote: [
      {
        name: "Downtown shop switch",
        subtitle: "downtown-sw1",
        computer: "the switch",
        prompt: "downtown-sw1#",
        commands: [
          {
            example: "show version",
            description: "Which software, and how long it’s been on",
            matches: /^sh(ow)? ver(sion)?$/,
            output: (t: TicketState) =>
              "Switch software, Version 4.2.1\ndowntown-sw1 uptime is 0 days, 0 hours, " +
              (t.lessons.some((l) => l.includes("while people were paying")) ? "2" : "14") +
              " minutes\nSystem restarted by power-on",
            explanation:
              "Two facts to keep: version 4.2.1, and it restarted this morning. Uptime is how long something has been on.",
            fact: "v421",
          },
          {
            example: "show interfaces status",
            description: "What’s plugged in",
            matches: /^sh(ow)? int/,
            output:
              "Port   Name          Status\n1      Router        connected\n2-7    Card terminal connected\n8      Office PC     connected",
            explanation: "Everything is connected at the moment, so the cables are fine.",
          },
        ],
        tabs: [
          { title: "Terminal", terminal: true },
          {
            title: "Software",
            rows: [
              ["Running now", "4.2.1"],
              ["Newest", "4.2.3"],
              [
                "Saved copy of 4.2.1",
                (t: TicketState) => (t.flags.copy ? "Yes, on the file server" : "No"),
              ],
              [
                "Booked",
                (t: TicketState) => (t.flags.fixed ? "4.2.3, tonight at 7 pm" : "Nothing"),
              ],
            ],
            actions: [
              {
                label: "Save a copy of the current version",
                flag: "copy",
                reply: "Saved. If the update goes wrong, you can put this back.",
                log: "Saved a copy of the switch’s current software.",
              },
              {
                label: "Book the update for 7 pm",
                requires: [
                  {
                    condition: "approved",
                    message: "You need approval first. Raise a change request in Tickets.",
                    lesson: "You tried to change a live system before anyone had approved it.",
                  },
                ],
                flag: "fixed",
                reply: "Booked for 7 pm. It will check itself afterwards and message you.",
                log: "Booked version 4.2.3 for 7 pm.",
              },
              {
                label: "Install it right now",
                minutes: 15,
                lesson:
                  "You restarted a shop’s network while people were paying. Changes to live systems wait for a quiet time and a yes.",
                from: "Alex",
                reply:
                  "The cards just died with eleven people in the queue! Oh, they’re back. What was that? (It’s still on the old version.)",
              },
            ],
          },
        ],
      },
    ],
    panels: [
      {
        name: "Change request",
        intro:
          "A change request says what you want to do, when, and how you’d undo it. A manager reads it before anything happens.",
        hiddenWhen: "approved | !pin:fault",
        form: {
          fields: [
            {
              id: "what",
              label: "What will you do?",
              options: [
                "Choose one",
                "Restart the switch every Sunday",
                "Update the switch to version 4.2.3",
                "Replace all six card terminals",
              ],
            },
            {
              id: "when",
              label: "When?",
              options: ["Choose one", "Now", "Lunchtime", "Tonight at 7 pm, after closing"],
            },
            {
              id: "undo",
              label: "If it goes wrong?",
              options: ["Choose one", "It won’t", "Put back the saved copy of the current version"],
            },
          ],
          correct: { what: 2, when: 3, undo: 2 },
          mistakes: {
            what: {
              1: {
                message:
                  "That hides the fault, it doesn’t fix it. The first Sunday someone forgets, the shop goes down.",
              },
              3: { message: "The office computer drops too, so it can’t be the terminals." },
            },
            when: {
              1: { message: "The shop is full of customers. When would nobody notice?" },
              2: { message: "Lunch is the busiest time of the day there." },
            },
            undo: {
              1: { message: "I can’t approve a change without a way back. What’s your plan B?" },
            },
          },
          from: "Morgan",
          unchanged: "Please fill in all three, so I can decide.",
          success: "Approved for 7 pm. Good plan, and I like that you can undo it.",
          flag: "approved",
          button: "Send to Morgan",
          log: "Morgan Diaz approved the change for 7 pm.",
        },
      },
    ],
    testedLog: "Sam will warn the shop. The update runs itself at 7 pm and reports back.",
    steps: [
      {
        title: "Take the ticket and say hello",
        how: "In Tickets, open it and press ‘Assign to me’. Then say hello in Phone and chat.",
        tool: "phone",
        doneWhen: "met",
      },
      {
        title: "Look for a pattern",
        why: "One failure is bad luck. Three on a schedule is a clue.",
        how: "In Monitoring, choose Downtown shop switch and compare the dates. Pin the pattern.",
        tool: "monitoring",
        doneWhen: "pin:seven",
      },
      {
        title: "Find out which software it runs",
        how: "Open Remote access, connect to the switch, and in its terminal type: show version. Pin it.",
        tool: "remote",
        doneWhen: "pin:v421",
      },
      {
        title: "See if the maker knows about it",
        how: "In the Knowledge base, open the maker’s notes for this switch. Pin the fault.",
        tool: "knowledge",
        doneWhen: "pin:fault",
      },
      {
        title: "Save a way back",
        why: "Before you change anything, make sure you can undo it.",
        how: "In Remote access, on the switch, open Software and save a copy.",
        tool: "remote",
        doneWhen: "copy",
      },
      {
        title: "Ask for approval",
        how: "In Tickets, fill in the change request and send it to Morgan.",
        tool: "tickets",
        doneWhen: "approved",
      },
      {
        title: "Book the update",
        how: "In Remote access, on the switch, open Software and book it for 7 pm.",
        tool: "remote",
        doneWhen: "fixed",
      },
      {
        title: "Tell Sam the plan",
        how: "In Phone and chat, ask Sam to warn the shop.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Sam.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "It’s a firmware thing, I’ve got it.",
        reply: "OK, but what do I tell the shop? And what if it drops again this afternoon?",
      },
      {
        text: "Found it. The switch has a fault that stops it after seven days. The fix goes in tonight after closing. If the terminals drop before then, restart the switch as usual.",
        reply: "Brilliant. I’ll let the shop know.",
        best: true,
      },
      { text: "This won’t happen again.", reply: "Has it been fixed already, then?" },
    ],
    cause:
      "The switch’s software had a fault that stopped it seven days after every restart. Each restart fixed today and set up next week.",
    advice:
      "Fixing each drop is incident management. Finding out why it keeps happening is problem management, and planning the fix safely is change management.",
    realTools:
      "‘show version’ is a real command on Cisco switches. Change requests work this way in ServiceNow and Jira Service Management.",
  },
  {
    id: "INC000011",
    role: "casey",
    reporter: "jordan",
    title: "File server is almost out of space",
    about: "the file server",
    priority: 3,
    impact: 1,
    urgency: 1,
    openedAt: 536,
    words:
      "Three people have had ‘not enough space’ when saving today. The file server says it’s 98% full. Can you take a look?",
    facts: {
      nine: "9 GB free out of 500. On Friday there were 210 GB free.",
      logs: "One folder of log files is 204 GB, and still growing.",
      debug:
        "Someone turned on detailed logging on Friday to look into a printing fault. Nobody turned it off.",
    },
    lines: [
      {
        text: "When did people first notice?",
        matches: /when|first|start/i,
        answer: "The first call was this morning. Nobody mentioned it last week.",
      },
      {
        text: "Which folders are they saving to?",
        matches: /folder|where|which/i,
        answer: "All different ones. Finance, Marketing and HR.",
      },
      {
        text: "Can you ask them to try saving again?",
        matches: /try|save|again|now/i,
        answer: "All three say it’s working. Nice one.",
        after: "fixed",
        flag: "tested",
        minutes: 4,
      },
    ],
    systems: [
      {
        id: "disk",
        name: "File server disk",
        host: "files.acmeco.example, drive D",
        description: "Where everyone’s shared files are kept",
        history: "111111111000",
        problem: "98% full",
        events: [
          ["This morning", "98% full. 9 GB free of 500 GB."],
          ["Friday", "58% full. 210 GB free."],
        ],
        fact: "nine",
      },
    ],
    plannedWork: [
      {
        when: "Friday, 3:00 pm",
        what: "File server: detailed logging turned on to look into a printing fault",
        outcome: "No end date was given.",
        fact: "debug",
      },
      { when: "Friday, 6:00 pm", what: "Email: spam filter update", outcome: "Finished. Checked." },
    ],
    remote: [
      {
        name: "File server",
        subtitle: "files.acmeco.example",
        computer: "the file server",
        prompt: "PS D:\\>",
        commands: [
          {
            example: "Get-PSDrive D",
            description: "How full the disk is",
            matches: /^get-psdrive/,
            output: (t: TicketState) =>
              "Name     Used (GB)     Free (GB) Root\n----     ---------     --------- ----\nD        " +
              (t.flags.clear ? "   287.00        213.00" : "   491.00          9.00") +
              " D:\\",
            explanation: (t: TicketState) =>
              t.flags.clear
                ? "213 GB free. That’s back to normal."
                : "Only 9 GB free. Friday’s report said 210.",
            fact: "nine",
          },
          {
            example: "Get-ChildItem D:\\Logs",
            description: "What’s in the Logs folder",
            matches: /^(get-childitem|dir|ls|gci)\b.*logs/,
            output: (t: TicketState) =>
              t.flags.clear
                ? "print-debug.log      0.4 GB"
                : "Length     LastWriteTime   Name\n------     -------------   ----\n 71 GB     Saturday        print-debug-1.log\n 74 GB     Sunday          print-debug-2.log\n 59 GB     just now        print-debug-3.log",
            explanation: "‘Debug’ means write down every tiny detail. It started on Friday.",
            fact: "logs",
          },
        ],
        tabs: [
          {
            title: "Folders",
            intro: "The biggest folders on drive D.",
            rows: (t: TicketState): Row[] => [
              t.flags.clear ? ["Logs", "1 GB"] : ["Logs", "204 GB, growing", "logs"],
              ["Shared files", "226 GB, the usual"],
              ["Backups", "60 GB, the usual. The only spare copies"],
            ],
            actions: [
              {
                label: "Clear logs older than 14 days",
                requires: [
                  {
                    condition: "quiet",
                    message:
                      "You could, but they’re still pouring in. It would fill up again by tonight. Turn off whatever is making them first.",
                  },
                ],
                flag: "clear",
                reply: "204 GB is free again.",
                log: "Cleared the old log files.",
              },
              {
                label: "Delete the backups",
                minutes: 15,
                lesson:
                  "You deleted the only spare copies of everyone’s files to make room. Backups are never the thing to delete.",
                from: "Morgan",
                reply:
                  "Those were our only backups! I’ve stopped it in time. Please find what’s growing instead.",
              },
            ],
          },
          {
            title: "Logging settings",
            intro:
              "Programs can write a little in their log, or a lot. A lot helps while you investigate, but it fills a disk quickly.",
            form: {
              fields: [
                {
                  id: "lvl",
                  label: "Level of detail",
                  options: ["Everything (debug)", "Warnings and errors", "Nothing"],
                },
                { id: "warn", label: "Warn IT when the disk is 80% full", options: ["No", "Yes"] },
              ],
              correct: { lvl: 1, warn: 1 },
              mistakes: {
                lvl: {
                  2: {
                    message:
                      "With nothing written down, you’d be blind the next time something breaks.",
                  },
                },
              },
              unchanged:
                "Turn the detail down, and think about how you’d hear about this sooner next time.",
              success: "The log has gone quiet, and you’ll be warned at 80% from now on.",
              flag: "quiet",
              log: "Turned off detailed logging and set a warning at 80%.",
            },
          },
          { title: "Terminal", terminal: true },
        ],
      },
    ],
    fixedWhen: "quiet & clear",
    fixRestores: "disk",
    steps: [
      {
        title: "Take the ticket and say hello",
        how: "In Tickets, open it and press ‘Assign to me’. Then say hello in Phone and chat.",
        tool: "phone",
        doneWhen: "met",
      },
      {
        title: "See how fast it filled up",
        how: "In Monitoring, choose File server disk. Compare today with Friday, and pin it.",
        tool: "monitoring",
        doneWhen: "pin:nine",
      },
      {
        title: "Find what’s taking the space",
        why: "Two hundred gigabytes in a few days isn’t people saving spreadsheets. It’s a program.",
        how: "Open Remote access, connect to the file server, and look at Folders. Pin the odd one out.",
        tool: "remote",
        doneWhen: "pin:logs",
      },
      {
        title: "Find out what started on Friday",
        how: "In Monitoring, open ‘Planned work’. Pin what matches.",
        tool: "monitoring",
        doneWhen: "pin:debug",
      },
      {
        title: "Turn off the tap",
        why: "If you mop the floor with the tap running, you’ll be back tomorrow.",
        how: "On the file server, open Logging settings. Turn the detail down, add a warning at 80%, and save.",
        tool: "remote",
        doneWhen: "quiet",
      },
      {
        title: "Now clear the old logs",
        how: "On the file server, open Folders and clear the old logs.",
        tool: "remote",
        doneWhen: "clear",
      },
      {
        title: "Ask Jordan to check with people",
        how: "In Phone and chat.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Jordan.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Disk was full of verbose logs, cleared.",
        reply: "So can I tell people to save again?",
      },
      {
        text: "Tell people to save less.",
        reply: "They’re only saving spreadsheets. Is it fixed?",
      },
      {
        text: "There’s plenty of space again, so everyone can save as normal. A setting left on since Friday was filling the disk. It’s off now, and we’ll get a warning at 80% next time.",
        reply: "Perfect, I’ll let everyone know.",
        best: true,
      },
    ],
    cause:
      "Detailed logging was turned on for a quick investigation on Friday and never turned off.",
    advice:
      "When a disk fills quickly, find what’s growing before you delete anything. And never delete backups to make room.",
    realTools:
      "Get-PSDrive is a real PowerShell command. It’s safe to try on your own Windows PC: it only looks.",
  },
];
