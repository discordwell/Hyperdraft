// Keys the page reads whatever its screen.

/**
 * Whether a key held with Control or Command is undo's: Ctrl+Z, or Command+Z as a Mac has it (the owner, 2026-12-22:
 * "Command+Z"); with Shift, which is redo elsewhere, neither. With Caps Lock on a browser names the key "Z".
 */
export const undoes = (e: Pick<KeyboardEvent, "ctrlKey" | "metaKey" | "shiftKey" | "key">): boolean => e.ctrlKey !== e.metaKey && !e.shiftKey && e.key.toLowerCase() === "z";
