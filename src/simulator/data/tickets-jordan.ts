import type { Row, Ticket, TicketState } from "../types";

// Jordan's tickets: first line, the problems people report first.
export const JORDAN_TICKETS: Ticket[] = [
  {
    id: "INC000008",
    role: "jordan",
    reporter: "harper",
    title: "Can’t reset my own password",
    about: "my password",
    priority: 3,
    impact: 0,
    urgency: 2,
    openedAt: 538,
    rings: true,
    words:
      "Clicked ‘forgot password’ three times now and the reset email never shows up, checked spam too.",
    opening:
      "Hi, I’m locked out. I’ve clicked ‘forgot password’ three times and the reset email never shows up. I’ve checked spam too.",
    facts: {
      oldmail: "Reset emails go to h.nguyen@oldmail.example, an address Harper no longer uses.",
    },
    lines: [
      {
        text: "What’s your staff number, please?",
        matches: /staff|number|identity|verify|who are you|prove/i,
        answer: "Sure, it’s 40417.",
      },
      {
        text: "What happens when you try to reset it?",
        matches: /happen|try|message|error|see|email arriv/i,
        answer: "It says ‘we’ve sent you a link’, but nothing comes. I’ve tried three times.",
      },
      {
        text: "Which email address should the link go to?",
        matches: /which|address|email|where/i,
        answer: "harper.nguyen@mail.example. I had another one years ago, but I closed it.",
      },
      {
        text: "I’ve sent a new link. Can you try it now?",
        matches: /try|sent|now|work|link/i,
        answer: "It’s here! New password set, and I’m in.",
        after: "fixed",
        flag: "tested",
        minutes: 4,
      },
    ],
    recovery: { person: "harper", correct: "harper.nguyen@mail.example", fact: "oldmail" },
    accountActions: {
      harper: [
        {
          label: "Send reset link",
          requires: [
            {
              condition: "verified",
              message: "You haven’t checked it’s really Harper yet. Do the identity check first.",
              lesson:
                "You nearly changed an account before checking who was calling. That’s how attackers get in.",
            },
            {
              condition: "mail",
              message:
                "It would go to h.nguyen@oldmail.example. Can Harper open that one? Check the recovery email first.",
            },
          ],
          flag: "fixed",
          reply: "The link has gone to harper.nguyen@mail.example.",
          log: "Sent a reset link to Harper’s new address.",
        },
      ],
    },
    steps: [
      {
        title: "Answer the phone",
        how: "Harper is calling. Press Answer.",
        tool: "phone",
        doneWhen: "met",
      },
      {
        title: "Check it’s really Harper",
        why: "Anyone can phone and say they’re locked out. It’s one of the most common ways people break into companies.",
        how: "In Phone and chat, ask for Harper’s staff number. Then open Directory, find Harper, and type the number into the identity check.",
        tool: "directory",
        doneWhen: "verified",
      },
      {
        title: "Find out where the reset emails are going",
        why: "They are being sent. They just aren’t reaching Harper.",
        how: "In Directory, open Harper’s record and look at the recovery email. If something looks wrong, pin it.",
        tool: "directory",
        doneWhen: "pin:oldmail | mail",
      },
      {
        title: "Correct the address and send a new link",
        how: "Ask Harper which address to use. Then, in Harper’s record, change the recovery email, save it, and press ‘Send reset link’.",
        tool: "directory",
        doneWhen: "mail & fixed",
      },
      {
        title: "Ask Harper to try it",
        why: "It isn’t fixed until the person says it is.",
        how: "In Phone and chat, ask Harper to try the new link.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Harper.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Your recovery email was wrong. Please keep your details up to date.",
        reply: "Oh. Sorry. I didn’t know it was there.",
      },
      {
        text: "The reset emails were going to an old address, so I’ve corrected it. If you’re ever locked out again, the link will reach you.",
        reply: "Perfect, thank you for being so quick!",
        best: true,
      },
      { text: "Resolved.", reply: "OK. What was it, though?" },
    ],
    cause: "Harper’s account had an old personal address for reset emails.",
    advice:
      "Verify first, always. Then fix the account so the person sets their own password. You should never need to know it.",
    realTools: "The directory works like Active Directory or Microsoft Entra ID.",
  },
  {
    id: "INC000004",
    role: "jordan",
    reporter: "jamie",
    title: "Entire department can’t reach the CRM",
    about: "the CRM",
    priority: 2,
    impact: 2,
    urgency: 1,
    openedAt: 530,
    words:
      "Nobody on my team can log into the CRM this morning, same ‘service unavailable’ error for all six of us.",
    facts: {
      others: "Support can’t open the CRM either, so it isn’t just Sales.",
      crm503: "The CRM’s own server is failing with error 503. It stopped at 11:04 pm.",
      patch: "The CRM was updated at 11 pm and nobody checked it afterwards.",
    },
    lines: [
      {
        text: "Is anyone outside Sales having the same trouble?",
        matches: /anyone|else|other|outside|team|support/i,
        answer: "I just asked. Support say theirs is down too.",
        fact: "others",
      },
      {
        text: "Do other websites and email work?",
        matches: /website|internet|email|other/i,
        answer: "Yes, all fine. It’s only the CRM.",
      },
      {
        text: "What is this stopping you from doing?",
        matches: /stop|need|urgent|deadline|doing|impact/i,
        answer: "We can’t see any customer records, and I’ve got a client call this afternoon.",
      },
      {
        text: "Second line has it running again. Can you try now?",
        matches: /try|now|work|again/i,
        answer: "It’s loading… yes! All six of us are in.",
        after: "fixed",
        flag: "tested",
        minutes: 3,
      },
    ],
    commands: [
      {
        example: "ping crm.acmeco.example",
        description: "Is it switched on?",
        matches: /^ping crm\.acmeco\.example$/,
        output:
          "Pinging crm.acmeco.example [10.10.4.20] with 32 bytes of data:\nReply from 10.10.4.20: bytes=32 time=2ms TTL=126\nReply from 10.10.4.20: bytes=32 time=2ms TTL=126\nReply from 10.10.4.20: bytes=32 time=2ms TTL=126\nReply from 10.10.4.20: bytes=32 time=2ms TTL=126\n\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)",
        explanation:
          "Four sent, four back. The computer is on. That doesn’t mean the program on it is working.",
      },
      {
        example: "curl -I https://crm.acmeco.example",
        description: "What does the website say?",
        matches: /^curl\b.*crm\.acmeco\.example/,
        output: (t: TicketState) =>
          t.flags.fixed
            ? "HTTP/1.1 200 OK"
            : "HTTP/1.1 503 Service Unavailable\nServer: Microsoft-IIS/10.0\nContent-Length: 0",
        explanation: (t: TicketState) =>
          t.flags.fixed
            ? "200 means it’s working."
            : "A number starting with 5 means the server itself has a problem. It isn’t the person’s computer.",
        fact: "crm503",
      },
    ],
    remote: [
      {
        name: "Jamie’s computer",
        subtitle: "JAMIE-PC",
        tabs: [
          {
            title: "CRM in the browser",
            intro:
              "Numbers starting with 5 mean the website’s own server has a problem, not this computer.",
            rows: (t: TicketState): Row[] => [
              t.flags.fixed
                ? ["Page says", "Welcome back, Jamie"]
                : ["Page says", "503. Service unavailable", "crm503"],
            ],
          },
        ],
      },
    ],
    escalation: {
      evidence: ["crm503", "patch", "others"],
      minimum: 2,
      restores: "crm",
      log: "Sam Patel restarted the CRM.",
      reply:
        "Great notes, thanks. The update had left the CRM stopped. I’ve started it and it opens for me.",
    },
    steps: [
      {
        title: "Take the ticket and message Jamie",
        how: "In Tickets, open it and press ‘Assign to me’. Then say hello in Phone and chat.",
        tool: "phone",
        doneWhen: "taken & met",
      },
      {
        title: "Find out how big it is",
        why: "One person is a computer problem. Two teams is a system problem.",
        how: "Ask Jamie if anyone outside Sales has the same trouble. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:others",
      },
      {
        title: "See if the CRM itself is working",
        how: "Open Monitoring and choose CRM. Or, in the terminal, type: curl -I https://crm.acmeco.example. Pin what you find.",
        tool: "monitoring",
        doneWhen: "pin:crm503",
      },
      {
        title: "Find out what changed",
        why: "When something breaks overnight, look at what was changed overnight.",
        how: "In Monitoring, open ‘Planned work’. Pin anything about the CRM.",
        tool: "monitoring",
        doneWhen: "pin:patch",
      },
      {
        title: "Pass it to someone who can restart it",
        why: "First line can’t get onto that server. Passing a ticket up is called escalating, and good notes save the next person time.",
        how: "In Tickets, press Escalate. Your pinned evidence goes with it.",
        tool: "tickets",
        doneWhen: "fixed",
      },
      {
        title: "Ask Jamie to try again",
        how: "Second line has it running. In Phone and chat, ask Jamie to try the CRM now.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Jamie.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "It was the CRM itself, not your computers. An update last night had stopped it, and second line has it running again. Call me if anyone is still stuck.",
        reply: "We’re all in. Thank you, I have a client call this afternoon!",
        best: true,
      },
      {
        text: "L2 restarted the app pool following the patch.",
        reply: "I’m sure that’s good. Are we OK to carry on?",
      },
      { text: "Should be OK now.", reply: "Should be? Is it going to happen again?" },
    ],
    cause: "An update at 11 pm left the CRM stopped, and nobody checked it afterwards.",
    advice:
      "You spotted it was bigger than one person, found the cause and passed it on with evidence. That’s exactly what first line is for.",
    realTools:
      "Monitoring works like Azure Monitor, Datadog or PRTG. Tickets work like ServiceNow or Jira Service Management.",
  },
  {
    id: "INC000002",
    role: "jordan",
    reporter: "alex",
    contacts: ["morgan"],
    title: "Cannot access shared drive",
    about: "my folder",
    priority: 3,
    impact: 1,
    urgency: 1,
    openedAt: 512,
    words: "Getting ‘access denied’ when opening the team share since this morning.",
    facts: {
      only: "Alex’s teammates can open the folder. Only Alex can’t.",
      nogroup: "Alex isn’t in Team-Share-Edit, the group that opens the Team folder.",
      removed: "A clean-up at 2 am removed people from Team-Share-Edit.",
      denied: "Alex’s laptop says: you don’t have permission to open this folder.",
    },
    lines: [
      {
        text: "Can your teammates open the folder?",
        matches: /teammate|anyone|else|other|colleague|only you|just you/i,
        answer: "Yes, they’re all in it right now. It’s just me.",
        fact: "only",
      },
      {
        text: "Has anything changed since yesterday?",
        matches: /change|yesterday|different|new/i,
        answer: "I moved desks yesterday afternoon. Could that be it?",
      },
      {
        text: "What exactly does it say?",
        matches: /say|message|error|exact/i,
        answer: "‘You don’t have permission to open this folder. Contact your administrator.’",
      },
      {
        text: "Please save your work, sign out and back in, then try the folder.",
        matches: /sign|log ?out|log ?off|restart|try/i,
        answer: "Signing out… I’m in! There are all my files.",
        after: "fixed",
        flag: "tested",
        minutes: 5,
      },
      {
        text: "Alex Rivera lost access to the Team folder in last night’s clean-up. As the owner, are you happy for me to put it back?",
        matches: /access|folder|alex|approve|ok|happy|add/i,
        answer:
          "Yes, approved. Alex uses it every week, that shouldn’t have happened. Thanks for asking first.",
        speaker: "morgan",
        flag: "approved",
        minutes: 4,
        log: "Morgan Diaz approved access for Alex.",
      },
    ],
    remote: [
      {
        name: "Alex’s laptop",
        subtitle: "ALEX-LT12",
        tabs: [
          {
            title: "Team folder",
            intro: (t: TicketState) =>
              t.flags.tested
                ? "It opens normally now."
                : "The folder is there, and the file server answered. It just won’t let Alex in.",
            rows: (t: TicketState): Row[] =>
              t.flags.tested
                ? [
                    ["Rosters", "Opens"],
                    ["Stock counts", "Opens"],
                    ["Supplier contacts", "Opens"],
                  ]
                : [["Team", "You don’t have permission to open this folder", "denied"]],
          },
          {
            title: "Alex’s own folder",
            intro: "This opens normally, so the network and the new desk are fine.",
            rows: [
              ["Documents", "Opens"],
              ["Pictures", "Opens"],
              ["Budget 2026", "Opens"],
            ],
          },
        ],
      },
    ],
    groupAccess: {
      person: "alex",
      group: "Team-Share-Edit",
      fact: "nogroup",
      lesson:
        "You gave access before the folder’s owner said yes. Always ask first, even when it looks obvious.",
      from: "Morgan",
      reply: "I own that folder. It’s fine this time, but please ask me before adding someone.",
    },
    steps: [
      {
        title: "Take the ticket and message Alex",
        how: "In Tickets, open it and press ‘Assign to me’. Then say hello in Phone and chat.",
        tool: "phone",
        doneWhen: "taken & met",
      },
      {
        title: "Find out if it’s only Alex",
        how: "Ask Alex whether teammates can open the folder. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:only",
      },
      {
        title: "See it happen",
        why: "People describe problems in their own words. Seeing it yourself saves guessing.",
        how: "Open Remote access, connect to Alex’s laptop, and look at the Team folder. Pin what it says.",
        tool: "remote",
        doneWhen: "pin:denied",
      },
      {
        title: "Compare Alex with someone it works for",
        why: "‘Access denied’ means the folder is there, but Alex isn’t on the list of people let in. The list is a group.",
        how: "In Directory, look at the groups for Alex, then for Jamie, who can open it. Pin the difference.",
        tool: "directory",
        doneWhen: "pin:nogroup",
      },
      {
        title: "Find out why, and who can say yes",
        how: "In Directory, press Team-Share-Edit in Jamie’s groups. It shows what happened, and who owns the folder. Pin what happened.",
        tool: "directory",
        doneWhen: "pin:removed",
      },
      {
        title: "Get the owner’s approval",
        why: "IT can open any door, but it isn’t IT’s decision who goes through it.",
        how: "In Phone and chat, message Morgan, who owns the folder.",
        tool: "phone",
        doneWhen: "approved | fixed",
      },
      {
        title: "Put Alex back in the group",
        how: 'In Directory, open Alex, choose Team-Share-Edit under ‘Add to a group’, and add it. Or use the terminal: net group "Team-Share-Edit" alex.rivera /add /domain',
        tool: "directory",
        doneWhen: "fixed",
      },
      {
        title: "Ask Alex to sign out and try again",
        why: "Groups are only read when someone signs in.",
        how: "In Phone and chat, ask Alex to sign out and back in.",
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
      { text: "Re-added you to the AD security group.", reply: "The what? Is that good?" },
      { text: "Fixed.", reply: "It is, thanks. What happened, though?" },
      {
        text: "Your access was removed by mistake in a clean-up last night. Morgan approved putting it back, so it should stay put now.",
        reply: "Ah, I thought it was because I’d moved desks! Thank you.",
        best: true,
      },
    ],
    cause: "An overnight clean-up removed Alex from the group that opens the folder.",
    advice: "Give access through groups, and always get the owner’s yes in writing first.",
    realTools:
      "The directory works like Active Directory or Microsoft Entra ID. Remote access works like TeamViewer or Quick Assist.",
  },
  {
    id: "INC000005",
    role: "jordan",
    reporter: "taylor",
    title: "Can’t connect to the office VPN from home",
    about: "the VPN",
    priority: 3,
    impact: 0,
    urgency: 2,
    openedAt: 520,
    words:
      "VPN client just spins on ‘Connecting...’ forever and then times out. Was working fine yesterday.",
    people: {
      taylor: {
        name: "Taylor Brooks",
        job: "Marketing executive",
        department: "Marketing",
        staffNumber: "33517",
        email: "taylor.brooks@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Marketing"],
      },
    },
    facts: {
      vpnok: "The VPN is healthy. 140 people are connected.",
      modem: "Taylor’s internet company swapped the modem last night.",
      e809: "Error 809: the office VPN never answers Taylor’s laptop. Something in between is blocking it.",
      hot: "The VPN connects straight away on Taylor’s phone hotspot.",
    },
    lines: [
      {
        text: "Has anything changed at home since yesterday?",
        matches: /change|new|different|home|modem|router/i,
        answer: "Oh. My internet company swapped our modem last night. Would that matter?",
        fact: "modem",
      },
      {
        text: "Does your home internet work for other things?",
        matches: /internet|other|website|email/i,
        answer: "Yes, I’m emailing you on it. Websites are fine.",
      },
      {
        text: "Could you try the VPN on your phone’s hotspot?",
        matches: /hotspot|phone|mobile/i,
        answer: "Give me a second… it connected in about three seconds!",
        fact: "hot",
        minutes: 4,
      },
      {
        text: "That setting’s changed. Can you try the VPN on your home Wi-Fi?",
        matches: /try|now|again|vpn/i,
        answer: "Connecting… and I’m in. On my own Wi-Fi!",
        after: "fixed",
        flag: "tested",
        minutes: 3,
      },
    ],
    remote: [
      {
        name: "Taylor’s laptop",
        subtitle: "At home, over the internet",
        tabs: [
          {
            title: "VPN app",
            intro: "<b>Office VPN</b>",
            rows: [
              ["Status", (t: TicketState) => (t.flags.fixed ? "Connected" : "Can’t connect")],
              ["Address", "vpn.acmeco.example"],
              [
                "Last error",
                (t: TicketState) =>
                  t.flags.fixed ? "None" : "809: the remote server is not responding",
                "e809",
              ],
            ],
          },
          {
            title: "Modem settings",
            intro:
              "Every modem has a settings page, opened in a web browser at home. Taylor has signed in for you.",
            form: {
              fields: [
                { id: "wifi", label: "Wi-Fi", hint: "The home network", options: ["On", "Off"] },
                {
                  id: "fw",
                  label: "Firewall",
                  hint: "Blocks strangers on the internet",
                  options: ["On", "Off"],
                },
                {
                  id: "vp",
                  label: "VPN passthrough",
                  hint: "Lets a VPN go through this modem",
                  options: ["Off", "On"],
                },
              ],
              correct: { vp: 1 },
              mistakes: {
                fw: {
                  1: {
                    message:
                      "That would leave Taylor’s whole home open to the internet. There’s a setting made for exactly this.",
                  },
                },
                wifi: { 1: { message: "That would cut Taylor off, and you with them." } },
              },
              unchanged: "Nothing has changed yet. Which of these could block a VPN?",
              success: "The modem restarted with the new setting. Ask Taylor to try the VPN.",
              flag: "fixed",
              log: "Turned on VPN passthrough in Taylor’s modem.",
            },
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
        title: "Find out what changed",
        why: "It worked yesterday. Something between then and now is different.",
        how: "In Phone and chat, ask what has changed at home. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:modem",
      },
      {
        title: "Is it the office, or is it Taylor’s home?",
        why: "If 140 other people are connected, the office end is fine.",
        how: "In Monitoring, look at VPN and pin what you see. Asking Taylor to try a phone hotspot tests the other end.",
        tool: "monitoring",
        doneWhen: "pin:vpnok | pin:hot",
      },
      {
        title: "See the error on Taylor’s laptop",
        how: "Open Remote access, connect to Taylor’s laptop, and open the VPN app. Pin the error.",
        tool: "remote",
        doneWhen: "pin:e809 | fixed",
      },
      {
        title: "Let the VPN through the modem",
        how: "Still on Taylor’s laptop, open Modem settings. Find the setting about VPNs, turn it on and save.",
        tool: "remote",
        doneWhen: "fixed",
      },
      {
        title: "Ask Taylor to try it",
        how: "In Phone and chat, ask Taylor to try the VPN on home Wi-Fi.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Taylor.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Your new modem was blocking the VPN. We’ve changed that setting, so it should keep working. If the modem is ever reset, call us and we’ll do it again.",
        reply: "Working perfectly. I would never have guessed the modem!",
        best: true,
      },
      {
        text: "It was a problem at your end, not ours.",
        reply: "Right. Is it going to happen again, though?",
      },
      {
        text: "IPsec passthrough was disabled on your CPE. Resolved.",
        reply: "I’m going to pretend I understood that. Am I OK to carry on?",
      },
    ],
    cause: "Taylor’s new modem was blocking the kind of connection a VPN uses.",
    advice:
      "When it works for everyone but one person, look at what’s different about that person. A phone hotspot is a quick way to rule their home internet in or out.",
    realTools:
      "Error 809 is a real Windows VPN error, and it usually means exactly this. VPN apps include Cisco AnyConnect, GlobalProtect and the one built into Windows.",
  },
  {
    id: "INC000006",
    role: "jordan",
    reporter: "devon",
    title: "Second monitor not detected",
    about: "my monitor",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 525,
    words:
      "Plugged in my second monitor this morning like always and it’s just not showing up in Display Settings. Cable seems fine.",
    people: {
      devon: {
        name: "Devon Walsh",
        job: "Software engineer",
        department: "Engineering",
        staffNumber: "35820",
        email: "devon.walsh@mail.example",
        password: "Changed 5 weeks ago",
        groups: ["All staff", "Engineering"],
      },
    },
    facts: {
      keyb: "The keyboard on the same dock has stopped working too.",
      straight: "Plugged straight into the laptop, the monitor works.",
      docknote:
        "A known problem: this dock freezes after a power cut. Unplugging its power for 30 seconds clears it.",
    },
    lines: [
      {
        text: "Does anything else on your desk not work?",
        matches: /anything else|keyboard|mouse|other|dock/i,
        answer: "Now you say it, my keyboard’s dead too. They both plug into the dock.",
        fact: "keyb",
      },
      {
        text: "Is the monitor’s own light on?",
        matches: /light|power|on\b/i,
        answer: "Yes, it’s on, and it says ‘No signal’.",
      },
      {
        text: "Can you plug the monitor straight into the laptop, without the dock?",
        matches: /straight|direct|without|laptop/i,
        answer: "Oh! The picture came straight up.",
        fact: "straight",
        minutes: 3,
      },
      {
        text: "Unplug the dock’s power, count to thirty, then plug it back in.",
        matches: /unplug|power|thirty|30|restart|off and on/i,
        answer: "Twenty-nine, thirty… The light’s come on, and something’s happening.",
        after: "pin:keyb | pin:straight | pin:docknote",
        flag: "fixed",
        minutes: 3,
        log: "Talked Devon through resetting the dock.",
      },
      {
        text: "Are the monitor and keyboard both back?",
        matches: /back|work|both|now/i,
        answer: "Both back. Brilliant.",
        after: "fixed",
        flag: "tested",
      },
    ],
    devices: [
      {
        name: "Devon’s laptop",
        subtitle: "DEVON-LT04",
        tabs: [
          {
            title: "About",
            rows: [
              ["Windows updates", "Up to date"],
              ["Screen software", "Up to date"],
              ["Dock", "Model D3, seen last night at 12:58 am"],
            ],
            actions: [
              {
                label: "Reinstall the screen software",
                minutes: 25,
                lesson:
                  "You reinstalled software before testing the simple things. Unplugging and swapping parts takes a minute and rules out a lot.",
                from: "Devon",
                reply: "Two restarts later, it still says ‘No signal’.",
              },
              {
                label: "Order a new monitor",
                minutes: 15,
                lesson: "You ordered a new part before checking that the old one was broken.",
                from: "Morgan",
                reply: "I’ve held that order. Have you tried the monitor without the dock?",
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
        title: "Find what the broken things share",
        why: "If two things break together, look at what joins them.",
        how: "In Phone and chat, ask Devon if anything else on the desk isn’t working. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:keyb",
      },
      {
        title: "Take the dock out of the picture",
        how: "Ask Devon to plug the monitor straight into the laptop. Pin what happens.",
        tool: "phone",
        doneWhen: "pin:straight | fixed",
      },
      {
        title: "See if anyone has solved this before",
        how: "Open the Knowledge base and find the article about docks. Pin it.",
        tool: "knowledge",
        doneWhen: "pin:docknote | fixed",
      },
      {
        title: "Talk Devon through the fix",
        how: "In Phone and chat, tell Devon how to reset the dock.",
        tool: "phone",
        doneWhen: "fixed",
      },
      {
        title: "Check it worked",
        how: "Ask Devon if both are back.",
        tool: "phone",
        doneWhen: "tested",
      },
      {
        title: "Close the ticket",
        how: "In Tickets, press Resolve and choose what to tell Devon.",
        tool: "tickets",
        doneWhen: "done",
      },
    ],
    closings: [
      {
        text: "Have you tried turning it off and on again?",
        reply: "We just did, and it worked. Was that you closing the ticket?",
      },
      {
        text: "Your dock froze after last night’s power test. If it happens again, unplug its power for 30 seconds. If it keeps happening, tell us and we’ll swap it.",
        reply: "Both screens back. Good to know for next time, cheers.",
        best: true,
      },
      { text: "Resolved.", reply: "It is, thanks. What was it, though?" },
    ],
    cause:
      "A power test overnight froze the dock that joins Devon’s laptop to everything on the desk.",
    advice:
      "Take parts out one at a time until it works. The last thing you took out is the problem.",
    realTools:
      "The device list works like Microsoft Intune or Jamf. It shows every work computer and what’s installed on it.",
  },
  {
    id: "INC000003",
    role: "jordan",
    reporter: "alex",
    title: "Laptop won’t power on",
    about: "my laptop",
    priority: 4,
    impact: 0,
    urgency: 1,
    openedAt: 495,
    words: "Pressed power button, no lights, no fan noise. Tried a different outlet.",
    facts: {
      nolight: "No charging light at all, even when it’s plugged in.",
      charger: "A colleague’s charger brings the charging light on straight away.",
      warranty:
        "The laptop is two years old, with a year of warranty left. The battery was healthy yesterday.",
    },
    lines: [
      {
        text: "Does a light come on when it’s plugged in?",
        matches: /light|plug|charg(e|ing)\b/i,
        answer: "No, nothing at all. The little light by the socket is off too.",
        fact: "nolight",
      },
      {
        text: "When did it last work?",
        matches: /when|last|yesterday/i,
        answer: "Yesterday. I closed the lid and put it in my bag overnight.",
      },
      {
        text: "Can you borrow a colleague’s charger and try that?",
        matches: /borrow|colleague|another|different|other charger/i,
        answer: "Hang on, I’ll ask Jamie… The light’s come on!",
        fact: "charger",
        minutes: 5,
      },
      {
        text: "Do you have something to work on for now?",
        matches: /work on|spare|meantime|for now/i,
        answer: "Yes, I’m on the spare desktop, and my files are on the shared drive.",
      },
      {
        text: "Your new charger is ready. Can you plug it in and try the laptop?",
        matches: /new charger|try|plug|now/i,
        answer: "Ten minutes on the charger, and it’s starting up!",
        after: "fixed",
        flag: "tested",
        minutes: 10,
      },
    ],
    devices: [
      {
        name: "Alex’s laptop",
        subtitle: "ALEX-LT12",
        tabs: [
          {
            title: "About",
            rows: [
              ["Last seen", "Yesterday, 5:52 pm"],
              ["Age", "2 years"],
              ["Warranty", "1 year left, charger included", "warranty"],
              ["Battery health", "91%"],
            ],
            actions: [
              {
                label: "Give Alex a new charger from the cupboard",
                minutes: 5,
                requires: [
                  {
                    condition: "pin:charger",
                    message:
                      "You haven’t shown that the charger is the problem yet. What quick test would tell you?",
                  },
                ],
                flag: "fixed",
                reply: "One charger signed out to Alex. Let Alex know it’s ready.",
                log: "Signed out a new charger for Alex.",
              },
              {
                label: "Order Alex a new laptop",
                minutes: 15,
                lesson:
                  "You ordered a new laptop before checking the charger. Rule out the cheap parts first.",
                from: "Morgan",
                reply: "Is the laptop actually broken? I can’t approve this until we know.",
              },
              {
                label: "Wipe and set up again",
                minutes: 10,
                lesson:
                  "You tried to wipe a laptop that won’t turn on. It wouldn’t have worked, and it could have cost Alex their files.",
                from: "It didn’t start.",
                reply: "The laptop is off, so nothing happened. Luckily.",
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
        title: "Check for any sign of life",
        how: "In Phone and chat, ask Alex if a light comes on when it’s plugged in. Pin the answer.",
        tool: "phone",
        doneWhen: "pin:nolight | pin:charger",
      },
      {
        title: "Test the simplest part first",
        why: "No power could mean the laptop, the battery or the charger. The charger is the easiest to swap.",
        how: "Ask Alex to borrow a colleague’s charger. Pin what happens.",
        tool: "phone",
        doneWhen: "pin:charger",
      },
      {
        title: "Get Alex a working charger",
        how: "Open Devices, choose Alex’s laptop, and give Alex a new charger.",
        tool: "devices",
        doneWhen: "fixed",
      },
      {
        title: "Ask Alex to try it",
        how: "In Phone and chat, tell Alex the charger is ready.",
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
      { text: "Done, closing this.", reply: "Do I keep this charger? And is the laptop OK?" },
      {
        text: "Your laptop was just flat. Please charge it next time.",
        reply: "I did have it plugged in all evening. The charger was dead.",
      },
      {
        text: "The charger had failed, so the battery ran flat overnight. The laptop is fine, and the new charger is yours to keep. Give it an hour before you unplug it.",
        reply: "Oh, that’s a relief. Thank you!",
        best: true,
      },
    ],
    cause: "The charger had failed, so the battery ran flat overnight.",
    advice: "Swap the cheapest part first. Most ‘dead’ laptops only need a charger.",
    realTools:
      "The device list works like Microsoft Intune or Jamf, with stock and warranty details like an asset register.",
  },
];
