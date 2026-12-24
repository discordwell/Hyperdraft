// Whether what is played here is recorded, and where: apart from runlog.ts, so the title's first script can ask. Apart from
// keys.ts, which tools outside a browser build read too: only a build has `import.meta.env`.

/** Where this build sends its runs' records: `VITE_YARD_RUNLOG`, default `runlog` beside the page; null, by "" or "off", for nowhere. */
export function runlogAt(): string | null {
  const at = (import.meta.env["VITE_YARD_RUNLOG"] as string | undefined) ?? "runlog";
  return at === "" || at === "off" ? null : at;
}

/** Whether a page at this address records what is played on it: a page under test hooks does only where it says `record` (docs/yard/site/DESIGN.md 7.3). */
export const recordsRuns = (address: URLSearchParams): boolean => !address.has("hooks") || address.has("record");
