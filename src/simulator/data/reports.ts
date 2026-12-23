// Alex's side of the desk: the problems a customer can report.
export type Report = {
  id: string;
  title: string;
  story: string;
  screen: { title: string; message: string };
  // helps: 1 tells IT something useful, 0 doesn't, -1 should never be shared
  details: { text: string; helps: 1 | 0 | -1 }[];
  impact: number;
  urgency: number;
  why: string;
  followUp: string;
  fixed: string;
  test: string;
};

export const REPORTS: Report[] = [
  {
    id: "print",
    title: "The printer won’t print",
    story:
      "You need to print a contract for a 2 pm meeting. The printer near you says ‘offline’. The one upstairs works, but it’s a walk.",
    screen: { title: "Printer, floor 3", message: "Offline. Your document is waiting." },
    details: [
      { text: "It’s the printer by the kitchen on floor 3", helps: 1 },
      { text: "The screen says ‘offline’", helps: 1 },
      { text: "It worked yesterday, and other people can’t print to it either", helps: 1 },
      { text: "I need it by 2 pm, and I can use the one upstairs if I have to", helps: 1 },
      { text: "It’s always the same with this printer", helps: 0 },
      { text: "I hate this printer", helps: 0 },
    ],
    impact: 1,
    urgency: 1,
    why: "a few people are affected, and there’s another printer upstairs",
    followUp:
      "Hi Alex, sorry to hear that. Which printer is it, and what does it say on the screen? Can anyone else print?",
    fixed:
      "Thanks, that’s everything I needed. The printer had lost its network connection after a power cut. I’ve reconnected it. Could you try printing one page?",
    test: "Print one page",
  },
  {
    id: "mail",
    title: "I can’t open my email",
    story:
      "Email won’t open on your computer. Your phone still gets messages. You’re expecting an order from a supplier today.",
    screen: { title: "Email", message: "Your password has expired." },
    details: [
      { text: "It says ‘password expired’", helps: 1 },
      { text: "It’s on my computer. Email on my phone still works", helps: 1 },
      { text: "It started this morning", helps: 1 },
      { text: "I’m waiting for an order today, but I can read it on my phone", helps: 1 },
      { text: "My password is Sunshine22", helps: -1 },
      { text: "Email is broken", helps: 0 },
    ],
    impact: 0,
    urgency: 1,
    why: "it’s one person, and email still works on the phone",
    followUp:
      "Hi Alex, what does it say when you try? And is it just your computer, or your phone as well?",
    fixed:
      "Thanks, that’s everything I needed. Your password ran out overnight. I’ve sent a link to your phone so you can choose a new one. Could you try it?",
    test: "Choose a new password, and open email",
  },
];
