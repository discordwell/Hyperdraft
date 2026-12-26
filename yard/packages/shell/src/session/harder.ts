// What each run won on Hard adds to the next: one rule more, up to the last there is, and the level is called by how many,
// Hard +1, Hard +2 (the owner, 2026-12-26: "that's actually fine if each hard win is adding an additional rule, but it needs
// to be revealed to the player that they're doing ascension runs!"). A game gives the rules in their order (game.ts `harder`);
// each is one of its named tunings with all the rules before it in it. How many are open is told by the wins this browser
// remembers (past.ts). He may go down to fewer, and up again: what he chose stays chosen on this device, until another win
// opens one more, which is chosen then. Before the first such win there is only Hard, and nothing speaks of the rest. Pure.

/** A rule: the tuning of the game's that has it and all before it, its name where it has one ("The offices."), and what it does in one plain sentence. */
export type HardRule = { readonly variant: string; readonly name?: string; readonly says: string };

/** What this device keeps: the level he stands at, and how many rules were open as he chose it, or began a run on it. */
export type LevelKept = { readonly at: number; readonly of: number };

/** The level as he stands with it: `open` rules, `at` of them on, which are `rules`, the newest last. `fresh`: the newest has just been opened and no run was begun with it. */
export type HardNow = { readonly at: number; readonly open: number; readonly fresh: boolean; readonly rules: readonly HardRule[] };

/** How he stands with these rules after so many wins on Hard; null where none is open. */
export function hardNow(rules: readonly HardRule[], wins: number, kept: LevelKept | null): HardNow | null {
  const open = Math.min(rules.length, wins);
  if (open === 0) return null;
  const fresh = kept === null || open > kept.of, at = fresh ? open : Math.min(kept.at, open);
  return { at, open, fresh, rules: rules.slice(0, at) };
}

/** What a device kept, or null for nothing readable. */
export function levelKept(raw: string | null): LevelKept | null {
  try {
    const x = JSON.parse(raw ?? "null") as { readonly at?: unknown; readonly of?: unknown } | null, count = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;
    return x !== null && count(x.at) && count(x.of) ? { at: x.at, of: x.of } : null;
  } catch {
    return null;
  }
}

/** A rule as it is said in a line: its name first, where it has one. */
export const ruleSays = ({ name, says }: HardRule): string => (name === undefined ? says : `${name} ${says}`);
