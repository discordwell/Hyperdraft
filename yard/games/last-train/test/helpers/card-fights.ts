// A card of the game in a fight of a test's own, as printed or better ("coal_shovel+"), for a loop over every card that asks
// what changed. The foes tap for 1 and have health to last, so what a carriage does is all there is to see. A test that says
// what should happen reads better on `scene`.
//
//   const f = ride({ cars: ["coal_shovel", "steam_hammer+"], heat: 2 });
//   end(f).heat          // the next turn's pass
//   playCard(f, 0).each  // the first card of the hand
//
// Everything played or ended here is held to what the page said before it (`ahead.ts`), so a wrong forecast fails too.

import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import type { CardKey } from "../../content/keys.ts";
import type { FoeRows } from "../../content/foes/rows.ts";
import { hit, move } from "../../content/foes/rows.ts";
import { ashIn as panIn } from "../../mechanics/ash/pan.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { endsAsSaid, playsAsSaid } from "./ahead.ts";
import type { Stood } from "./own-cards.ts";
import { fightWith } from "./own-cards.ts";
import { gameOfFoes } from "./own-foes.ts";
import { ashIn, edit, read, trainIn } from "./train-fixture.ts";

const POST = { name: "Post", role: "regular", hp: 900, data: { at: "ahead" }, cycle: [move("Tap", "club", [hit(1)])] } as const;
const posts: FoeRows = { post: POST, post_two: { ...POST, name: "Second Post" } };
/** The game with a number of foes that only tap. */
const quiet: readonly Game[] = [1, 2].map((n) => gameOfFoes(posts, Object.keys(posts).slice(0, n)));

/** A card as a test names it: its key, "+" for its better side. */
export type Named = CardKey | `${CardKey}+`;
const keyOf = (n: Named | "cinder"): CardKey | "cinder" => n.replace("+", "") as CardKey | "cinder";

export type Ride = {
  readonly hand?: readonly (Named | "cinder")[];
  readonly cars?: readonly Named[];
  readonly draw?: readonly (CardKey | "cinder")[];
  readonly energy?: number;
  /** How many foes stand there, one unless said. */
  readonly foes?: 1 | 2;
  readonly heat?: number;
  readonly block?: number;
  /** The Cinders in the ash pan. */
  readonly pan?: number;
  /** The turn ends a carriage alight has left, and the cows aboard one, by its number. */
  readonly alight?: Readonly<Record<number, number>>;
  readonly cows?: Readonly<Record<number, number>>;
  /** What the turn or the last pass has done already. */
  readonly was?: (t: TrainState, cars: readonly string[]) => void;
};
export type Fight = Stood & { readonly game: Game };

/** The fight, on the turn before the pass a test wants to see. The train has eight carriages. */
export function ride(o: Ride): Fight {
  const game = quiet[(o.foes ?? 1) - 1]!;
  const cars = o.cars ?? [];
  const hand = o.hand ?? [];
  const f = fightWith(game, { foes: "second", hand: hand.map(keyOf), cars: cars.map((c) => keyOf(c) as CardKey), draw: o.draw ?? [], ...(o.energy === undefined ? {} : { energy: o.energy }) });
  const s = edit(
    f.s,
    (es, t) => {
      for (const [names, uids] of [[hand, f.hand], [cars, f.cars]] as const) for (const [i, n] of names.entries()) if (n.endsWith("+")) Object.assign(es.run.deck[uids[i]!]!, { tier: 1, upgraded: true });
      t.flatcars = 8;
      t.heat = o.heat ?? 0;
      panIn(es)!.pan = o.pan ?? 0;
      es.enc.player.block = o.block ?? 0;
      for (const [n, ends] of Object.entries(o.alight ?? {})) t.alight[String(f.cars[Number(n) - 1])] = ends;
      for (const [n, cows] of Object.entries(o.cows ?? {})) t.cows[String(f.cars[Number(n) - 1])] = cows;
      o.was?.(t, f.cars.map(String));
    },
    game,
  );
  return { ...f, s, game };
}

/** What there is to see of a fight after something: `each` is the health each foe lost, in their order. */
type Seen = { readonly each: readonly number[]; readonly block: number; readonly energy: number; readonly heat: number; readonly cards: number; readonly cinders: number; readonly pan: number };

function seenIn(game: Game, before: GameState, after: GameState): Seen {
  const [was, now] = [read(before, game).enc, read(after, game).enc];
  const each = was.enemies.map((e) => e.hp - (now.enemies.find((x) => x.uid === e.uid)?.hp ?? 0));
  const cinders = now.piles.hand.filter((h) => read(after, game).run.deck[h.uid] === undefined || (read(after, game).run.deck[h.uid]!.card as string) === "cinder").length;
  const ash = ashIn(after, game) as { readonly pan?: number } | null;
  return {
    each,
    block: now.player.block,
    energy: now.player.energy,
    heat: trainIn(after, game).heat,
    cards: now.piles.hand.length,
    cinders,
    pan: ash?.pan ?? 0,
  };
}

/** A fight after what was done, and what there is to see of it. */
export type After = Fight & Seen;
const afterOf = (f: Fight, s: GameState): After => ({ ...f, s, ...seenIn(f.game, f.s, s) });

/** Ends the turn: the foes, and the next turn as far as its pass. */
export const end = (f: Fight): After => afterOf(f, endsAsSaid(f.game, f.s).state);

/** Plays a card of the hand by its place in it, on the nth foe where one is said. */
export function playCard(f: Fight, i: number, foe?: number): After {
  const at = foe === undefined ? "" : `:e${read(f.s, f.game).enc.enemies[foe - 1]!.uid}`;
  return afterOf(f, playsAsSaid(f.game, f.s, `play:${f.hand[i]!}${at}`));
}
