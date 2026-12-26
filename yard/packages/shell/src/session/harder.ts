// What runs won on Hard add to the next: one rule more at a time, up to the last there is, and the level is called by how many,
// Hard +1, Hard +2 (the owner, 2026-12-26: "that's actually fine if each hard win is adding an additional rule, but it needs
// to be revealed to the player that they're doing ascension runs!"). A game gives the rules in their order (game.ts `harder`);
// each is one of its named tunings with all the rules before it in it. Only a win with every rule that is open opens the next,
// so he plays up step by step. He may go down to fewer, and up again, and that changes nothing of what is open: what he chose
// stays chosen on this device until a win opens one more, which is chosen then. Before the first win there is only Hard, and
// nothing speaks of the rest. Pure.

/** A rule: the tuning of the game's that has it and all before it, its name where it has one ("The offices."), and what it does in one plain sentence. */
export type HardRule = { readonly variant: string; readonly name?: string; readonly says: string };

/** What this device keeps: how many rules are open, the level he stands at, and whether the newest was opened and no run begun with it yet. */
export type LevelKept = { readonly at: number; readonly open: number; readonly fresh: boolean };

/** The level as he stands with it: `open` rules, `at` of them on, which are `rules`, the newest last. `fresh`: the newest has just been opened and no run was begun with it. */
export type HardNow = { readonly at: number; readonly open: number; readonly fresh: boolean; readonly rules: readonly HardRule[] };

/** How he stands with these rules; null where none is open. A device that kept nothing of it yet has one open for every win on Hard it remembers. */
export function hardNow(rules: readonly HardRule[], wins: number, kept: LevelKept | null): HardNow | null {
  const open = Math.min(rules.length, kept?.open ?? wins), at = Math.min(kept?.at ?? open, open);
  return open === 0 ? null : { at, open, fresh: kept?.fresh ?? true, rules: rules.slice(0, at) };
}

/** What a device keeps once a run with `level` of the rules is won: the next one open where those were all that were. */
export function hardWon(rules: readonly HardRule[], was: HardNow | null, level: number): LevelKept {
  const open = Math.min(rules.length, level + 1);
  return open > (was?.open ?? 0) ? { at: open, open, fresh: true } : { at: was!.at, open: was!.open, fresh: was!.fresh };
}

/** What a device kept, or null for nothing readable. */
export function levelKept(raw: string | null): LevelKept | null {
  try {
    const x = JSON.parse(raw ?? "null") as { readonly at?: unknown; readonly open?: unknown; readonly fresh?: unknown } | null, count = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;
    return x !== null && count(x.at) && count(x.open) ? { at: x.at, open: x.open, fresh: x.fresh === true } : null;
  } catch {
    return null;
  }
}

/** A rule as it is said in a line: its name first, where it has one. */
export const ruleSays = ({ name, says }: HardRule): string => (name === undefined ? says : `${name} ${says}`);
