// The cards that move a card between the hand and the train, Twice Cooked and All Change!; Carry On, which each fight starts
// with; and that nothing is gained by staying in a fight that is won: the foes that leave once they stand alone
// (mechanics/train/foes.ts `settleFoes`), and what a fight leaves behind. Every turn a scene ends is held to what the page
// said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { legalActions } from "../../../packages/core/src/index.ts";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import type { Held } from "./helpers/scene.ts";
import { idle } from "./helpers/scene.ts";
import { act, edit, flat, read, trainRunOf } from "./helpers/train-fixture.ts";
import { fightWith } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { CARD_KEYS, FITTING_KEYS, card } from "../content/keys.ts";
import type { RiderKey } from "../content/riders.ts";
import { RIDER_KEYS } from "../content/riders.ts";
import { TRAIN } from "../mechanics/types.ts";
const nameOf = (s: GameState, uid: number): string => {
  const c = s.run.deck[uid as CardUid]!;
  return `${(c.card as string).split(".").at(-1)!}${c.tier > 0 ? "+" : ""}`;
};

// The owner's rule of 24 December 2026: nothing kept past a fight gets better by staying in one that is won.
describe("a fight won late leaves what one won at once does", () => {
  const still = gameOfFoes({ own_0: idle(9000) });
  type Left = { readonly money: number; readonly healed: number; readonly cows: number; readonly carriages: number; readonly fittings: readonly string[]; readonly deck: readonly string[] };
  /**
   * What a fight against a foe that does nothing leaves her. Won at once, the cards are still in the draw pile; won six turns
   * later, they were coupled from the first and played every turn she held them.
   */
  function after(turns: 1 | 7, o: { readonly cards?: readonly Held[]; readonly fittings?: readonly FittingKey[]; readonly rider?: RiderKey }): Left {
    const { cards = [], fittings = [], rider } = o;
    const kinds = cards.map((k) => k.replace("+", "") as CardKey);
    let s = edit(
      fightWith(still, { ...(turns === 1 ? { hand: ["headbutt"], draw: [...kinds, ...kinds] } : { hand: ["headbutt", ...kinds], cars: kinds }), foes: "second", energy: 9, fittings }).s,
      (es) => {
        for (const c of Object.values(es.run.deck)) if (cards.includes(`${c.card}+` as Held)) Object.assign(c, { upgraded: true, tier: 1 });
        Object.assign(es.run, { hp: 500, maxHp: 1000, gold: 500 });
        if (rider !== undefined) es.run.mech![TRAIN] = { ...(es.run.mech![TRAIN] as object), riders: [rider] } as never;
      },
      still,
    );
    const left = { money: 0, healed: 0 };
    const does = (key: string): void => {
      const r = act(s, key, still);
      s = r.state;
      for (const e of flat(r.events)) {
        if (e.e === "gold" && e.delta > 0) left.money += e.delta;
        if (e.e === "hp" && e.cause === "heal") left.healed += e.delta;
      }
    };
    const legal = (key: string): string | null => legalActions(still, s).find((l) => l.key === key || l.key.startsWith(`${key}:`))?.key ?? null;
    for (let turn = 1; ; turn++) {
      for (const h of [...read(s, still).enc.piles.hand]) {
        const key = cards.includes(nameOf(s, h.uid) as Held) ? legal(`play:${h.uid}`) : null;
        if (key !== null) does(key);
      }
      if (turn === turns) break;
      does("endTurn:");
    }
    // The last of it goes with one hit.
    s = edit(s, (es) => {
      es.enc.enemies[0]!.hp = 1;
      es.enc.enemies[0]!.block = 0;
      es.enc.player.energy = 9;
      const hit = Object.values(es.run.deck).find((c) => c.card === card("headbutt"))!.uid;
      const { piles } = es.enc;
      for (const k of ["discard", "unseen", "window", "exhausted"] as const) piles[k] = piles[k].filter((u) => u !== hit);
      if (!piles.hand.some((h) => h.uid === hit)) piles.hand.push({ uid: hit, paired: false });
    }, still);
    const last = Object.values(s.run.deck).find((c) => c.card === card("headbutt"))!.uid;
    does(legal(`play:${last}`)!);
    expect(s.screen.screen).toBe("reward");
    const mine = trainRunOf(s);
    return { ...left, cows: mine.cows ?? 0, carriages: mine.flatcars, fittings: s.run.relics.map(String), deck: Object.values(s.run.deck).map((c) => nameOf(s, c.uid)).sort() };
  }
  it("with each fitting", () => {
    for (const k of FITTING_KEYS) expect(after(7, { fittings: [k] }), k).toEqual(after(1, { fittings: [k] }));
  });
  it("with each rider aboard", () => {
    for (const k of RIDER_KEYS) expect(after(7, { rider: k }), k).toEqual(after(1, { rider: k }));
  });
  it("with each card coupled, held and played", () => {
    for (const k of CARD_KEYS) for (const c of [k, `${k}+`] as const) expect(after(7, { cards: [c] }), c).toEqual(after(1, { cards: [c] }));
  });
});
