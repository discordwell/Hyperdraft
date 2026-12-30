// What this browser keeps, or null where its settings forbid that: there the very name throws, and a board that asked for the
// player's settings by it left the page empty as the run began (2026-12-29).

export const stored = (): Storage | null => {
  try {
    return localStorage;
  } catch {
    return null;
  }
};
