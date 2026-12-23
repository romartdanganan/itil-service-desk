import { addToGroup, spend } from "./engine";
import type { State } from "./types";
import {
  GROUPS,
  TEAM,
  connectedMachine,
  currentTicket,
  groupsOf,
  loginName,
  peopleFor,
  personById,
  suggestedCommands,
  systemsFor,
} from "./world";

// The commands every terminal understands. Tickets add their own on top
// (see `commands` in the data files).

type Result = { output: string; explanation: string; fact?: string };

const ADDRESSES: Record<string, string> = {
  "crm.acmeco.example": "10.10.4.20",
  "files.acmeco.example": "10.10.4.12",
  "mail.acmeco.example": "10.10.4.15",
  "vpn.acmeco.example": "203.0.113.10",
  "payroll.acmeco.example": "10.10.4.31",
  "sql01.acmeco.example": "10.10.4.40",
};

const result = (output: string, explanation = "", fact?: string): Result => ({ output, explanation, fact });

function ping(state: State, name: string | undefined): Result {
  if (!name) return result("", "Ping needs a name after it, like: ping crm.acmeco.example");
  const ip = ADDRESSES[name];
  if (!ip) return result(`Ping request could not find host ${name}. Please check the name and try again.`);
  spend(state, 1);
  return result(
    `Pinging ${name} [${ip}] with 32 bytes of data:\n` +
      `Reply from ${ip}: bytes=32 time=2ms TTL=126\n`.repeat(4) +
      "\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)",
    "Four sent, four back. The computer is on. That doesn’t mean the program on it is working.",
  );
}

function curl(state: State, text: string): Result {
  const host = text.match(/[a-z0-9.]+\.acmeco\.example/)?.[0];
  if (!host || !ADDRESSES[host]) {
    return result("", "Curl needs a web address, like: curl -I https://crm.acmeco.example");
  }
  spend(state, 1);
  const system = systemsFor(state).find((item) => item.host === host);
  const down = system?.id === "crm" && system.problem && !state.restored.crm;
  return down
    ? result(
        "HTTP/1.1 503 Service Unavailable",
        "A number starting with 5 means the server itself has a problem. It isn’t the person’s computer.",
      )
    : result("HTTP/1.1 200 OK", "200 means it’s working.");
}

function netUser(state: State, login: string | undefined): Result {
  const people = peopleFor(currentTicket(state));
  const id = Object.keys(people).find((key) => loginName(people[key]) === login);
  if (!id) {
    return result("The user name could not be found.", "Names look like alex.rivera, and the command ends with /domain.");
  }
  spend(state, 1);
  return result(
    [
      `User name           ${login}`,
      "Account active      Yes",
      `Password            ${people[id].password}`,
      "",
      `Group memberships   ${groupsOf(state, id)
        .map((name) => `*${name}`)
        .join("\n                    ")}`,
      "The command completed successfully.",
    ].join("\n"),
    "Groups decide what someone can open. Compare them with someone it works for.",
  );
}

function netGroup(state: State, text: string): Result {
  const people = peopleFor(currentTicket(state));
  const group = Object.keys(GROUPS).find((name) => text.includes(name.toLowerCase()));
  if (!group) {
    return result(
      "The group name could not be found.",
      'Put the group’s name in quotes, like: net group "Team-Share-Edit" /domain',
    );
  }
  const words = text.split(" ");
  const person = Object.keys(people).find((id) => words.includes(loginName(people[id])));
  if (words.includes("/add") && person) {
    if (groupsOf(state, person).includes(group)) {
      return result(`${people[person].name} is already a member of the group.`);
    }
    addToGroup(state, person, group);
    return result("The command completed successfully.");
  }
  spend(state, 1);
  const members = Object.keys(people).filter((id) => groupsOf(state, id).includes(group));
  const access = currentTicket(state)?.groupAccess;
  const missing = access?.fact && access.group === group && !members.includes(access.person);
  return result(
    [
      `Group name     ${group}`,
      `Comment        ${GROUPS[group].description}. Owner: ${personById(GROUPS[group].owner).name}.`,
      "",
      "Members",
      "-".repeat(48),
      ...members.map((id) => loginName(people[id])),
      "The command completed successfully.",
    ].join("\n"),
    missing ? `${people[access.person].name} isn’t in the list. Directory shows when that changed.` : "",
    missing ? access.fact : undefined,
  );
}

const REAL_BUT_MISSING =
  /^(dir|ls|cd|tracert|nslookup|netstat|systeminfo|tasklist|gpupdate|exit|echo|type|cat|net|shutdown|sfc|chkdsk)$/;

export function runCommand(state: State, typed: string, remote: boolean): Result {
  const text = typed.toLowerCase().replace(/[“”"']/g, "").replace(/\s+/g, " ");
  const [name, second, third] = text.split(" ");
  if (name === "help") {
    const lines = suggestedCommands(state, remote).map((c) => c.example.padEnd(44) + c.description);
    return result(lines.join("\n"));
  }
  if (name === "whoami") return result(`acmeco\\${state.role === "calls" ? "desk" : state.role}`);
  if (name === "hostname") {
    const own = state.role === "alex" ? "" : TEAM[state.role].computer;
    return result(remote ? (connectedMachine(state)?.name ?? "") : own);
  }
  if (remote) {
    return result(
      `${typed.split(" ")[0]} : not recognised here.`,
      "This one doesn’t know that command. Try one from the list.",
    );
  }
  if (name === "ping") return ping(state, second);
  if (name === "curl") return curl(state, text);
  if (name === "net" && second === "user") return netUser(state, third);
  if (name === "net" && second === "group") return netGroup(state, text);
  if (name === "ipconfig") {
    return result(
      "Ethernet adapter Ethernet:\n\n   IPv4 Address. . . . . . : 10.10.8.42\n   Subnet Mask . . . . . . : 255.255.255.0\n   Default Gateway . . . . : 10.10.8.1",
      "This is your own computer’s address on the network. Handy, but not the clue here.",
    );
  }
  if (/^(get|restart|stop|start)-/.test(name)) {
    return result("", "That’s a real PowerShell command. It only works on the server: connect to it in Remote access first.");
  }
  if (REAL_BUT_MISSING.test(name)) {
    return result("", "That’s a real command, but this practice terminal doesn’t have it. Type help to see what it knows.");
  }
  return result(
    `'${typed.split(" ")[0]}' is not recognized as an internal or external command,\noperable program or batch file.`,
    "Computers are fussy about spelling and spaces. Nothing is broken, so try again.",
  );
}
