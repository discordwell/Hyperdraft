// Old Bessemer (content/foes/act2.ts, mechanics/train/foe-words/bursts.ts): each Cinder in the ash pan is 1 Strength of
// its, it drops some in itself, and with eight there as its turn comes it bursts in place of its move. Every end of a turn
// here is held to what the page said before it (helpers/ahead.ts), at the notch it is made at.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { bossCase, legalActions, newRun, NEW_PROFILE, observe, panelsOf, profileAfterRun, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CINDER, card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { burstsNow } from "../../mechanics/train/foe-words/bursts.ts";
import type { AshState } from "../../mechanics/types.ts";
import { ASH, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { foeData } from "../helpers/pack.ts";
import { edit, trainIn } from "../helpers/train-fixture.ts";

type Set = { readonly pan?: number; readonly cars?: number; readonly hand?: readonly CardKey[]; readonly hp?: number };
const HIGHBALL = ":hb";

/** Its fight on Hard, as it opens, with Braces for a deck: `cars` of them coupled, a hand, and Cinders in the pan, whose Strength it has from the first card or the first whistle on. */
function furnace({ pan = 0, cars = 0, hand = [], hp }: Set = {}): GameState {
  const deck = [...hand, ...Array.from({ length: cars + 20 }, () => "brace" as const)];
  const s = fightStart(game, { caseId: fight("a2_furnace"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  return edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [held, on, rest] = [all.slice(0, hand.length), all.slice(hand.length, hand.length + cars), all.slice(hand.length + cars)];
    Object.assign(es.enc.piles, { hand: held.map((uid) => ({ ...es.enc.piles.hand[0], uid })), exhausted: [...on], discard: [], unseen: [], window: rest });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    (es.enc.mech![ASH] as unknown as AshState).pan = pan;
    if (hp !== undefined) es.enc.enemies[0]!.hp = hp;
  }, game);
}

const him = (s: GameState) => encOf(s)!.enemies[0]!;
const pan = (s: GameState): number => (encOf(s)!.mech![ASH] as unknown as AshState).pan;
const strength = (s: GameState): number => him(s).statuses.grit ?? 0;
/** The Cinders it bursts at now. */
const limit = (s: GameState): number => burstsNow(foeData("bessemer").bursts!, trainIn(s, game).fight.notes, him(s).uid as number).at;
/** The hits its plate shows. */
const plate = (s: GameState): number[] => {
  const v = observe(game, s).screen;
  return v.view !== "encounter" ? [] : (v.enemies[0]!.intent?.parts ?? []).flatMap((p) => (p.part === "hit" ? Array.from({ length: p.hits }, () => p.perHit) : []));
};
const end = (s: GameState, lever = "") => {
  const { said, state } = endsAsSaid(game, s, lever);
  return { act: said.acts[0], said, state };
};

const hits = (t: ReturnType<typeof end>): number[] => t.act!.hits.map((h) => h.amount);

describe("the ash pan's Cinders are its Strength", () => {
  it("hits harder in the turn a Highball drops them, 1 for each, and its plate shows it from then on", () => {
    const s = furnace({ cars: 4 });
    expect(hits(end(s))).toEqual([18]);
    const t = end(s, HIGHBALL);
    expect(hits(t)).toEqual([22]);
    // The Highball's 4 and its own 4, the 2 it grows, and 1 more for the 8 it had.
    expect([pan(t.state), strength(t.state), plate(t.state)]).toEqual([8, 8 + 3, [9 + 11, 9 + 11]]);
  });

  // 2026-12-24: a train that ends the fight in three turns has had to do with what is the boss's own.
  it("drops 4 into the pan itself on its first turn, and hits by them on its second, with no Highball pulled", () => {
    const { state } = end(furnace());
    expect([pan(state), strength(state), plate(state)]).toEqual([4, 4 + 2, [9 + 6, 9 + 6]]);
    expect(hits(end(state))).toEqual([15, 15]);
  });

  it("is weaker again when the pan is shuffled into the draw pile, and keeps what it gained by its moves", () => {
    const fed = end(furnace({ cars: 3 }), HIGHBALL).state;
    expect([pan(fed), strength(fed)]).toEqual([7, 7 + 3]);
    const dry = edit(fed, (es) => {
      const { piles } = es.enc;
      piles.discard = [...piles.discard, ...piles.window, ...piles.unseen];
      Object.assign(piles, { hand: [], window: [], unseen: [] });
    }, game);
    // 2 for its second move, and 1 more for the 10 it had.
    expect([pan(end(dry).state), strength(end(dry).state)]).toEqual([0, 3 + 3]);
  });

  it("loses the Strength of a Cinder a card burns there and then", () => {
    const s = furnace({ pan: 3, hand: ["clinkers_rake"] });
    const key = legalActions(game, s).find((l) => l.key.startsWith("play:"))!.key;
    const raked = playsAsSaid(game, s, key);
    expect([pan(raked), strength(raked)]).toEqual([2, 2]);
  });
});

describe("a full pan, and it bursts", () => {
  it("attacks with 7 in the pan and bursts with 8, by the lever's own Cinders too", () => {
    const [seven, eight] = [end(furnace({ pan: 7 })), end(furnace({ pan: 8 }))];
    expect([seven.act!.bursts, hits(seven)]).toEqual([undefined, [25]]);
    expect([eight.act!.bursts, hits(eight)]).toEqual([80, []]);
    const s = furnace({ pan: 4, cars: 4 });
    expect([end(s).act!.bursts, end(s, HIGHBALL).act!.bursts]).toEqual([undefined, 80]);
  });

  it("loses 10 health for each Cinder and none of it to a hit: no Block meets it, and no attack comes", () => {
    const s = edit(furnace({ pan: 12 }), (es) => void (es.enc.enemies[0]!.block = 30), game);
    const { act, state } = end(s);
    expect([act!.bursts, him(state).hp, state.run.hp]).toEqual([120, 500 - 120, 900]);
  });

  it("takes the Cinders with it, and with them their Strength: none of them becomes a card", () => {
    const { state } = end(furnace({ pan: 8 }));
    expect([pan(state), strength(state)]).toEqual([0, 0]);
    expect(Object.values(state.run.deck).filter((c) => c.card === CINDER)).toEqual([]);
  });

  it("goes on to the move after the lost one, and takes 4 Cinders more each time", () => {
    const once = end(furnace({ pan: 8 })).state;
    expect([plate(once), limit(once)]).toEqual([[9, 9], 12]);
    const fill = (n: number): GameState => edit(once, (es) => void ((es.enc.mech![ASH] as unknown as AshState).pan = n), game);
    expect(end(fill(11)).act!.bursts).toBeUndefined();
    const twice = end(fill(12));
    expect([twice.act!.bursts, limit(twice.state)]).toEqual([120, 16]);
  });

  it("falls to its own burst, and the page says the fight is won", () => {
    const { said, state } = end(furnace({ pan: 8, hp: 80 }));
    expect([said.won, encOf(state)?.outcome ?? "victory"]).toEqual([true, "victory"]);
    expect(end(furnace({ pan: 8, hp: 81 })).said.won).toBe(false);
  });
});

describe("its place in the deal", () => {
  it("waits at the end of Act 2 for some and another of the act's bosses for the rest, never the same twice running, and the Devil names whichever it is", () => {
    const told = new Map<string, string>();
    const waited: string[] = [];
    let profile = NEW_PROFILE;
    for (let i = 0; i < 16; i++) {
      const s = newRun(game, { seed: seed(i), difficulty: "regular", profile });
      const run = { ...s.run, act: 2 as const };
      const lines = panelsOf(game, run, game.content.map!.scenes!.find((x) => x.id === "a2-mid")!.panels).flatMap((p) => p.lines.map((l) => l.says));
      told.set(bossCase(game, run), lines.at(-1)!);
      waited.push(bossCase(game, run));
      profile = profileAfterRun(profile, { ...s, run });
    }
    expect(waited.filter((k, i) => k === waited[i - 1])).toEqual([]);
    // 2026-12-24: the Devil's one plain line for each, as given.
    expect(Object.fromEntries(told)).toEqual({ a2_town: "My Company Town will see to you.", a2_furnace: "Old Bessemer will see to you.", a2_copies: "My Copy Works will see to you." });
  });
});
