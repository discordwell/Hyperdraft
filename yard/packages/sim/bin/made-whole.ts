// How a measure of whole runs that draft from every card came by its reading (harness unit HZ-b, LN378): one card
// changed changes every run, so its one reading rests on the whole content and is made whole on the content it is given.
// In the shape the runner reads of every measure (discover's standing.ts `Making`). Here, not in src/, since every file
// of src/ is part of the players' stamp and a change there sends every game's measures cold.

export function wholeRuns(tool: string, full: boolean): Record<string, unknown> {
  const why = "its whole runs draft from every card, so its one reading rests on the whole content: made whole on the content it was given";
  return { version: 1, mode: full ? "full" : "changed", whyAll: why, made: [{ id: "runs", why }], stood: [], sample: null, replay: null, lines: [`${tool}: made whole: ${why}`] };
}
