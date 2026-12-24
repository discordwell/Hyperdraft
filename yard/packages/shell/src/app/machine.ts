// The machine in front of the player, for the words that name its keys: a Mac's undo is Command+Z and every other's is
// Ctrl+Z (app/keys.ts takes both everywhere). An iPhone or an iPad with a keyboard has a Mac's.

/** Whether the machine's keys are a Mac's. */
export function macKeys(nav: Pick<Navigator, "platform"> | undefined = globalThis.navigator): boolean {
  return /^(Mac|iPhone|iPad|iPod)/.test(nav?.platform ?? "");
}

/** Undo's key as this machine's keyboard has it (the owner, 2026-12-22: "⌘Z" on a Mac). */
export const undoKey = (nav?: Pick<Navigator, "platform">): string => (macKeys(nav) ? "⌘Z" : "Ctrl+Z");
