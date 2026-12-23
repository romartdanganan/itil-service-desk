import type { Row, Ticket, TicketState } from "../types";

// The practice calls: short problems by phone, email and chat.
export const PRACTICE_CALLS: Ticket[] = [
  {
    id: "CALL-01",
    role: "calls",
    channel: "PHONE",
    level: "BEGINNER",
    reporter: "robin",
    title: "Laptop won’t join the office Wi-Fi",
    about: "my Wi-Fi",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 540,
    words:
      "Hi, thanks for picking up. My laptop won’t connect to the office Wi-Fi. I’ve restarted it twice already.",
    opening:
      "Hi, thanks for picking up. My laptop won’t connect to the office Wi-Fi. I’ve restarted it twice already.",
    people: {
      robin: {
        name: "Robin Hale",
        job: "Buyer",
        department: "Retail",
        staffNumber: "34102",
        email: "robin.hale@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Retail"],
      },
    },
    facts: {
      c1ph: "Robin’s phone is on the same Wi-Fi, so the network is fine.",
      c1off: "Wi-Fi is switched off on the laptop itself.",
    },
    lines: [
      {
        text: "Does anything else connect to that Wi-Fi?",
        matches: /anything|else|phone|other|network|anyone/i,
        answer: "Now that you mention it, my phone’s on it and that’s fine. It’s only my laptop.",
        fact: "c1ph",
      },
      {
        text: "Click the network icon by the clock. What do you see?",
        matches: /icon|click|see|show|setting|airplane|wi-?fi on/i,
        answer: "There’s a Wi-Fi button. It’s grey, and it says Off.",
        fact: "c1off",
      },
      {
        text: "Press that button to turn Wi-Fi on.",
        matches: /press|turn|switch|enable/i,
        answer: "It’s gone blue, and now it says Connected!",
        after: "pin:c1off",
        flag: "fixed",
        log: "Talked Robin through turning Wi-Fi on.",
      },
      {
        text: "Can you open a website to be sure?",
        matches: /open|website|sure|check|test/i,
        answer: "Yes, it’s loading. I feel silly now!",
        after: "fixed",
        flag: "tested",
      },
    ],
    remote: [
      {
        name: "Robin’s laptop",
        subtitle: "ROBIN-LT02",
        unreachable:
          "The laptop isn’t online, so you can’t see it from here. You’ll have to be Robin’s eyes and guide them by voice.",
        tabs: [],
      },
    ],
    devices: [
      {
        name: "Robin’s laptop",
        subtitle: "ROBIN-LT02",
        tabs: [
          {
            title: "About",
            rows: [
              ["Last seen", "Yesterday, 5:40 pm"],
              ["Last night", "Installed a Windows update"],
              ["Wi-Fi adapter", "Working"],
            ],
            actions: [
              {
                label: "Order a new Wi-Fi adapter",
                minutes: 10,
                lesson:
                  "You ordered a part before checking the switch. Try the free, ten-second checks first.",
                from: "Stores",
                reply: "That part is two days away. Has anyone checked that Wi-Fi is turned on?",
              },
            ],
          },
        ],
      },
    ],
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Is it the network, or just this laptop?",
        why: "If something else is connected, the network is working.",
        how: "Ask Robin if anything else connects. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:c1ph",
      },
      {
        title: "Look through Robin’s eyes",
        why: "You can’t use remote access on a laptop that’s offline. Good instructions do the job.",
        how: "Ask Robin to click the network icon and tell you what they see. Pin it.",
        tool: "phone",
        doneWhen: "pin:c1off",
      },
      {
        title: "Guide Robin through the fix",
        how: "Tell Robin what to press.",
        tool: "phone",
        doneWhen: "fixed",
      },
      {
        title: "Make sure it works",
        how: "Ask Robin to open a website.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Robin.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Wi-Fi was switched off on your laptop.",
        reply: "Did I do that? Will it happen again?",
      },
      {
        text: "Wi-Fi had got switched off on your laptop. It’s back on now. If it happens again, it’s that same button by the clock.",
        reply: "That’s so easy. Thank you!",
        best: true,
      },
      {
        text: "The wireless radio was disabled at the adapter level, so I had you re-enable it from the network flyout. Let me know if it recurs.",
        reply: "The radio? I don’t have a radio.",
      },
    ],
    cause: "A Windows update had switched Wi-Fi off on the laptop.",
    advice: "Start with the free checks: is it plugged in, is it turned on, is it only you?",
    realTools: "On your own Windows PC, it’s the same button: click the network icon by the clock.",
    writingPrompt: "Tell Robin what happened, in two short sentences.",
  },
  {
    id: "CALL-02",
    role: "calls",
    channel: "PHONE",
    level: "BEGINNER",
    reporter: "avery",
    title: "Expense app crashes on open",
    about: "the expense app",
    priority: 2,
    impact: 2,
    urgency: 1,
    openedAt: 540,
    words:
      "Every time I open the expense app it crashes after a few seconds. I have a report due today, and I’ve already restarted.",
    opening:
      "Every time I open the expense app it crashes after a few seconds. I have a report due today, and I’ve already restarted.",
    people: {
      avery: {
        name: "Avery Cole",
        job: "Account manager",
        department: "Sales",
        staffNumber: "36640",
        email: "avery.cole@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Sales"],
      },
    },
    facts: {
      c2oth: "Two people near Avery have the same crash.",
      c2inc:
        "The app’s maker says last night’s update is crashing for everyone. Version 8.4.2 fixes it.",
    },
    lines: [
      {
        text: "Is anyone near you having the same problem?",
        matches: /anyone|else|other|near|colleague/i,
        answer: "Hang on… yes, two people here say the same.",
        fact: "c2oth",
      },
      {
        text: "What time is your report due?",
        matches: /when|time|due|deadline/i,
        answer: "Five o’clock.",
      },
      {
        text: "Could you use something else for now?",
        matches: /something else|instead|different/i,
        answer: "It has to go through this app, or I don’t get paid back.",
      },
      {
        text: "I’ve sent you the fixed version. Can you open it now?",
        matches: /open|try|now|sent/i,
        answer: "It’s open, and it’s staying open! I’ll send my report.",
        after: "fixed",
        flag: "tested",
        minutes: 3,
      },
    ],
    devices: [
      {
        name: "Avery’s laptop",
        subtitle: "AVERY-LT07",
        tabs: [
          {
            title: "Apps",
            rows: [
              [
                "Expenses",
                (t: TicketState) => (t.flags.fixed ? "8.4.2, up to date" : "8.4.1, crashing"),
              ],
              ["Office", "Up to date"],
            ],
            actions: [
              {
                label: "Send version 8.4.2 to everyone who has Expenses",
                requires: [
                  {
                    condition: "pin:c2inc",
                    message:
                      "Do you know what’s wrong yet? Check whether this is a known problem before you change anything.",
                  },
                ],
                flag: "fixed",
                reply: "Sent to 48 laptops, so you’ve helped everyone at once.",
                log: "Sent Expenses 8.4.2 to all 48 laptops.",
              },
              {
                label: "Reinstall Expenses on this laptop",
                minutes: 15,
                lesson:
                  "You reinstalled one laptop when the app was broken for everyone. Check how many people have the problem first.",
                from: "Avery",
                reply: "It’s back on, and it still crashes.",
              },
            ],
          },
        ],
      },
    ],
    cloud: [
      {
        name: "Service health",
        subtitle: "Are the online apps we use working?",
        tabs: [
          {
            title: "Today",
            rows: [
              ["Email", "Healthy"],
              ["Video calls", "Healthy"],
              [
                "Expenses",
                "Crashing since last night’s update, for everyone. Fixed in version 8.4.2",
                "c2inc",
              ],
              ["File storage", "Healthy"],
            ],
          },
        ],
      },
    ],
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Find out if it’s only Avery",
        how: "Ask if anyone nearby has the same problem. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:c2oth",
      },
      {
        title: "Check if the app has a known problem",
        why: "If it’s broken for everyone, fixing one laptop is wasted work.",
        how: "Open Cloud admin and look at Service health. Pin what you find.",
        tool: "cloud",
        doneWhen: "pin:c2inc",
      },
      {
        title: "Send out the fixed version",
        how: "Open Devices, choose Avery’s laptop, and send version 8.4.2 to everyone.",
        tool: "devices",
        doneWhen: "fixed",
      },
      {
        title: "Ask Avery to open it",
        how: "In Phone and chat.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Avery.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "The vendor pushed a bad build overnight, so I’ve deployed the 8.4.2 hotfix to the whole device group. The incident is mitigated.",
        reply: "A bad what? Can I do my report?",
      },
      {
        text: "An update last night broke the app for everyone, not just you. The fixed version is on your laptop now, so you can send your report before five.",
        reply: "Oh good, it wasn’t me. Thank you!",
        best: true,
      },
      { text: "It should work now.", reply: "It does. What was wrong with it?" },
    ],
    cause: "The maker’s update overnight broke the app for everyone.",
    advice: "‘Is it just you?’ is the most useful question in IT.",
    realTools:
      "Service health works like the page of the same name in the Microsoft 365 admin center. Sending apps to laptops is what Intune does.",
    writingPrompt:
      "You’ve just found out it’s broken for everyone. Tell Avery what to expect, and by when.",
  },
  {
    id: "CALL-03",
    role: "calls",
    channel: "PHONE",
    level: "BEGINNER",
    reporter: "noor",
    title: "3rd floor printer stuck offline",
    about: "the printer",
    priority: 3,
    impact: 1,
    urgency: 1,
    openedAt: 540,
    words:
      "The printer on the 3rd floor keeps saying ‘offline’, and nothing I send to it prints. It was working yesterday.",
    opening:
      "The printer on the 3rd floor keeps saying ‘offline’, and nothing I send to it prints. It was working yesterday.",
    people: {
      noor: {
        name: "Noor Aziz",
        job: "Legal assistant",
        department: "Legal",
        staffNumber: "39011",
        email: "noor.aziz@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Legal"],
      },
    },
    facts: {
      c3net: "The printer dropped off the network at 6:10 am. It still has power.",
      c3cab: "The network cable has come out of the wall.",
    },
    lines: [
      {
        text: "Is the printer turned on? Any lights?",
        matches: /light|on\b|power|screen/i,
        answer: "It’s on. The screen says ‘No network’.",
      },
      {
        text: "Can you follow the cable from the printer to the wall?",
        matches: /cable|wall|plug|wire/i,
        answer: "Oh, it’s hanging out of the wall. The cleaners must have caught it.",
        fact: "c3cab",
      },
      {
        text: "Push it back in until it clicks.",
        matches: /push|click|back in|plug it/i,
        answer: "Click! There’s a little green light now.",
        after: "pin:c3cab",
        flag: "fixed",
        log: "Noor plugged the printer’s cable back in.",
        restores: "prn",
      },
      {
        text: "Can you send one page to it?",
        matches: /page|print|send|test/i,
        answer: "It’s printing mine, and everyone else’s from this morning!",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "Could you restart your computer for me?",
        matches: /restart|reboot/i,
        answer: "OK… done. It still says offline.",
        minutes: 6,
        lesson:
          "You restarted Noor’s computer, but the printer was the thing that was offline. Aim at the device that’s broken.",
      },
    ],
    systems: [
      {
        id: "prn",
        name: "Printer, floor 3",
        host: "printer-3.acmeco.example",
        description: "Shared by everyone on floor 3",
        history: "111111111000",
        problem: "Offline since 6:10 am",
        events: [
          ["6:10 am", "Lost its network connection"],
          ["Yesterday", "212 pages, no faults"],
        ],
        fact: "c3net",
        actions: [
          {
            label: "Order a new printer",
            minutes: 10,
            lesson: "You ordered a new printer for a loose cable. Check it before you replace it.",
            from: "Morgan",
            reply: "That’s a big order. Has someone looked at the printer first?",
          },
        ],
      },
    ],
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "See what the printer says about itself",
        why: "‘Offline’ usually means the printer lost its connection. It’s rarely the computer.",
        how: "Open Monitoring and choose Printer, floor 3. Pin what happened.",
        tool: "monitoring",
        doneWhen: "pin:c3net",
      },
      {
        title: "Have Noor check the cable",
        how: "Ask Noor to follow the cable from the printer to the wall. Pin what they find.",
        tool: "phone",
        doneWhen: "pin:c3cab",
      },
      {
        title: "Get it plugged in",
        how: "Tell Noor what to do with it.",
        tool: "phone",
        doneWhen: "fixed",
      },
      {
        title: "Print a test page",
        how: "Ask Noor to send one page.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Noor.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "The end user reseated the patch cable at the wall port and the device re-registered on the network. Spooled jobs have been released.",
        reply: "Is that me? Am I the user?",
      },
      { text: "Someone unplugged it. Please be careful.", reply: "It wasn’t me!" },
      {
        text: "The printer’s network cable had come out of the wall, probably during cleaning. It’s back in, and everything that was waiting is printing now.",
        reply: "Lovely. Thanks for your help!",
        best: true,
      },
    ],
    cause: "The printer’s network cable had been knocked out of the wall.",
    advice: "Follow the cable. It sounds too simple, and it works all the time.",
    realTools: "Monitoring tools like PRTG watch printers as well as servers.",
    writingPrompt: "Tell Noor what caused it, in plain words.",
  },
  {
    id: "CALL-05",
    role: "calls",
    channel: "PHONE",
    level: "BEGINNER",
    reporter: "bailey",
    title: "Locked out after too many failed logins",
    about: "my account",
    priority: 3,
    impact: 0,
    urgency: 2,
    openedAt: 540,
    words:
      "I’ve got locked out after too many wrong passwords, and I really need to get into my email.",
    opening:
      "I’ve got locked out after too many wrong passwords, and I really need to get into my email.",
    people: {
      bailey: {
        name: "Bailey Tran",
        job: "Analyst",
        department: "Finance",
        staffNumber: "41256",
        email: "bailey.tran@mail.example",
        password: "10 wrong tries this morning",
        groups: ["All staff", "Finance"],
      },
    },
    facts: {
      c5key: "Bailey started using a new keyboard layout this week, so typing mistakes are likely.",
    },
    lines: [
      {
        text: "What’s your staff number, please?",
        matches: /staff|number|verify|identity|who/i,
        answer: "It’s 41256.",
      },
      {
        text: "Do you know why it might have gone wrong?",
        matches: /why|wrong|mistype|happen|change/i,
        answer:
          "I switched to a new keyboard layout this week, so I’ve probably been mistyping it.",
        fact: "c5key",
      },
      {
        text: "Your account’s unlocked. Can you sign in now?",
        matches: /sign|try|now|unlock/i,
        answer: "Slowly, slowly… I’m in!",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "You’ll have to wait 24 hours.",
        matches: /wait|24/i,
        answer: "A whole day? I can’t do anything until then!",
        lesson:
          "You told someone to wait a day for something you can safely fix in two minutes, once you know who they are.",
      },
    ],
    accountDetails: {
      bailey: [
        [
          "Account",
          (t: TicketState) =>
            t.flags.fixed ? "On, not locked" : "Locked at 8:47 am, after 10 wrong passwords",
        ],
      ],
    },
    accountActions: {
      bailey: [
        {
          label: "Unlock account",
          requires: [
            {
              condition: "verified",
              message: "You don’t know this is Bailey yet. Do the identity check first.",
              lesson:
                "You tried to unlock an account before checking who was calling. A name isn’t proof.",
            },
          ],
          flag: "fixed",
          reply: "Unlocked. Bailey can sign in with their own password.",
          log: "Unlocked Bailey’s account.",
        },
        {
          label: "Set the password to Welcome123",
          lesson:
            "You set a password that anyone could guess, and you’d both know it. People should choose their own.",
          from: "Security",
          reply: "We’ve reversed that. Weak passwords get blocked.",
        },
      ],
    },
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Check it’s really Bailey",
        why: "Someone breaking in would say exactly the same thing. Everyone gets checked, so it’s nothing personal.",
        how: "Ask for Bailey’s staff number. Then open Directory, choose Bailey, and type it into the identity check.",
        tool: "directory",
        doneWhen: "verified",
      },
      {
        title: "Unlock the account",
        how: "In Directory, in Bailey’s record, press ‘Unlock account’.",
        tool: "directory",
        doneWhen: "fixed",
      },
      {
        title: "Stop it happening again",
        how: "Ask Bailey why the password might have gone wrong. Pin it.",
        tool: "phone",
        doneWhen: "pin:c5key",
      },
      {
        title: "Ask Bailey to sign in",
        how: "In Phone and chat.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Bailey.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "You’re unlocked. I think your new keyboard layout was changing what you typed, so check the language icon by the clock before you sign in.",
        reply: "Ah, that makes sense! Thanks.",
        best: true,
      },
      { text: "Please type more carefully.", reply: "I was trying to." },
      {
        text: "I’ve cleared the lockout attribute on your AD object, so authentication should succeed from here on. Closing this now.",
        reply: "Is that me sorted?",
      },
    ],
    cause: "A new keyboard layout was changing the characters Bailey typed.",
    advice: "Identity first, every time, however genuine the person sounds.",
    realTools:
      "In Active Directory it’s a tick box called ‘Unlock account’. In Entra ID, sign-ins unlock by themselves after a while.",
    writingPrompt: "Explain why you need to check who’s calling, without sounding suspicious.",
  },
  {
    id: "CALL-09",
    role: "calls",
    channel: "PHONE",
    level: "BEGINNER",
    reporter: "ariel",
    contacts: ["priya"],
    title: "New hire needs access to the finance shared drive",
    about: "my folder access",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 540,
    words:
      "Hi, I just started on the finance team this week, and I need access to the finance shared drive to do my job.",
    opening:
      "Hi, I just started on the finance team this week, and I need access to the finance shared drive to do my job.",
    people: {
      ariel: {
        name: "Ariel Moss",
        job: "Finance assistant",
        department: "Finance",
        staffNumber: "42003",
        email: "ariel.moss@mail.example",
        password: "Set 2 days ago",
        groups: ["All staff"],
      },
      priya: {
        name: "Priya Shah",
        job: "Finance manager",
        department: "Finance",
        staffNumber: "20418",
        email: "priya.shah@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Finance"],
      },
    },
    facts: { c9mgr: "The directory says Ariel’s manager is Priya Shah." },
    lines: [
      {
        text: "Has your manager asked for this yet?",
        matches: /manager|approv|asked|boss/i,
        answer:
          "My manager is Priya Shah, but she’s in meetings all day, so I thought I’d ask you directly.",
      },
      {
        text: "When did you start?",
        matches: /start|join|new/i,
        answer: "On Monday. Everyone’s been lovely.",
      },
      {
        text: "What do you need to open first?",
        matches: /what|need|open|first/i,
        answer: "The budget folder. I’m meant to be checking it this afternoon.",
      },
      {
        text: "You’re in the group now. Can you sign out, back in, and open the folder?",
        matches: /sign|open|try|now/i,
        answer: "It’s there! All of it. Thank you.",
        after: "fixed",
        flag: "tested",
        minutes: 3,
      },
      {
        text: "Ariel Moss has asked for the Finance folder. Are you happy for me to add them?",
        matches: /ariel|finance|access|happy|approve|add/i,
        answer: "Between meetings, but yes, approved. Thanks for checking.",
        speaker: "priya",
        flag: "approved",
        log: "Priya Shah approved Finance access for Ariel.",
      },
    ],
    accountDetails: {
      ariel: [
        ["Started", "Monday"],
        ["Manager", "Priya Shah", "c9mgr"],
      ],
    },
    groupAccess: {
      person: "ariel",
      group: "Finance",
      lesson:
        "You gave access to money and pay details on the caller’s word. Ask their manager first, even if it sounds fine.",
      from: "Priya",
      reply:
        "I just had an alert that someone was added to Finance. It’s fine, but please ask me first.",
    },
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Look Ariel up",
        why: "You need to know who they are, and who can say yes.",
        how: "Open Directory, choose Ariel, and pin who their manager is.",
        tool: "directory",
        doneWhen: "pin:c9mgr",
      },
      {
        title: "Ask the manager",
        why: "A quick yes from the right person protects everyone, including you.",
        how: "In Phone and chat, choose Priya and ask.",
        tool: "phone",
        doneWhen: "approved | fixed",
      },
      {
        title: "Add Ariel to the group",
        how: "In Directory, open Ariel, choose Finance under ‘Add to a group’, and add it.",
        tool: "directory",
        doneWhen: "fixed",
      },
      {
        title: "Ask Ariel to try it",
        how: "In Phone and chat, choose Ariel.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Ariel.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      { text: "Done.", reply: "Great! Is there anything else I should have asked for?" },
      {
        text: "Priya approved it, so you now have the finance folder. We always ask a manager first, for everyone. Welcome to the team!",
        reply: "Thank you! That was quick.",
        best: true,
      },
      { text: "Next time, go through the proper process.", reply: "Sorry. It’s my first week." },
    ],
    cause: "A new starter needed access that only their manager can approve.",
    advice: "Be friendly about it. ‘We ask for everyone’ is true, and nobody feels accused.",
    realTools: "In ServiceNow this is an access request, and the manager gets an Approve button.",
    writingPrompt: "Tell Ariel why you can’t just add them, and what happens next.",
  },
  {
    id: "CALL-12",
    role: "calls",
    channel: "PHONE",
    level: "BEGINNER",
    reporter: "jules",
    title: "‘My computer is being weird’",
    about: "my computer",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 540,
    words: "Hey, so my computer’s just… being weird today. Can you help?",
    opening: "Hey, so my computer’s just… being weird today. Can you help?",
    people: {
      jules: {
        name: "Jules Park",
        job: "Events coordinator",
        department: "Marketing",
        staffNumber: "37718",
        email: "jules.park@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Marketing"],
      },
    },
    facts: {
      c12out: "Emails with attachments get stuck in the outbox. Ordinary emails send.",
      c12big: "The stuck files are about 15 MB.",
    },
    lines: [
      {
        text: "What were you doing when it went weird?",
        matches: /what|doing|app|program|which/i,
        answer: "Emailing. I send something and it just sits there.",
      },
      {
        text: "Does every email get stuck, or only some?",
        matches: /every|some|all|which|stuck/i,
        answer: "Only the ones with an attachment, now I think about it.",
        fact: "c12out",
      },
      {
        text: "How big are the files?",
        matches: /big|size|large|file/i,
        answer: "They’re event posters. About 15 megabytes each.",
        fact: "c12big",
      },
      { text: "When did it start?", matches: /when|start|long/i, answer: "Two days ago, maybe?" },
      {
        text: "Can you send one of the posters now?",
        matches: /send|try|now/i,
        answer: "Whoosh, it’s gone! They’ve all gone.",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "Can you restart it and see?",
        matches: /restart|reboot|off and on/i,
        answer: "OK… it’s back. Still weird.",
        minutes: 6,
        lesson:
          "You restarted before you knew what was wrong. If it had helped, you’d never have known why.",
      },
    ],
    cloud: [
      {
        name: "Jules’s mailbox",
        subtitle: "Email settings for one person",
        tabs: [
          {
            title: "Limits",
            intro: "Changed two days ago by an automatic update.",
            form: {
              fields: [
                {
                  id: "sz",
                  label: "Largest attachment",
                  hint: "Everyone else has 25 MB",
                  options: ["10 MB", "25 MB", "No limit"],
                },
                {
                  id: "fw",
                  label: "Send copies outside the company",
                  options: ["Not allowed", "Allowed"],
                },
              ],
              correct: { sz: 1 },
              mistakes: {
                sz: {
                  2: {
                    message:
                      "Huge files would clog up everyone’s email. Match what everyone else has.",
                  },
                },
                fw: {
                  1: {
                    message:
                      "Nobody asked for that, and it’s a common way for information to leak.",
                  },
                },
              },
              requires: [
                {
                  condition: "pin:c12out",
                  message: "You’d be guessing. Find out what ‘weird’ means first.",
                },
              ],
              unchanged: "Nothing has changed. Compare it with what everyone else has.",
              success: "Attachments up to 25 MB will send again.",
              flag: "fixed",
              log: "Set Jules’s attachment limit back to 25 MB.",
            },
          },
        ],
      },
    ],
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Turn ‘weird’ into something you can fix",
        why: "You can’t fix ‘weird’. You can fix ‘emails with attachments don’t send’.",
        how: "Ask what they were doing, and whether it’s every email. Pin the real problem.",
        tool: "phone",
        doneWhen: "pin:c12out",
      },
      {
        title: "Get one more detail",
        how: "Ask how big the files are. Pin it.",
        tool: "phone",
        doneWhen: "pin:c12big | fixed",
      },
      {
        title: "Check the email limits",
        how: "Open Cloud admin and choose Jules’s mailbox. Compare the limit with everyone else’s, change it, and save.",
        tool: "cloud",
        doneWhen: "fixed",
      },
      {
        title: "Ask Jules to send one",
        how: "In Phone and chat.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Jules.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "The attachment threshold on your mailbox had been reverted by a policy update. I’ve remediated it to match the tenant default.",
        reply: "Is that the weird thing?",
      },
      { text: "Your computer’s fine.", reply: "But the emails weren’t sending." },
      {
        text: "Your computer is fine. An update had lowered the size of file you can email, so your posters were getting stuck. It’s back to normal.",
        reply: "That’s exactly it. Thank you!",
        best: true,
      },
    ],
    cause: "An update had lowered the largest attachment Jules could send.",
    advice:
      "What were you doing? What happened? When did it start? Those three questions turn any complaint into a problem you can solve.",
    realTools: "Mailbox limits live in the Exchange admin center, part of Microsoft 365.",
    writingPrompt:
      "Write three questions you’d ask someone who says their computer is ‘being weird’.",
  },
  {
    id: "CALL-15",
    role: "calls",
    channel: "EMAIL",
    level: "BEGINNER",
    reporter: "rowan",
    title: "New starter’s software wasn’t set up before day one",
    about: "my design software",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 540,
    words:
      "Hi, today’s my first day. I was told my laptop would have the design software already, but it’s not here. My manager wants me on a project this afternoon. Can you help?",
    opening:
      "Hi, today’s my first day. I was told my laptop would have the design software already, but it’s not here. My manager wants me on a project this afternoon. Can you help?",
    people: {
      rowan: {
        name: "Rowan Ellis",
        job: "Junior designer",
        department: "Creative",
        staffNumber: "42011",
        email: "rowan.ellis@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Creative"],
      },
    },
    facts: {
      c15none: "Rowan’s laptop was never given a software bundle.",
      c15job: "Rowan is a designer in Creative.",
    },
    lines: [
      {
        text: "What’s your job title, and which team are you in?",
        matches: /job|title|team|role/i,
        answer: "Junior designer, in Creative.",
        fact: "c15job",
      },
      {
        text: "Which programs were you told you’d have?",
        matches: /which|program|software/i,
        answer: "The standard design ones. I don’t know the exact names, sorry.",
      },
      {
        text: "It’s installing now. Can you tell me when the programs open?",
        matches: /install|open|now|ready/i,
        answer: "They’re all here, and they open. I can start this afternoon!",
        after: "fixed",
        flag: "tested",
        minutes: 10,
      },
      {
        text: "Please ask your manager to fill in a software request.",
        matches: /manager|request|form/i,
        answer: "Oh. OK. They’re in a meeting until three.",
        lesson:
          "You sent a new starter away to fill in a form for software they were always meant to have. This was our gap to fix.",
      },
    ],
    devices: [
      {
        name: "Rowan’s laptop",
        subtitle: "ROWAN-LT01",
        tabs: [
          {
            title: "Software",
            rows: [
              ["Bundle", (t: TicketState) => (t.flags.set ? "Creative" : "None"), "c15none"],
              [
                "Design programs",
                (t: TicketState) =>
                  t.flags.fixed
                    ? "Installed"
                    : t.flags.set
                      ? "Waiting for the laptop to check in"
                      : "Not installed",
              ],
            ],
            form: {
              fields: [
                {
                  id: "b",
                  label: "Software bundle",
                  hint: "A ready-made set of programs for each kind of job",
                  options: ["None", "Office basics", "Creative", "Finance"],
                },
              ],
              correct: { b: 2 },
              mistakes: {
                b: {
                  1: { message: "That’s only documents and email. Rowan needs design programs." },
                  3: {
                    message:
                      "Rowan isn’t in Finance. Extra software costs money, and can show people things they shouldn’t see.",
                  },
                },
              },
              unchanged: "Which bundle fits Rowan’s job?",
              success:
                "Assigned. The laptop picks it up next time it checks in, or you can hurry it along with Sync.",
              flag: "set",
              log: "Assigned the Creative bundle to Rowan’s laptop.",
            },
            actions: [
              {
                label: "Sync now",
                minutes: 3,
                requires: [
                  {
                    condition: "set",
                    message: "There’s nothing new to send yet. Choose a bundle first.",
                  },
                ],
                flag: "fixed",
                reply: "The laptop checked in, and everything is installing.",
              },
              {
                label: "Make them an administrator",
                lesson:
                  "You gave someone full control of their laptop. An administrator can install anything, and so can anyone who tricks them.",
                from: "Security",
                reply:
                  "We’ve taken that back off. Please don’t hand out administrator rights, whoever asks.",
              },
            ],
          },
        ],
      },
    ],
    steps: [
      { title: "Open the email", how: "Press Open.", tool: "phone", doneWhen: "met" },
      {
        title: "Find out what Rowan’s job is",
        how: "Reply and ask for their job and team. Pin it.",
        tool: "phone",
        doneWhen: "pin:c15job",
      },
      {
        title: "See what the laptop was given",
        how: "Open Devices and choose Rowan’s laptop. Pin what’s missing.",
        tool: "devices",
        doneWhen: "pin:c15none | set",
      },
      {
        title: "Give it the right software",
        how: "On Rowan’s laptop, choose the bundle that fits the job and save.",
        tool: "devices",
        doneWhen: "set",
      },
      {
        title: "Send it now",
        why: "Laptops check for new software every few hours. Rowan doesn’t have a few hours.",
        how: "Press ‘Sync now’.",
        tool: "devices",
        doneWhen: "fixed",
      },
      {
        title: "Check it opened",
        how: "Ask Rowan to tell you when it’s ready.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Rowan.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Hi Rowan, everything’s installed, so you’re ready for this afternoon. Sorry it wasn’t there when you arrived. That was our mistake, and I’ve made sure it’s checked for the next person. Welcome!",
        reply: "Thank you so much. Great first impression!",
        best: true,
      },
      {
        text: "Hi, the bundle has been deployed. Regards, IT.",
        reply: "OK. Does that mean I can start?",
      },
      { text: "Hi, HR should have told us.", reply: "Oh. Sorry." },
    ],
    cause: "Nobody had assigned a software bundle to the new laptop.",
    advice:
      "First days are stressful. Fix it quickly, say sorry, and stop it happening to the next person.",
    realTools: "This is what Microsoft Intune does. ‘Sync’ is a real button there.",
    writingPrompt: "Write the email to Rowan. Be warm, and say when it will be ready.",
  },
  {
    id: "CALL-16",
    role: "calls",
    channel: "CHAT",
    level: "BEGINNER",
    reporter: "charlie",
    title: "Wi-Fi’s down right before a call",
    about: "the wifi",
    priority: 2,
    impact: 1,
    urgency: 2,
    openedAt: 540,
    words:
      "hey is anyone else’s wifi down?? i have a client call in like 2 min and i cant get online",
    opening:
      "hey is anyone else’s wifi down?? i have a client call in like 2 min and i cant get online",
    people: {
      charlie: {
        name: "Charlie Voss",
        job: "Consultant",
        department: "Sales",
        staffNumber: "35509",
        email: "charlie.voss@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Sales"],
      },
    },
    facts: {
      c16two: "Two other people near Charlie are offline too.",
      c16sw: "The floor 3 Wi-Fi box stopped answering at 8:58 am.",
    },
    lines: [
      {
        text: "Use your phone’s hotspot for the call. Settings, Personal Hotspot, turn it on, then join it from your laptop.",
        matches: /hotspot|phone|mobile/i,
        answer: "omg yes. im on. joining now, thank you",
        flag: "hot",
        log: "Got Charlie onto a phone hotspot for the call.",
      },
      {
        text: "Is anyone near you offline too?",
        matches: /anyone|near|other|else/i,
        answer: "yeah 2 people next to me",
        fact: "c16two",
      },
      {
        text: "The Wi-Fi’s back. Can you try it when your call ends?",
        matches: /back|try|now|wi-?fi/i,
        answer: "call went great. and yep wifi’s back",
        after: "fixed",
        flag: "tested",
        minutes: 20,
      },
      {
        text: "Can you restart your laptop?",
        matches: /restart|reboot/i,
        answer: "i have 2 MINUTES",
        lesson:
          "You asked for a slow fix when someone had two minutes. Get them working first, then investigate.",
      },
    ],
    systems: [
      {
        id: "ap3",
        name: "Wi-Fi, floor 3",
        host: "ap-3.acmeco.example",
        description: "The box that sends out Wi-Fi on floor 3",
        history: "111111111111",
        problem: "Not answering since 8:58 am",
        events: [["8:58 am", "Stopped answering. 14 people dropped."]],
        fact: "c16sw",
        actions: [
          {
            label: "Restart the Wi-Fi box",
            minutes: 5,
            requires: [
              {
                condition: "hot",
                message:
                  "Charlie’s call starts in two minutes, and this takes five. What would get them online right now?",
                lesson:
                  "You started on the repair before getting Charlie onto their call. People first, then the fault.",
              },
            ],
            flag: "fixed",
            reply: "It’s back, and 14 people have reconnected.",
            log: "Restarted the Wi-Fi box on floor 3.",
            restores: "ap3",
          },
        ],
      },
    ],
    steps: [
      { title: "Open the chat", how: "Press Open.", tool: "phone", doneWhen: "met" },
      {
        title: "Get Charlie online, now",
        why: "Two minutes isn’t enough to find a fault. It’s plenty for a plan B.",
        how: "What does everyone carry that has its own internet? Suggest it.",
        tool: "phone",
        doneWhen: "hot",
      },
      {
        title: "Is it only Charlie?",
        how: "Ask if anyone nearby is offline too. Pin it.",
        tool: "phone",
        doneWhen: "pin:c16two | pin:c16sw",
      },
      {
        title: "Find what’s down",
        how: "Open Monitoring and choose Wi-Fi, floor 3. Pin it.",
        tool: "monitoring",
        doneWhen: "pin:c16sw | fixed",
      },
      {
        title: "Bring it back",
        how: "In Monitoring, restart the Wi-Fi box. Nobody is using it, so it’s safe.",
        tool: "monitoring",
        doneWhen: "fixed",
      },
      { title: "Check with Charlie", how: "In Phone and chat.", tool: "phone", doneWhen: "tested" },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Charlie.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      { text: "The AP was hung, power cycled it.", reply: "??" },
      {
        text: "wifi on floor 3 had frozen, it’s restarted and back for everyone. nice work on the hotspot!",
        reply: "you saved me, thanks",
        best: true,
      },
      { text: "Next time log a ticket.", reply: "i was about to miss a call…" },
    ],
    cause: "The box that sends out Wi-Fi on floor 3 had frozen.",
    advice: "When time is short, give people a way to carry on first. Then find the fault.",
    realTools:
      "Cisco Meraki and Aruba both show Wi-Fi boxes on a page like this, with a restart button.",
    writingPrompt:
      "It’s live chat and they have two minutes. Write one short message that gets them online.",
  },
  {
    id: "CALL-17",
    role: "calls",
    channel: "CHAT",
    level: "BEGINNER",
    reporter: "lane",
    title: "Can’t share screen mid-meeting",
    about: "my screen sharing",
    priority: 3,
    impact: 0,
    urgency: 2,
    openedAt: 540,
    words:
      "in a meeting right now, share screen button is greyed out, need to present in like a minute. restarted the app once already",
    opening:
      "in a meeting right now, share screen button is greyed out, need to present in like a minute. restarted the app once already",
    people: {
      lane: {
        name: "Lane Cooper",
        job: "Product manager",
        department: "Engineering",
        staffNumber: "36127",
        email: "lane.cooper@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Engineering"],
      },
    },
    facts: {
      c17upd: "Lane’s laptop updated itself last night.",
      c17perm: "Screen recording is switched off for the video app.",
    },
    lines: [
      {
        text: "Did your laptop update recently?",
        matches: /update|recent|change|yesterday/i,
        answer: "yeah it did one last night",
        fact: "c17upd",
      },
      {
        text: "Can I connect and change one setting?",
        matches: /connect|remote|setting|can i/i,
        answer: "yes pls hurry",
      },
      {
        text: "It’s on. Try the share button.",
        matches: /try|share|now|button/i,
        answer: "WORKING. presenting now ty ty",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "Try restarting the app again.",
        matches: /restart|again/i,
        answer: "already did that",
        lesson:
          "You asked for something they’d already tried. Read what people tell you, especially when they’re in a hurry.",
      },
    ],
    remote: [
      {
        name: "Lane’s laptop",
        subtitle: "LANE-MB03",
        tabs: [
          {
            title: "Privacy settings",
            intro: "What the video call app is allowed to use.",
            form: {
              fields: [
                { id: "cam", label: "Camera", options: ["On", "Off"] },
                { id: "mic", label: "Microphone", options: ["On", "Off"] },
                {
                  id: "scr",
                  label: "Screen recording",
                  hint: "Needed to share a screen. Reset by last night’s update",
                  options: ["Off", "On"],
                  fact: "c17perm",
                },
              ],
              correct: { scr: 1 },
              mistakes: {
                cam: { 1: { message: "Lane is on camera in a meeting. Leave that on." } },
                mic: { 1: { message: "That would mute Lane mid-sentence. Leave that on." } },
              },
              unchanged: "Nothing has changed. Which of these would sharing a screen need?",
              success: "Tell Lane to try the button.",
              flag: "fixed",
              log: "Turned on screen recording for the video app.",
            },
          },
        ],
      },
    ],
    devices: [
      {
        name: "Lane’s laptop",
        subtitle: "LANE-MB03",
        tabs: [
          {
            title: "Apps",
            rows: [
              ["Video calls", "Up to date"],
              ["Last night", "System update installed", "c17upd"],
            ],
            actions: [
              {
                label: "Reinstall the video app",
                minutes: 12,
                lesson:
                  "You reinstalled the app in the middle of a meeting. Look for one setting before you take the whole thing apart.",
                from: "Lane",
                reply: "it just CLOSED on me",
              },
            ],
          },
        ],
      },
    ],
    steps: [
      { title: "Open the chat", how: "Press Open.", tool: "phone", doneWhen: "met" },
      {
        title: "What’s different since yesterday?",
        how: "Ask if the laptop updated recently. Pin it.",
        tool: "phone",
        doneWhen: "pin:c17upd | fixed",
      },
      {
        title: "Check what the app is allowed to do",
        why: "A greyed-out button usually means ‘not allowed’, not ‘broken’.",
        how: "Open Remote access, connect to Lane’s laptop, and open Privacy settings. Turn on the one that sharing needs, and save.",
        tool: "remote",
        doneWhen: "fixed",
      },
      {
        title: "Tell Lane to try it",
        how: "In Phone and chat. Keep it short.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Lane.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "last night’s update had switched off permission to share your screen. it’s on now and should stay on",
        reply: "legend",
        best: true,
      },
      { text: "Fixed.", reply: "thx. will it happen again?" },
      { text: "TCC permission was revoked by the OS.", reply: "who is TCC" },
    ],
    cause: "A system update had switched off the app’s permission to record the screen.",
    advice:
      "Match your pace to theirs. Someone in a meeting needs one clear step, not an explanation.",
    realTools: "On a Mac it’s System Settings, Privacy & Security, Screen Recording.",
    writingPrompt: "They’re mid-meeting. Write only the steps.",
  },
  {
    id: "CALL-04",
    role: "calls",
    channel: "PHONE",
    level: "INTERMEDIATE",
    reporter: "kit",
    contacts: ["jamie"],
    title: "Suddenly locked out of the team share",
    about: "my folder",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 540,
    words:
      "I can’t open the Projects folder anymore, it says access denied. I was in it just yesterday.",
    opening:
      "I can’t open the Projects folder anymore, it says access denied. I was in it just yesterday.",
    people: {
      kit: {
        name: "Kit Lawson",
        job: "Project coordinator",
        department: "Sales",
        staffNumber: "30874",
        email: "kit.lawson@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Sales"],
      },
    },
    facts: {
      c4only: "Kit can sign in and read email, so the account itself is fine.",
      c4no: "Kit isn’t in Projects-Share-Edit, the group that opens the folder.",
      c4rev: "An access review yesterday removed Kit from the group.",
    },
    lines: [
      {
        text: "Can you sign in and use email?",
        matches: /sign|log ?in|email|password/i,
        answer: "Yes, everything else is fine. I haven’t changed my password or anything.",
        fact: "c4only",
      },
      {
        text: "Can your teammates open it?",
        matches: /teammate|other|else|anyone/i,
        answer: "Jamie can. We were on the phone when it stopped.",
      },
      {
        text: "Please sign out, back in, and try the folder.",
        matches: /sign out|try|now|again/i,
        answer: "I’m back in. Phew.",
        after: "fixed",
        flag: "tested",
        minutes: 3,
      },
      {
        text: "Can a colleague email you the files?",
        matches: /email me|colleague|send/i,
        answer: "I suppose, but I need them every day.",
        lesson:
          "You offered a way round the problem instead of fixing it. Kit would have been back tomorrow.",
      },
      {
        text: "Kit Lawson was taken off the Projects folder yesterday. As its owner, are you happy for me to put them back?",
        matches: /kit|project|folder|happy|approve/i,
        answer: "Yes please, Kit runs half of those projects.",
        speaker: "jamie",
        flag: "approved",
        log: "Jamie Chen approved access for Kit.",
      },
    ],
    groupAccess: {
      person: "kit",
      group: "Projects-Share-Edit",
      fact: "c4no",
      lesson:
        "You gave access before the folder’s owner said yes. Always ask first, even when it looks obvious.",
      from: "Jamie",
      reply: "I look after that folder. It’s fine this time, but please ask me first.",
    },
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Rule out the account",
        how: "Ask Kit if they can sign in and use email. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:c4only",
      },
      {
        title: "Compare Kit with someone it works for",
        how: "In Directory, open Jamie, then open Kit. Pin the difference in their groups.",
        tool: "directory",
        doneWhen: "pin:c4no",
      },
      {
        title: "Find out why",
        how: "In Directory, open Jamie and press Projects-Share-Edit. Pin what happened.",
        tool: "directory",
        doneWhen: "pin:c4rev",
      },
      {
        title: "Ask the folder’s owner",
        how: "In Phone and chat, choose Jamie and ask.",
        tool: "phone",
        doneWhen: "approved | fixed",
      },
      {
        title: "Put Kit back",
        how: "In Directory, open Kit, choose Projects-Share-Edit under ‘Add to a group’, and add it.",
        tool: "directory",
        doneWhen: "fixed",
      },
      {
        title: "Ask Kit to try again",
        how: "In Phone and chat, choose Kit.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Kit.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      { text: "You failed the access review.", reply: "Failed it? Am I in trouble?" },
      {
        text: "We check who can open each folder every few months, and you were taken off by mistake. Jamie’s confirmed you need it, so you’re back in.",
        reply: "That makes sense. Thanks!",
        best: true,
      },
      { text: "Fixed, thanks.", reply: "What was it?" },
    ],
    cause: "A routine check of who can open the folder had removed Kit by mistake.",
    advice:
      "If someone can sign in but can’t open one thing, it’s about permission, not their password.",
    realTools: "Entra ID has a feature called access reviews that does exactly this.",
    writingPrompt: "Explain why it happened, without making a routine check sound alarming.",
  },
  {
    id: "CALL-07",
    role: "calls",
    channel: "PHONE",
    level: "INTERMEDIATE",
    reporter: "emery",
    title: "Spreadsheet won’t open, says it’s corrupted",
    about: "my report",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 540,
    words:
      "My quarterly report won’t open anymore. It says the file is corrupted. There’s months of work in it.",
    opening:
      "My quarterly report won’t open anymore. It says the file is corrupted. There’s months of work in it.",
    people: {
      emery: {
        name: "Emery Scott",
        job: "Planning manager",
        department: "Operations",
        staffNumber: "29935",
        email: "emery.scott@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Operations"],
      },
    },
    facts: {
      c7copy: "Emery emailed a copy home yesterday, and that one opens.",
      c7ok: "The emailed copy opens fine on the work PC too, so Excel is OK.",
      c7sync:
        "The work PC stopped syncing two days ago. The broken file is a half-finished download.",
    },
    lines: [
      {
        text: "Is there another copy anywhere?",
        matches: /copy|another|backup|version|else/i,
        answer: "I emailed one home yesterday to work on it. That one opens fine on my own laptop.",
        fact: "c7copy",
      },
      {
        text: "When did you last open it at work?",
        matches: /when|last/i,
        answer: "Two days ago. It was fine.",
      },
      {
        text: "Can you open the report now?",
        matches: /open|try|now/i,
        answer: "It’s all there. Oh, thank goodness.",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "I’m afraid it’s lost.",
        matches: /lost|gone/i,
        answer: "Lost? Months of work?!",
        lesson:
          "You told someone their work was gone before you’d looked. Never say that until you’re certain.",
      },
    ],
    remote: [
      {
        name: "Emery’s work PC",
        subtitle: "EMERY-PC",
        tabs: [
          {
            title: "Files",
            rows: (t: TicketState): Row[] => [
              [
                "Quarterly report.xlsx",
                t.flags.fixed ? "Opens normally" : "Won’t open. 212 KB, usually 4 MB",
              ],
              [
                "Report copy, from email",
                t.flags.op ? "Opens fine on this PC" : "Not opened yet",
                t.flags.op ? "c7ok" : "",
              ],
            ],
            actions: [
              {
                label: "Open the emailed copy on this PC",
                flag: "op",
                reply:
                  "It opens. So Excel is fine, and so is the report. It’s only this one copy that’s damaged.",
              },
              {
                label: "Save the good copy over the broken one",
                requires: [
                  {
                    condition: "signed",
                    message: "It would get stuck halfway again. Fix the syncing first.",
                  },
                ],
                flag: "up",
                reply: "Uploaded, all 4 MB of it.",
                log: "Replaced the damaged file with the good copy.",
              },
              {
                label: "Reinstall Office",
                minutes: 25,
                lesson:
                  "You reinstalled Office without testing whether it was broken. Opening one good file would have told you.",
                from: "Emery",
                reply: "That took ages, and it still says corrupted.",
              },
            ],
          },
          {
            title: "File syncing",
            intro: "Keeps the files on this PC and in the cloud the same.",
            rows: (t: TicketState): Row[] => [
              [
                "Status",
                t.flags.signed ? "Up to date" : "Stopped 2 days ago. Sign-in expired",
                t.flags.signed ? "" : "c7sync",
              ],
            ],
            actions: [
              {
                label: "Ask Emery to sign in again",
                flag: "signed",
                reply: "Emery signed in, and it’s syncing again.",
                log: "Got file syncing working again.",
              },
            ],
          },
        ],
      },
    ],
    fixedWhen: "signed & up",
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Look for another copy",
        why: "Before you repair anything, find out if there’s a good one.",
        how: "Ask Emery. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:c7copy",
      },
      {
        title: "Is it the file, or the computer?",
        why: "Open a good file on the ‘bad’ computer. If it works, the computer is fine.",
        how: "Open Remote access, connect to Emery’s work PC, and open the emailed copy. Pin the result.",
        tool: "remote",
        doneWhen: "pin:c7ok",
      },
      {
        title: "Find out how it got damaged",
        how: "On the PC, open File syncing. Pin what you see.",
        tool: "remote",
        doneWhen: "pin:c7sync | signed",
      },
      {
        title: "Get syncing working",
        how: "In File syncing, ask Emery to sign in again.",
        tool: "remote",
        doneWhen: "signed",
      },
      {
        title: "Put the good copy back",
        how: "In Files, save the good copy over the broken one.",
        tool: "remote",
        doneWhen: "up",
      },
      {
        title: "Ask Emery to open it",
        how: "In Phone and chat.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Emery.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Nothing was lost. The copy on your work PC had only half downloaded, because file syncing had stopped. Your good copy is back in its place, and syncing works again.",
        reply: "I can breathe again. Thank you.",
        best: true,
      },
      { text: "Your OneDrive token expired.", reply: "Is my report OK or not?" },
      { text: "Please keep backups in future.", reply: "I did. That’s how you fixed it." },
    ],
    cause: "File syncing had stopped two days earlier, leaving half a file on the work PC.",
    advice: "Test one thing at a time: a good file on this PC, then the bad file somewhere else.",
    realTools: "This is OneDrive. The little cloud icon by the clock tells you if it’s syncing.",
    writingPrompt: "Be reassuring: nothing was lost. Then say what really happened.",
  },
  {
    id: "CALL-10",
    role: "calls",
    channel: "PHONE",
    level: "INTERMEDIATE",
    reporter: "reese",
    title: "Authenticator app stopped generating codes",
    about: "my sign-in codes",
    priority: 3,
    impact: 0,
    urgency: 2,
    openedAt: 540,
    words:
      "My authenticator app isn’t giving me the right codes, so I can’t sign in to anything. Can you just turn off two-factor so I can get in?",
    opening:
      "My authenticator app isn’t giving me the right codes, so I can’t sign in to anything. Can you just turn off two-factor so I can get in?",
    people: {
      reese: {
        name: "Reese Palmer",
        job: "Recruiter",
        department: "HR",
        staffNumber: "38846",
        email: "reese.palmer@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "HR"],
      },
    },
    facts: { c10ph: "Reese has a new phone. The old one, with the authenticator on it, is gone." },
    lines: [
      {
        text: "Have you changed phones recently?",
        matches: /phone|new|change/i,
        answer: "I did just get a new one. I didn’t think to move the app over first.",
        fact: "c10ph",
      },
      {
        text: "What’s your staff number, please?",
        matches: /staff|number|identity|verify/i,
        answer: "38846.",
      },
      {
        text: "Here’s a one-time code to get you in. Then I’ll help you add your new phone.",
        matches: /code|one-time|get you in/i,
        answer: "That worked, I’m in. OK, scanning the square with my new phone… it says ‘Added’.",
        after: "code & old",
        flag: "fixed",
        minutes: 4,
        log: "Reese signed in with a backup code and added a new phone.",
      },
      {
        text: "Can you sign in again with a code from the new phone?",
        matches: /again|new phone|try/i,
        answer: "Yes! It’s giving me proper codes now.",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "Sure, I’ll turn it off.",
        after: "!fixed",
        matches: /turn.*off|disable/i,
        answer: "Great, thanks!",
        lesson:
          "You agreed to turn off two-step sign-in. A stolen password would then be enough to get in. There’s always a safer way.",
      },
    ],
    accountDetails: {
      reese: [
        [
          "Two-step sign-in (MFA)",
          (t: TicketState) =>
            t.flags.fixed
              ? "On, new phone"
              : t.flags.old
                ? "On, waiting for a new phone"
                : "On, using an old phone",
        ],
      ],
    },
    accountActions: {
      reese: [
        {
          label: "Give a one-time backup code",
          requires: [
            {
              condition: "verified",
              message: "You don’t know this is Reese yet. Do the identity check first.",
              lesson: "You nearly gave a way in to someone you hadn’t checked.",
            },
          ],
          flag: "code",
          reply: "Code made: 7-4-1-9-2-6. It works once, and only for ten minutes.",
          log: "Gave Reese a one-time code.",
        },
        {
          label: "Remove the old phone",
          requires: [
            {
              condition: "verified",
              message: "Check who you’re talking to first.",
              lesson: "You nearly changed someone’s sign-in before checking who was calling.",
            },
          ],
          flag: "old",
          reply: "The old phone can’t be used to sign in anymore.",
          log: "Removed Reese’s old phone.",
        },
        {
          label: "Turn off two-step sign-in",
          lesson:
            "You turned off two-step sign-in. A stolen password would then be enough to get in. Use a backup code instead.",
          from: "Security",
          reply: "We’ve turned it back on. Please use a backup code.",
        },
      ],
    },
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Find out why it stopped",
        how: "Ask if Reese has changed phones. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:c10ph",
      },
      {
        title: "Check it’s really Reese",
        why: "‘My phone’s gone, let me in’ is exactly what a thief would say.",
        how: "Ask for the staff number, then check it in Directory.",
        tool: "directory",
        doneWhen: "verified",
      },
      {
        title: "Make a one-time code, and remove the old phone",
        how: "In Directory, in Reese’s record, use both buttons.",
        tool: "directory",
        doneWhen: "code & old | fixed",
      },
      {
        title: "Get Reese in",
        how: "In Phone and chat, give Reese the code.",
        tool: "phone",
        doneWhen: "fixed",
      },
      {
        title: "Test the new phone",
        how: "Ask Reese to sign in again.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Reese.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      { text: "It’s against policy to turn it off.", reply: "OK, but am I sorted now?" },
      {
        text: "You’re in, and codes now come from your new phone. I kept two-step sign-in on, because it’s what stops someone with your password getting in. Next time, move the app before you give up the old phone.",
        reply: "I will. Thank you!",
        best: true,
      },
      {
        text: "I’ve issued a temporary pass, revoked the stale authentication method and re-registered your MFA. Your account is compliant again.",
        reply: "I’ll assume that’s good.",
      },
    ],
    cause: "The authenticator app was on a phone Reese no longer had.",
    advice:
      "People ask for the solution they can think of. Listen for what they need, which was to sign in, and find a safe way to do that.",
    realTools: "In Entra ID the one-time code is called a Temporary Access Pass.",
    writingPrompt: "Explain why you’re not turning it off, and what you’re doing instead.",
  },
  {
    id: "CALL-13",
    role: "calls",
    channel: "EMAIL",
    level: "INTERMEDIATE",
    reporter: "sage",
    contacts: ["noa"],
    title: "Shared drive filling up again",
    about: "the shared drive",
    priority: 3,
    impact: 1,
    urgency: 1,
    openedAt: 540,
    words:
      "Hi IT, for the third time this month I’m getting ‘not enough space’ when I save to the team drive. Can someone free up space, or make it bigger? It’s really slowing me down.",
    opening:
      "Hi IT, for the third time this month I’m getting ‘not enough space’ when I save to the team drive. Can someone free up space, or make it bigger? It’s really slowing me down.",
    people: {
      sage: {
        name: "Sage Turner",
        job: "Campaign manager",
        department: "Marketing",
        staffNumber: "33090",
        email: "sage.turner@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Marketing"],
      },
      noa: {
        name: "Noa Winters",
        job: "Head of marketing",
        department: "Marketing",
        staffNumber: "21177",
        email: "noa.winters@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Marketing"],
      },
    },
    facts: {
      c13old: "40 GB of old campaign videos haven’t been opened for eight months.",
      c13where: "It happens in the Marketing Campaigns folder.",
    },
    lines: [
      {
        text: "Which folder are you saving to?",
        matches: /which|where|folder/i,
        answer:
          "Marketing, then Campaigns. There’s a lot of old video in there that nobody’s touched in months.",
        fact: "c13where",
      },
      {
        text: "There’s plenty of room now. Can you save your work?",
        matches: /save|try|now|room/i,
        answer: "Saved, no error. Thank you!",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "Can you delete some of your files?",
        matches: /delete/i,
        answer: "They’re not all mine. I’d be worried about deleting something someone needs.",
        lesson:
          "You asked one person to delete a whole team’s files. Shared files need the team’s OK.",
      },
      {
        text: "I’ve found 40 GB of campaign videos nobody has opened for eight months. Can I move them to the archive?",
        matches: /video|archive|move|old/i,
        answer: "Yes, go ahead. As long as we can get them back if we need them.",
        speaker: "noa",
        after: "pin:c13old",
        flag: "approved",
        log: "Noa Winters agreed to archive the old videos.",
      },
    ],
    remote: [
      {
        name: "File server",
        subtitle: "files.acmeco.example",
        tabs: [
          {
            title: "Marketing drive",
            intro: (t: TicketState) =>
              t.flags.fixed ? "41 GB free out of 100." : "1 GB free out of 100.",
            rows: (t: TicketState): Row[] =>
              (
                [
                  t.flags.fixed
                    ? ["Campaigns", "12 GB"]
                    : ["Campaigns, old videos", "40 GB. Last opened 8 months ago", "c13old"],
                  ["Campaigns, this year", "12 GB. Opened today"],
                  ["Photos", "31 GB. Opened this week"],
                  ["Documents", "16 GB. Opened today"],
                ] as Row[]
              ).slice(t.flags.fixed ? 1 : 0),
            actions: [
              {
                label: "Move the old videos to the archive",
                requires: [
                  {
                    condition: "approved",
                    message: "Those belong to the whole team. Who could say yes for Marketing?",
                    lesson: "You nearly moved a team’s files without asking them.",
                  },
                ],
                flag: "fixed",
                reply: "40 GB moved. They’re safe, and the drive has room again.",
                log: "Archived 40 GB of old videos.",
              },
              {
                label: "Delete the old videos",
                lesson:
                  "You deleted files that weren’t yours to delete. Archive first. You can always delete later.",
                from: "Noa",
                reply: "We might need those! I’ve asked for them to be restored.",
              },
              {
                label: "Make the drive bigger",
                minutes: 10,
                lesson:
                  "You asked for more space before looking at what was using it. It would have filled up again.",
                from: "Morgan",
                reply: "Before I pay for more space, what’s in there now?",
              },
            ],
          },
        ],
      },
    ],
    steps: [
      { title: "Open the email", how: "Press Open.", tool: "phone", doneWhen: "met" },
      {
        title: "Find out where it happens",
        how: "Reply and ask which folder. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:c13where",
      },
      {
        title: "See what’s using the space",
        how: "Open Remote access, connect to the file server, and look at the Marketing drive. Pin what stands out.",
        tool: "remote",
        doneWhen: "pin:c13old",
      },
      {
        title: "Ask the team’s manager",
        why: "Shared files belong to the team, so the team decides.",
        how: "In Phone and chat, choose Noa and ask.",
        tool: "phone",
        doneWhen: "approved",
      },
      {
        title: "Archive them",
        how: "On the file server, move the old videos to the archive.",
        tool: "remote",
        doneWhen: "fixed",
      },
      {
        title: "Ask Sage to save again",
        how: "In Phone and chat, choose Sage.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Sage.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Hi Sage, there’s plenty of space again. Old campaign videos were filling the drive, so with Noa’s OK I’ve moved them to the archive. We’ll check the drive every few months so this stops happening.",
        reply: "Finally! Thank you for getting to the bottom of it.",
        best: true,
      },
      { text: "Hi, space has been freed. Regards, IT.", reply: "Until next week, I suppose?" },
      { text: "Hi, please store fewer videos.", reply: "It’s a marketing team…" },
    ],
    cause: "Old videos that nobody used were filling the team’s drive.",
    advice: "The third time someone reports the same thing, stop patching it and find the cause.",
    realTools:
      "Moving old files to cheaper storage is a daily job in Azure Storage and SharePoint.",
    writingPrompt: "Write the full email to Sage, with a greeting and a sign-off.",
  },
  {
    id: "CALL-14",
    role: "calls",
    channel: "EMAIL",
    level: "INTERMEDIATE",
    reporter: "frankie",
    title: "Suspicious email reported by an employee",
    about: "this email",
    priority: 1,
    impact: 2,
    urgency: 2,
    openedAt: 540,
    words:
      "Hi, I got an email from ‘IT Support’ asking me to verify my password by clicking a link, or my account will be suspended in 24 hours. It looks official but something feels off. Should I click it?",
    opening:
      "Hi, I got an email from ‘IT Support’ asking me to verify my password by clicking a link, or my account will be suspended in 24 hours. It looks official but something feels off. Should I click it?",
    people: {
      frankie: {
        name: "Frankie Dunn",
        job: "Office manager",
        department: "Operations",
        staffNumber: "30288",
        email: "frankie.dunn@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Operations"],
      },
    },
    facts: {
      c14dom: "It came from company-secure-verify.example, which isn’t our address.",
      c14many: "The same email reached 14 people. Nobody has clicked it yet.",
    },
    lines: [
      {
        text: "Please don’t click it. Have you clicked or typed anything so far?",
        matches: /don.?t|click|typed|password|no\b/i,
        answer: "No, nothing. I wanted to check with you first.",
        flag: "told",
      },
      {
        text: "What address did it come from?",
        matches: /address|from|sender|who/i,
        answer: "it-support@company-secure-verify.example. That’s not us, is it?",
        fact: "c14dom",
      },
      {
        text: "It’s a fake, and it’s blocked now. You did exactly the right thing.",
        matches: /fake|phish|blocked|right thing|thank/i,
        answer: "Good to know! I’ll warn my team to look out for them.",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "Click the link so we can see what it does.",
        matches: /click the|open the link|see what/i,
        answer: "Are you sure? That feels like a bad idea.",
        lesson: "You asked someone to click a dangerous link. Never do that, even to investigate.",
      },
    ],
    cloud: [
      {
        name: "Email security",
        subtitle: "Every message that comes in from outside",
        tabs: [
          {
            title: "Search",
            intro: "Messages called ‘Verify your password within 24 hours’.",
            rows: (t: TicketState): Row[] => [
              ["Sent from", "company-secure-verify.example", "c14dom"],
              ["Our real address", "acmeco.example"],
              [
                "Delivered to",
                t.flags.rm ? "Removed from all 14 inboxes" : "14 people",
                t.flags.rm ? "" : "c14many",
              ],
              ["Clicked", "Nobody"],
            ],
            actions: [
              {
                label: "Block this sender for the whole company",
                requires: [
                  {
                    condition: "pin:c14dom",
                    message: "Block who? Check where it came from first, and pin it.",
                  },
                ],
                flag: "blk",
                reply: "Nothing more can arrive from that address.",
                log: "Blocked company-secure-verify.example.",
              },
              {
                label: "Remove it from everyone’s inbox",
                flag: "rm",
                reply: "Gone from all 14 inboxes, before anyone clicked.",
                log: "Removed the fake email from 14 inboxes.",
              },
              {
                label: "Reset Frankie’s password",
                lesson:
                  "You reset a password that was never given away. Frankie didn’t click, so nothing was stolen.",
                from: "Frankie",
                reply: "I’ve just been signed out of everything. Did I do something wrong?",
              },
            ],
          },
        ],
      },
    ],
    fixedWhen: "blk & rm",
    steps: [
      { title: "Open the email", how: "Press Open.", tool: "phone", doneWhen: "met" },
      {
        title: "Make Frankie safe first",
        how: "Reply: tell them not to click, and ask if they already did.",
        tool: "phone",
        doneWhen: "told",
      },
      {
        title: "Check who really sent it",
        why: "Anyone can call themselves ‘IT Support’. The part after the @ is much harder to fake.",
        how: "Ask Frankie for the address, or look in Cloud admin. Pin it.",
        tool: "phone",
        doneWhen: "pin:c14dom",
      },
      {
        title: "See who else got it",
        how: "Open Cloud admin and choose Email security. Pin how many people it reached.",
        tool: "cloud",
        doneWhen: "pin:c14many | rm",
      },
      {
        title: "Block it, and take it back",
        how: "In Email security, block the sender and remove the email from every inbox.",
        tool: "cloud",
        doneWhen: "fixed",
      },
      {
        title: "Thank Frankie",
        how: "Tell them it’s dealt with.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Frankie.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Hi Frankie, thanks for checking before you clicked. It was a fake, made to steal passwords. We’ve blocked the sender and removed it from everyone’s inbox, so there’s nothing more you need to do. IT will never ask for your password.",
        reply: "That’s a relief. Happy to help!",
        best: true,
      },
      {
        text: "Hi, phishing confirmed. I’ve blocked the IOC at the gateway and purged the message from all affected mailboxes. No further action is required.",
        reply: "Is that good?",
      },
      { text: "Hi, please don’t open strange emails.", reply: "I didn’t. I reported it." },
    ],
    cause: "A fake email, built to steal passwords. It’s called phishing.",
    advice: "Thank people who report things. One person speaking up protected fourteen.",
    realTools: "This is Microsoft Defender for Office 365, or tools like Mimecast and Proofpoint.",
    writingPrompt: "Write the email to Frankie: what it was, thank them, and what happens next.",
  },
  {
    id: "CALL-06",
    role: "calls",
    channel: "PHONE",
    level: "ADVANCED",
    reporter: "drew",
    title: "Whole floor’s internet crawling",
    about: "the internet",
    priority: 2,
    impact: 1,
    urgency: 2,
    openedAt: 540,
    words:
      "Our whole team’s internet has been crawling for half an hour. Video calls keep freezing.",
    opening:
      "Our whole team’s internet has been crawling for half an hour. Video calls keep freezing.",
    people: {
      drew: {
        name: "Drew Santos",
        job: "Support team lead",
        department: "Support",
        staffNumber: "26650",
        email: "drew.santos@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Support"],
      },
    },
    facts: {
      c6all: "Everyone on floor 2 has it, and it began at half past eight.",
      c6tix: "Three other people on floor 2 have already reported it.",
      c6fw: "Floor 2’s network switch updated itself at 8:30 am, and has been losing data since.",
    },
    lines: [
      {
        text: "Is it everyone on your floor? When did it start?",
        matches: /everyone|floor|when|start|who/i,
        answer: "Everyone on floor 2, yes. It started right around half past eight.",
        fact: "c6all",
      },
      {
        text: "Second line has fixed it. How is it now?",
        matches: /now|fixed|how|try|better/i,
        answer: "Back to normal. Everyone’s cheering.",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "Could everyone restart their computers?",
        matches: /restart|reboot/i,
        answer: "All thirty of us? OK… no, it’s the same.",
        minutes: 12,
        lesson: "You asked thirty people to restart for a fault that wasn’t on their computers.",
      },
      {
        text: "It’s probably the internet company.",
        matches: /internet company|provider|isp/i,
        answer: "So who’s going to call them? Me?",
        lesson:
          "You guessed, and left the caller with nowhere to go. If it affects a whole floor, it’s ours to look into.",
      },
    ],
    systems: [
      {
        id: "fl2",
        name: "Floor 2 network",
        host: "floor2-sw1",
        description: "Joins every desk on floor 2 to the network",
        history: "111111111110",
        problem: "Losing 1 in 5 messages",
        events: [
          ["8:30 am", "Updated its own software, version 9.1 to 9.2. Losing data ever since."],
          ["8:00 am", "Healthy"],
        ],
        fact: "c6fw",
        actions: [
          {
            label: "Restart floor 2’s switch",
            minutes: 8,
            lesson:
              "You restarted a switch that thirty people were using, on a hunch. First line passes this to second line, with evidence.",
            from: "Drew",
            reply: "Now we’ve got nothing at all! Oh, it’s back. Still slow.",
          },
        ],
      },
    ],
    panels: [
      {
        name: "Tickets like this one",
        rows: [
          ["INC000021, 8:34 am", "Floor 2, ‘everything’s slow’", "c6tix"],
          ["INC000022, 8:36 am", "Floor 2, ‘video frozen’"],
          ["INC000024, 8:41 am", "Floor 2, ‘can’t load anything’"],
        ],
      },
    ],
    escalation: {
      evidence: ["c6all", "c6tix", "c6fw"],
      minimum: 2,
      restores: "fl2",
      log: "Sam Patel put the old software back on the switch.",
      reply:
        "Really clear notes, thanks. I’ve put the old version back and it’s stopped losing data. I’ve also stopped it updating in working hours, and linked the other three tickets to yours.",
    },
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Find out how big it is",
        how: "Ask who has it and when it started. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:c6all",
      },
      {
        title: "See if it’s already been reported",
        why: "Four tickets about one fault are really one job.",
        how: "In Tickets, look at the similar ones. Pin what you find.",
        tool: "tickets",
        doneWhen: "pin:c6tix",
      },
      {
        title: "Find out what happened at 8:30",
        how: "Open Monitoring and choose Floor 2 network. Pin it.",
        tool: "monitoring",
        doneWhen: "pin:c6fw",
      },
      {
        title: "Pass it to second line",
        how: "In Tickets, press Escalate. Your pinned evidence goes with it.",
        tool: "tickets",
        doneWhen: "fixed",
      },
      { title: "Go back to Drew", how: "In Phone and chat.", tool: "phone", doneWhen: "tested" },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Drew.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      { text: "The switch firmware was rolled back.", reply: "Is that a yes?" },
      {
        text: "It’s fixed for your whole floor. The network box there updated itself this morning and started losing data, so we’ve put the old version back. It won’t update in working hours again.",
        reply: "Great, I’ll tell everyone.",
        best: true,
      },
      { text: "Someone else fixed it.", reply: "OK… will it come back?" },
    ],
    cause:
      "A network switch updated itself in the middle of the working day, and the new version was faulty.",
    advice:
      "With a whole floor down, your job is to spot the pattern, gather evidence, and get it to the right person fast.",
    realTools:
      "In ServiceNow you’d link the others to one ‘parent’ incident, so everyone is told at once.",
    writingPrompt: "Write one short message to the whole floor, now it’s fixed.",
  },
  {
    id: "CALL-08",
    role: "calls",
    channel: "PHONE",
    level: "ADVANCED",
    reporter: "skyler",
    title: "Laptop randomly shuts off during video calls",
    about: "my laptop",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 540,
    words:
      "My laptop just shuts off, no warning, always during video calls. It’s happened three times this week.",
    opening:
      "My laptop just shuts off, no warning, always during video calls. It’s happened three times this week.",
    people: {
      skyler: {
        name: "Skyler Reid",
        job: "Trainer",
        department: "HR",
        staffNumber: "31403",
        email: "skyler.reid@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "HR"],
      },
    },
    facts: {
      c8plug:
        "It happens while plugged in, with the battery at 60 to 70%. So it isn’t running flat.",
      c8ev: "Windows recorded: shut down because it was too hot. Three times.",
      c8hot: "It reaches 99 degrees in a video call, and the fan stays at 30%.",
    },
    lines: [
      {
        text: "Is it plugged in when it happens? What does the battery say?",
        matches: /plug|battery|charg/i,
        answer: "Always plugged in, and it says 60 or 70 percent.",
        fact: "c8plug",
      },
      {
        text: "Does it feel hot?",
        matches: /hot|warm|heat|fan/i,
        answer: "Now you ask, I could fry an egg on it.",
      },
      {
        text: "Can you make a ten-minute video call to test it?",
        matches: /test|call|try/i,
        answer: "Ten minutes, and it’s barely warm. It’s so quiet!",
        after: "fixed",
        flag: "tested",
        minutes: 12,
      },
      {
        text: "Could you just avoid video calls?",
        matches: /avoid|stop using|don.?t use/i,
        answer: "I’m a trainer. That’s my whole job.",
        lesson: "You told someone to stop doing their job instead of finding the cause.",
      },
    ],
    remote: [
      {
        name: "Skyler’s laptop",
        subtitle: "SKYLER-LT05",
        computer: "Skyler’s laptop",
        prompt: "PS C:\\>",
        commands: [
          {
            example: "Get-WinEvent -LogName System -MaxEvents 3",
            description: "The newest 3 lines in the diary",
            matches: /^get-(winevent|eventlog)/,
            output:
              "TimeCreated          Id  Message\n-----------          --  -------\nToday 8:14:02 am     86  The system was shut down due to a critical thermal event.\nTuesday 2:31:40 pm   86  The system was shut down due to a critical thermal event.\nMonday 10:07:11 am   86  The system was shut down due to a critical thermal event.",
            explanation: "‘Thermal’ means heat. It’s turning itself off so it doesn’t get damaged.",
            fact: "c8ev",
          },
        ],
        tabs: [
          {
            title: "Event log",
            intro: "Windows keeps a diary of everything that happens to it.",
            rows: [
              ["Today, 8:14 am", "Shut down: critical temperature reached", "c8ev"],
              ["Tuesday, 2:31 pm", "Shut down: critical temperature reached"],
              ["Monday, 10:07 am", "Shut down: critical temperature reached"],
              ["Monday, 9:00 am", "Started normally"],
            ],
          },
          {
            title: "Temperature",
            rows: (t: TicketState): Row[] =>
              t.flags.fixed
                ? [
                    ["Now", "52 degrees"],
                    ["In a video call", "68 degrees"],
                    ["Fan", "Speeds up when it’s hot"],
                  ]
                : [
                    ["Now", "61 degrees"],
                    ["In a video call", "99 degrees. It shuts off at 100", "c8hot"],
                    ["Fan", "Stuck at 30%"],
                  ],
          },
          { title: "Terminal", terminal: true },
        ],
      },
    ],
    devices: [
      {
        name: "Skyler’s laptop",
        subtitle: "SKYLER-LT05",
        tabs: [
          {
            title: "About",
            rows: [
              ["Age", "3 years"],
              ["Battery health", "88%"],
              ["Fan software", "Out of date"],
            ],
            actions: [
              {
                label: "Clean the fan and update its software",
                minutes: 20,
                requires: [
                  {
                    condition: "pin:c8ev | pin:c8hot",
                    message: "What makes you think it’s the fan? Find some evidence first.",
                  },
                ],
                flag: "fixed",
                reply:
                  "The vents were packed with dust. They’re clean, and the fan speeds up properly now.",
                log: "Cleaned the fan and updated its software.",
              },
              {
                label: "Order a new battery",
                minutes: 10,
                lesson:
                  "You replaced the battery because it’s the usual cause. Skyler had already told you it was plugged in and charged.",
                from: "Skyler",
                reply: "New battery’s in. It just died in another call.",
              },
            ],
          },
        ],
      },
    ],
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Rule out the obvious",
        how: "Ask if it’s plugged in, and what the battery says. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:c8plug",
      },
      {
        title: "Read the laptop’s diary",
        why: "The laptop wrote down why it shut off. Nobody has looked yet.",
        how: "Open Remote access, connect to Skyler’s laptop, and open the Event log. Pin the reason.",
        tool: "remote",
        doneWhen: "pin:c8ev",
      },
      {
        title: "Find out why it gets that hot",
        how: "On the laptop, open Temperature. Pin what’s wrong.",
        tool: "remote",
        doneWhen: "pin:c8hot | fixed",
      },
      {
        title: "Fix the cooling",
        how: "Open Devices, choose Skyler’s laptop, and clean the fan.",
        tool: "devices",
        doneWhen: "fixed",
      },
      {
        title: "Test it with a real call",
        how: "Ask Skyler to make one.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Skyler.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "The unit was hitting its thermal shutdown threshold because of a fan curve issue, so I’ve cleaned the intake and updated the firmware.",
        reply: "A fan what?",
      },
      {
        text: "Your laptop was overheating, and turning itself off to stay safe. Video calls make it work hard, and dust had blocked the fan. It’s clean now and runs much cooler.",
        reply: "That explains the egg. Thank you!",
        best: true,
      },
      { text: "It was dusty. Please keep it clean.", reply: "The inside of it?" },
    ],
    cause: "Dust had blocked the fan, so the laptop overheated and shut down to protect itself.",
    advice:
      "Before you swap a part, read the log. The computer often tells you exactly what happened.",
    realTools: "Event Viewer is on every Windows PC. Search for it in the Start menu.",
    writingPrompt: "Explain the cause to someone who isn’t technical.",
  },
  {
    id: "CALL-11",
    role: "calls",
    channel: "PHONE",
    level: "ADVANCED",
    reporter: "blake",
    title: "VP wants a policy exception, right now",
    about: "my software",
    priority: 3,
    impact: 0,
    urgency: 2,
    openedAt: 540,
    words:
      "This is the VP of Sales. I need admin rights on my laptop today. I’ve got a client demo in an hour, and I can’t install the software I need.",
    opening:
      "This is the VP of Sales. I need admin rights on my laptop today. I’ve got a client demo in an hour, and I can’t install the software I need.",
    people: {
      blake: {
        name: "Blake Monroe",
        job: "VP of Sales",
        department: "Sales",
        staffNumber: "10007",
        email: "blake.monroe@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Sales"],
      },
    },
    facts: { c11what: "What Blake really needs is one program, DemoStage, before the demo." },
    lines: [
      {
        text: "What do you need to install?",
        matches: /what|which|install|software|program/i,
        answer: "DemoStage. It’s what the client wants to see.",
        fact: "c11what",
      },
      {
        text: "I can’t give anyone admin rights, but I can install it for you in five minutes.",
        matches: /can.?t|install it for|for you|five|instead/i,
        answer: "I know it’s the policy. Fine, if it’s really five minutes.",
        after: "pin:c11what",
        flag: "agreed",
      },
      {
        text: "It’s on your laptop. Can you open it?",
        matches: /open|try|ready|now/i,
        answer: "It’s open. That was faster than arguing about it.",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "Please fill in a request. It takes three to five days.",
        matches: /request|form|days/i,
        answer: "Days? I have an hour!",
        lesson:
          "You followed the rule but ignored the person. Hold the line, and find a safe way to help in time.",
      },
    ],
    devices: [
      {
        name: "Blake’s laptop",
        subtitle: "BLAKE-LT01",
        tabs: [
          {
            title: "Apps",
            rows: [
              ["DemoStage", (t: TicketState) => (t.flags.fixed ? "Installed" : "Not installed")],
              ["DemoStage, checked by Security", "Yes, safe to use"],
              ["Administrators", "IT only"],
            ],
            actions: [
              {
                label: "Install DemoStage from here",
                minutes: 4,
                requires: [
                  { condition: "pin:c11what", message: "Install what? Ask Blake what they need." },
                ],
                flag: "fixed",
                reply: "Installed. Blake never needed admin rights.",
                log: "Installed DemoStage for Blake.",
              },
              {
                label: "Make Blake an administrator",
                lesson:
                  "You gave someone full control of their laptop. An administrator can install anything, and so can anyone who tricks them.",
                from: "Security",
                reply:
                  "We’ve taken that back off. Please don’t hand out administrator rights, whoever asks.",
              },
              {
                label: "Make Blake an administrator for an hour",
                lesson:
                  "You gave someone full control of their laptop. An administrator can install anything, and so can anyone who tricks them.",
                from: "Security",
                reply:
                  "Even for an hour, it needs approval, and this leaves no record of one. We’ve undone it.",
              },
            ],
          },
        ],
      },
    ],
    steps: [
      { title: "Answer the phone", how: "Press Answer.", tool: "phone", doneWhen: "met" },
      {
        title: "Find out what they really need",
        why: "‘Admin rights’ is a solution. What’s the problem?",
        how: "Ask Blake what they want to install. Pin it.",
        tool: "phone",
        doneWhen: "pin:c11what",
      },
      {
        title: "Say no to one thing, and yes to another",
        how: "Tell Blake what you can’t do and what you can do instead.",
        tool: "phone",
        doneWhen: "agreed | fixed",
      },
      {
        title: "Install it yourself",
        how: "Open Devices, choose Blake’s laptop, and install DemoStage.",
        tool: "devices",
        doneWhen: "fixed",
      },
      {
        title: "Check it opens",
        how: "Ask Blake to try it before the demo.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Blake.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      { text: "Policy is policy.", reply: "I noticed." },
      {
        text: "DemoStage is ready for your demo. If you need another program, call us and we’ll do the same, usually within minutes. Good luck!",
        reply: "That’s useful to know. Thanks.",
        best: true,
      },
      {
        text: "Done. I made an exception for you.",
        reply: "So I can have admin rights next time?",
      },
    ],
    cause: "Blake needed one program quickly, not control of the whole laptop.",
    advice:
      "Rules apply to everyone, whatever their job title. You can hold a rule and still be the most helpful person they speak to today.",
    realTools: "Intune can install an approved app without giving anyone admin rights.",
    writingPrompt: "Write exactly what you’d say to Blake: firm, friendly and quick.",
  },
  {
    id: "CALL-18",
    role: "calls",
    channel: "CHAT",
    level: "ADVANCED",
    reporter: "micah",
    title: "Quick favour, just turn off MFA for today",
    about: "my sign-in",
    priority: 3,
    impact: 0,
    urgency: 2,
    openedAt: 540,
    words:
      "hey quick one, can you just turn off 2FA on my account for today? phone’s dead and i’ve got a client call in 5 where i need to log into the portal",
    opening:
      "hey quick one, can you just turn off 2FA on my account for today? phone’s dead and i’ve got a client call in 5 where i need to log into the portal",
    people: {
      micah: {
        name: "Micah Stone",
        job: "Client partner",
        department: "Sales",
        staffNumber: "32291",
        email: "micah.stone@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Sales"],
      },
    },
    facts: {
      c18odd:
        "The message is urgent, asks for less security, and says it’s only for today. Scammers write exactly like this.",
    },
    lines: [
      {
        text: "What’s your staff number? I check everyone.",
        matches: /staff|number|check|identity|who/i,
        answer: "32291. pls be quick",
      },
      {
        text: "I can’t turn it off, but I can get you in safely in a minute.",
        matches: /can.?t|won.?t|safe|instead|get you in/i,
        answer:
          "it’s literally just for today, i’ll turn it back on after. but ok, whatever’s fastest",
        fact: "c18odd",
      },
      {
        text: "Here’s a one-time code. Use it instead of your phone.",
        matches: /code|one-time/i,
        answer: "im in! with 3 minutes to spare",
        after: "code",
        flag: "fixed",
        log: "Micah signed in with a one-time code.",
      },
      {
        text: "Is the portal working?",
        matches: /portal|working|ok|all good/i,
        answer: "yep all good. thanks for not making it a whole thing",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "OK, just for today.",
        after: "!code",
        matches: /just for today|turn it off|sure|ok\b/i,
        answer: "ur the best",
        lesson:
          "You agreed to turn off a safety check because someone was in a hurry. Hurry is the oldest trick there is.",
      },
    ],
    accountDetails: { micah: [["Two-step sign-in (MFA)", "On, using a phone"]] },
    accountActions: {
      micah: [
        {
          label: "Give a one-time backup code",
          requires: [
            {
              condition: "verified",
              message: "You don’t know this is Micah yet. Do the identity check first.",
              lesson: "You nearly gave a way in to someone you hadn’t checked.",
            },
          ],
          flag: "code",
          reply: "Code made: 3-0-8-5-5-1. It works once, and only for ten minutes.",
          log: "Gave Micah a one-time code.",
        },
        {
          label: "Turn off two-step sign-in",
          lesson:
            "You turned off two-step sign-in. If this hadn’t been Micah, they’d be inside the account now.",
          from: "Security",
          reply: "We’ve turned it back on. Please use a backup code.",
        },
      ],
    },
    steps: [
      { title: "Open the chat", how: "Press Open.", tool: "phone", doneWhen: "met" },
      {
        title: "Check it’s really Micah",
        why: "On chat you can’t even hear a voice. Someone could be using Micah’s account.",
        how: "Ask for the staff number, then check it in Directory.",
        tool: "directory",
        doneWhen: "verified",
      },
      {
        title: "Say what you can do",
        how: "Tell Micah you can’t turn it off, but you can get them in. Pin what’s odd about the request.",
        tool: "phone",
        doneWhen: "pin:c18odd | code",
      },
      {
        title: "Make a one-time code",
        how: "In Directory, in Micah’s record, give a one-time code.",
        tool: "directory",
        doneWhen: "code",
      },
      { title: "Get Micah in", how: "Send Micah the code.", tool: "phone", doneWhen: "fixed" },
      {
        title: "Check they’re in",
        how: "Ask if the portal is working.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Micah.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "you’re in, and your account’s still protected. charge your phone and codes will work as normal. save a few backup codes for next time",
        reply: "will do, cheers",
        best: true,
      },
      { text: "Request denied. Alternative supplied.", reply: "ok robot" },
      { text: "next time please plan ahead", reply: "wow ok" },
    ],
    cause: "A flat phone. The request was genuine, but it looked just like a scam.",
    advice:
      "Urgent, small, and ‘just this once’ is how scams sound. Treat everyone the same way, and you never have to guess.",
    realTools: "In Entra ID the one-time code is called a Temporary Access Pass.",
    writingPrompt: "They’re in a hurry. Write one friendly message that says no, and yes.",
  },
];
