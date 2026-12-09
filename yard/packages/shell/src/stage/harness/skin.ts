// The dev page's inks (harness.tsx): a page with no game draws with these. A colour literal lives in a skin file only
// (test/theme.test.ts).

export const INK = {
  wall: "#3a4658",
  block: "#6b5b4a",
  duelist: "#c8b28a",
  blob: "#8aa0b8",
} as const;

export const STAGE_TOKENS = { keyline: "#1c2340", flash: "#f4f1e6", pool: "#f4f1e6", dark: "#1c1a22", rim: "#d8e4ee", shade: "#101014" } as const;
