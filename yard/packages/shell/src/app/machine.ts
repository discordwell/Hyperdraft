// The machine in front of the player, for the words that name its keys: a Mac's undo is Command+Z and every other's is
// Ctrl+Z (app/keys.ts takes both everywhere). An iPhone or an iPad with a keyboard has a Mac's.

/** Whether the machine's keys are a Mac's. */
export function macKeys(): boolean {
  return /^(Mac|iPhone|iPad|iPod)/.test(globalThis.navigator?.platform ?? "");
}

/** Undo's key as this machine's keyboard has it (the owner, 2026-12-22: "⌘Z" on a Mac). */
export const undoKey = (): string => (macKeys() ? "⌘Z" : "Ctrl+Z");
