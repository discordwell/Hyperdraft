// The cards that move a card between the hand and the train, Twice Cooked and All Change!; Carry On, which each fight starts
// with; and that nothing is gained by staying in a fight that is won: the foes that leave once they stand alone
// (mechanics/train/foes.ts `settleFoes`), and what a fight leaves behind. Every turn a scene ends is held to what the page
// said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { legalAction, legalActions, observe, playActionsOf } from "../../../packages/core/src/index.ts";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import type { Held, Scene } from "./helpers/scene.ts";
import { bites, foe, hits, idle, scene } from "./helpers/scene.ts";
import { act, edit, fightOf, flat, nextFight, read, trainIn, trainRunOf } from "./helpers/train-fixture.ts";
import { fightWith } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { addCard, fakeCtx, fakeFight } from "./helpers/fake-port.ts";
import { EAR_TAG, game as pack } from "../content/index.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { CARD_KEYS, FITTING_KEYS, card } from "../content/keys.ts";
import type { RiderKey } from "../content/riders.ts";
import { RIDER_KEYS } from "../content/riders.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { turnStarts } from "../mechanics/train/turn.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightStart } from "../players/record.ts";

const dealt = (s: Scene): number => s.foes.reduce((n, hp) => n + 200 - hp, 0);
/** Whether a play is one the engine takes with the energy there is. */
const mayPlay = (s: Scene, name: string): boolean => read(s.s, s.game).enc.piles.hand.some((h) => nameOf(s.s, h.uid) === name && (legalAction(s.game, s.s, `play:${h.uid}`) ?? legalAction(s.game, s.s, `play:${h.uid}:e${read(s.s, s.game).enc.enemies[0]?.uid}`)) !== null);
const nameOf = (s: GameState, uid: number): string => {
  const c = s.run.deck[uid as CardUid]!;
  return `${(c.card as string).split(".").at(-1)!}${c.tier > 0 ? "+" : ""}`;
};
describe("Twice Cooked", () => {
  it("played, upgrades the two back carriages, sets them alight and activates them: they do the better thing at once and until they burn up", () => {
    const s = scene({ cars: ["brace", "headbutt", "headbutt"], hand: ["twice_cooked"] }).play("twice_cooked");
    expect(s.train).toEqual(["brace", "headbutt+", "headbutt+"]);
    expect(dealt(s)).toBeGreaterThan(0);
    const plain = scene({ cars: ["brace", "headbutt+", "headbutt+"], alight: { 2: 2, 3: 2 } });
    expect(dealt(s.end())).toBe(dealt(s) + dealt(plain.end()));
    expect(s.end().end().train).toEqual(["brace"]);
  });
  it("better, does it to one more", () => {
    const s = scene({ cars: ["headbutt", "brace", "brace", "headbutt"], hand: ["twice_cooked+"] }).play("twice_cooked+");
    expect(s.train).toEqual(["headbutt", "brace+", "brace+", "headbutt+"]);
    expect(Object.keys(trainIn(s.s, s.game).alight)).toHaveLength(3);
  });
  it("coupled, a carriage that burns up is in the next hand, upgraded, and costs nothing to couple", () => {
    for (const k of ["twice_cooked", "twice_cooked+"] as const) {
      const s = scene({ cars: ["headbutt", "brace", k], alight: { 1: 1, 2: 1 } }).end().change({ energy: 0 });
      expect(s.train).toEqual([null, null, k]);
      expect(s.hand).toContain("headbutt+");
      expect(s.hand).toContain("brace+");
      // Only the better one's are free to play as well.
      expect(mayPlay(s, "headbutt+"), k).toBe(k === "twice_cooked+");
      expect(s.lay("headbutt+", 1).lay("brace+", 2).end().train).toEqual(["headbutt+", "brace+", k]);
    }
  });
  it("is free on that turn alone, and once", () => {
    const back = scene({ cars: ["headbutt", "twice_cooked+"], alight: { 1: 1 }, draw: Array.from({ length: 6 }, () => "brace") }).end();
    const played = back.change({ energy: 1 }).play("headbutt+");
    expect(played.energy).toBe(1);
    const kept = back.end();
    expect(kept.discard).toContain("headbutt+");
  });
  it("does nothing for one a foe destroys, nor for itself", () => {
    const bitten = scene({ cars: ["headbutt", "twice_cooked"], foes: [bites(9, "front")] });
    let s = bitten;
    for (let i = 0; i < 3 && s.train[0] !== null; i++) s = s.end();
    expect([...s.hand, ...s.discard]).not.toContain("headbutt+");
    // What burns up is in the next hand anyway. Itself it brings back as it was, for its price.
    const alone = scene({ cars: ["headbutt", "twice_cooked"], alight: { 2: 1 } }).end().change({ energy: 0 });
    expect(alone.hand).toContain("twice_cooked");
    expect(() => alone.lay("twice_cooked", 2)).toThrow("refuses");
  });
  it("is over with the fight: every card is as it was", () => {
    const s = scene({ cars: ["headbutt", "brace"], hand: ["twice_cooked+"], foes: [idle(4)] }).play("twice_cooked+").end();
    expect(s.foes).toEqual([0]);
    expect(Object.values(s.s.run.deck).filter((c) => c.tier > 0).map((c) => nameOf(s.s, c.uid))).toEqual(["twice_cooked+"]);
  });
});

describe("All Change!", () => {
  it("played, the hand couples from the front and activates, and the train is in the hand", () => {
    const s = scene({ cars: ["brace", "brace"], hand: ["all_change", "headbutt", "headbutt", "armour_plate"], flatcars: 4 }).play("all_change");
    expect(s.train).toEqual(["headbutt", "headbutt", "armour_plate"]);
    expect(s.hand).toEqual(["brace", "brace"]);
    expect(dealt(s)).toBe(2 * 2);
  });
  it("keeps in the hand what finds no carriage", () => {
    const s = scene({ cars: ["brace"], hand: ["all_change", "headbutt", "headbutt", "headbutt"], flatcars: 2 }).play("all_change");
    expect(s.train).toEqual(["headbutt", "headbutt"]);
    expect([...s.hand].sort()).toEqual(["brace", "headbutt"]);
  });
  it("better, what you get costs 1 less to play, and as much as ever to couple", () => {
    const s = scene({ cars: ["headbutt", "brace"], hand: ["all_change+"], energy: 1, flatcars: 4 }).play("all_change+");
    expect([s.energy, s.train, s.hand]).toEqual([0, [], ["headbutt", "brace"]]);
    expect(mayPlay(s, "headbutt")).toBe(true);
    expect(() => s.lay("headbutt", 1)).toThrow("refuses");
    expect(mayPlay(scene({ cars: ["headbutt"], hand: ["all_change"], energy: 1, flatcars: 4 }).play("all_change"), "headbutt")).toBe(false);
  });
  // Regression (2026-12-24): it stayed cheaper all turn, so Porter and Greener Grass drew each other for no energy without end.
  it("better, a card that was cheaper costs its whole price once it is played and drawn again", () => {
    const s = scene({ cars: ["headbutt"], hand: ["all_change+"], energy: 1, flatcars: 4 }).play("all_change+").play("headbutt");
    expect(s.energy).toBe(0);
    const drawn = edit(s.s, (es) => {
      const { piles } = es.enc;
      const uid = piles.discard.find((u) => nameOf(s.s, u) === "headbutt")!;
      piles.discard = piles.discard.filter((u) => u !== uid);
      piles.hand.push({ uid, paired: false });
    }, s.game);
    expect(mayPlay({ ...s, s: drawn }, "headbutt")).toBe(false);
  });
  // Regression (2026-12-24): no player that counts was ever offered it inside a turn, so none coupled over a loaded carriage.
  it("coupled, is weighed with the plays: a card over the first and the last loaded carriage", () => {
    const over = (cars: readonly Held[]): string[] => { const s = scene({ cars, hand: ["brace", "brace"], flatcars: 5 }); return playActionsOf(read(s.s, s.game)).flatMap((a) => (a.t === "mech" ? [a.payload.split("@")[1]!] : [])); };
    expect(over(["headbutt", "headbutt", "all_change", "headbutt"])).toEqual(["1", "4"]);
    expect(over(["headbutt", "headbutt"])).toEqual([]);
  });
  it("leaves the boxcars where they are, and a card coupled this turn stays laid", () => {
    const s = scene({ cars: ["brace"], hand: ["all_change", "headbutt", "armour_plate"], flatcars: 4 }).lay("armour_plate", 3).play("all_change");
    expect(s.train).toEqual(["headbutt"]);
    expect(s.end().train).toEqual(["headbutt", null, "armour_plate"]);
  });
  it("couples a Cinder as a dead carriage, and the cows of what leaves board the first card to couple", () => {
    const s = scene({ cars: ["brace", "brace"], cows: { 1: 2, 2: 1 }, hand: ["all_change", "cinder", "headbutt"], flatcars: 3 }).play("all_change");
    expect(s.train[1]).toBe("headbutt");
    expect(s.train[0]).toContain("cinder");
    expect(s.cows).toEqual([3, 0]);
  });
  it("coupled, a card may take a loaded carriage, and the old one costs 1 less to play, or nothing", () => {
    for (const [k, cost] of [["all_change", 1], ["all_change+", 0]] as const) {
      const s = scene({ cars: ["full_freight", k], hand: ["brace"], flatcars: 2 }).lay("brace", 1);
      expect(s.train).toEqual(["brace", k]);
      expect(mayPlay(s.change({ energy: cost }), "full_freight"), k).toBe(true);
      expect(cost === 0 || !mayPlay(s.change({ energy: cost - 1 }), "full_freight"), k).toBe(true);
    }
  });
  it("as the turn ends (Milk It), gives the train to the next hand", () => {
    const s = scene({ cars: ["headbutt", "brace"], hand: ["milk_it", "all_change"], flatcars: 4 }).play("milk_it").end({ lay: { 3: "all_change" } });
    expect(s.train).toEqual([null, null, "all_change"]);
    expect(s.hand).toEqual(expect.arrayContaining(["headbutt", "brace"]));
  });
});

describe("Carry On", () => {
  type Begins = { readonly cards: readonly Held[]; readonly fittings?: readonly FittingKey[]; readonly berth?: { readonly card: CardKey; readonly on: number }; readonly flatcars?: number };
  /** A fight as it stands before the first turn is hers, with these cards for a deck. */
  const begins = ({ cards, fittings = [], berth, flatcars }: Begins): GameState =>
    fightOf("second", cards.map((k) => k.replace("+", "") as CardKey), {
      game: still,
      fittings,
      run: (r, run) => {
        const own = Object.values(run.deck);
        cards.forEach((k, i) => void (k.endsWith("+") && Object.assign(own[i]!, { upgraded: true, tier: 1 })));
        const kept = berth === undefined ? undefined : own.find((c) => c.card === card(berth.card))!.uid;
        return { ...r, ...(flatcars === undefined ? {} : { flatcars }), ...(kept === undefined ? {} : { berths: { [`berth_${berth!.on}`]: kept as number } }) };
      },
    });
  const still = gameOfFoes({ own_0: idle() });
  const train = (s: GameState): (string | null)[] => {
    const { cars } = trainIn(s, still);
    return Array.from({ length: Math.max(0, ...Object.keys(cars).map(Number)) }, (_, i) => (cars[String(i + 1)] === undefined ? null : nameOf(s, cars[String(i + 1)]!)));
  };
  const inHand = (s: GameState): string[] => read(s, still).enc.piles.hand.map((h) => nameOf(s, h.uid));
  const of = (k: Held, n: number): Held[] => Array.from({ length: n }, () => k);

  const uid = { cinder: 1, brace: 2, self: 3 };

  it("starts each fight coupled, the top card of the draw pile ahead of it, and better the top two", () => {
    expect(train(begins({ cards: ["carry_on", ...of("headbutt", 7)] }))).toEqual(["headbutt", "carry_on"]);
    expect(train(begins({ cards: ["carry_on+", ...of("headbutt", 7)] }))).toEqual(["headbutt", "headbutt", "carry_on+"]);
  });
  it("they cost nothing, are not drawn, and activate in the first pass", () => {
    const s = begins({ cards: ["carry_on", ...of("headbutt", 7)] });
    const { enc } = read(s, still);
    expect([enc.player.energy, inHand(s)]).toEqual([3, of("headbutt", 5)]);
    expect([enc.player.block, enc.enemies[0]!.maxHp - enc.enemies[0]!.hp]).toEqual([2, 2]);
  });
  it("brings the same with it whatever stood on the train as the last fight was won", () => {
    const first = begins({ cards: ["carry_on", ...of("headbutt", 4), ...of("brace", 4)] });
    const won = (cars: number) => edit(first, (es, t) => {
      const at = Object.values(es.run.deck).filter((c) => (c.card as string).endsWith("brace")).slice(0, cars);
      t.cars = Object.fromEntries(at.map((c, i) => [String(i + 1), c.uid as number]));
    }, still);
    expect(train(nextFight(won(4), "second", still))).toEqual(train(nextFight(won(0), "second", still)));
  });
  it("two of them each bring a card of their own, and neither brings the other", () => {
    const s = begins({ cards: ["carry_on", "carry_on", ...of("headbutt", 7)], flatcars: 4 });
    expect(train(s)).toEqual(["headbutt", "carry_on", "headbutt", "carry_on"]);
  });
  it("on a train too short, it couples before what it brings, and one with no place is drawn like any card", () => {
    expect(train(begins({ cards: ["carry_on+", ...of("headbutt", 7)], flatcars: 2 }))).toEqual(["headbutt", "carry_on+"]);
    expect(train(begins({ cards: ["carry_on+", ...of("headbutt", 7)], flatcars: 1 }))).toEqual(["carry_on+"]);
    const s = begins({ cards: ["carry_on", "carry_on", "carry_on", ...of("headbutt", 2)], flatcars: 3 });
    expect(train(s).filter((k) => k === "carry_on")).toHaveLength(2);
    expect(inHand(s).sort()).toEqual(["carry_on", "headbutt"]);
  });
  it("leaves a Berth its carriage and its card, and couples on the free ones round it", () => {
    const s = begins({ cards: ["carry_on", "coal_shovel", ...of("headbutt", 7)], fittings: ["first_class_berth"], berth: { card: "coal_shovel", on: 1 } });
    expect(train(s)).toEqual(["coal_shovel", "headbutt", "carry_on"]);
    // Kept by the Berth itself, it stands where he put it and brings nothing.
    expect(train(begins({ cards: ["carry_on", ...of("headbutt", 7)], fittings: ["first_class_berth"], berth: { card: "carry_on", on: 2 } }))).toEqual([null, "carry_on"]);
  });
  it("couples ahead of the empty boxcars", () => {
    expect(train(begins({ cards: ["carry_on+", ...of("headbutt", 7)], fittings: ["long_siding"], flatcars: 2 }))).toEqual(["headbutt", "carry_on+", "boxcar", "boxcar"]);
  });
  it("brings whatever is on top, a card that can't be played or a Cinder, and it stands there as if laid", () => {
    const s = fightStart(pack, { caseId: "a1_heelers" as never, deck: ["carry_on", ...Array.from({ length: 7 }, () => EAR_TAG.id as string)].map((c) => ({ card: c as never, tier: 0 })), hp: 80, maxHp: 80, flatcars: 3, seed: 1 });
    const { cars } = trainIn(s, pack);
    expect(Object.values(cars).map((uid) => nameOf(s, uid))).toEqual([EAR_TAG.id, "carry_on"]);
    const f = { ...fakeFight(), turn: 1, draws: [uid.cinder, uid.brace, uid.self] };
    addCard(f, uid.cinder, "cinder");
    addCard(f, uid.brace, "brace");
    addCard(f, uid.self, "carry_on");
    f.bolted.push({ key: "card", rules: KINDS.carry_on.inDeck![0], card: uid.self });
    const ctx = fakeCtx(f, { flatcars: 4 });
    turnStarts(ctx);
    expect(ctx.s.cars).toEqual({ 1: uid.cinder, 2: uid.self });
  });
  it("coupled, the energy left is kept for the next turn, and it blocks 2; under Drag the energy alone, as it says", () => {
    const s = scene({ cars: ["carry_on"], energy: 2 }).end();
    expect([s.energy, s.block]).toEqual([5, 2]);
    const dragged = scene({ cars: ["carry_on"], energy: 2, drag: 1 });
    const { train } = (observe(dragged.game, dragged.s).screen as unknown as { readonly mech: { readonly train: TrainView } }).mech;
    expect(train.flatcars[0]!.chip).toBe("Sits out: Drag. This still works: You keep your energy between turns.");
    expect([dragged.end().energy, dragged.end().block]).toEqual([5, 0]);
    expect(scene({ cars: ["brace"], energy: 2 }).end().energy).toBe(3);
  });
  it("played, draws cards", () => {
    for (const [k, n] of [["carry_on", 3], ["carry_on+", 4]] as const) expect(scene({ hand: [k] }).play(k).hand).toHaveLength(n);
  });
});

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

describe("a foe with no hit of its own", () => {
  it("leaves once it stands alone, and the fight is won", () => {
    const fence = foe([[]], 60, { flees: true });
    const s = scene({ cars: ["headbutt"], foes: [idle(2), fence] }).end();
    expect(s.s.screen.screen).not.toBe("encounter");
    expect(s.health).toBeGreaterThan(0);
  });
  it("stands while another foe does", () => {
    const s = scene({ foes: [hits(1), foe([[]], 60, { flees: true })] }).end();
    expect(s.foes).toEqual([200, 60]);
  });
  it("is one in the game that hits nobody", () => {
    const flee = Object.values(pack.content.enemies).filter((e) => (e.mech?.["train" as never] as { flees?: true } | undefined)?.flees === true);
    expect(flee.map((e) => e.name).sort()).toEqual(["Mail Van", "The Fence"]);
    for (const e of flee) for (const a of e.pattern.actions) expect(a.effect.some((o) => o.op === "damage"), `${e.name}: ${a.name}`).toBe(false);
  });
});
