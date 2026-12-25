// The hand as this client lays it (the shell's ui/hand/lay.ts, by layout.tsx `handSpots`): a hand of the largest size the
// game can hold (its content's `economy.handCap`) stands inside the hand's row at every size of the grid, and a card
// with a name's room in sight keeps its name (asks T7-fan-names, T7-names-width). A slot a played card left draws
// nothing (ask T7-hand-wells). The client template's hand test, on this client's fight page (fight.tsx), drawn
// from fights the pack deals through an engine of the test's own over core's `observe` (not engine.tsx). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/hand.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { firstFight } from "../facts.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, observe, playerView, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { CINDER } from "../../content/keys.ts";
import { ASH_TUNING } from "../../mechanics/ash/tuning.ts";
import { cinderWords } from "../../mechanics/train/words.ts";
import type { AshState, TrainState } from "../../mechanics/types.ts";
import { ASH } from "../../mechanics/types.ts";
import { art, aspectOf, stage } from "../art.tsx";
import { Fight } from "../fight.tsx";
import { deckGives, givesOf, layPrice, only } from "../gives.ts";
import { glyphs } from "../glyphs.tsx";
import { handSpots, trainLayout } from "../layout.tsx";
import { NO_RIDING } from "../rail/parts.ts";
import type { AshView, LtObs, LtState, LtView, Model, Shape, TrainView } from "../shape.tsx";
import { faceOf, pageObs } from "../shape.tsx";
import { cardSides } from "../sides.ts";
import { skins } from "../skin.tsx";
import { hangs, subjectOf } from "../subjects.ts";
import { viewAt } from "../table.tsx";
import { standsIn } from "../ticket.tsx";
import { PAN_LINE, PAN_TIPS } from "../words.tsx";
import type { El } from "./elements.ts";
import { elements } from "./elements.ts";
import { drawnAt, esc, frameOf } from "./page-at.tsx";

const trainOf = (g: GameState): TrainState | null => (g.screen.screen === "encounter" ? ((g.screen.enc.mech as Record<string, unknown>)["train"] as TrainState) : null);

const ashOf = (g: GameState): AshState | null => (g.screen.screen === "encounter" ? ((g.screen.enc.mech as Record<string, unknown>)[ASH] as AshState) : null);

/** The page's observation of a state: the pack's, its plays and ends of the turn, nothing laid. */
function look(s: LtState): LtObs {
  const o = observe(game, s.inner);
  const legal = o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: { t: "inner" as const, action: l.action } }));
  if (o.screen.view !== "encounter") return { inner: o, lays: [], seam: [], fight: null, legal };
  const mech = o.screen.mech as Record<string, unknown>;
  return { inner: o, lays: [], seam: [], legal, fight: { train: mech["train"] as TrainView, ash: (mech["ash"] ?? null) as AshView | null, energy: o.screen.energy, highballCost: 0, end: null, highball: null, wide: null, pulls: { highball: { energy: 0, cinders: 0, why: null, would: null }, wide: { energy: 0, cinders: 0, why: null, would: null } }, makes: { passes: 1, alight: 2, turns: 1 }, unreached: {}, coming: {}, fewerCinders: 0, aim: null, foes: {} } };
}

function present(s: LtState): LtView {
  const t = trainOf(s.inner);
  return { inner: playerView(s.inner), cars: { ...(t?.cars ?? {}) } as Record<string, number>, boarders: { ...(t?.boarders ?? {}) } as Record<string, number>, lays: [], pan: ashOf(s.inner)?.pan ?? 0, riding: t === null ? NO_RIDING : { alight: t.alight, cows: t.cows, cab: t.cab }, thrown: null, burst: null, bets: [], beside: null, behind: null, moon: null };
}

const client = {
  id: "last-train",
  ns: "yard.last-train",
  words: { title: "Last Train", hook: null, drawers: { deck: "Deck" }, keywords: {} },
  engine: { schema: 1, contentHash: () => "fixture", variants: [], variantOf: () => null, observe: look, legal: (o: LtObs) => o.legal, present, fold: (v: LtView) => v, differ: () => null, name: (_o: LtObs, k: string) => k, profiles: { fresh: {}, parse: () => ({}) } },
  skin: skins,
  art,
  glyphs,
  slice: {
    init: () => ({ aim: null, rest: null, seamAt: 0 }),
    model: (i: { obs: LtObs | null; shown: LtObs | null; view: LtView | null; legal: Model["legal"]; shell: Model["shell"] }): Model => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: null, rest: null, seamAt: 0, shell: i.shell }),
    update: (l: object) => l,
  },
  stage,
  views: {},
} as unknown as GameClient<Shape>;

/** The fight's markup for a state at a box, as the store presents it at rest. */
function drawn(s: GameState, box: DesignBox): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: s, seam: [] });
  store.settleNow();
  const model = store.getSnapshot().model as Model;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model, send: sendOf(store) })));
}

/** A fight's state with a hand of `n` cards: copies of the deck's cards where it holds fewer (the template's `withHand`). */
function withHand(s: GameState, n: number): GameState {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const deck = out.run.deck as unknown as Record<number, { readonly uid: number }>;
  const all = Object.values(deck);
  const top = Math.max(...all.map((c) => c.uid));
  for (let i = 1; all.length + i <= n; i++) deck[top + i] = { ...all[i % all.length]!, uid: top + i };
  const piles = out.screen.enc.piles;
  piles.hand = Object.values(deck)
    .slice(0, n)
    .map((c) => ({ uid: c.uid as never, paired: false }));
  piles.unseen = [];
  piles.window = [];
  piles.discard = [];
  return out;
}

const fight = firstFight(game, newRun(game, { seed: seed(7), difficulty: "regular" }));
if (fight.screen.screen !== "encounter") throw new Error("no fight");

const box = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};

describe("a hand of the most cards the game holds", () => {
  it("stands inside its row at every size of the grid, between the counters and END TURN", () => {
    const most = game.content.economy.handCap;
    for (const [w, h] of SIZE_GRID) {
      const l = trainLayout(box(w, h), { flatcars: 3, cars: {}, foes: [] }, aspectOf);
      const at = `${most} cards at ${w}x${h}`;
      for (const s of handSpots(most, l.hand.w)) {
        expect(s.x, at).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w, at).toBeLessThanOrEqual(l.hand.w + 0.5);
      }
      expect(l.hand.x, at).toBeGreaterThanOrEqual(l.counters.x + l.counters.w);
      expect(l.hand.x + l.hand.w, at).toBeLessThanOrEqual(l.endColumn.x + 0.5);
    }
  });

  it("names every card with a name's room in sight, and leaves the names of a tight fan to the look", () => {
    const named = (n: number): number => (drawn(withHand(fight, n), box(1024, 768)).match(/data-card-name="true"/g) ?? []).length;
    expect(named(8)).toBe(8);
    expect(named(15)).toBe(1);
  });

});

// The owner, 2026-12-23: "an icon with numbers is all you need." Regression (a stranger's first run, 2026-12-23): "Each card
// has two texts, so a hand is ten small paragraphs under a slit of picture."
describe("a card in a desk's hand", () => {
  const TEN = ["headbutt", "hot_box", "rivet_gun", "clinkers_rake", "ear_tag", "cinder", "buffalo_gun", "pressure_valve", "baggage_car", "return_ticket"];
  /** The game's own page of a fight with the first `n` of them in the hand: each ticket's words as they are seen and as a reader hears them, and the card's. */
  const handOf = (n: number) => {
    const d = drawnAt("fight-2", { w: 1728, h: 934 }, "desk", "mouse", (store) => {
      const s = structuredClone(frameOf("fight-2").save) as unknown as { inner: GameState };
      if (s.inner.screen.screen !== "encounter") throw new Error("fight-2 is no fight");
      const deck = s.inner.run.deck as unknown as Record<number, { uid: number; card: string }>;
      const like = Object.values(deck)[0]!;
      const top = Math.max(...Object.values(deck).map((c) => c.uid));
      s.inner.screen.enc.piles.hand = TEN.slice(0, n).map((card, i) => {
        deck[top + 1 + i] = { ...like, uid: top + 1 + i, card };
        return { uid: (top + 1 + i) as never, paired: false };
      });
      store.loadFixture(s as unknown as LtState);
      store.settleNow();
    });
    const obs = pageObs(d.model)!.inner;
    if (obs.screen.view !== "encounter") throw new Error("no fight");
    const all = elements(d.markup);
    const inside = (e: El, of: El): boolean => e === of || (e.parent !== null && inside(e.parent, of));
    return obs.screen.hand.map((card) => {
      const ticket = all.find((e) => "data-ticket" in e.attrs && inside(e, all.find((x) => x.attrs["data-hand-card"] === String(card.uid))!))!;
      const heard = all.filter((e) => e.attrs["class"] === "sr-only" && inside(e, ticket)).map((e) => e.text).join(" ");
      return { card, heard, seen: ticket.text.replace(heard, ""), signs: all.filter((e) => "data-card-marks" in e.attrs && inside(e, ticket)).map((e) => e.text) };
    });
  };

  it("shows its cost, its name and its signs, and no sentence, however few there are, and is read aloud whole", () => {
    for (const n of [5, 8, 10]) {
      const hand = handOf(n);
      expect(hand).toHaveLength(n);
      for (const { card, seen, heard, signs } of hand) {
        // What coupling costs, where that is another number, stands before the carriage's signs. A card that is only ever
        // coupled for nothing (the Ear Tag, a Cinder) has no such half: the gauge says its price as it is held.
        const [play = "", couple = ""] = signs, asks = cardSides(card.text) === null ? "" : (layPrice(card.text) ?? "");
        expect(seen, `${card.name} of ${n}`).toBe(`${card.cost ?? ""}${esc(card.name)}${play}${asks}${couple}`);
        expect(heard, `${card.name} of ${n}`).toContain(esc(card.text));
      }
      expect(hand[0]!.signs, `Headbutt of ${n}`).toEqual(["6", "2"]);
    }
  });

  it("has its whole words as it is raised", () => {
    const store = drawnAt("fight-2", { w: 1728, h: 934 }, "desk").store;
    const words = viewAt(game.content.cards["rivet_gun" as never]!, 0);
    const face = { ...faceOf(words), uid: -1 };
    const up = elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box(1728, 934) }, createElement(Card, { face, w: 224, h: 306, zone: "peek", playable: true })))));
    const said = up.find((e) => e.attrs["data-words"] === "rules")!.text;
    for (const part of cardSides(face.text)!) expect(said).toContain(esc(part.text.trim()));
    expect(up.some((e) => "data-card-marks" in e.attrs)).toBe(false);
  });
});

describe("a slot a played card left", () => {
  it("draws nothing, the cards left keeping their places", () => {
    const o = observe(game, fight);
    const play = o.legal.find((l) => l.action.t === "play");
    if (play === undefined) throw new Error("no play on the first turn");
    const r = step(game, fight, play.action);
    if (!r.ok) throw new Error("the play was refused");
    const m = drawn(r.state, box(1440, 900));
    expect(m).not.toContain("data-slot=");
    expect(m).toContain('data-card-zone="hand"');
  });
});

describe("the ash pan's explanation", () => {
  // Regression (a stranger's look, 2026-12-24): the pan hung aslant, and its explanation was the level one's.
  it("says why it hangs aslant, for as long as it does", () => {
    const pan = (n: number, drawPile: "full" | "empty") => {
      const s = drawPile === "full" ? structuredClone(fight) : withHand(fight, 5);
      ashOf(s)!.pan = n;
      const of = elements(drawn(s, box(1440, 900)));
      return { aslant: Number(of.find((e) => "data-ash-pan" in e.attrs)!.attrs["data-lean"]) !== 0, says: of.find((e) => e.attrs["data-tip"] === "Ash pan")!.attrs["data-tip-line"]!.split("\n") };
    };
    expect(pan(3, "full")).toEqual({ aslant: false, says: [PAN_LINE] });
    expect(pan(3, "empty")).toEqual({ aslant: true, says: [PAN_LINE, PAN_TIPS] });
    expect(pan(0, "empty")).toEqual({ aslant: false, says: [PAN_LINE] });
  });
});

// Every hand shows each card by its name and signs (ticket.tsx, phone/band.tsx).
describe("the signs on a card in the hand", () => {
  const playable = Object.values(game.content.cards).filter((d) => d.type !== "junk");
  const words = (id: string, tier = 0): string => viewAt(playable.find((d) => String(d.id) === id)!, tier).text;
  /** Both halves: what coupling costs where it stands there, each sign and its number, in brackets where it waits, and "+" where the corner is folded. */
  const gives = (id: string, tier = 0): string =>
    givesOf(words(id, tier)).map(({ signs, more, price }) => [...(price === undefined ? [] : [`for ${price}`]), ...signs.map((s) => [s.glyph, s.text, s.of].filter((x) => x !== undefined && x !== "").join(" ")).map((x, i) => (signs[i]!.waits === true ? `(${x})` : x)), ...(more ? ["+"] : [])].join(", ")).join(" / ");

  // Regression (the merge with the shell's hand, 2026-12-22): what a card gives "Couple for 1:" was left out, five shots
  // were marked as one, and the burn a card gives its own driver as a hit it deals.
  it("say what its words give, played and coupled", () => {
    expect(gives("headbutt")).toBe("hit 6 / hit 2");
    expect(gives("buckshot")).toBe("hit 2×5 / hit 1×3");
    expect(gives("cow_tipping")).toBe("hit = guard / hit =½ guard");
    expect(gives("cow_pie")).toBe("hit 3, shaken 1 / for 1, guard, +");
    expect(gives("runaway_boiler")).toBe("heat ×2, + / ");
    expect(gives("open_her_up")).toBe("highball / fire, +");
    expect(gives("condenser", 1)).toBe("heat, + / for 1, heat, +");
  });

  // Regressions: (a player's run, 2026-12-23) in a hand of ten Emergency Brake was "14 Block" and no more: no pass next
  // turn, and the carriage behind that sits out, were neither told nor hinted at; so with Crankshaft's doubling.
  it("leave the corner of a half folded over that says more than they do, and only of such a one", () => {
    expect(gives("emergency_brake")).toBe("guard 14, + / guard 6, +");
    expect(gives("crankshaft")).toBe("hit 4, + / hit 2, +");
    expect(gives("cowcatcher", 1)).toBe("guard 11 / guard 5, +");
    expect(gives("kerosene")).toBe("light 2, + / for 1, light 1, +");
  });

  // Regression (a stranger's look, 2026-12-23): nineteen cards of cost 0 take 1 energy to couple, and only a fold hinted at it.
  it("have what coupling costs beside them where it is not the card's own cost", () => {
    expect(gives("semaphore")).toBe("exposed 2 / for 1, exposed 1");
    expect(gives("headbutt")).not.toContain("for");
    const [, stub] = givesOf(words("high_steaks"));
    expect(only(stub, 1)).toMatchObject({ price: "1", more: true });
    expect(layPrice("Play for 0, or couple for 1: Double your Heat.")).toBe("1");
    expect(layPrice(words("headbutt"))).toBeUndefined();
    // One that came back to the hand and lays for nothing (Knuckle Coupler); and a Cinder, whose lay the gauge said nothing of.
    expect([layPrice("Play: Deal 6 damage. Couple for 0: Deal 2 damage."), layPrice(cinderWords()), layPrice(cinderWords(undefined, undefined, 1, null, 0))]).toEqual(["0", "1", "0"]);
  });

  // Regression (a stranger's look at a hand of ten, 2026-12-23): Graze said "10 Block" for what comes with every third card.
  it("have a number that waits for something apart from one that is given", () => {
    expect(gives("graze")).toBe("guard 7, + / (guard 10)");
    expect(gives("powder_car")).toBe("hit 6, + / (hit 18)");
    expect(gives("clinkers_rake")).toBe("(hit 9), (draw 1) / for 1, (hit 7), (heat 3)");
    expect(gives("hot_box")).toBe("heat 2, guard 6 / heat 2, (guard 2)");
    expect(gives("insurance_job")).toBe("(energy 2), (draw 2) / (energy 1), (draw 1)");
  });

  // Regression (a stranger's look at a phone, 2026-12-24): a Cinder was a name alone among cards that each have a sign and its number.
  it("say what a Cinder costs if it is held, and what it deals where it can be played", () => {
    expect(givesOf(viewAt(game.content.cards[CINDER]!, 0).text)[0]).toEqual({ signs: [{ glyph: "health", text: `−${ASH_TUNING.burn}`, waits: true }], more: false });
    expect(givesOf(cinderWords(undefined, undefined, 1, 4))[0]).toEqual({ signs: [{ glyph: "hit", text: "4" }], more: true });
  });

  /** The PLAY half of each card of a hand as the page draws it at rest, on a desk or a phone: as `gives`, without the fold. */
  const atRest = (form: "desk" | "phone", ids: readonly string[], change: (t: TrainState, g: GameState) => void): readonly string[] => {
    const d = drawnAt("fight-2", form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form, form === "desk" ? "mouse" : "touch", (store) => {
      const s = structuredClone(frameOf("fight-2").save) as unknown as { inner: GameState };
      if (s.inner.screen.screen !== "encounter") throw new Error("fight-2 is no fight");
      const deck = s.inner.run.deck as unknown as Record<number, { uid: number; card: string }>;
      const like = Object.values(deck)[0]!;
      const top = Math.max(...Object.values(deck).map((c) => c.uid));
      s.inner.screen.enc.piles.hand = ids.map((card, i) => {
        deck[top + 1 + i] = { ...like, uid: top + 1 + i, card };
        return { uid: (top + 1 + i) as never, paired: false };
      });
      change(trainOf(s.inner)!, s.inner);
      store.loadFixture(s as unknown as LtState);
      store.settleNow();
    });
    const all = elements(d.markup);
    const inside = (e: El, of: El): boolean => e === of || (e.parent !== null && inside(e.parent, of));
    return all.filter((e) => "data-ticket" in e.attrs && all.some((x) => "data-hand-card" in x.attrs && inside(e, x))).map((ticket) =>
      all.find((e) => "data-card-marks" in e.attrs && inside(e, ticket))!.kids.map((sign) => {
        const says = [...all.filter((e) => e.attrs["data-glyph"] !== undefined && inside(e, sign)).map((e) => e.attrs["data-glyph"]), sign.text].join(" ");
        return sign.attrs["data-waits"] === undefined ? says : `(${says})`;
      }).join(", "));
  };

  // Regression (a stranger's look, 2026-12-24): with two cards coupled a Rivet Gun said 5 and dealt 15, and a Steam Whistle with
  // no Heat stood at 2 turns of Rattle and 2 cards, in dashes, and gave 1 turn of Rattle.
  it("say what a card would do played now", () => {
    for (const form of ["desk", "phone"] as const) {
      const hand = ["rivet_gun", "steam_whistle", "headbutt"];
      expect(atRest(form, hand, (t) => { t.heat = 0; }), form).toEqual(["hit 5", form === "desk" ? "shaken 1, (draw 2)" : expect.stringMatching(/^shaken 1/), "hit 6"]);
      expect(atRest(form, hand, (t, g) => { t.heat = 3; Object.assign(t.turn, { laid: Object.keys(g.run.deck).slice(0, 2).map(Number) }); }), form).toEqual(["hit 5×3", form === "desk" ? "shaken 2, draw 2" : expect.stringMatching(/^shaken 2/), "hit 6"]);
    }
  });

  it("add no sign as they follow the turn, and leave to the fold what a number comes from", () => {
    const now = (id: string, ...does: Parameters<typeof givesOf>[1] & object) => givesOf(words(id), does)[0];
    expect(now("rivet_gun", { do: "hit", ns: [5] })).toEqual(givesOf(words("rivet_gun"))[0]);
    expect(now("firebox_blast", { do: "hit", ns: [15] })).toEqual({ signs: [{ glyph: "hit", text: "15" }], more: true });
    expect(now("firebox_blast")).toEqual({ signs: [{ glyph: "hit", text: "5", waits: true }], more: false });
    expect(now("wrecking_crane", { do: "hit", ns: [6, 12] })).toEqual({ signs: [{ glyph: "hit", text: "18" }], more: true });
    expect(now("cow_tipping", { do: "hit", ns: [8] })).toEqual({ signs: [{ glyph: "hit", text: "8" }], more: true });
    expect(now("clinkers_rake", { do: "hit", ns: [3] })).toEqual({ signs: [{ glyph: "hit", text: "3" }, { glyph: "draw", text: "1", waits: true }], more: false });
    for (const d of playable) {
      const half = givesOf(words(String(d.id)))[0];
      const then = now(String(d.id), { do: "hit", ns: [7, 7] }, { do: "draw", ns: [9] }, { do: "block", ns: [31] });
      expect(then.signs.map((x) => x.glyph), d.name).toEqual(half.signs.map((x) => x.glyph));
      expect(then.more && then.signs.some((x) => x.waits), d.name).toBe(false);
    }
  });

  // Two marks that both say "there is more" made the fold stand on nine halves of ten, where it said nothing.
  it("have the dashes or the fold, never both", () => {
    const all = playable.flatMap((d) => [0, 1].flatMap((tier) => givesOf(words(String(d.id), tier)).flatMap((half) => [half, only(half, 1), only(half, 0)].map((g) => ({ at: `${d.name}, ${tier}`, g })))));
    expect(all.filter(({ g }) => g.more && g.signs.some((s) => s.waits)).map(({ at }) => at)).toEqual([]);
    expect(only(givesOf(words("hot_box"))[1], 1)).toEqual({ signs: [{ glyph: "heat", text: "2" }], more: true });
  });

  // Regression (a stranger's look at every card, 2026-12-23): Hay Wagon, a cow for each of two carriages, was "1 cow", and
  // so was Nobody Left Behind, a cow for every one.
  it("count what comes to several carriages", () => {
    expect(gives("hay_wagon")).toBe("cows 2, + / (guard 2)");
    expect(gives("hay_wagon", 1)).toBe("cows 3, + / (guard 4)");
    expect(gives("nobody_left_behind")).toBe("(cows 1) / hit 2, +");
  });

  // Regression (a stranger's look, 2026-12-24): the better Twice Cooked, which sets one carriage more alight, had a flame
  // with no number beside the plain one's.
  it("tell a card from its better one, where what the better one gives more of is what a sign counts", () => {
    for (const id of ["carry_on", "twice_cooked"]) expect(gives(id, 1), id).not.toBe(gives(id));
  });

  it("say what a card does by being in the deck apart from both its sides, and of no other card", () => {
    const deck = (id: string, tier = 0): string => deckGives(words(id, tier)).map((s) => `${s.glyph} ${s.text}`).join(", ");
    expect(["train_robbery", "carry_on"].map((id) => [deck(id), deck(id, 1)])).toEqual([["gold +1", "gold +2"], ["couple 2", "couple 3"]]);
    expect([gives("train_robbery"), gives("train_robbery", 1)]).toEqual(["hit 11 / hit 4", "hit 15 / hit 6"]);
    expect(playable.filter((d) => deck(String(d.id)) !== "").map((d) => String(d.id)).sort()).toEqual(["carry_on", "train_robbery"]);
  });

  // Regression (the same look): one little wagon stood for free laying, doubled Heat, foes drawn to a carriage, one let go
  // and one that copies; and Copycow, which puts a copy in the hand, was a card drawn.
  it("have one meaning each", () => {
    const wearing = (glyph: string): readonly string[] => playable.filter((d) => givesOf(words(String(d.id))).some((g) => g.signs.some((s) => s.glyph === glyph))).map((d) => String(d.id)).sort();
    expect(wearing("flatcar")).toEqual(["axle_grease"]);
    expect(wearing("hand")).toEqual(["all_change", "copycow", "cut_loose", "return_ticket", "twice_cooked"]);
    expect(gives("copycow")).toBe("hand 1, + / +");
    expect(gives("fire_drill")).toBe("guard 8, + / +");
    expect([gives("milk_it"), gives("milk_it", 1)]).toEqual(["play-line 1, + / for 1, couple play-line, +", "play-line 2, + / for 0, couple play-line, +"]);
    expect(gives("go_down_swinging")).toBe("play-line ×2, + / (play-line)");
    expect(gives("moove_over")).toBe("guard 7, move, + / move, +");
    expect([gives("twice_cooked"), gives("twice_cooked", 1)]).toEqual(["upgrade 2, light 2, + / (hand 1)", "upgrade 3, light 3, + / (hand 1)"]);
    expect(gives("all_change")).toBe("change / hand 1, +");
    expect([gives("dead_ringers"), gives("dead_ringers", 1)]).toEqual(["couple 2, + / cinder fire, +", "couple 3, + / cinder fire, +"]);
    expect([gives("look_no_hooves"), gives("look_no_hooves", 1)]).toEqual(["no-hand, passes 4, + / no-hand, passes 3, +", "no-hand, passes 6, + / no-hand, passes 4, +"]);
    expect([gives("carry_on"), gives("carry_on", 1)]).toEqual(["draw 3 / guard 2, +", "draw 4 / guard 2, +"]);
    const undrawn = playable.filter((d) => !/draw/i.test(words(String(d.id)))).map((d) => String(d.id));
    expect(wearing("draw").filter((id) => undrawn.includes(id))).toEqual([]);
  });

  // Regression (every card looked at in signs, 2026-12-23): Cowlossus's carriage was "30 hit", the damage it takes itself;
  // Hay Wagon's gave a cow and Barn Dance's play did, where a cow is what they ask for; Cut Loose, which uncouples, coupled.
  it("say nothing their words don't", () => {
    expect(gives("cowlossus")).toBe("(hit 1) / +");
    expect(gives("barn_dance")).toBe("fire, + / (cows 1)");
    expect(gives("cut_loose")).toBe("hand 1, (energy 1) / for 1, hand 1, +");
    const names: Readonly<Record<string, RegExp>> = { passes: /activates \w+ times/, "no-hand": /draw no hand|draw a hand only/, hire: /joins your train/, hit: /damage|\d back/, guard: /Block|hit/, heat: /Heat/, draw: /draw/i, hand: /to your hand|in your hand|comes back|get back/, energy: /energy/, cows: /cow/i, fire: /activate/i, highball: /Highball/, exposed: /Flag/, shaken: /Rattle/, light: /alight/i, couple: /couple/i, flatcar: /you couple/, upgrade: /upgraded?/i, "play-line": /Play lines?/, move: /move/, change: /change places/, label: /next fight/, cinder: /dead carriage/ };
    const counts: Readonly<Record<string, RegExp>> = { "1": /\b(?:1|a|an|each|first|next|this|the carriage|back carriage)\b/, "2": /\b(?:2|two|twice|either side|this carriage and the one ahead)\b/, "3": /\b(?:3|three)\b/, "4": /\b(?:4|four)\b/, "6": /\b(?:6|six)\b/ };
    const faults = playable.flatMap((d) =>
      [0, 1].flatMap((tier) =>
        givesOf(words(String(d.id), tier)).flatMap(({ signs }, half) => {
          const said = cardSides(words(String(d.id), tier))![half]?.text ?? "";
          return signs.filter((s) => !names[s.glyph!]!.test(said) || (/^\d+$/.test(s.text ?? "") && !(counts[s.text!] ?? new RegExp(`\\b${s.text}\\b`)).test(said))).map((s) => `${d.name}, ${tier}: ${s.glyph} ${s.text ?? ""}: ${said}`);
        }),
      ),
    );
    expect(faults).toEqual([]);
  });

  it("or a folded corner, are on every half of every card", () => {
    const bare = playable.flatMap((d) => [0, 1].flatMap((tier) => givesOf(words(String(d.id), tier)).slice(0, cardSides(words(String(d.id), tier))!.length).filter((g) => g.signs.length === 0 && !g.more).map(() => `${d.name}, ${tier}`)));
    expect(bare).toEqual([]);
  });

  // The owner, 2026-12-23, of a hand's cards: "Words stand there whole or not at all: never three dots."
  it("stand whole in the room there is, or are left out to the fold", () => {
    const [brake] = givesOf(words("emergency_brake"));
    const both = { signs: [{ glyph: "energy", text: "2" }, { glyph: "draw", text: "1" }], more: false } as const;
    expect(standsIn(both, 120, 25)).toEqual(both);
    expect(standsIn(both, 60, 25)).toEqual({ signs: both.signs.slice(0, 1), more: true });
    expect(standsIn(brake, 20, 25)).toEqual({ signs: [], more: true });
    // Regression (a stranger's look at a phone, 2026-12-23): Cow Tipping said "damage =" there, and not what it equals.
    const [tips] = givesOf(words("cow_tipping"));
    expect(standsIn(tips, 20, 14)).toEqual({ signs: [], more: true });
  });
});

// Regression (a stranger's look, 2026-12-24): under the name of a card with six lines of words, Wrecking Crane showed the
// top of a wagon and no hook, and Emergency Brake a cow's brow and no wheel.
describe("a painting under a card's name, where the words leave it a low strip", () => {
  it("shows what tells it, whole, as it is said to lie there, and in a window with room for its subject that", () => {
    /** The part of a painting seen under the name, in shares of its height. */
    const seen = (id: string, h: number): readonly [number, number] => {
      const s = subjectOf(id)!, from = 33.5, r = hangs(s, 236.6, h, { from, to: h }, 215);
      return [(from - r.y) / r.h, (h - r.y) / r.h];
    };
    // The hook, the arm and the most of the wagon; both hooves on the rim of the wheel, and the hole between its spokes.
    for (const [id, top, foot] of [["wrecking_crane", 0.22, 0.46], ["emergency_brake", 0.34, 0.57]] as const) {
      const [from, to] = seen(id, 61.2), [, y, half] = subjectOf(id)!;
      expect(from, id).toBeLessThanOrEqual(top);
      expect(to, id).toBeGreaterThanOrEqual(foot);
      const [first, last] = seen(id, 113);
      expect(first, id).toBeLessThanOrEqual(Math.max(0, y - half) + 0.001);
      expect(last, id).toBeGreaterThanOrEqual(y + half - 0.001);
    }
  });
});
