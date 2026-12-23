// How the app looks: theme, text size, font and movement. The choices are
// kept in this browser and put on <html> as data attributes, and
// app/themes.css does the rest.

export const THEMES = [
  { id: "device", name: "Match my device", about: "Light by day, dusk when your device is dark" },
  { id: "light", name: "Light", about: "Clean white" },
  { id: "paper", name: "Paper", about: "Warm and soft" },
  { id: "sage", name: "Sage", about: "Calm green" },
  { id: "dusk", name: "Dusk", about: "Dark, but gentle" },
  { id: "dark", name: "Dark", about: "Nearly black" },
  { id: "contrast", name: "High contrast", about: "Black, white and bold outlines" },
] as const;

export const SIZES = [
  { id: "normal", name: "Normal" },
  { id: "large", name: "Large" },
  { id: "larger", name: "Larger" },
] as const;

export type Display = {
  theme: (typeof THEMES)[number]["id"];
  size: (typeof SIZES)[number]["id"];
  readable: boolean;
  still: boolean;
};

export const DEFAULT_DISPLAY: Display = { theme: "device", size: "normal", readable: false, still: false };
export const DISPLAY_KEY = "display";

/**
 * Puts the saved choices on <html>. It's also sent to the browser as text
 * and run before anything is drawn (see app/layout.tsx), so the page never
 * flashes in the wrong colours. That's why it uses nothing from outside.
 */
export function applyDisplay(key: string) {
  let saved: Partial<Display> = {};
  try {
    saved = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
  } catch {
    // Storage is blocked or damaged: use the defaults.
  }
  const deviceIsDark = matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = !saved.theme || saved.theme === "device" ? (deviceIsDark ? "dusk" : "light") : saved.theme;
  const { dataset } = document.documentElement;
  dataset.theme = theme;
  dataset.mode = ["dusk", "dark", "contrast"].includes(theme) ? "dark" : "light";
  dataset.size = saved.size ?? "normal";
  dataset.font = saved.readable ? "readable" : "standard";
  dataset.motion = saved.still ? "less" : "normal";
}
