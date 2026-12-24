// The cards that move a card between the hand, the train and the next fight: Twice Cooked, All Change! and Carry On, and the
// foes that leave once they stand alone (mechanics/train/foes.ts `settleFoes`), without whom a fight could be left open to
// build a train for the next. Every turn here is held to what the page said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { legalAction, playActionsOf } from "../../../packages/core/src/index.ts";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import type { Held, Scene } from "./helpers/scene.ts";
import { bites, foe, hits, idle, scene } from "./helpers/scene.ts";
import { edit, nextFight, read, trainIn, trainRunOf } from "./helpers/train-fixture.ts";
import { game as pack } from "../content/index.ts";

const dealt = (s: Scene): number => s.foes.reduce((n, hp) => n + 200 - hp, 0);
/** Whether a play is one the engine takes with the energy there is. */
const mayPlay = (s: Scene, name: string): boolean => read(s.s, s.game).enc.piles.hand.some((h) => nameOf(s.s, h.uid) === name && (legalAction(s.game, s.s, `play:${h.uid}`) ?? legalAction(s.game, s.s, `play:${h.uid}:e${read(s.s, s.game).enc.enemies[0]?.uid}`)) !== null);
const nameOf = (s: GameState, uid: number): string => {
  const c = s.run.deck[uid as CardUid]!;
  return `${(c.card as string).split(".").at(-1)!}${c.tier > 0 ? "+" : ""}`;
};
/** The train as the next fight of the run starts, before anything in it is done. */
const nextTrain = (s: Scene, key: "second" | "last" = "second"): (string | null)[] => {
  const next = nextFight(s.s, key, s.game);
  const t = trainIn(next, s.game);
  return Array.from({ length: Math.max(0, ...Object.keys(t.cars).map(Number)) }, (_, i) => (t.cars[String(i + 1)] === undefined ? null : nameOf(next, t.cars[String(i + 1)]!)));
};

describe("Twice Cooked", () => {
  it("played, upgrades the back carriage, sets it alight and activates it: it does the better thing at once and until it burns up", () => {
    const s = scene({ cars: ["brace", "headbutt"], hand: ["twice_cooked"] }).play("twice_cooked");
    expect(s.train).toEqual(["brace", "headbutt+"]);
    expect(dealt(s)).toBe(3);
    const plain = scene({ cars: ["brace", "headbutt+"], alight: { 2: 2 } });
    expect(dealt(s.end())).toBe(3 + dealt(plain.end()));
    expect(s.end().end().train).toEqual(["brace"]);
  });
  it("better, does it to the two at the back", () => {
    const s = scene({ cars: ["brace", "brace", "headbutt"], hand: ["twice_cooked+"] }).play("twice_cooked+");
    expect(s.train).toEqual(["brace", "brace+", "headbutt+"]);
    expect([dealt(s), read(s.s, s.game).enc.player.block]).toEqual([3, 3]);
    expect(Object.keys(trainIn(s.s, s.game).alight)).toHaveLength(2);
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
  const weak = [idle(3)];
  it("played, the front carriage activates and starts the next fight coupled", () => {
    for (const [k, stays] of [["carry_on", ["headbutt"]], ["carry_on+", ["headbutt", "armour_plate"]]] as const) {
      const s = scene({ cars: ["headbutt", "armour_plate", "brace"], hand: [k], foes: [idle(4)] }).play(k);
      expect(s.foes).toEqual([2]);
      expect(nextTrain(s.end())).toEqual(stays);
    }
  });
  it("keeps the promise of a card whose carriage is gone by then", () => {
    // It burns up as the turn ends, and the carriage behind it wins the fight in the pass after.
    const s = scene({ cars: ["armour_plate", "headbutt"], alight: { 1: 1 }, hand: ["carry_on"], foes: [idle(4)] }).play("carry_on").end();
    expect(nextTrain(s.foes[0] === 0 ? s : s.end())).toEqual(["armour_plate"]);
  });
  it("coupled, it and the one ahead stay, and better every one ahead: none that is alight", () => {
    for (const [k, stays] of [["carry_on", [null, "headbutt", null]], ["carry_on+", ["brace", "headbutt", null]]] as const) {
      const s = scene({ cars: ["brace", "headbutt", k, "headbutt"], foes: weak }).end();
      expect(s.foes).toEqual([0]);
      expect(nextTrain(s)).toEqual([...stays.slice(0, 2), k]);
    }
    const s = scene({ cars: ["headbutt", "carry_on"], alight: { 1: 2 }, foes: weak }).end();
    expect(nextTrain(s)).toEqual([null, "carry_on"]);
  });
  it("they activate in the first pass, are not drawn, and stay again only if they stand by Carry On again", () => {
    const s = scene({ cars: ["headbutt", "carry_on"], foes: [idle(2)] }).end();
    const next = nextFight(s.s, "second", s.game);
    const { enc } = read(next, s.game);
    const on = Object.values(trainIn(next, s.game).cars);
    expect(on).toHaveLength(2);
    expect([...enc.piles.hand.map((h) => h.uid as number), ...enc.piles.window, ...enc.piles.unseen, ...enc.piles.discard].filter((uid) => on.includes(uid as number))).toEqual([]);
    expect(trainIn(next, s.game).turn.acted[String(on[0])]).toBe(1);
    expect(trainRunOf(s.s).carried).toHaveLength(2);
  });
  it("keeps no Cinder: the one ahead is the next card of your own", () => {
    const s = scene({ cars: ["headbutt", "brace"], hand: ["cinder", "carry_on"], foes: [idle(2)], flatcars: 4 }).end({ lay: { 3: "cinder", 4: "carry_on" } });
    expect(nextTrain(s)).toEqual(["brace", "carry_on"]);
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
