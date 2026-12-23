// The words the cue table (beats.tsx) and the theatre (company.ts) share: the names of the moves that only this game's
// stage knows (game.ts Beat "own"), and how a card's or a beast's blow is found.

import type { ActionCardDef, CardDef } from "../../../../packages/core/src/index.ts";
import { opsIn } from "../../../../packages/core/src/index.ts";
import type { StageFigure } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import type { Does } from "./blows.ts";
import { blowOf } from "./blows.ts";
import type { Blow } from "./blows.ts";
import { beastOf, moveOf } from "./beasts.ts";

/** What a card's words do, once for each. */
const known = new Map<string, Blow>();
/** The blow a card is played with. */
export function cardBlow(card: string): Blow {
  const had = known.get(card);
  if (had !== undefined) return had;
  const def = (game.content.cards as Readonly<Record<string, CardDef | undefined>>)[card];
  const ops = def === undefined || def.type === "junk" || def.type === "habit" ? [] : opsIn((def as ActionCardDef).base.effect);
  let hits = 0, most = 0, everyone = false, shell = 0;
  for (const op of ops) {
    if (op.op === "damage") {
      const n = typeof op.amount === "number" ? op.amount : op.amount.base;
      const times = typeof op.times === "number" ? op.times : 1;
      hits += times;
      most = Math.max(most, n);
      everyone ||= op.target.sel === "allEnemies";
    } else if (op.op === "block") shell += 1;
  }
  const does: Does = { hits, most, cost: def === undefined || def.type === "junk" ? 0 : ((def as ActionCardDef).base.cost ?? 0), everyone, shell };
  const blow = blowOf(card, does);
  known.set(card, blow);
  return blow;
}

/** A beast's move as one word, and read back: `hits` it lands, the greatest of them, and whether any of it reaches her. */
export type Move = { readonly foe: string; readonly move: string; readonly hits: number; readonly most: number; readonly through: boolean };
export const moveWord = (m: Move): string => `act:${m.foe}/${m.move}/${m.hits}/${m.most}/${m.through ? 1 : 0}`;
export function readMove(word: string): Move | null {
  if (!word.startsWith("act:")) return null;
  const [foe = "", move = "", hits = "0", most = "0", through = "0"] = word.slice(4).split("/");
  return { foe, move, hits: Number(hits), most: Number(most), through: through === "1" };
}
export const moveBlow = (m: Move): Blow => moveOf(m.foe, m.move, m.hits, m.most);
export const cardWord = (card: string): string => `blow:${card}`;

/** A fight opens, ms at normal speed from the first frame of its page: the leaf before it is all but over, and they set out, she from the left and they from the right, and stand there; each step she takes sets down at its share of the way. */
export const COMES = { from: 240, ms: 450, steps: 3 } as const;
/** How the foes of a fight come on, ms at normal speed from the first frame of its page: they set out, and are there; in so many steps; and the hand is dealt. */
export type Coming = { readonly from: number; readonly ms: number; readonly steps?: number; readonly deals: number; /** So hard each step comes down. */ readonly heavy: number };
/** A great foe lets her stand there alone first, and comes in two heavy steps, each down at 0.36 and at 0.86 of the way (`LANDS`); as he stands, his name is written into the upper border, and is there so long. */
export const GREAT = { from: 900, ms: 900, steps: 2, deals: 2500, heavy: 1, named: 1330, names: 1200 } as const;
/** A hard fight has a little of that. */
export const HARD: Coming = { from: 420, ms: 600, steps: 3, deals: 1000, heavy: 0.4 };
const ANY: Coming = { from: COMES.from, ms: COMES.ms, deals: COMES.from + COMES.ms, heavy: 0 };
export const comingOf = (ranks: readonly string[]): Coming => (ranks.includes("boss") ? GREAT : ranks.includes("heavy") ? HARD : ANY);
/** When a step of `n` is down, a share of the way: it stands on it for the rest of its time. */
export const LANDS = (k: number, n: number, heavy: number): number => (k + (heavy > 0 ? 0.72 : 0.86)) / n;
/** Her turn begins, and the Shell she put on since the last one hardens, ms at normal speed: its blue from below upward, its gold after it. */
export const HARDENS = { ms: 350, blue: 270, gold: 90 } as const;
/** The Vinegaroon is hit and sprays, ms at normal speed: the hit is felt, the tail goes up, and it is on her. */
export const SQUIRTS = { waits: 40, up: 110, flies: 150, ms: 560 } as const;
/** The moult, ms at normal speed, the first of a fight and every one after it: her figure and its sounds are one timing. */
export const MOULT = {
  first: { splits: 380, out: 700, round: 1240, home: 1600, holds: 1300 },
  again: { splits: 120, out: 230, round: 430, home: 610, holds: 430 },
} as const;
export type Moulting = (typeof MOULT)["first" | "again"];
/** How long both stand locked on the blow one falls to, ms at normal speed: a boss, one that breaks and gets up as another, anybody else. And then it falls. */
export const LAST = { boss: 420, breaks: 300, else: 110 } as const;
/** The blow that ends her, ms at normal speed: everything holds on it, she is on her knees, she is down her whole length, and so long she lies there before the leaf goes; her head is `long` from where she stood, a share of her height. A press goes on at once. */
export const HERS = { holds: 400, knees: 230, down: 560, lies: 800, long: 0.84 } as const;
/** The least a hit has of the replay (packages/shell stage/timing.ts), and so how long before its own cue one has begun to fall. */
const HIT_MS = 296;
/** How long after a hit's own cue both are caught still on it. */
export const CATCH_MS = 24;
export const early = (weight: string | undefined): number => Math.max(0, HIT_MS - CATCH_MS - (weight === "boss" ? LAST.boss : LAST.else));
/** How long she stands there after the last of them is down, before the page goes on: by who it was. A press goes on at once. */
const QUIET: Readonly<Record<string, number>> = { boss: 1200, heavy: 1000, medium: 800 };
/** From the beat of the last one's death on: its fall, and then so long. */
export const liesFor = (foe: string, weight: string): number => Math.max(0, beastOf(foe).falls.ms - early(weight)) + (QUIET[weight] ?? 800);
/** How much bigger than her first shell she is after so many moults: an eighth at the first, a little more with each. */
export const grown = (moults: number): number => (moults <= 0 ? 1 : Math.min(1.27, 1.16 + 0.028 * (moults - 1)));

/** Words for what a figure stands in, carried to the stage as numbers (game.ts `StageFigure.mood`). */
const words: string[] = [""];
export function numbered(word: string): number {
  const at = words.indexOf(word);
  return at >= 0 ? at : words.push(word) - 1;
}
export const wordAt = (n: number | undefined): string => words[n ?? 0] ?? "";

/** Her shell on a nail until her turn ends: how long it goes up, swings there and comes down on her, ms; shares of her height: how far behind her, how far under the picture's top its nail is, how large it hangs there. */
export const HANGS = { up: 320, swings: 1100, down: 240, back: 0.74, under: 0.07, large: 0.58 } as const;
/**
 * Her casts, from her own place, shares of her height. Shed, it stays on its feet and she puts it behind her (`lies`), a
 * step before her place herself (`ahead`). Stood up by a card it is before her (`stands`), and she a step back (`back`).
 * With one of each she is `between` them, so far back.
 */
export const CAST_AT = { lies: -0.57, ahead: 0.31, stands: 0.36, back: 0.28, between: 0.08 } as const;
/**
 * In the Ant-lion's pit she stands on its slope: how far down she is, and what that is on the page, shares of her height
 * (how high over its bottom, how much nearer the jaws, how deep her feet are in the sand).
 */
export const pitOf = (foes: readonly { readonly traits?: readonly { readonly id: string; readonly n?: number }[] | undefined }[]): number | null => foes.flatMap((e) => e.traits ?? []).find((t) => t.id === "steps")?.n ?? null;
export const inPit = (steps: number, phone: boolean): { readonly up: number; readonly on: number; readonly sunk: number } => {
  const k = Math.min(1, steps / 3);
  return { up: 0.105 + (phone ? 0.08 : 0.12) * (1 - k), on: 0.42 * k, sunk: 0.05 + 0.055 * k };
};
/** The floor of the picture, from the scene: under her feet, but for what she stands over it on a slope. */
export const floorOf = (figures: readonly StageFigure[]): number | undefined => ((her) => (her === undefined ? undefined : her.feet.y + (her.mood?.["over"] ?? 0)))(figures.find((f) => f.id === "player"));
/** After she is home the shed shell lands behind her. */
export const LANDS_MS = 60;

/** A beast's pose where the page does not say which: it stands as it stood. */
export const SAME = "=";
