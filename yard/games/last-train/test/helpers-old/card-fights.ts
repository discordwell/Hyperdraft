// A card of the game in a fight of a test's own, as printed or better ("coal_shovel+"), with the train, the Heat and the
// foes the test wants: what a build's test (test/cards/) plays each side of a card with. The foes tap for 1 and have
// health to last, so what a carriage does is all there is to see.
//
//   const f = ride({ cars: ["coal_shovel", "steam_hammer+"], heat: 2 });
//   expect(end(f)).toMatchObject({ dealt: 24, heat: 3 });       // the next turn's pass, held to what the page said of it
//   expect(playCard(f, 0)).toMatchObject({ dealt: 9 });         // the first card of the hand
//
// Everything played or ended here is held to what the page said before it (`ahead.ts`), so a wrong forecast fails too.

import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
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
const posts: FoeRows = { post: POST, post_two: { ...POST, name: "Second Post" }, post_three: { ...POST, name: "Third Post" } };
/** The game with a number of foes that only tap. */
const quiet: readonly Game[] = [1, 2, 3].map((n) => gameOfFoes(posts, Object.keys(posts).slice(0, n)));

/** A card as a test names it: its key, "+" for its better side. */
export type Named = CardKey | `${CardKey}+`;
const keyOf = (n: Named | "cinder"): CardKey | "cinder" => n.replace("+", "") as CardKey | "cinder";

export type Ride = {
  readonly hand?: readonly (Named | "cinder")[];
  readonly cars?: readonly Named[];
  readonly draw?: readonly (CardKey | "cinder")[];
  readonly energy?: number;
  readonly fittings?: readonly FittingKey[];
  /** How many foes stand there, one unless said. */
  readonly foes?: 1 | 2 | 3;
  readonly foeHp?: number;
  readonly flatcars?: number;
  readonly heat?: number;
  readonly block?: number;
  readonly drag?: number;
  /** The Cinders in the ash pan. */
  readonly pan?: number;
  /** The turn ends a carriage alight has left, and the cows aboard one, by its number. */
  readonly alight?: Readonly<Record<number, number>>;
  readonly cows?: Readonly<Record<number, number>>;
  /** What the turn or the last pass has done already. */
  readonly was?: (t: TrainState, cars: readonly string[]) => void;
};
export type Fight = Stood & { readonly game: Game };

/** The fight, on the turn before the pass a test wants to see. The train has eight carriages unless the test says another. */
export function ride(o: Ride): Fight {
  const game = quiet[(o.foes ?? 1) - 1]!;
  const cars = o.cars ?? [];
  const hand = o.hand ?? [];
  const f = fightWith(game, { foes: "second", hand: hand.map(keyOf), cars: cars.map((c) => keyOf(c) as CardKey), draw: o.draw ?? [], ...(o.energy === undefined ? {} : { energy: o.energy }), ...(o.fittings === undefined ? {} : { fittings: o.fittings }) });
  const s = edit(
    f.s,
    (es, t) => {
      for (const [names, uids] of [[hand, f.hand], [cars, f.cars]] as const) for (const [i, n] of names.entries()) if (n.endsWith("+")) Object.assign(es.run.deck[uids[i]!]!, { tier: 1, upgraded: true });
      t.flatcars = o.flatcars ?? 8;
      t.heat = o.heat ?? 0;
      t.drag = o.drag ?? 0;
      panIn(es)!.pan = o.pan ?? 0;
      es.enc.player.block = o.block ?? 0;
      for (const [n, ends] of Object.entries(o.alight ?? {})) t.alight[String(f.cars[Number(n) - 1])] = ends;
      for (const [n, cows] of Object.entries(o.cows ?? {})) t.cows[String(f.cars[Number(n) - 1])] = cows;
      if (o.foeHp !== undefined) for (const e of es.enc.enemies) e.hp = o.foeHp;
      o.was?.(t, f.cars.map(String));
    },
    game,
  );
  return { ...f, s, game };
}

/** What there is to see of a fight after something: against `before`, the health each foe lost, in their order (`each`) and in all (`dealt`), and Daisy's. */
export type Seen = { readonly dealt: number; readonly each: readonly number[]; readonly lost: number; readonly block: number; readonly energy: number; readonly heat: number; readonly cards: number; readonly cinders: number; readonly pan: number };

function seenIn(game: Game, before: GameState, after: GameState): Seen {
  const [was, now] = [read(before, game).enc, read(after, game).enc];
  const each = was.enemies.map((e) => e.hp - (now.enemies.find((x) => x.uid === e.uid)?.hp ?? 0));
  const cinders = now.piles.hand.filter((h) => read(after, game).run.deck[h.uid] === undefined || (read(after, game).run.deck[h.uid]!.card as string) === "cinder").length;
  const ash = ashIn(after, game) as { readonly pan?: number } | null;
  return {
    dealt: each.reduce((a, b) => a + b, 0),
    each,
    lost: before.run.hp - after.run.hp,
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

/** Ends the turn: the lays and the lever, the foes, and the next turn as far as its pass. `lay`: cards of the hand by their place in it, each on a carriage. */
export function end(f: Fight, lever: "" | ":hb" | ":wo" = "", lay: Readonly<Record<number, number>> = {}): After {
  const lays = Object.entries(lay).map(([i, n]) => [f.hand[Number(i)]!, n] as const);
  const payload = [...lays].sort((a, b) => a[1] - b[1]).map(([uid, n]) => `${uid}@${n}`).join(",");
  return afterOf(f, endsAsSaid(f.game, f.s, payload + lever).state);
}

/** Plays a card of the hand by its place in it, on the nth foe where one is said. */
export function playCard(f: Fight, i: number, foe?: number): After {
  const at = foe === undefined ? "" : `:e${read(f.s, f.game).enc.enemies[foe - 1]!.uid}`;
  return afterOf(f, playsAsSaid(f.game, f.s, `play:${f.hand[i]!}${at}`));
}

/** The carriages as they stand, by their cards' places in the train the fight was made with, 0 for an empty one. */
export const order = (f: Fight): number[] => {
  const { cars, flatcars } = trainIn(f.s, f.game);
  return Array.from({ length: flatcars }, (_, i) => f.cars.findIndex((uid) => cars[String(i + 1)] === uid) + 1);
};

/**
 * A card coupled in the company it will be met in, each turn held to what the page said of it: with nothing beside it,
 * worked again by a Double Shift, alight with a turn or two left, with cows aboard, held by Drag, and coupled this very
 * turn; its turn only ended, with a Highball, and Wide open. `ahead` and `behind`: the cards it is beside.
 */
export function companyOf(card: Named, ahead: readonly Named[], behind: readonly Named[], o: Omit<Ride, "cars" | "hand" | "alight" | "cows" | "drag"> = {}): void {
  const mine = ahead.length + 1;
  const train = { ...o, energy: 3, cars: [...ahead, card, ...behind], hand: ["cinder", "headbutt", "cinder"] as const };
  end(ride({ ...o, energy: 3, cars: [card] }), ":hb");
  end(ride({ ...train, cars: [...ahead, card, "double_shift", ...behind] }), ":hb");
  end(ride({ ...train, alight: { [mine]: 1 } }));
  end(ride({ ...train, alight: { [mine]: 2 }, cows: { [mine]: 2 } }), ":hb");
  end(ride({ ...train, cows: { [mine]: 2 } }), ":wo");
  end(ride({ ...train, drag: behind.length + 1 }));
  end(ride({ ...o, energy: 9, cars: [...ahead, ...behind], hand: ["cinder", card] }), ":hb", { 1: mine + behind.length + (ahead.length === 0 ? 1 : 0) });
}
