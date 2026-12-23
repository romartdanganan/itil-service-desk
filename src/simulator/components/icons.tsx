import type { Tool } from "../types";

const PATHS: Record<Tool, string[]> = {
  tickets: ["M3 5h14v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4Z", "M8 8v4"],
  phone: ["M5 3h3l1.5 4L7.5 8.5a10 10 0 0 0 4 4L13 10.5l4 1.5v3a2 2 0 0 1-2 2A13 13 0 0 1 3 5a2 2 0 0 1 2-2Z"],
  directory: ["M13.2 7a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0Z", "M3.5 17c.6-3.6 3.2-5 6.5-5s5.9 1.4 6.5 5"],
  monitoring: ["M2.5 11h3.5l2-6 3.5 10 2-4h4"],
  devices: ["M4 3.5h8.5v7H4z", "M2.5 13h9", "M14.5 7.5H18V17h-6v-1.5"],
  cloud: ["M6 15.5a3.5 3.5 0 0 1-.3-7A4.5 4.5 0 0 1 14.3 8 3.8 3.8 0 0 1 14 15.5Z"],
  remote: ["M2.5 4h15v9.5h-15z", "M7 17h6", "M10 13.5V17"],
  terminal: ["M2.5 4h15v12h-15z", "M5.5 8l2.5 2-2.5 2", "M10 12.5h4"],
  knowledge: ["M4 3.5h9.5A2.5 2.5 0 0 1 16 6v10.5H6a2 2 0 0 1-2-2Z", "M4 14.5a2 2 0 0 1 2-2h10"],
};

export function ToolIcon({ tool }: { tool: Tool }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="icon">
      {PATHS[tool].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
