// The light of the moon behind a foe (mechanics/train/foe-words/moon.ts), read off the move it shows, for the replay: the
// page's moon changes as the foe is told to show its next move, and not when the whole turn is over. At half its health the
// foe puts it out (`lampOut`), and dark it is until the move after that.

import { game } from "../content/index.ts";
import type { FoeData } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { LtView } from "./shape.tsx";

type Kind = { readonly mech?: Readonly<Record<string, unknown>>; readonly pattern: { readonly actions: readonly { readonly id: string }[] } };
const KINDS = game.content.enemies as unknown as Readonly<Record<string, Kind | undefined>>;
const countsOf = (kind: string): readonly number[] | undefined => (KINDS[kind]?.mech?.[TRAIN] as FoeData | undefined)?.moon?.counts;

/** What a hit on a foe counts by the move it shows: 0 in the dark, 1 and 2; null for one with no moon behind it, or that shows no move. */
export function moonOf(kind: string, action: string | undefined): number | null {
  const counts = countsOf(kind);
  const i = KINDS[kind]?.pattern.actions.findIndex((a) => a.id === action) ?? -1;
  return counts === undefined || i < 0 ? null : counts[i % counts.length]!;
}

/** How often that moon has come round by a turn of the fight, this one's round with it: 1 for the first. */
export const roundOf = (kind: string, turn: number): number => 1 + Math.floor((Math.max(1, turn) - 1) / (countsOf(kind)?.length ?? 1));

/** The moon of the fight by who stands before it, or null; `out`: whether that foe has put it out this turn. */
export function moonBy(foes: readonly { readonly uid: unknown; readonly enemy: string; readonly intent?: { readonly action: string } | null }[], out: (foe: number) => boolean = () => false): LtView["moon"] {
  const by = foes.find((f) => countsOf(f.enemy) !== undefined);
  return by === undefined ? null : { foe: by.uid as number, kind: by.enemy, light: out(by.uid as number) ? 0 : moonOf(by.enemy, by.intent?.action) };
}
