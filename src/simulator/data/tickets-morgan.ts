import type { Ticket } from "../types";

// Morgan's tickets: the manager's decisions.
export const MORGAN_TICKETS: Ticket[] = [
  {
    id: "INC000012",
    role: "morgan",
    reporter: "riley",
    contacts: ["casey"],
    title: "Payroll ticket isn’t moving",
    about: "the payroll system",
    priority: 1,
    impact: 2,
    urgency: 2,
    openedAt: 533,
    words:
      "I reported that payroll is down over an hour ago and nobody has come back to me. People won’t be paid. Who is dealing with this?",
    facts: {
      sick: "The ticket is on hold with Pat, who went home sick at 8:15.",
      free: "Casey has nothing urgent today, and can get onto the database server.",
      bank: "The bank needs the payroll file by one o’clock.",
    },
    lines: [
      {
        text: "What’s the very latest it can be fixed?",
        matches: /late|deadline|when|time/i,
        answer: "The bank needs the file by one o’clock.",
        fact: "bank",
      },
      {
        text: "What have you been told so far?",
        matches: /told|heard|said|far/i,
        answer: "Nothing. It just says ‘on hold’. On hold by who?",
      },
      {
        text: "Casey’s had it running again for a few minutes. Can you check it?",
        matches: /check|try|now|run/i,
        answer: "It’s open… and the numbers look right. The file’s on its way to the bank.",
        after: "fixed",
        flag: "tested",
        minutes: 4,
      },
      {
        text: "Payroll is down and people won’t be paid. Can you drop everything and take it?",
        matches: /payroll|drop|take|help|urgent/i,
        answer:
          "On it. Give me ten minutes… It was using an old database password. It’s running again.",
        speaker: "casey",
        after: "given",
        flag: "asked",
        minutes: 12,
        log: "Casey Kim got payroll running again.",
        restores: "pay",
      },
      {
        text: "How busy are you today?",
        matches: /busy|today|doing|free/i,
        answer: "Only planning next month’s work. Nothing that can’t wait.",
        speaker: "casey",
      },
    ],
    panels: [
      {
        name: "Who has it, and who could",
        rows: [
          ["Pat Lindon, second line", "Off sick since 8:15. Holding this ticket", "sick"],
          ["Jordan Lee, first line", "5 tickets. Can’t get onto the database server"],
          ["Sam Patel, second line", "At the downtown shop until 2 pm"],
          ["Casey Kim, third line", "Planning next month. Looks after the databases", "free"],
        ],
        form: {
          fields: [
            {
              id: "to",
              label: "Assign this ticket to",
              options: ["Pat Lindon", "Jordan Lee", "Sam Patel", "Casey Kim"],
            },
          ],
          correct: { to: 3 },
          mistakes: {
            to: {
              1: {
                from: "Jordan",
                message:
                  "I opened it straight away, but I can’t get onto the database server. Sending it back.",
              },
              2: {
                from: "Sam",
                message: "I’m at the shop with no laptop until 2. Riley needs it before then.",
              },
            },
          },
          mistakeLesson:
            "You gave the ticket to someone who couldn’t fix it. Check who’s here, and who has access, before you hand work over.",
          from: "The team",
          unchanged:
            "Pat went home sick, so it won’t move. Who is here, and can get onto that server?",
          success: "It’s Casey’s now. Assigning isn’t the same as asking, so give them a call.",
          flag: "given",
          button: "Assign",
          log: "Reassigned to Casey Kim.",
        },
      },
    ],
    fixedWhen: "given & asked",
    steps: [
      {
        title: "Take Riley’s call seriously",
        why: "You’re the manager, so you don’t fix it yourself. You make sure someone can.",
        how: "In Tickets, open it and press ‘Assign to me’. Then say hello in Phone and chat.",
        tool: "phone",
        doneWhen: "met",
      },
      {
        title: "Find out how long you have",
        how: "Ask Riley for the latest it can be fixed. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:bank",
      },
      {
        title: "See why it stopped moving",
        how: "In Tickets, look at who has it. Pin the problem.",
        tool: "tickets",
        doneWhen: "pin:sick",
      },
      {
        title: "Give it to someone who can fix it",
        why: "They need to be here, be free, and have access.",
        how: "In Tickets, choose who to assign it to.",
        tool: "tickets",
        doneWhen: "given",
      },
      {
        title: "Ask them directly",
        why: "A ticket in a queue can sit there for an hour. A phone call can’t.",
        how: "In Phone and chat, choose Casey, and ask.",
        tool: "phone",
        doneWhen: "asked",
      },
      {
        title: "Go back to Riley",
        how: "In Phone and chat, choose Riley and ask them to check payroll.",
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
      { text: "Your ticket has been reassigned.", reply: "To who? Is it working or not?" },
      {
        text: "Payroll is running again, in time for the bank. I’m sorry nobody told you. Your ticket was with someone who went home sick, and I’m changing how we hand over so that can’t happen again.",
        reply: "Thank you for being straight with me.",
        best: true,
      },
      {
        text: "Sorry, we’re very busy today.",
        reply: "So are we. We’re trying to pay 200 people.",
      },
    ],
    cause: "The person holding the ticket had gone home sick, and nobody picked up their work.",
    advice:
      "Managers watch for tickets that have stopped moving. ‘On hold’ with no reason is a warning sign.",
    realTools:
      "ServiceNow and Jira Service Management both show who holds each ticket and how long it has sat still.",
  },
  {
    id: "INC000013",
    role: "morgan",
    reporter: "casey",
    contacts: ["alex"],
    title: "Approve a change to the shop’s network",
    about: "this change",
    priority: 2,
    impact: 2,
    urgency: 1,
    openedAt: 530,
    words:
      "I’ve found why the downtown card terminals keep dropping. I’d like your approval to update the network switch. It needs a restart, so the shop can’t take cards while I do it.",
    facts: {
      hours: "The shop closes at 6, and someone is there until 8.",
      clash: "The internet company is working on the shop’s line from 3 to 4 pm.",
    },
    lines: [
      {
        text: "What if it goes wrong?",
        matches: /wrong|fail|undo|back/i,
        answer:
          "I’ve saved a copy of the current version. I put that back, and we’re where we started.",
        fact: "undo",
      },
      {
        text: "How long will the shop be without cards?",
        matches: /long|time|down/i,
        answer: "About ten minutes if it goes well. Twenty if I have to undo it.",
      },
      {
        text: "What happens if we don’t do it?",
        matches: /don.?t|nothing|wait/i,
        answer: "It drops again next week. It’s stopped every seven days so far.",
      },
      {
        text: "Approved for 7 pm. Please test one terminal before you leave, and message me either way.",
        matches: /approv|7|test|message/i,
        answer: "Perfect, that’s everything I need. I’ll message you by half past seven.",
        after: "fixed",
        flag: "tested",
      },
      {
        text: "We need ten minutes without card payments. When would suit the shop?",
        matches: /when|suit|time|card|close/i,
        answer: "After closing is fine. We shut at 6, and I’m here until 8.",
        speaker: "alex",
        fact: "hours",
      },
    ],
    plannedWork: [
      {
        when: "Today, 3:00 to 4:00 pm",
        what: "Internet company: work on the downtown shop’s line",
        outcome: "Confirmed",
        fact: "clash",
      },
      { when: "Tonight, 10:00 pm", what: "Email: storage upgrade", outcome: "Approved" },
    ],
    panels: [
      {
        name: "Change request from Casey",
        hiddenWhen: "fixed",
        rows: [
          ["What", "Update the shop’s network switch to 4.2.3"],
          ["Why", "The old version stops every seven days"],
          ["Risk", "Low. No cards for 10 to 20 minutes"],
          ["Way back", "Saved copy of the current version"],
          ["When", "Your decision"],
        ],
        form: {
          fields: [
            { id: "yes", label: "Decision", options: ["Choose one", "Approve", "Reject"] },
            {
              id: "when",
              label: "When",
              options: ["Choose one", "Right now", "3 pm, when it’s quieter", "7 pm tonight"],
            },
          ],
          correct: { yes: 1, when: 3 },
          mistakes: {
            yes: {
              2: {
                message:
                  "Doing nothing has a cost too. The terminals will drop again next week, probably at a busy time.",
              },
            },
            when: {
              1: {
                message: "The shop is full. The terminals would go off with people in the queue.",
              },
              2: {
                message:
                  "The internet company is on that line at 3. If it breaks, nobody will know whose work did it.",
              },
            },
          },
          from: "Casey",
          unchanged: "I need a yes or no, and a time.",
          success: "Great, 7 pm it is. Is there anything you’d like me to do on the night?",
          flag: "fixed",
          button: "Send decision",
          log: "Approved the change for 7 pm.",
        },
      },
    ],
    testedLog: "Casey will do it at 7 pm and report back.",
    steps: [
      {
        title: "Take the ticket and say hello",
        how: "In Tickets, open it and press ‘Assign to me’. Then say hello in Phone and chat.",
        tool: "phone",
        doneWhen: "met",
      },
      {
        title: "Ask what happens if it goes wrong",
        why: "A good change always has a way back.",
        how: "In Phone and chat, ask Casey. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:undo",
      },
      {
        title: "Ask the people it affects",
        how: "In Phone and chat, choose Alex, who runs the shop. Ask when would suit, and pin it.",
        tool: "phone",
        doneWhen: "pin:hours",
      },
      {
        title: "Check nothing else is happening",
        why: "Two changes at once make a fault very hard to trace.",
        how: "In Monitoring, open ‘Planned work’. Pin anything at the same shop.",
        tool: "monitoring",
        doneWhen: "pin:clash",
      },
      {
        title: "Make the decision",
        how: "In Tickets, fill in your decision on the change request.",
        tool: "tickets",
        doneWhen: "fixed",
      },
      {
        title: "Tell Casey what you expect",
        how: "In Phone and chat, choose Casey.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Casey.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      { text: "Approved.", reply: "Great. For when?" },
      {
        text: "OK, but it’s on you if it breaks.",
        reply: "Um. Would you like to go through the plan together first?",
      },
      {
        text: "Approved for 7 pm tonight, after the shop closes. Someone will be there until 8. Please message me either way.",
        reply: "Will do. Thanks for checking with the shop.",
        best: true,
      },
    ],
    cause:
      "The change was a good one. The decision was about timing: after closing, with someone there and nothing else going on.",
    advice:
      "This is change management. The three questions are always the same: what could go wrong, how do we undo it, and when will it hurt least?",
    realTools:
      "Bigger companies do this in a weekly meeting called a change advisory board, or CAB.",
  },
];
