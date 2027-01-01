export type Tint = "blue" | "yellow" | "green";

export type Project = {
  id: string;
  name: string;
  kind: string;
  summary: string;
  detail: string;
  stack: string[];
  status: string;
  foot: string;
  link?: { label: string; href: string };
  diagram: string;
  tint: Tint;
};

/* PLACEHOLDER: replace with Genesis's real email address, then it goes live on the site. */
export const EMAIL = "your-email@example.com";

export const PROJECTS: Project[] = [
  {
    id: "quadton-doctor",
    name: "Quadton Doctor",
    kind: "Windows utility",
    summary: "A free, open-source Task Manager for normal people.",
    detail:
      "Live processes grouped by app, safe cleanup, and a plain answer to \"why is my PC slow.\" Every fix shows before and after numbers. Light theme in sky blue, dark theme in banana yellow.",
    stack: ["Rust", "Tauri 2", "React"],
    status: "private repo",
    foot: "Releases up to v0.3.0, shipped as .exe, .msi and a portable zip",
    diagram: [
      "┌─ doctor ───────────────────┐",
      "│ browser  ████████░░        │",
      "│ game     █████░░░░░        │",
      "│ editor   ██░░░░░░░░        │",
      "├────────────────────────────┤",
      "│ why slow?  cleanup  [ok]   │",
      "│ before ████   after ██     │",
      "└────────────────────────────┘",
    ].join("\n"),
    tint: "yellow",
  },
  {
    id: "quadton-nexora",
    name: "Quadton Nexora",
    kind: "Desktop game library",
    summary: "One library for every game you own.",
    detail:
      "A cross-platform desktop game library with a Rust core, a Tauri 2 shell and a React and TypeScript interface. Connects Steam, Epic Games and GOG, tracks playtime, and adds themes and extensions. Cloud API in Python FastAPI on Vercel, Supabase Postgres, and a local-first SQLite store.",
    stack: ["Rust", "Tauri 2", "React", "FastAPI", "Supabase", "SQLite"],
    status: "v1.0.0",
    foot: "Release v1.0.0 on GitHub",
    link: {
      label: "github.com/quadton/quadton-nexora",
      href: "https://github.com/quadton/quadton-nexora",
    },
    diagram: [
      "┌─ library ────────────────────┐",
      "│ steam  ████████░░  synced    │",
      "│ epic   █████░░░░░  synced    │",
      "│ gog    ██░░░░░░░░  synced    │",
      "├──────────────────────────────┤",
      "│ sqlite, local-first          │",
      "│ fastapi, cloud, supabase     │",
      "└──────────────────────────────┘",
    ].join("\n"),
    tint: "blue",
  },
  {
    id: "quadton-nova",
    name: "Quadton Nova",
    kind: "AI desktop assistant",
    summary: "An AI assistant that lives on the Windows desktop.",
    detail:
      "A desktop assistant for Windows built with Python and PySide6, paired with a Next.js dashboard. Continuous integration runs on both Windows and Ubuntu.",
    stack: ["Python", "PySide6", "Next.js"],
    status: "public repo",
    foot: "Public repo on GitHub",
    link: {
      label: "github.com/quadton/quadton-nova",
      href: "https://github.com/quadton/quadton-nova",
    },
    diagram: [
      "┌─ you ──────────────────────────┐",
      "│ open my notes, find ...        │",
      "└──────────────┬─────────────────┘",
      "               │",
      "┌─ nova ─────────────────────────┐",
      "│ python, pyside6, applied ai    │",
      "│ plan, act, answer              │",
      "└────────────────────────────────┘",
    ].join("\n"),
    tint: "green",
  },
];

export const TOOLS: { name: string; note: string }[] = [
  { name: "Rust", note: "App cores and systems code. Doctor and Nexora run on it." },
  { name: "TypeScript", note: "Typed interfaces, from React clients to the Next.js dashboard." },
  { name: "Python", note: "Nova's desktop app and the FastAPI cloud API behind Nexora." },
  { name: "Tauri", note: "Desktop shell for Quadton Doctor and Quadton Nexora." },
  { name: "React", note: "The interface layer in Doctor and Nexora." },
  { name: "Next.js", note: "The dashboard for Quadton Nova." },
  { name: "FastAPI", note: "Cloud API for Quadton Nexora." },
  { name: "Supabase", note: "Postgres behind Nexora's cloud API." },
  { name: "Vercel", note: "Where Nexora's cloud API runs, and where this site lives." },
  { name: "Applied AI", note: "Nova, an assistant that plans and acts on the desktop." },
];

export const LINKS = {
  github: "https://github.com/genesis26s",
  org: "https://github.com/quadton",
};
