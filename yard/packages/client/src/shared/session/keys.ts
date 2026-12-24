// Where the browser keeps this client's things, apart from what reads them, so the title's first script can look.

/**
 * What every key this client keeps in the browser starts with (the save, the settings, the run log box's: runlog.ts).
 * localStorage is the whole site's, so the site's build refuses two games with one prefix (save-format.json `storage`).
 */
export const STORAGE_PREFIX = "yard.noir.";
export const SAVE_KEY = `${STORAGE_PREFIX}save`;
export const SETTINGS_KEY = `${STORAGE_PREFIX}settings`;
/** The random id a browser's recorded runs go under, made with the first of them (runlog.ts). */
export const PLAYER_KEY = `${STORAGE_PREFIX}player`;

/** Where this build sends its runs' records: `VITE_YARD_RUNLOG`, default `runlog` beside the page; null, by "" or "off", for nowhere. */
export function runlogAt(): string | null {
  const at = (import.meta.env["VITE_YARD_RUNLOG"] as string | undefined) ?? "runlog";
  return at === "" || at === "off" ? null : at;
}

/** Whether a page at this address records what is played on it: a page under test hooks does only where it says `record` (docs/yard/site/DESIGN.md 7.3). */
export const recordsRuns = (address: URLSearchParams): boolean => !address.has("hooks") || address.has("record");
