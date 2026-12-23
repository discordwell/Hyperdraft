// The runs and fights the moments start from, made by the game's own engine: a fight of the game with the hand, the train
// and the foes a moment needs, and a run brought to its act's last stop.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { FIGHTS, card } from "../../content/keys.ts";
import { at } from "../../mechanics/types.ts";
import { take, winFight } from "../../test/helpers/chart-walk.ts";
import { onChart } from "../../test/helpers/on-chart.ts";
import type { Run } from "../../test/helpers/road-stops.ts";
import { between, inFight } from "../../test/helpers/road-stops.ts";
import { act, edit } from "../../test/helpers/train-fixture.ts";

/** A card as it is held: "+" for its better side. */
type Held = CardKey | `${CardKey}+`;
const kind = (h: Held): CardKey => h.replace("+", "") as CardKey;

/** How a fight stands: what is left out is as the fight itself has it. */
export type Stand = {
  readonly hand: readonly Held[];
  /** The cards coupled, from the front carriage. */
  readonly cars?: readonly Held[];
  /** The top of the draw pile. */
  readonly draw?: readonly Held[];
  readonly energy?: number;
  readonly health?: number;
  readonly block?: number;
  readonly heat?: number;
  readonly flatcars?: number;
  /** The health each foe has left, in the order they stand; its own where none is given. */
  readonly foes?: readonly (number | null)[];
};
export type Fight = Stand & {
  readonly fight: FightKey;
  readonly fittings?: readonly FittingKey[];
  /** Turns ended before, until the foe of this place in the room means to do this move, by its name. */
  readonly until?: { readonly foe: number; readonly means: string };
  readonly seed?: number;
};

const cardsOf = (o: Stand): readonly CardKey[] => [...o.hand, ...(o.cars ?? []), ...(o.draw ?? [])].map(kind);

/** A fight on the player's turn, with the cards of the run's deck where the moment wants them. */
function stood(s: GameState, o: Stand): GameState {
  return edit(
    s,
    (es, t) => {
      const left = Object.values(es.run.deck).filter((c) => c.origin !== "encounter").map((c) => c.uid);
      const lift = (h: Held) => {
        const i = left.findIndex((u) => es.run.deck[u]!.card === card(kind(h)));
        if (i < 0) throw new Error(`the run's deck has no ${h}`);
        const uid = left.splice(i, 1)[0]!;
        if (h.endsWith("+")) Object.assign(es.run.deck[uid]!, { tier: 1, upgraded: true });
        return uid;
      };
      const [hand, coupled, next] = [o.hand.map(lift), (o.cars ?? []).map(lift), (o.draw ?? []).map(lift)];
      const { piles, player } = es.enc;
      piles.hand = hand.map((uid) => ({ uid, paired: false }));
      piles.exhausted = [...coupled];
      piles.discard = [];
      piles.unseen = [];
      piles.window = [...next, ...left];
      t.cars = Object.fromEntries(coupled.map((uid, i) => [at(i + 1), uid]));
      t.order = [...coupled];
      t.flatcars = o.flatcars ?? Math.max(t.flatcars, coupled.length + 2);
      t.heat = o.heat ?? t.heat;
      es.run.hp = o.health ?? es.run.maxHp - 11;
      player.block = o.block ?? 0;
      player.energy = o.energy ?? player.energy;
      o.foes?.forEach((hp, i) => hp !== null && (es.enc.enemies[i]!.hp = hp));
    },
    game,
  );
}

/** A fight of the game on its first turn, or on the turn a foe means a move. */
export function fightAt(o: Fight): GameState {
  const run: Run = { act: FIGHTS[o.fight].act, seed: o.seed ?? 1, money: 99, cards: cardsOf(o), ...(o.fittings === undefined ? {} : { fittings: o.fittings }) };
  let s = inFight(between(run), o.fight);
  const means = (): string | null => {
    const { screen } = observe(game, s);
    if (screen.view !== "encounter") throw new Error(`${o.fight} ended before its foe meant to ${o.until!.means}`);
    return screen.enemies[o.until!.foe]?.intent?.name ?? null;
  };
  for (let i = 0; o.until !== undefined && means() !== o.until.means; i++) {
    if (i === 20) throw new Error(`no foe of ${o.fight} meant to ${o.until.means} in 20 turns: ${means()}`);
    s = edit(s, (es) => void (es.run.hp = es.run.maxHp), game);
    s = act(s, "endTurn:", game).state;
  }
  return stood(s, o);
}

type ActNo = 1 | 2 | 3;
/** A run at the last switch of an act: its boss is the one stop ahead. */
export const beforeBoss = (n: ActNo, o: Run = {}): GameState => onChart(between({ act: n }).run.map!.stops.reduce((most, x) => Math.max(most, x.row), 0), { act: n, ...o });

/** That run in its boss's fight, as it is entered from the chart. */
export function atBoss(n: ActNo, o: Stand): GameState {
  const s = beforeBoss(n, { cards: cardsOf(o) });
  const way = observe(game, s).legal.find((l) => l.action.t === "travel");
  if (way === undefined) throw new Error(`no way on to the boss of act ${n}`);
  return stood(take(s, way.key).state, o);
}

/** The last act's boss a second time: the Devil beaten beside the train, and come aboard it. */
export function devilAboard(o: Stand): GameState {
  const beside = atBoss(3, { ...o, foes: [1] });
  const blow = observe(game, beside).legal.find((l) => l.action.t === "play" && /:e\d+$/.test(l.key));
  if (blow === undefined) throw new Error("no card of the hand can fell the Devil");
  return stood(act(beside, blow.key, game).state, { energy: 3, ...o });
}

/** That run with the boss beaten, at the last thing its win offers: once it is answered, the act ends. */
export function bossPaid(n: ActNo): GameState {
  let s = winFight(atBoss(n, { hand: ["headbutt", "headbutt", "brace"] })).state;
  for (;;) {
    const way = observe(game, s).legal[0]!;
    const next = take(s, way.key).state;
    if (next.screen.screen !== "reward") return s;
    s = next;
  }
}
