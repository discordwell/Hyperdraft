// What a thing does after the move over its head: its moves in order, a blow still to come from one that does nothing this
// turn, and what makes its hits harder as it goes. The page's hover on a thing and the text game (tells.ts) say it in
// these same sentences.

import type { ActionId, EnemyDef, Game } from "../../../../packages/core/src/index.ts";
import { foeOrder, growsBy, movesAhead, sizesOf } from "../../../../packages/wiki/src/behaviour.ts";
import { calledWhen } from "../../content/act3/script.ts";
import type { FoeSign } from "../types.ts";
import { thingDataOf } from "./data.ts";
import { FOES, keyOf } from "./foes/index.ts";
import { BLAST } from "./foes/penguin.ts";
import { asWho } from "./who.ts";
import type { CageThing, CageView } from "./words.ts";
import { nameList } from "./words.ts";

const defOf = (g: Game, enemy: string): EnemyDef | undefined => (g.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[enemy];

/**
 * A kind of thing's moves in order (G2's standing affordance: "Every enemy's hover shows its pattern"), in
 * the words its wiki page has (`foeOrder`). The intent over its head says which comes next, and beside it stands what
 * the thing asks, so a move its own rule puts in is named here and not said twice. `next`: the move it makes next, so that
 * only what this fight has it open with is said. Null for a kind the game lacks.
 */
export function movesLine(g: Game, enemy: string, next: ActionId | null = null): string | null {
  const def = defOf(g, enemy);
  // One that does nothing on its own turn has no order to tell (SCP-173).
  return def === undefined || def.pattern.actions.every((a) => a.effect.length === 0) ? null : asWho(g, def.name, foeOrder(g, def, calledWhen, true, next));
}

/** The move over a thing's head, by its own id, and whether it loses it. (Core's view of a lost move names none: the page has its id from the cage's, `CageThing.loses`.) */
export type NextMove = { readonly action: ActionId; readonly hesitate: boolean };

/**
 * Its next three moves by name; null where the one over its head is hidden (`next` null). One it loses is passed over and
 * its order goes on, so the three after it are told; null where those can't be known. Regression (2026-12-26): of a thing with a prize
 * nothing was said there, so a hover with no room for its whole order gave no move at all.
 */
export function aheadLine(g: Game, enemy: string, next: NextMove | null): string | null {
  const def = defOf(g, enemy);
  if (def === undefined || next === null) return null;
  if (!next.hesitate) return `Next: ${movesAhead(g, def, next.action, 3).join(", then ")}.`;
  const [, ...after] = movesAhead(g, def, next.action, 4);
  return after.length === 0 ? null : asWho(g, def.name, `After the move it loses: ${after.join(", then ")}.`);
}

/**
 * How much harder each of its moves hits every time it comes round, in their order, while they still do: SCP-2006's go 5, 9, 7, 13, 9, 17,
 * then 11 and 21. Null where not all of them grow, as for every other thing. Regression (2026-12-26): its order alone was told, so it read as
 * the same two hits all fight.
 */
function growthOf(g: Game, enemy: string, next: ActionId | null): string | null {
  const def = defOf(g, enemy);
  // What it makes once is the sizes it grows through; its round is the last of them.
  if (def === undefined || next === null || !def.pattern.opener.includes(next)) return null;
  const by = sizesOf(g, def.pattern).map((sizes) => growsBy(g, sizes));
  return by.includes(null) ? null : `${nameList(by.map(String))} harder each time`;
}

/**
 * Its moves in order (`movesLine`), and how they grow; or its next three where the order starts after the move over it, for that one comes
 * once ("After this move comes ...") and the order names it nowhere, and where it loses that move, whose name is then nowhere to be read.
 */
export function orderLine(g: Game, enemy: string, next: NextMove | null): string | null {
  const moves = movesLine(g, enemy, next?.action ?? null), ahead = aheadLine(g, enemy, next), grows = growthOf(g, enemy, next?.action ?? null);
  const now = defOf(g, enemy)?.pattern.actions.find((a) => a.id === next?.action)?.name;
  if (ahead !== null && now !== undefined && (next?.hesitate === true || moves?.includes(now) !== true)) return ahead;
  return moves === null || grows === null ? moves : `${moves.slice(0, -1)}, ${grows}.`;
}

// ---- a move it loses, or makes at another -------------------------------------------------------------------------------

/** Why a thing loses its next move: by its own rule (`FoeState.lostBy`), or by the mark it wears (words.ts `MARKS`), a prize, that it stopped one short of its nerve (Cliffhanger), or that the Doorman who let it in hits this turn. Null for none of them. */
/** `asked`: it waits because he aimed a card at it, and what its next explosion then is (foes/penguin.ts). `shoots`: it makes its move, but at another in place of him, for that much Fright (scout.ts); `burst`: only if the cage bursts. */
/** `still`: it winds up and only waits its turn at the gate, so the blow comes all the same, for so much and so many turns off (words.ts `CageThing.still`); `by`: why it loses this turn. */
/** `offAir`: its name is dark over the door this turn (off-air.ts). */
type LostWhy = "prize" | "stopped" | "turn" | "fell" | "writes" | "offAir";
/** `again`: it was winding up, and does so once more next turn, so that blow comes in so many turns (port.ts `loseMove`). */
export type LostBy = LostWhy | { readonly again: number; readonly turns: 2 | 3; readonly by: LostWhy | null } | { readonly asked: number } | { readonly shoots: number; readonly burst?: true } | { readonly still: number; readonly turns: 1 | 2; readonly by: LostWhy | null } | null;
export function lostBy(x: Pick<CageThing, "marks" | "foe" | "still" | "again" | "offAir"> | null): LostBy {
  const own = x?.offAir === true ? "offAir" : x?.foe?.lostBy, shot = x?.foe?.shoots;
  if (own === "asked") return { asked: BLAST.hit + (x?.foe?.grown ?? 0) };
  const why = own ?? (["prize", "stopped", "turn"] as const).find((id) => x?.marks.some((m) => m.id === id)) ?? null;
  if (x?.again !== undefined) return { again: x.again.n, turns: x.again.turns, by: why };
  if (x?.still !== undefined) return { still: x.still.n, turns: x.still.turns, by: why };
  return why ?? (shot === undefined ? null : { shoots: shot.n, ...(shot.burst === true ? { burst: true as const } : {}) });
}

/**
 * The cage's view with whom each SCP-3198 shoots (mechanics/cage/foes `shoots`) as the turn's end plays it, `signs`, and not as the row stands
 * now. Regression (played, 2026-12-24): the first squad's shot broke the man in front of both, and the second still said it would shoot him; and
 * with him in a cage that was going to burst it showed a fist with 0, and then shot him.
 */
export function shotsAhead(cage: CageView, signs: readonly FoeSign[]): CageView {
  const shots = new Map(signs.flatMap((s) => (s.kind === "shoots" && "thing" in s.on ? [[s.foe, { on: s.on.thing, n: s.n ?? 0, ...(s.burst === true ? { burst: s.burst } : {}) }] as const] : [])));
  if (shots.size === 0 && cage.things.every((x) => x.foe?.shoots === undefined)) return cage;
  return {
    ...cage,
    things: cage.things.map((x) => {
      if (x.foe === undefined) return x;
      const { shoots: _now, ...foe } = x.foe, shot = shots.get(x.uid);
      return { ...x, foe: shot === undefined ? foe : { ...foe, shoots: shot } };
    }),
  };
}

const WHY_LOST = {
  prize: "It holds a prize",
  stopped: "It stopped 1 short of breaking",
  turn: "The Doorman's big hit comes this turn",
  watched: "You look at it",
  fell: "It fell off whoever ran in",
  writes: "His slip is full and he's writing it down",
  offAir: "It's off the air",
} as const;

/**
 * What the "lost" chip says: why a thing loses its next move, by the mark it wears or by its own rule (`lostBy`); no
 * reason where there is none to read. One that counts (the Counting Man, 12.4) still counts the move it loses, as the cage
 * writes it (LN249). Regression (T7 r10 p1, looker-rules 6, 2026-12-15): it said "it does nothing on its next turn" while
 * his count went from +2 to +3 on the move he lost. Regression (the first player, 2026-12-22): SCP-173 was looked at,
 * and the sign said it held a prize it did not hold; so did a thing Cliffhanger had stopped.
 */
export function lostTip(by: LostBy, counts: number): string {
  if (by === "fell") return `${WHY_LOST.fell}, so it loses its next move.`;
  if (by === "writes") return `${WHY_LOST.writes}, so he makes no move this turn.`;
  if (by !== null && typeof by === "object" && "again" in by) return `${by.by === null ? "It" : `${WHY_LOST[by.by]}, so it`} loses its next move. It winds up again, and hits you for ${by.again} ${by.turns === 2 ? "the turn after next" : "in three turns"}.`;
  // Regression (a player by mouse, 2026-12-25): a prize on one that wound up struck its fist through, and next turn it hit for 16.
  if (by !== null && typeof by === "object" && "still" in by) return `${by.by === null ? "It" : `${WHY_LOST[by.by]}, so it`} does nothing this turn. It still hits you for ${by.still} ${by.turns === 1 ? "next turn" : "the turn after next"}.`;
  if (by !== null && typeof by === "object") return "asked" in by ? `You asked it to wait, and it does. Its next explosion is ${by.asked}, to you and to everyone else.` : `${by.burst === true ? "If the cage bursts, its" : "Its"} next move is for the one in front of it: ${by.shoots} Fright, and nothing for you.`;
  const why = by === "turn" ? `${WHY_LOST.turn}, so it waits its turn and makes no move.` : by === null ? "It loses its next move." : `${WHY_LOST[by]}, so it loses its next move.`;
  return counts > 0 ? `${why} That move still adds ${counts} to its hits.` : why;
}

/** What becomes of the move over a loose thing's head where it is lost (`hesitate`) or meant for another than him (`lostTip`); null where it is made at him as told. */
export function noMove(g: Game, enemy: string, hesitate: boolean, by: LostBy): string | null {
  if (!hesitate) return by !== null && typeof by === "object" && "shoots" in by ? lostTip(by, 0) : null;
  return lostTip(by, thingDataOf(g, enemy)?.counts ?? 0);
}

/**
 * What raises a thing's Counted, for the chip and the hit it is part of: its own moves (the Grey Man, `counts`) or its rule
 * (O5, cage/foes `raises`); null for a thing whose kind says neither.
 */
export function countedWhy(g: Game, enemy: string | undefined): string | null {
  const data = enemy === undefined ? null : thingDataOf(g, enemy);
  if ((data?.counts ?? 0) > 0) return `Each move it makes or loses adds ${data!.counts}.${data!.ring === undefined ? "" : ` Each door in its coat it reaches through adds ${data!.ring} more than the one before.`}`;
  return enemy === undefined ? null : (FOES[keyOf(enemy)]?.raises ?? null);
}
