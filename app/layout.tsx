import type { Metadata } from "next";
// Fonts are self-hosted from npm rather than fetched from Google at build
// time. Atkinson is the easier-to-read choice in the display menu, and the
// mono one is only for the simulator's terminal.
import "@fontsource-variable/host-grotesk/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { DISPLAY_KEY, applyDisplay } from "@/src/lib/display";

export const metadata: Metadata = {
  title: "Service desk: learn IT support by doing it",
  description:
    "Sit down at an IT analyst's computer. Answer calls, ask questions, use a terminal, a directory and remote access, and fix real problems with a guide beside you.",
};

// Only the bare page lives here. The simulator (app/page.tsx) fills the
// whole screen like a computer would; the full ticket system's header and
// menu are in app/(site)/layout.tsx.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below sets the theme on <html> before React starts, so
    // React is told to expect attributes it didn't render.
    <html lang="en" className="h-full antialiased" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(${applyDisplay})(${JSON.stringify(DISPLAY_KEY)})` }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
