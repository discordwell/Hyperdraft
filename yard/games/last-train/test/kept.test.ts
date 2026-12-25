// What a fight leaves behind for good: the same, however long she stayed in it.

import { expect, it } from "vitest";
import { legalActions } from "../../../packages/core/src/index.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { CARD_KEYS, FITTING_KEYS, card } from "../content/keys.ts";
import type { RiderKey } from "../content/riders.ts";
import { RIDER_KEYS } from "../content/riders.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightWith } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import type { Held } from "./helpers/scene.ts";
import { idle } from "./helpers/scene.ts";
import { act, edit, flat, read, trainRunOf } from "./helpers/train-fixture.ts";

const game = gameOfFoes({ still: idle(9000) });
type With = { readonly cards?: readonly Held[]; readonly fittings?: readonly FittingKey[]; readonly rider?: RiderKey };

/**
 * What a fight against a foe that does nothing leaves her. Won at once, the cards are still in the draw pile; won six turns
 * later, they were coupled from the first and played every turn she held them.
 */
function leaves(turns: 1 | 7, { cards = [], fittings = [], rider }: With) {
  const kinds = cards.map((k) => k.replace("+", "") as CardKey);
  const f = fightWith(game, { ...(turns === 1 ? { hand: ["headbutt"], draw: [...kinds, ...kinds] } : { hand: ["headbutt", ...kinds], cars: kinds }), foes: "second", energy: 9, fittings });
  const butt = f.hand[0]!;
  let s = edit(f.s, (es) => {
    for (const c of Object.values(es.run.deck)) if (cards.includes(`${c.card}+` as Held)) Object.assign(c, { upgraded: true, tier: 1 });
    Object.assign(es.run, { hp: 500, maxHp: 1000, gold: 500 });
    if (rider !== undefined) es.run.mech![TRAIN] = { ...(es.run.mech![TRAIN] as object), riders: [rider] } as never;
  }, game);
  let [money, healed] = [0, 0];
  const does = (key: string): void => {
    const r = act(s, key, game);
    s = r.state;
    for (const e of flat(r.events)) {
      if (e.e === "gold" && e.delta > 0) money += e.delta;
      if (e.e === "hp" && e.cause === "heal") healed += e.delta;
    }
  };
  const plays = (uid: number): void => {
    const l = legalActions(game, s).find((x) => x.key === `play:${uid}` || x.key.startsWith(`play:${uid}:`));
    if (l !== undefined) does(l.key);
  };
  for (let turn = 1; ; turn++) {
    for (const { uid } of [...read(s, game).enc.piles.hand]) if (kinds.some((k) => card(k) === s.run.deck[uid]?.card)) plays(uid);
    if (turn === turns) break;
    does("endTurn:");
  }
  // The last of it goes with one hit.
  s = edit(s, ({ enc }) => {
    Object.assign(enc.enemies[0]!, { hp: 1, block: 0 });
    enc.player.energy = 9;
    for (const k of ["discard", "unseen", "window", "exhausted"] as const) enc.piles[k] = enc.piles[k].filter((u) => u !== butt);
    enc.piles.hand = [...enc.piles.hand.filter((h) => h.uid !== butt), { uid: butt, paired: false }];
  }, game);
  plays(butt);
  expect(s.screen.screen).toBe("reward");
  const { cows = 0, flatcars } = trainRunOf(s);
  return { money, healed, cows, flatcars, fittings: s.run.relics, deck: Object.values(s.run.deck).map((c) => `${c.card}${c.tier}`).sort() };
}

// The owner, 24 December (5.160): nothing kept past a fight gets better by staying in one that is won.
it.each<readonly [string, readonly With[]]>([
  ["fitting", FITTING_KEYS.map((k) => ({ fittings: [k] }))],
  ["rider aboard", RIDER_KEYS.map((k) => ({ rider: k }))],
  ["card coupled, held and played", CARD_KEYS.flatMap((k) => [{ cards: [k] }, { cards: [`${k}+` as const] }])],
])("a fight won on turn 7 leaves what one won at once does, with each %s", (_, all) => {
  for (const x of all) expect({ ...x, ...leaves(7, x) }).toEqual({ ...x, ...leaves(1, x) });
});
