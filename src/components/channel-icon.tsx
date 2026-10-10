import type { TrainingChannel } from "@/app/generated/prisma/client";

// Line icons for the three training channels, used instead of emoji so
// they match the rest of the interface and inherit the text colour.
export function ChannelIcon({ channel, size = 16 }: { channel: TrainingChannel; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (channel === "EMAIL") {
    return (
      <svg {...common}>
        <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" />
        <path d="m2.25 4 5.75 4.5L13.75 4" />
      </svg>
    );
  }
  if (channel === "CHAT") {
    return (
      <svg {...common}>
        <path d="M2.25 3.75a1.5 1.5 0 0 1 1.5-1.5h8.5a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 1-1.5 1.5H7l-3.25 3v-3h0a1.5 1.5 0 0 1-1.5-1.5Z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M5.2 2.25H3.4a1.15 1.15 0 0 0-1.15 1.24 11.5 11.5 0 0 0 10.26 10.26 1.15 1.15 0 0 0 1.24-1.15v-1.8a1 1 0 0 0-.76-.97l-2.05-.51a1 1 0 0 0-1 .3l-.72.8a8.3 8.3 0 0 1-3.6-3.6l.8-.72a1 1 0 0 0 .3-1l-.51-2.05a1 1 0 0 0-.97-.76Z" />
    </svg>
  );
}
