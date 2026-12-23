import type { Row, Ticket, TicketState } from "../types";

// Sam's tickets: second line, with access to the servers.
export const SAM_TICKETS: Ticket[] = [
  {
    id: "INC000007",
    role: "sam",
    reporter: "riley",
    title: "Payroll system down right before the pay run",
    about: "the payroll system",
    priority: 1,
    impact: 2,
    urgency: 2,
    openedAt: 534,
    rings: true,
    words:
      "The payroll processing system is throwing a database error and the pay run is due this morning.",
    opening:
      "Finally! Payroll won’t open. It’s showing some database error, and I have to pay 200 people this morning.",
    facts: {
      err: "Payroll’s error: login failed for user svc_payroll.",
      since2: "Payroll’s logins have been failing since exactly 2 am.",
      rotated: "The password for svc_payroll was changed at 2 am, and payroll wasn’t told.",
      oldpw: "Payroll’s settings still hold the old database password, saved in September.",
    },
    lines: [
      {
        text: "What exactly does the error say?",
        matches: /error|say|message|exact|words/i,
        answer:
          "‘Cannot connect to database. Login failed for user svc_payroll.’ I don’t know who that is.",
        fact: "err",
      },
      {
        text: "When did it last work?",
        matches: /when|last|work|start/i,
        answer: "Yesterday at 5. Nobody’s been able to get in today.",
      },
      {
        text: "What’s the latest this can be fixed?",
        matches: /late|deadline|long|time|urgent|by when/i,
        answer: "The bank takes our file until one o’clock. After that, people get paid late.",
      },
      {
        text: "It’s connecting again. Can you open a test batch before the real one?",
        matches: /test|try|batch|now|again/i,
        answer: "The test batch opened… and the numbers look right. Starting the real one!",
        after: "fixed",
        flag: "tested",
        minutes: 5,
      },
    ],
    remote: [
      {
        name: "Payroll server",
        subtitle: "payroll.acmeco.example",
        computer: "the payroll server",
        prompt: "PS C:\\Payroll>",
        commands: [
          {
            example: "Get-Content payroll.log -Tail 4",
            description: "The newest 4 lines of the log",
            matches: /^get-content.*payroll\.log/,
            output: (t: TicketState) =>
              t.flags.fixed
                ? "INFO  Service starting\nINFO  Reading environment settings\nINFO  Connected to database 'payroll' as 'svc_payroll'\nINFO  Ready"
                : "09:01:02 ERROR Login failed for user 'svc_payroll'\n09:02:02 ERROR Login failed for user 'svc_payroll'\n09:03:02 ERROR Login failed for user 'svc_payroll'\n09:04:02 ERROR Login failed for user 'svc_payroll'",
            explanation: (t: TicketState) =>
              t.flags.fixed
                ? "Connected, and Ready. Now you can tell Riley."
                : "The same line every minute. The database is refusing this login.",
            sets: "checked",
            setsWhen: "fixed",
          },
          {
            example: "Get-Service PayrollService",
            description: "Is payroll running?",
            matches: /^get-service.*payroll/,
            output:
              "Status   Name               DisplayName\n------   ----               -----------\nRunning  PayrollService     Payroll",
            explanation: "Running only means it’s switched on. The log tells you if it’s working.",
          },
          {
            example: "Restart-Service PayrollService",
            description: "Stop it and start it again",
            matches: /^restart-service.*payrollservice/,
            output: "WARNING: Waiting for service 'PayrollService' to start...",
            action: {
              label: "Restart PayrollService",
              minutes: 3,
              requires: [
                {
                  condition: "pw",
                  message:
                    "It restarted, but the same login error was back within a minute. Something it needs is still wrong.",
                  lesson:
                    "Restarting before you’ve fixed the cause only costs time. The same error came straight back.",
                },
              ],
              flag: "fixed",
              reply: "It’s reading its settings now. Check the log to be sure.",
              log: "Restarted PayrollService.",
              restores: "pay",
            },
          },
        ],
        tabs: [
          {
            title: "Environment settings",
            intro: "The values payroll reads when it starts.",
            form: {
              fields: [
                {
                  id: "DB_HOST",
                  label: "DB_HOST",
                  hint: "Which server",
                  options: ["sql01.acmeco.example", "sql02.acmeco.example"],
                },
                {
                  id: "DB_NAME",
                  label: "DB_NAME",
                  hint: "Which database",
                  options: ["payroll", "payroll_test"],
                },
                {
                  id: "DB_USER",
                  label: "DB_USER",
                  hint: "Which account",
                  options: ["svc_payroll", "admin"],
                },
                {
                  id: "DB_PASSWORD",
                  label: "DB_PASSWORD",
                  hint: "Its password",
                  options: ["Saved in September", "From the password vault, changed 2 am today"],
                  fact: "oldpw",
                },
              ],
              correct: { DB_PASSWORD: 1 },
              mistakes: {
                DB_USER: {
                  1: { message: "Never run a program as admin to get around a login problem." },
                },
                DB_NAME: { 1: { message: "payroll_test is a practice copy, not the real one." } },
                DB_HOST: { 1: { message: "Payroll’s database is on sql01, and it’s healthy." } },
              },
              unchanged: "Nothing has changed. Which of these is older than last night?",
              success: "Payroll won’t use it until it’s restarted.",
              flag: "pw",
              button: "Save settings",
              log: "Updated payroll’s database password.",
            },
          },
          {
            title: "Services",
            intro: "The programs that run on this server.",
            rows: (t: TicketState): Row[] => [
              ["PayrollService", t.flags.fixed ? "Running" : "Running, with errors"],
              ["Print Spooler", "Running"],
              ["Windows Update", "Running"],
            ],
            actions: [
              {
                label: "Restart PayrollService",
                minutes: 3,
                requires: [
                  {
                    condition: "pw",
                    message:
                      "It restarted, but the same login error was back within a minute. Something it needs is still wrong.",
                    lesson:
                      "Restarting before you’ve fixed the cause only costs time. The same error came straight back.",
                  },
                ],
                flag: "fixed",
                reply: "It’s reading its settings now. Check the log to be sure.",
                log: "Restarted PayrollService.",
                restores: "pay",
              },
            ],
          },
          { title: "Terminal", terminal: true },
        ],
      },
      {
        name: "Database server",
        subtitle: "sql01.acmeco.example",
        tabs: [
          {
            title: "Services",
            intro: "Runs every database, including HR’s.",
            rows: [["SQL Server", "Running"]],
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
          },
        ],
      },
    ],
    steps: [
      {
        title: "Answer the phone",
        how: "Riley is calling. Press Answer.",
        tool: "phone",
        doneWhen: "met",
      },
      {
        title: "Get the exact words of the error",
        why: "‘Database error’ could be fifty things. The exact words usually point to one.",
        how: "In Phone and chat, ask Riley what the error says. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:err",
      },
      {
        title: "See what’s healthy and what isn’t",
        how: "In Monitoring, look at Payroll and then at the Database server. Pin when it started failing.",
        tool: "monitoring",
        doneWhen: "pin:since2",
      },
      {
        title: "Find out what happened at 2 am",
        how: "In Monitoring, open ‘Planned work’. Pin the one that matches.",
        tool: "monitoring",
        doneWhen: "pin:rotated",
      },
      {
        title: "Look at how payroll signs in",
        why: "If the password changed and payroll wasn’t told, it’s still using the old one.",
        how: "Open Remote access, connect to the payroll server, and open Environment settings. Pin what’s out of date.",
        tool: "remote",
        doneWhen: "pin:oldpw | pw",
      },
      {
        title: "Give payroll the new password",
        how: "In Environment settings, change DB_PASSWORD to the one from the password vault, and save.",
        tool: "remote",
        doneWhen: "pw",
      },
      {
        title: "Restart payroll",
        why: "A program only reads its settings when it starts.",
        how: "On the payroll server, open Services and restart PayrollService. Or type this in its terminal: Restart-Service PayrollService",
        tool: "remote",
        doneWhen: "fixed",
      },
      {
        title: "Check the log yourself",
        why: "Never tell someone it’s fixed until you’ve seen that it is.",
        how: "On the payroll server, open the terminal and type: Get-Content payroll.log -Tail 4",
        tool: "remote",
        doneWhen: "checked | tested",
      },
      {
        title: "Ask Riley to try a test batch",
        how: "In Phone and chat, ask Riley to open a test batch.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Riley.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "The svc_payroll credential was stale after rotation.",
        reply: "I’ll take your word for it!",
      },
      {
        text: "Payroll was still using an old password after a change last night. It has the new one now, and I’m adding payroll to the list so it isn’t missed next time.",
        reply: "You’ve saved a lot of people’s payday. Thank you!",
        best: true,
      },
      { text: "All done, let me know if it breaks.", reply: "Is it likely to break?" },
    ],
    cause:
      "The password payroll uses for its database was changed at 2 am, and nobody updated payroll.",
    advice:
      "Programs have accounts too, called service accounts. When their password changes, everything that uses it has to be updated.",
    realTools:
      "The server screens work like Windows Server over Remote Desktop. Password vaults include CyberArk and Azure Key Vault.",
  },
  {
    id: "INC000001",
    role: "sam",
    reporter: "alex",
    title: "Card payment terminals down store-wide",
    about: "the card terminals",
    priority: 1,
    impact: 2,
    urgency: 2,
    openedAt: 539,
    words:
      "All POS terminals at the downtown branch are showing ‘connection lost’. No card payments possible, cash only.",
    facts: {
      shopall:
        "The shop’s office computer lost its internet too, so it isn’t only the card terminals.",
      before: "It has happened about twice before this month.",
      swdown: "The shop’s router is up, but its network switch has stopped answering.",
      work: "There’s a known workaround: restart the shop’s network switch. It takes about two minutes.",
    },
    lines: [
      {
        text: "Is anything else in the shop offline?",
        matches: /anything else|other|computer|office/i,
        answer: "The office computer has no internet either. The lights and tills are on.",
        fact: "shopall",
      },
      {
        text: "Has this happened before?",
        matches: /before|again|often/i,
        answer: "Yes, about twice this month. Someone came out and it just started working again.",
        fact: "before",
      },
      {
        text: "Find the small box labelled ‘Network switch’. Unplug its power, count to ten, and plug it back in.",
        matches: /switch|unplug|restart|box/i,
        answer:
          "Found it, there’s a card next to it with the same steps. Lights are flashing… now they’re steady.",
        after: "pin:swdown | pin:work",
        flag: "fixed",
        minutes: 4,
        log: "Talked the shop through restarting the network switch.",
        restores: "shop",
      },
      {
        text: "Can you try a card payment now?",
        matches: /card|pay|try|now/i,
        answer: "It went through! All six are back, and the queue’s moving.",
        after: "fixed",
        flag: "tested",
        minutes: 2,
      },
    ],
    systems: [
      {
        id: "shop",
        name: "Downtown shop",
        host: "downtown.acmeco.example",
        description: "Everything on the shop’s network",
        history: "111111111111",
        problem: "Router is up, network switch isn’t answering",
        events: [
          [
            "8:56 am",
            "Network switch stopped answering. Everything plugged into it dropped at once.",
          ],
          ["8:56 am", "Internet line and router: working"],
        ],
        fact: "swdown",
      },
      {
        id: "cards",
        name: "Card payment company",
        host: "Outside company",
        description: "Handles card payments for lots of shops",
        history: "111111111111",
        events: [["9:00 am", "No problems reported. Other shops are taking payments."]],
      },
    ],
    devices: [
      {
        name: "Card terminal 3",
        subtitle: "Downtown shop. All six are the same",
        tabs: [
          {
            title: "About",
            rows: [
              ["Status", (t: TicketState) => (t.flags.fixed ? "Online" : "Offline since 8:56 am")],
              ["Settings", "Correct, not changed"],
            ],
            actions: [
              {
                label: "Reset all six to factory settings",
                minutes: 25,
                lesson:
                  "You wiped the terminals’ settings when nothing was wrong with them. Find out what failed before you reset anything.",
                from: "Alex",
                reply: "Now they’re asking for a setup code! What did you do?",
              },
              {
                label: "Send six replacements",
                minutes: 15,
                lesson:
                  "You sent six new terminals for a fault somewhere else. When everything fails at once, look for the one thing they share.",
                from: "The supplier",
                reply: "They’ll arrive tomorrow. The shop is still taking cash only.",
              },
            ],
          },
        ],
      },
    ],
    steps: [
      {
        title: "Take the ticket and say hello",
        how: "In Tickets, open it and press ‘Assign to me’. Then say hello in Phone and chat.",
        tool: "phone",
        doneWhen: "met",
      },
      {
        title: "Find out what else went down",
        why: "Six machines don’t break at the same moment. They share something.",
        how: "In Phone and chat, ask Alex if anything else is offline. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:shopall",
      },
      {
        title: "Find where the connection stops",
        how: "In Monitoring, choose Downtown shop. Pin what isn’t answering.",
        tool: "monitoring",
        doneWhen: "pin:swdown",
      },
      {
        title: "Check if there’s a known fix",
        why: "Alex says it has happened before, so someone may have written it down.",
        how: "Open the Knowledge base and find the article about the shop’s card terminals. Pin it.",
        tool: "knowledge",
        doneWhen: "pin:work | fixed",
      },
      {
        title: "Talk the shop through it",
        how: "In Phone and chat, tell Alex how to restart the network switch.",
        tool: "phone",
        doneWhen: "fixed",
      },
      {
        title: "Ask for a real card payment",
        how: "In Phone and chat, ask Alex to try one.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Alex.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Switch rebooted. Known error, see PRB000001.",
        reply: "Is that good? Can I start taking cards?",
      },
      { text: "All sorted, it won’t happen again.", reply: "That’s what they told us last time." },
      {
        text: "You can take cards again. The box that connects the terminals had stuck, and restarting it cleared it. It has happened before, so third line is working on a permanent fix.",
        reply: "Cards are going through. Thank you!",
        best: true,
      },
    ],
    cause:
      "The network switch, the box that joins the shop’s terminals together, had frozen. It’s a known problem with a workaround.",
    advice:
      "Get people working first, then stop it coming back. The first part is incident management. The second is problem management, and it’s Casey’s ticket.",
    realTools: "Network monitoring works like Cisco Meraki, PRTG or SolarWinds.",
  },
  {
    id: "INC000009",
    role: "sam",
    reporter: "quinn",
    title: "Video calls freezing for everyone on our floor",
    about: "the video calls",
    priority: 2,
    impact: 1,
    urgency: 2,
    openedAt: 538,
    words:
      "Every video call on the 4th floor keeps freezing. It’s been like this since about ten to nine and we have back to back meetings.",
    people: {
      quinn: {
        name: "Quinn Alvarez",
        job: "Operations manager",
        department: "Operations",
        staffNumber: "27743",
        email: "quinn.alvarez@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Operations"],
      },
    },
    facts: {
      slowall: "Everything is slow on floor 4, not only video. Floor 3 is fine.",
      full: "Floor 4’s connection has been 100% full since 8:50 am. Most of it is one computer, MEETING-4.",
      bk: "MEETING-4 is copying a huge backup to the internet. It’s set for 8:50 am, not 8:50 pm.",
    },
    lines: [
      {
        text: "Is it only video calls, and only your floor?",
        matches: /only|other|floor|video|everything/i,
        answer: "Everything’s slow, really. I called someone on 3, and they’re fine.",
        fact: "slowall",
      },
      {
        text: "Is it the same on a network cable?",
        matches: /cable|wi-?fi|wired/i,
        answer: "The people with a cable are just as bad. It’s not only the Wi-Fi.",
      },
      {
        text: "Could everyone turn their cameras off for now?",
        matches: /camera/i,
        answer: "We’ve tried that. It helps a tiny bit.",
      },
      {
        text: "Can you try a video call now?",
        matches: /try|now|call/i,
        answer: "Smooth as anything!",
        after: "fixed",
        flag: "tested",
        minutes: 3,
      },
    ],
    systems: [
      {
        id: "fl4",
        name: "Floor 4 network",
        host: "floor4.acmeco.example",
        description: "The connection everyone on floor 4 shares",
        history: "111111111110",
        problem: "100% full",
        events: [
          ["8:50 am", "Went from 12% to 100% full. MEETING-4 is using 91% of it."],
          ["8:00 am", "12% full, normal"],
        ],
        fact: "full",
        actions: [
          {
            label: "Restart floor 4’s network",
            minutes: 15,
            lesson:
              "You restarted the network and dropped forty people out of their meetings. It filled up again because the cause was still running.",
            from: "Quinn",
            reply: "We all just got cut off! And now it’s slow again.",
          },
        ],
      },
      {
        id: "inet",
        name: "Main internet line",
        host: "Whole building",
        description: "The building’s connection to the internet",
        history: "111111111111",
        events: [["9:00 am", "34% full, normal"]],
      },
    ],
    remote: [
      {
        name: "MEETING-4",
        subtitle: "Computer in the 4th floor meeting room",
        tabs: [
          {
            title: "What’s running",
            intro: "Sorted by how much of the network each one uses.",
            rows: (t: TicketState): Row[] => [
              t.flags.stop
                ? ["Backup", "Stopped"]
                : ["Backup, copying 380 GB", "91% of the floor’s connection", "bk"],
              ["Windows Update", "0%"],
              ["Meeting room calendar", "0%"],
            ],
            actions: [
              {
                label: "Stop the backup",
                requires: [
                  {
                    condition: "pin:bk",
                    message: "Pin what you’ve found first, so the ticket shows why you stopped it.",
                  },
                ],
                flag: "stop",
                reply:
                  "Stopped. The floor’s connection is dropping back to normal. Now, what will stop this happening tomorrow?",
                log: "Stopped the backup on MEETING-4.",
              },
            ],
          },
          {
            title: "Task Scheduler",
            intro: "Jobs this computer does by itself.",
            form: {
              fields: [
                {
                  id: "on",
                  label: "Backup",
                  hint: "Copies this computer’s files somewhere safe",
                  options: ["On", "Off"],
                },
                {
                  id: "at",
                  label: "Starts at",
                  hint: "Every day",
                  options: ["8:50 am", "12:30 pm", "8:50 pm"],
                },
              ],
              correct: { at: 2 },
              mistakes: {
                on: { 1: { message: "Then there’s no backup at all. Move it, don’t lose it." } },
                at: {
                  1: {
                    message:
                      "People are still in meetings at lunchtime. When is the building empty?",
                  },
                },
              },
              unchanged: "Nothing has changed. When is nobody using the network?",
              success: "The backup will run in the evening from now on.",
              flag: "moved",
              log: "Moved the backup to 8:50 pm.",
            },
          },
        ],
      },
    ],
    fixedWhen: "stop & moved",
    fixRestores: "fl4",
    steps: [
      {
        title: "Take the ticket and say hello",
        how: "In Tickets, open it and press ‘Assign to me’. Then say hello in Phone and chat.",
        tool: "phone",
        doneWhen: "met",
      },
      {
        title: "Find out how wide it is",
        how: "In Phone and chat, ask Quinn if it’s only video, and only this floor. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:slowall",
      },
      {
        title: "See how busy the network is",
        why: "A network is like a road. When it’s full, everything slows down, and video suffers first.",
        how: "In Monitoring, choose Floor 4 network. Pin what’s filling it.",
        tool: "monitoring",
        doneWhen: "pin:full",
      },
      {
        title: "See what that computer is doing",
        how: "Open Remote access, connect to MEETING-4, and look at what’s running. Pin it.",
        tool: "remote",
        doneWhen: "pin:bk",
      },
      {
        title: "Stop it",
        how: "On MEETING-4, press ‘Stop the backup’.",
        tool: "remote",
        doneWhen: "stop",
      },
      {
        title: "Make sure it doesn’t come back tomorrow",
        why: "Stopping it fixes today. Moving it fixes every day.",
        how: "On MEETING-4, open Task Scheduler. Move the backup to a time when nobody is there, and save.",
        tool: "remote",
        doneWhen: "moved",
      },
      {
        title: "Ask Quinn to try a call",
        how: "In Phone and chat.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Quinn.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Video should be smooth again. A backup was running in the middle of the morning and using the whole floor’s connection. I’ve moved it to the evening.",
        reply: "Thanks, just in time for my next meeting.",
        best: true,
      },
      {
        text: "Bandwidth saturation on the 4F uplink, now remediated.",
        reply: "Is that a yes? Can we use video?",
      },
      {
        text: "Please use less video next time.",
        reply: "We have meetings all day. Is it fixed or not?",
      },
    ],
    cause:
      "A backup was set for the morning instead of the evening, and used up the floor’s whole connection.",
    advice:
      "When something is slow for everyone, find out what’s using it all up before you restart or buy anything.",
    realTools:
      "Task Scheduler is part of Windows, and you can open it on your own PC. Network monitoring works like PRTG, SolarWinds or Meraki.",
  },
];
