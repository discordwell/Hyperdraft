// The things' own rules as the fight's page draws them (signs.tsx; 2026-12-22): each sign stands where it happens, drawn
// from the fight itself, and what a card held would make is what the play then makes. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/signs.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameShape, Log } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { heldTo, saysIn } from "../../../../packages/shell/node/sweep.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CaseId, EnemyView, EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import { foldEvents, observe, playerEvents, playerView, statusTableOf } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { act, cageIn, edit, frighten, putIn, read } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { BEARS_LET_OUT, MOTH_SLIPS, foeFight, keyBy, lineOf, plain, playIn, press, viewOf } from "../../test/helpers/foe-fight.ts";
import { game as pack } from "../../content/index.ts";
import { thingId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { keyOf } from "../../mechanics/cage/foes/index.ts";
import { BREATH_FROM } from "../../mechanics/cage/foes/scp_939.ts";
import { FIELD_BLOCK } from "../../mechanics/cage/room-words.ts";
import { BOSSES_LATER } from "../acts.ts";
import { cues } from "../beats.tsx";
import client from "../index.tsx";
import { turnOf } from "../turn.tsx";
import { OVER_IT, landsOn } from "../signs.tsx";
import { DareChips, costTip, frightLine, signMarks } from "../cage.tsx";
import { cardNumbers, faceOf, forThisFight, hoverSays, intentOf, presentedHand, signAfter } from "../table.tsx";
import { boothNumbers, palesIn, shutOn } from "../fight.tsx";
import { viewsOf } from "../views.tsx";
import type { BeastEvent, BeastObs, EndOffer, Shape } from "../shape.tsx";
import { SIGN_GLYPH, ZONE, barsDrawn, lostBy, rodsOf, thingFigure } from "../shape.tsx";
import { makeCast } from "../skin/cast.ts";
import { unstanced } from "../skin/foe-acts.ts";
import { CAST_AIR } from "../skin/reach.ts";
import type { CardNumber } from "../table.tsx";
import { sceneOf } from "../table.tsx";
import { behindOf } from "./rods-behind.ts";

function storeOf(f: FoeFight, clock = new ManualClock()): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  return store;
}

/** A fight of the pack's own as the helpers take one. */
const asFight = (s: FoeFight["s"]): FoeFight => ({ game: pack, s, things: read(s, pack).enc.enemies.map((e) => e.uid as number), hand: read(s, pack).enc.piles.hand.map((h) => h.uid) });

/** The fight's page, with a card of the hand held (its place in it as it was given) or none. */
function page(f: FoeFight, held: number | null = null, w = 1728, h = 934): string {
  const store = storeOf(f);
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
  return drawnOf(store, w, h);
}

/** The cards that fly as an act is replayed. */
function cardFlights(f: FoeFight, key: string) {
  const store = storeOf(f);
  const before = store.getSnapshot().model!.obs!;
  const r = act(f.s, key, f.game);
  const [o, after] = [observe(f.game, f.s), observe(f.game, r.state)];
  const fold = (v: ReturnType<typeof playerView>, e: BeastEvent) => foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], statusTableOf(f.game));
  const shown = playerEvents(r.events, o, after) as readonly EventBlock[] as Log<BeastEvent>;
  const laid = layoutReplay<Shape>(playerView(f.s), { shown, panels: [] }, { engine: { fold }, cues, obs: storeOf({ ...f, s: r.state }).getSnapshot().model!.obs!, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
  return laid.flatMap((c) => c.beats).filter((b) => b.beat === "card");
}

/** The page a store draws now. */
function drawnOf(store: Store<Shape>, w = 1728, h = 934): string {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The deck's drawer, open. */
function deckOf(store: Store<Shape>, w: number, h: number): string {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const Deck = viewsOf(null).drawers["deck"]!;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Deck as never, { model: store.getSnapshot().model, send: () => {}, box: b.box } as never)));
}

/** The things as the page is given them. */
const enemiesOf = (f: FoeFight, s = f.s): readonly EnemyView[] => {
  const { screen } = observe(f.game, s);
  return screen.view === "encounter" ? screen.enemies : [];
};

/** The tags that carry an attribute, each as its value and whether it is drawn as what the card held would make. */
const tagged = (markup: string, attr: string): readonly { readonly v: string; readonly then: boolean; readonly tag: string }[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].flatMap(([tag]) => {
    const v = new RegExp(` ${attr}="([^"]*)"`).exec(tag)?.[1];
    return v === undefined ? [] : [{ v, then: tag.includes("data-preview="), tag }];
  });
const drawn = (markup: string, attr: string) => tagged(markup, attr).map(({ v, then }) => ({ v, then }));

describe("a hand up where two of SCP-531 are in the cage", () => {
  const near = { key: "brass", fright: 8 };
  const f = foeFight([near, near, near, "brass"], ["hello"], { bars: 14 });
  const hands = (g: FoeFight, held: number | null = null) => drawn(page(g, held), "data-hand-up").map((x) => ({ ...x, v: g.things.indexOf(Number(x.v)) }));

  it("is up on the one that two in the cage keep out at its nerve, drawn before the play, and on none short of its nerve", () => {
    expect(hands(f)).toEqual([]);
    expect(hands(f, 0)).toEqual([{ v: 2, then: true }]);
    expect(hands(playIn(f, 0))).toEqual([{ v: 2, then: false }]);
  });

  // Regression (2026-12-22): the plate of one that waits past its nerve said "-1 more Fright to break".
  it("names no Fright left to an exact break once its nerve is gone", () => {
    const g = playIn(f, 0);
    expect(lineOf(g, 2)).toMatchObject({ waits: true, inCage: false });
    expect(lineOf(g, 2).fright).toBeGreaterThan(lineOf(g, 2).nerve);
    expect(page(g)).not.toMatch(/-\d+ more Fright to break/);
  });
});

describe("what another thing keeps out", () => {
  it("has its hand up from its nerve on, and one the card held brings there has it up fainter", () => {
    const f = foeFight(["hands", { key: "kennel_dog", fright: 40 }, "extra_dog"], ["duck"], { bars: 40 });
    expect(drawn(page(f), "data-hand-up")).toEqual([{ v: String(f.things[1]), then: false }]);
    expect(lineOf(f, 1).keptBy).toBe(lineOf(f, 0).name);
    const near = lineOf(f, 2).nerve - 1;
    const g = foeFight(["hands", { key: "extra_dog", fright: near }], ["hello"], { bars: 40 });
    expect(drawn(page(g), "data-hand-up")).toEqual([]);
    expect(drawn(page(g, 0), "data-hand-up")).toEqual([{ v: String(g.things[1]), then: true }]);
    expect(lineOf(playIn(g, 0), 1)).toMatchObject({ inCage: false, waits: true });
  });
});

describe("D-9341's day", () => {
  it("stands over it: tomorrow from the card held on, then his next card", () => {
    const f = foeFight([{ key: "white", fright: 11 }], ["surprise"], { bars: 20 });
    expect(drawn(page(f), "data-due")).toEqual([]);
    expect(drawn(page(f, 0), "data-due")).toEqual([{ v: "tomorrow", then: true }]);
    const g = playIn(f, 0, 0);
    expect(drawn(page(g), "data-due")).toEqual([{ v: "tomorrow", then: false }]);
    // It waits by its own rule, so it holds no hand up for another.
    expect(drawn(page(g), "data-hand-up")).toEqual([]);
    expect(drawn(page(press(g).after), "data-due")).toEqual([{ v: "next", then: false }]);
  });

  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("stands over the last Foxhound of a pack too, on %s", (_, w, h) => {
    const near = { key: "kennel_dog", fright: 19 } as const;
    const f = foeFight([near, near], ["hello"], { bars: 40 });
    const due = (g: FoeFight, held: number | null = null) => tagged(page(g, held, w, h), "data-due-of").map((x) => [g.things.indexOf(Number(x.v)), x.then, / data-due="([a-z]+)"/.exec(x.tag)![1]]);
    expect([due(f), due(f, 0)]).toEqual([[], [[1, true, "tomorrow"]]]);
    const g = playIn(f, 0);
    expect([due(g), due(press(g).after)]).toEqual([[[1, false, "tomorrow"]], [[1, false, "next"]]]);
  });

  // Regression (2026-12-22): its rule let no Fright panic it any more, and its hover still said that more Fright was panic.
  it("its hovers say that Fright past its nerve is lost until it is in, where another waiting thing's is panic", () => {
    const f = foeFight([{ key: "white", fright: 11 }], ["surprise"], { bars: 20 });
    const g = playIn(f, 0, 0);
    expect(frightLine(lineOf(g, 0))).toContain("More Fright now is lost.");
    expect(page(f)).toContain("He breaks at 12 Fright. Fright past that is lost.");
    expect(page(foeFight(["clerk"], ["surprise"]))).toContain("At 12 Fright he breaks and runs into your cage. Each point past that adds one to his push.");
  });
});

// Regression (2026-12-22): a move that only mends drew nothing, so SCP-914 stood on 1:1, the turn its rule is about, with no sign over it.
describe("the sign over a thing", () => {
  // Regression (2026-12-24): the second guard of a room wore the first one's dashed fist, and struck a turn after him.
  it("is a dashed fist on turn after turn of every room only over what then hits for that number on the very next turn", () => {
    let held = 0;
    for (const c of Object.values(pack.content.cases)) for (const difficulty of ["regular", "hard"] as const) {
      let s = encounterState(pack, { caseId: c.id, difficulty, soured: false, deck: Array(5).fill({ card: kindId("duck"), upgraded: false, tier: 0 }), relics: [], flags: [], hp: 900, act: c.act }, 1) as FoeFight["s"];
      const over = (): Map<number, readonly { readonly glyph: string; readonly n: number | null; readonly times: number; readonly later?: true }[]> => new Map(s.screen.screen !== "encounter" ? [] : enemiesOf(asFight(s)).map((e) => [e.uid as unknown as number, intentOf(e, false, pack)?.chips ?? []]));
      for (let t = 1; t <= 6 && s.screen.screen === "encounter"; t++) {
        const now = over();
        s = act(s, "endTurn:press", pack).state as FoeFight["s"];
        if (s.screen.screen !== "encounter") break;
        // One that somebody else's explosion got into the cage (SCP-7598) strikes from in there or not at all. SCP-650 walks in as a turn
        // without a sound ends, and SCP-2303 for the cards he keeps: out of the burst again they strike harder than a turn before.
        const itself = new Set(enemiesOf(asFight(s)).flatMap((e) => (["tapper", "ink"].includes(keyOf(e.enemy)) ? [e.uid as unknown as number] : [])));
        const caged = new Set(viewOf(asFight(s)).things.flatMap((x) => (x.inCage ? [x.uid] : [])));
        for (const [uid, chips] of over()) for (const x of now.get(uid) ?? []) if (x.glyph === "winds" && !caged.has(uid) && !itself.has(uid)) {
          held += 1;
          expect(x.later, c.id).toBe(true);
          expect(chips.filter((y) => y.glyph === "hit").map((y) => (y.n ?? 0) * y.times), `${c.id}, ${difficulty}, turn ${t}`).toContain(x.n);
        }
      }
    }
    expect(held).toBeGreaterThan(50);
  });

  it("says something for every move of every thing of the pack, but for one that strikes the turn after next: its hover says that", () => {
    const bare = Object.values(pack.content.enemies).flatMap((d) =>
      d.pattern.actions.flatMap((a) => {
        const f = foeFight([{ key: d.id, move: a.name }], ["duck"]);
        const e = enemiesOf(f).find((x) => (x.uid as unknown as number) === f.things[0])!;
        // What stands in the scene and never moves on him (the portal, the terminal, the door) has no intent at all.
        const none = intentOf(e, false, pack, ["SCP-173"])?.chips.length === 0;
        const strikes = /, and hits for (\d+) the turn after next$/.exec(e.intent?.text ?? "")?.[1];
        const says = hoverSays({ enemy: d.id as string, stands: "", asks: false, next: e }, pack);
        expect([d.name, a.name, none]).toEqual([d.name, a.name, strikes !== undefined]);
        return strikes !== undefined && !new RegExp(`\\b(It|He|She|They) hits? you for ${strikes} the turn after next\\.`).test(says) ? [`${d.name}: ${a.name}: ${says}`] : [];
      }),
    );
    expect(bare).toEqual([]);
    const mends = (fright: number) => intentOf(enemiesOf(foeFight([{ key: "scp_914", fright }], ["duck"]))[0]!)!.chips;
    expect([mends(0), mends(5), mends(20)]).toEqual([
      [{ glyph: "mend", n: null, times: 1, tip: "1:1: it takes Fright off itself, and has none on it now." }],
      [{ glyph: "mend", n: 5, times: 1, tip: "1:1: it takes 5 Fright off itself." }],
      [{ glyph: "mend", n: 8, times: 1, tip: "1:1: it takes 8 Fright off itself." }],
    ]);
  });

  // As asked (2026-12-24): "From turn 12 it hears you breathe: one bite more each turn", and he sees it before he plays a card.
  it("counts SCP-939's bites for his breath before he plays a card, and says which they are", () => {
    const over = (f: FoeFight) => intentOf(enemiesOf(f)[0]!)!.chips.map(({ n, times, per, tip }) => [n, times, per, tip.slice(tip.indexOf(": ") + 2)]);
    let f = foeFight(["scp_939"], ["hello"], { hp: 500 });
    for (let turn = 1; turn < BREATH_FROM; turn++) f = press(f).after;
    const each = (n: number) => `it hits you for ${n} for each Loud card you play this turn, and`;
    expect(over(f)).toEqual([[12, 1, "loud", `${each(12)} once for your breath, 12 so far.`]]);
    expect(over(press(f).after)).toEqual([[10, 2, "loud", `${each(10)} twice for your breath, 20 so far.`]]);
  });
});

// Regression (the Mac's word probes, 2026-12-24): the sign counted things where the door counts heads, so it stood on a dare that was then won.
describe("the sign that a dare can't be won", () => {
  const signed = (f: FoeFight): readonly number[] => tagged(page(f), "data-dare-no-win").map((x) => Number(x.v));
  const why = (f: FoeFight): string | undefined => /It bets on shutting the door on [^"<]*/.exec(page(f))?.[0];

  it("stands on a bet on more than all that is left can count as, and says what that is", () => {
    const f = foeFight(["moth"], ["bet_cant", "duck"]);
    expect([signed(f), why(f)]).toEqual([[2], "It bets on shutting the door on two. Only one thing is left to shut in."]);
    expect(signed(foeFight(["moth", "moth"], ["bet_cant", "bet_i_can"]))).toEqual([3]);
    // What stays in the cage for good is in no door's count.
    expect(signed(foeFight([{ key: "scp_2317", in: true }, "moth"], ["bet_cant"]))).toEqual([2]);
    // A dare on what the door is, not on how many it holds, can be won on one.
    expect(signed(foeFight(["moth"], ["dont_flinch", "double_dare"]))).toEqual([]);
  });

  it("counts a thing that counts as two so, and stands on nothing a card of his can still bring about", () => {
    const f = foeFight(["moth"], ["plus_one", "bet_cant", "bet_i_can"]);
    expect(signed(f)).toEqual([]);
    const g = playIn(f, 0, 0);
    expect([signed(g), why(g)]).toEqual([[], undefined]);
    // Once no card of his makes one count as two, three are out of reach.
    const last = { ...g, s: edit(g.s, (es) => { es.enc.piles.discard = []; es.enc.piles.exhausted = [f.hand[0]!]; }, g.game) };
    expect([signed(last), why(last)]).toEqual([[3], "It bets on shutting the door on three. What is left to shut in counts as two."]);
  });

  // Regression (2026-12-24): a phone drew it nowhere, so a dare that was lost as it was played said nothing there.
  it("stands on a phone's tab too, on the same cards", () => {
    const on = (f: FoeFight, w: number, h: number) => tagged(page(f, null, w, h), "data-dare-no-win").map((x) => Number(x.v));
    for (const [w, h] of [[844, 390], [667, 331]] as const) {
      expect(on(foeFight(["moth", "moth"], ["bet_cant", "bet_i_can", "dont_flinch"]), w, h)).toEqual([3]);
      expect(on(foeFight(["moth"], ["plus_one", "bet_cant"]), w, h)).toEqual([]);
    }
  });

  it("stands on a dare he has taken from the moment it is out of reach, with the same sentence, on the desk and on a phone", () => {
    const f = foeFight(["moth"], ["last_to_leave", "duck"]), taken = playIn(f, 0);
    const chip = (g: FoeFight, w: number, h: number) => tagged(page(g, null, w, h), "data-dare").map(({ tag }) => [/ data-tip="([^"]*)"/.exec(tag)?.[1]?.replace("&#x27;", "'"), / data-tip-line="([^"]*)"/.exec(tag)?.[1]]);
    for (const [w, h] of [[1728, 934], [844, 390]] as const) {
      expect(chip(taken, w, h)).toEqual([["This dare can't be won", "It bets on shutting the door on two. Only one thing is left to shut in."]]);
      expect(tagged(page(taken, null, w, h), "data-dare-no-win").map((x) => x.v)).toEqual(["2"]);
      expect(chip(playIn(foeFight(["moth", "moth"], ["last_to_leave", "duck"]), 0), w, h)[0]![0]).toBe("Dare: the next door shuts on two or more");
    }
  });

  // As asked, 2026-12-24: only where it is certain.
  it("stands on a dare on an empty hand once a card is left that can't be played, and on none that may still be won", () => {
    const [small, large] = [keyBy((nerve, push) => nerve <= 14 && push > 0), keyBy((nerve) => nerve >= 25)];
    const lies = (row: Parameters<typeof foeFight>[0], hand: readonly KindKey[], bars = 40): readonly (string | undefined)[] => {
      const f = foeFight(row, ["nothing_up", ...hand], { bars, pile: [] }), g = playIn({ ...f, s: plain(f.s) }, 0);
      return [...signed(g).map(String), /It bets on your hand[^"<]*/.exec(page(g))?.[0]];
    };
    const held = { key: small, in: true } as const, line = "It bets on your hand being empty as the door shuts. One card in it can&#x27;t be played this turn.";
    expect(lies([held], ["surprise"])).toEqual(["1", line]);
    expect(lies([held], ["surprise"], 0)).toEqual(["1", line]);
    // Something is loose to aim at; a card may let what is in there out again; no door shuts this turn; the hand is empty.
    expect(lies([held, large], ["surprise"])).toEqual([undefined]);
    expect(lies([held], ["surprise", "not_you"])).toEqual([undefined]);
    expect(lies([held], ["surprise", "duck"])).toEqual([undefined]);
    expect(lies([large], ["slam"])).toEqual([undefined]);
    expect(lies([held], [])).toEqual([undefined]);
  });

  it("stands on none while more are to come", () => {
    const calls = Object.values(pack.content.enemies).find((d) => d.pattern.actions.some((a) => a.effect.some((op) => op.op === "mech" && op.ev === "call")))!;
    expect(signed(foeFight([keyOf(calls.id)], ["bet_cant"]))).toEqual([]);
  });
});

// As asked, 2026-12-24: the dare's sign and END TURN say it for the hand as it is, and with a card in the air for the hand without it.
describe("the sign of a dare on an empty hand", () => {
  const [small, large] = [keyBy((nerve, push) => nerve <= 14 && push > 0), keyBy((nerve) => nerve >= 25)];
  const f = foeFight([{ key: small, in: true }, large], ["nothing_up", "duck", "put_up_bars"], { bars: 40, pile: [] });
  const taken = playIn({ ...f, s: plain(f.s) }, 0);
  const drawn = (g: FoeFight, held: number | null, w = 1728, h = 934) => {
    const markup = page(g, held, w, h);
    return [/data-value-of="dare-bet:0"[^>]*>(\d+)</.exec(markup)?.[1], /data-preview="dare"[^>]*>(\d+)</.exec(markup)?.[1]];
  };
  const forfeits = (ends: readonly EndOffer[] | undefined) => ends?.map((e) => [e.payload, e.dare.lost, e.dare.won]);

  it("counts the cards in his hand, and with one in the air the rest, on the desk and on a phone", () => {
    for (const [w, h] of [[1728, 934], [844, 390]] as const) {
      expect([drawn(taken, null, w, h), drawn(taken, 1, w, h)]).toEqual([["2", undefined], [undefined, "1"]]);
      const last = playIn(taken, 1);
      expect([drawn(last, null, w, h), drawn(last, 2, w, h)]).toEqual([["1", undefined], [undefined, "0"]]);
    }
  });

  it("counts a card he has let go of no more, though the fight shown is still the one before it", () => {
    const dare = turnOf(taken.game, taken.s)!.dare;
    const chip = (hand: number) => /data-value-of="dare-bet:0"[^>]*>(\d+)</.exec(renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(taken) as unknown as Store<GameShape> }, createElement(DareChips, { dare, things: [], owed: [], box: { x: 0, y: 0, w: 300, h: 40 }, hand }))))?.[1];
    expect([dare.open[0]!.empty, chip(2), chip(1)]).toEqual([2, "2", "1"]);
  });

  it("goes with what END TURN says then: the forfeit while a card would be left, and the pay with none", () => {
    const last = playIn(taken, 1), at = (g: FoeFight) => turnOf(g.game, g.s)!;
    const held = (g: FoeFight, i: number) => at(g).previews[`play:${g.hand[i]}`]!;
    expect([forfeits(at(taken).ends), forfeits(held(taken, 1).ends)]).toEqual([[["press", [7], []]], [["press", [7], []]]]);
    expect([forfeits(at(last).ends), forfeits(held(last, 2).ends)]).toEqual([[["press", [7], []]], [["press", [], [10]]]]);
    // What is shown with the last card in the air is what its play leaves.
    const done = playIn(last, 2);
    expect(held(last, 2).dares).toEqual(at(done).dare.open);
    expect(forfeits(at(done).ends)).toEqual(forfeits(held(last, 2).ends));
  });

  it("says in its words what it bets on and how many cards are left", () => {
    const tip = (g: FoeFight) => tagged(page(g), "data-dare").map(({ tag }) => [/ data-tip="([^"]*)"/.exec(tag)?.[1], / data-tip-line="([^"]*)"/.exec(tag)?.[1]])[0];
    const pays = "If the door shuts with none, you get 10 prize money. With any, you lose 7 health at the start of your next turn.";
    expect([tip(taken), tip(playIn(taken, 1)), tip(playIn(playIn(taken, 1), 2))]).toEqual(["Two cards are in it now.", "One card is in it now.", "It&#x27;s empty now."].map((n) => ["Dare: the next door shuts with your hand empty", `${n} ${pays}`]));
  });

  it("is drawn on its card with no number, for it bets on no number of things", () => {
    for (const tier of [0, 1]) expect(cardNumbers(null, { card: kindId("nothing_up"), tier })[0]).toEqual({ glyph: "dare", n: null });
  });
});

describe("●●|●●●●●|●●|●'s hush", () => {
  const eats = (markup: string) => tagged(markup, "data-hushed").map(({ v, tag }) => ({ side: v, n: / data-eats="(\d+)"/.exec(tag)?.[1] ?? null }));

  it("stands on its side of the bars, and says what it would eat of the card held, whoever that is aimed at", () => {
    const out = foeFight(["quiet", "specimen", { key: "specimen", in: true }], ["hello", "surprise", "duck"], { bars: 12 });
    expect(eats(page(out))).toEqual([{ side: "loose", n: null }]);
    expect(eats(page(out, 0))).toEqual([{ side: "loose", n: "2" }]);
    // Surprise! can go to two things, and none is pointed at.
    expect(eats(page(out, 1))).toEqual([{ side: "loose", n: "1" }]);
    expect(eats(page(out, 2))).toEqual([{ side: "loose", n: null }]);
    expect(playIn(out, 0).signs).toMatchObject([{ kind: "eatsOutside", n: 2 }]);
    const inside = foeFight([{ key: "quiet", in: true }, "specimen"], ["hello"], { bars: 12 });
    expect(eats(page(inside, 0))).toEqual([{ side: "cage", n: "2" }]);
    expect(playIn(inside, 0).signs).toMatchObject([{ kind: "eatsInside", n: 2 }]);
  });
});

describe("SCP-2662 in the way", () => {
  it("bends the aim to it, and the card lands there; an aim at it goes straight", () => {
    const f = foeFight(["runner", "monitor", "clerk"], ["surprise"], { bars: 12 });
    const plays = turnOf(f.game, f.s)!.previews;
    const at = (i: number) => landsOn(plays[`play:${f.hand[0]}:e${f.things[i]}`] ?? null);
    expect([0, 1, 2].map(at)).toEqual([null, { from: f.things[1], to: f.things[0] }, { from: f.things[2], to: f.things[0] }]);
    const g = playIn(f, 0, 1);
    // Surprise! is 5 and a noise of 1: all of it on the big one, the noise alone on the rest.
    expect([0, 1, 2].map((i) => lineOf(g, i).fright)).toEqual([6, 1, 1]);
  });
});

// Regression (the fresh player, 2026-12-22): under the Grey Man every second card takes one from the hand, and nothing on
// him or on the hand said that the next card was the one that costs.
describe("a field's price of the next card", () => {
  const price = (markup: string): readonly string[] => [...markup.matchAll(/<[a-z][^>]*data-chip-glyph="takes(?:None)?"[^>]*>/g)].map(([tag]) => / data-chip-n="(\d+)"/.exec(tag)?.[1] ?? "none");
  const taken = (f: FoeFight, g: FoeFight): number => [f, g].map((x) => (x.s.screen.screen === "encounter" ? x.s.screen.enc.piles.hand.length : Number.NaN)).reduce((a, b) => a - b) - 1;

  it("stands on the Grey Man's sign before each card, 1 from his first card of the turn to his second, with a card held too", () => {
    const f = foeFight(["grey"], ["duck", "duck", "duck", "duck"], { bars: 12 });
    expect([price(page(f)), price(page(f, 0))]).toEqual([["none"], ["none"]]);
    const g = playIn(f, 0);
    expect(taken(f, g)).toBe(0);
    expect([price(page(g)), price(page(g, 1))]).toEqual([["1"], ["1"]]);
    const h = playIn(g, 1);
    expect(taken(g, h)).toBe(1);
    expect(price(page(h))).toEqual(["none"]);
  });

  it("is 1 on SCP-3125's sign with every card, and none over a last card", () => {
    const f = foeFight(["scp_3125"], ["duck", "duck"], { bars: 12 });
    expect([price(page(f)), price(page(f, 0))]).toEqual([["1"], ["1"]]);
    const last = foeFight(["scp_3125"], ["duck"], { bars: 12 });
    expect([price(page(last)), price(page(last, 0))]).toEqual([["none"], ["none"]]);
  });

  it("says beside the card SCP-3125 takes the Block it gives, which the Grey Man's does not", () => {
    const block = (markup: string): number => [...markup.matchAll(/<[a-z][^>]*data-chip-glyph="block"[^>]*>/g)].filter(([tag]) => tag.includes(` data-chip-n="${FIELD_BLOCK}"`)).length;
    const f = foeFight(["scp_3125"], ["surprise", "surprise"], { bars: 12 });
    expect([block(page(f)), block(page(f, 0))]).toEqual([1, 1]);
    const g = playIn(foeFight(["grey"], ["duck", "surprise", "surprise"], { bars: 12 }), 0);
    expect([price(page(g)), block(page(g))]).toEqual([["1"], 0]);
  });
});

describe("SCP-3125's room on the page", () => {
  const PHONE = [844, 390] as const, DESK = [1728, 934] as const;
  /** The front gate with whoever leads it shut in `n` times over, then, past the open door, the turn ended `turns` times. */
  function room(turns: number | null): FoeFight {
    const deck = Array.from({ length: 10 }, () => ({ card: kindId("duck"), upgraded: false, tier: 0 }));
    let s = encounterState(pack, { caseId: BOSSES_LATER.cases.gate, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
    const shut = () => {
      s = structuredClone(s);
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      const { enc } = s.screen, first = enc.enemies[0]!, cage = (enc.mech as unknown as { cage: { inCage: number[]; bars: number } }).cage;
      first.hp = 0;
      [cage.inCage, cage.bars] = [[first.uid], 400];
      s.run.hp = 70;
      s = act(s, "endTurn:press", pack).state;
    };
    shut();
    shut();
    if (turns !== null) {
      s = act(s, "endTurn:enter", pack).state;
      shut();
      for (let t = 0; t < turns; t++) {
        s = structuredClone(s);
        if (s.screen.screen === "encounter") s.screen.enc.player.block = 200;
        s = act(s, "endTurn:press", pack).state;
      }
    }
    return { game: pack, s, hand: [], things: [] };
  }

  // Regression (2026-12-22): a phone drew END TURN alone at the open door, so the room could not be entered on one.
  it("offers GO IN at the open door, on a phone as on the desk", () => {
    for (const [w, h] of [DESK, PHONE]) {
      const markup = page(room(null), null, w, h);
      expect(markup.match(/data-control="go-in"/g), `${w} by ${h}`).toHaveLength(1);
      expect(markup).toContain("GO IN");
      // 2026-12-23, as asked: two choices of one size, each saying what it does, and the open door itself goes in when pressed.
      expect(markup).toContain("WALK AWAY");
      expect(markup).not.toContain("END TURN");
      const [enter, leave, door] = ["go-in", "end-turn", "open-door"].map((c) => new RegExp(`<button[^>]*data-control="${c}"[^>]*>`).exec(markup)?.[0] ?? "");
      const size = (b: string | undefined): readonly string[] => [...(b ?? "").matchAll(/[;"](width|height):([\d.]+px)/g)].map((x) => `${x[1]} ${x[2]}`);
      expect(size(enter)).toHaveLength(2);
      expect(size(leave)).toEqual(size(enter));
      expect(door).toContain('data-action-key="endTurn:enter"');
    }
  });

  // 2026-12-24, as asked: they all attack at once, so over each of them stands its own hit and END TURN says the sum. On a
  // phone the chips under one of five covered the next, so the number stands over its head.
  it("says over each spider the hit it brings as this turn ends, a fist as over anything that hits, and on END TURN what they take together", () => {
    for (const [w, h] of [DESK, PHONE]) {
      const f = room(5), markup = page(f, null, w, h);
      const chips = [...markup.matchAll(/<[a-z][^>]*data-chip-glyph="([a-z]+)"[^>]*>/gi)].flatMap(([tag, glyph]) => (/ data-chip-n="(\d+)"/.exec(tag) === null ? [] : [[glyph, Number(/ data-chip-n="(\d+)"/.exec(tag)![1])] as const]));
      expect(chips, `${w} by ${h}`).toEqual([45, 40, 35, 30, 25].map((n) => ["hit", n]));
      expect(turnOf(f.game, f.s)!.ends.map((o) => o.hits.total)).toEqual([45 + 40 + 35 + 30 + 25]);
      const under = markup.slice(markup.indexOf("data-end-under"));
      expect(under.slice(0, under.indexOf("</button>")).replace(/<[^>]*>/g, " "), `${w} by ${h}: on END TURN`).toMatch(/\D175\s+HEALTH/);
    }
  });
});

// Regression (the fresh player, 2026-12-22, on the build of 018a6b393): with a card held over SCP-173 its hit for 14
// stood as it was, and the play then made it "Skips its move"; what SCP-096 does once it is looked at went unsaid too.
describe("the sign over a thing while a card is held", () => {
  // A look, a noise at all of them, Block and Quiet, bars, a prize, a mark that softens hits.
  const HAND: readonly KindKey[] = ["surprise", "hello", "duck", "put_up_bars", "prize", "selfie"];
  const chips = (e: EnemyView, lost: ReturnType<typeof lostBy>) => intentOf(e, false, pack, [], lost)?.chips.map(({ glyph, n, times }) => ({ glyph, n, times })) ?? null;

  /** Each play whose signs, as the page draws them with the card held, are not the signs after it. A hidden move stays hidden while held. */
  function lies(f: FoeFight): string[] {
    const { previews } = turnOf(f.game, f.s)!;
    const [cage, now] = [viewOf(f), enemiesOf(f)];
    return Object.entries(previews).flatMap(([key, pv]) => {
      const s = act(f.s, key, f.game).state;
      const [cageThen, then] = [viewOf({ ...f, s }), enemiesOf(f, s)];
      return now.flatMap((e) => {
        const [a, x, y] = [then.find((t) => t.uid === e.uid), ...[cage, cageThen].map((c) => c.things.find((t) => t.uid === (e.uid as number)))] as const;
        if (a === undefined || x === undefined || y === undefined || y.inCage !== x.inCage || e.intentHidden === true) return [];
        const sign = signAfter(e, pv.things[String(e.uid)]?.move, lostBy(x));
        const [held, after] = [chips(sign.enemy, sign.lost), chips(a, lostBy(y))].map((c) => JSON.stringify(c));
        return held === after ? [] : [`${key} on ${e.name}: ${held}, then ${after}`];
      });
    });
  }

  it.each([...new Set(Object.keys(pack.content.enemies).map(keyOf))])("says what it says after the play: %s", (key) => {
    const f = foeFight([{ key, fright: 3 }, "clerk", { key: "chair", in: true }], HAND, { bars: 60, pile: [...HAND, ...HAND] });
    expect(lies(f)).toEqual([]);
    expect(lies(press(f).after)).toEqual([]);
  });
});

// Regression (the fresh player, 2026-12-22, on the build of 018a6b393): SCP-173, looked at, said "It holds a prize, so it
// loses its next move". A thing Cliffhanger had stopped still said so on this day's page.
describe("the reason over a thing that loses its next move", () => {
  const lost = (f: FoeFight) => {
    const { screen } = observe(f.game, f.s);
    const things = viewOf(f).things;
    return (screen.view === "encounter" ? screen.enemies : []).flatMap((e) => {
      const x = things.find((t) => t.uid === (e.uid as number))!;
      const chip = intentOf(e, false, pack, [], lostBy(x))?.chips.find((c) => c.glyph === "lost");
      return chip === undefined || x.inCage ? [] : [{ says: chip.tip, prize: x.marks.some((m) => m.id === "prize"), who: e.name }];
    });
  };

  it("is a prize only where it holds one, whatever card was played", () => {
    let seen = 0;
    for (const k of KIND_KEYS) {
      const f = foeFight(["scp_173", { key: "kennel_dog", fright: 4 }], [k, "duck", "duck"], { bars: 20 });
      for (const to of [null, 0, 1]) {
        let g: FoeFight;
        try {
          g = playIn(f, 0, to);
        } catch {
          continue;
        }
        for (const x of lost(g)) {
          seen++;
          expect(x.says.includes("prize"), `${k}: ${x.who} says "${x.says}"`).toBe(x.prize);
        }
      }
    }
    expect(seen).toBeGreaterThan(20);
  });

  it("is the stop, where Cliffhanger stopped it one short of its nerve", () => {
    const nerve = lineOf(foeFight(["kennel_dog"], ["duck"]), 0).nerve;
    // Surprise! is 5 and a noise of 1.
    const f = playIn(foeFight([{ key: "kennel_dog", fright: nerve - 7 }], ["cut_to_black", "surprise"], { bars: 20 }), 0);
    expect(lost(playIn(f, 1, 0)).map((x) => x.says)).toEqual(["It stopped 1 short of breaking, so it loses its next move."]);
  });
});

// Regression (2026-12-22): SCP-682, hurt, stood with no sign at all while its next move was to grow back 15 Fright.
describe("the sign over a thing", () => {
  it("is there for every move that does something, whatever the move does", () => {
    const bare = Object.values(pack.content.enemies).flatMap((e) =>
      e.pattern.actions.flatMap((a) => {
        if (a.effect.length === 0) return [];
        const f = foeFight([{ key: keyOf(e.id), fright: 1, move: a.name }], []);
        const { screen } = observe(f.game, f.s);
        const x = screen.view === "encounter" ? screen.enemies[0] : undefined;
        return (intentOf(x!, false)?.chips.length ?? 0) > 0 ? [] : [`${e.name}: ${a.name}`];
      }),
    );
    expect(bare).toEqual([]);
  });

  it("is the Fright that comes off SCP-682 where it grows back, in the move's own words", () => {
    const f = foeFight([{ key: "scp_682", fright: 40, move: "Grow It Back" }], []);
    expect(page(f)).toMatch(/data-glyph="mend"/);
    const { screen } = observe(f.game, f.s);
    expect(screen.view === "encounter" && intentOf(screen.enemies[0]!, false)?.chips).toEqual([{ glyph: "mend", n: 15, times: 1, tip: "Grow It Back: it takes 15 Fright off itself." }]);
  });
});

// Regression (2026-12-22): a phone's END TURN said only "10" where the hits broke five bars and 5 reached him.
describe("END TURN with a cage that will burst, whose hits break his bars first", () => {
  /** Its row: a number it says, and the pictures in it. */
  const row = (bars: number, w: number, h: number) => {
    const markup = page(foeFight([{ key: "guard", in: true, panic: 40, move: "Throw the Net" }], ["duck"], { bars }), null, w, h);
    const from = markup.indexOf('data-end-under="press"');
    const under = markup.slice(from, from + 6000).split("</button>")[0]!;
    const says = (v: string) => Number(new RegExp(`data-value-of="${v}"[^>]*>(\\d+)<`).exec(under)?.[1] ?? Number.NaN);
    return { broken: says("breaks:press"), costs: says("costs:press"), blocked: under.includes('data-glyph="block"') };
  };

  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("says the bars it breaks and what reaches him, on %s", (_, w, h) => {
    expect(row(4, w, h)).toEqual({ broken: 4, costs: 9, blocked: false });
    // The bars take all of it, and his Block has no part in that.
    expect(row(20, w, h)).toEqual({ broken: 13, costs: Number.NaN, blocked: false });
  });
});

// SCP-079 (2026-12-22; mechanics/cage/foes/scp_079.ts): its screen shows how full its memory is, and once it is, the cards that
// frighten it say how many times over before one is laid.
describe("SCP-079's full memory", () => {
  const f = foeFight(["scp_079", "crawler"], ["duck", "duck", "duck", "surprise", "duck"], { bars: 14 });
  const tooMany = (markup: string) => [...markup.matchAll(/data-card-uid="(\d+)"|(data-too-many)=/g)].reduce<{ readonly card: number; readonly out: readonly number[] }>((a, x) => (x[1] !== undefined ? { ...a, card: Number(x[1]) } : { ...a, out: [...a.out, a.card] }), { card: 0, out: [] }).out;
  const full = [0, 1, 2].reduce<FoeFight>((g, i) => playIn(g, i), f);

  it.each([["a desk", 1728, 934], ["a phone", 844, 390]] as const)("is on every card that would frighten it, and on no other, with nothing before and nothing after, on %s", (_, w, h) => {
    const on = (g: FoeFight) => tooMany(page(g, null, w, h));
    expect([on(f), on(playIn(playIn(f, 0), 1))]).toEqual([[], []]);
    expect(on(full)).toEqual([f.hand[3]]);
    expect(on(playIn(full, 4))).toEqual([]);
  });

  it("is said over it while the card is held on it, and its plate does not say so again", () => {
    expect(drawn(page(full), "data-too-many-on")).toEqual([]);
    const alone = [0, 1, 2].reduce<FoeFight>((g, i) => playIn(g, i), foeFight(["scp_079"], ["duck", "duck", "duck", "surprise"], { bars: 14 }));
    expect(drawn(page(alone, 3), "data-too-many-on")).toEqual([{ v: String(alone.things[0]), then: true }]);
    expect(signMarks(turnOf(alone.game, alone.s), turnOf(alone.game, alone.s)!.previews[`play:${alone.hand[3]}:e${alone.things[0]}`]!, alone.things[0]!, () => "", OVER_IT)).toEqual([]);
  });
});

// SCP-106 (2026-12-23; mechanics/cage/foes/scp_106.ts): the hand shows the card he is behind and the one he goes to next
// before the first card is let go, and a card held shows where it would send him, on a phone too.
describe("SCP-106 behind a card", () => {
  const f = foeFight(["scp_106"], ["duck", "surprise", "encore", "surprise", "duck"], { bars: 14, pile: ["duck", "duck"] });
  const marks = (markup: string) => Object.fromEntries(["rot-here", "fingers-here", "rot-next", "rot-leaves", "rot-would", "fingers-would", "caught"].flatMap((k) => { const on = [...markup.matchAll(new RegExp(`data-${k}="([^"]*)"`, "g"))].map((x) => (x[1] === "" ? 0 : Number(x[1]))); return on.length === 0 ? [] : [[k, on]]; }));
  const at = (i: number) => [f.hand[i] as unknown as number];

  it.each([["a desk", 1728, 934], ["a phone", 844, 390]] as const)("shows both cards, and where the card held would send him, on %s", (_, w, h) => {
    const on = (g: FoeFight, held: number | null = null) => marks(page(g, held, w, h));
    expect(on(f)).toEqual({ "rot-here": at(0), "fingers-here": at(0), "rot-next": at(1) });
    expect(on(f, 4)).toEqual({ "rot-leaves": at(0), "rot-would": at(1), "fingers-would": at(1) });
    const moved = playIn(f, 4);
    // The card he is behind now frightens him, so it says how many times over.
    expect(on(moved)).toEqual({ "rot-here": at(1), "fingers-here": at(1), "rot-next": at(2), caught: [0] });
    // Caught, he is behind none of them until the next turn.
    expect(on(playIn(moved, 1, 0))).toEqual({});
  });

  // Regression (his run filmed, 2026-12-24): of a new hand the rot and his fingers stood in the empty place, and the card flew in between them.
  it.each([["a desk", 1728, 934], ["a phone", 844, 390]] as const)("comes with the card, and is not in its place before it, on %s", (_, w, h) => {
    const store = storeOf(f);
    const flies = vi.spyOn(store.fx, "flying").mockImplementation((uid) => uid === at(0)[0]);
    expect(marks(drawnOf(store, w, h))).toEqual({ "rot-next": at(1) });
    flies.mockRestore();
    expect(marks(drawnOf(store, w, h))).toEqual({ "rot-here": at(0), "fingers-here": at(0), "rot-next": at(1) });
  });

  it.each([["a desk", 1728, 934], ["a phone", 844, 390]] as const)("END TURN names the card he takes, and he has it in his chest until he runs in, on %s", (_, w, h) => {
    const under = (g: FoeFight) => tagged(page(g, null, w, h), "data-sinks-under").map((x) => x.v);
    const chest = (g: FoeFight) => tagged(page(g, null, w, h), "data-sunk-card").map((x) => Number(x.v));
    expect([under(f), chest(f)]).toEqual([["Duck"], []]);
    expect(under(playIn(f, 0))).toEqual([]);
    const moved = playIn(f, 4);
    expect(under(moved)).toEqual(["Surprise!"]);
    const { after } = press(moved);
    expect(chest(after)).toEqual(at(1));
    // The net a guard hangs his cards in is not his, nor its mark on his plate.
    expect(page(after, null, w, h)).not.toMatch(/data-net=|data-mark="net"/);
  });

  it("the card sinks into him as the turn ends, and is seen there before the step is over", () => {
    const clock = new ManualClock();
    const store = storeOf(f, clock);
    store.setSettings({ speed: "normal" });
    expect(store.send({ kind: "act", key: store.getSnapshot().model!.legal.find((l) => (l.key as string).startsWith("endTurn"))!.key })).toBeNull();
    const seen: string[] = [];
    for (let i = 0; i < 40 && store.getSnapshot().model!.view !== null; i++) {
      clock.advance(50);
      seen.push(tagged(drawnOf(store), "data-sunk-card").map((x) => x.v).join());
    }
    expect([...new Set(seen)]).toEqual(["", String(f.hand[0])]);
    const o = turnOf(pack, f.s)!;
    expect(o.ends[0]!.sinks).toEqual({ card: f.hand[0], name: "Duck" });
    expect(cardFlights(f, "endTurn:press").filter((b) => b.to === ZONE.wall || b.from === ZONE.wall)).toEqual([{ beat: "card", uid: f.hand[0], from: ZONE.hand, to: ZONE.wall }]);
  });

  it("his cards fly back out of him as he runs in", () => {
    const taken = press(f).after;
    const near = { ...taken, s: edit(taken.s, (es) => void (es.enc.enemies[0]!.hp = 1), pack) };
    const [hello] = read(near.s, pack).enc.piles.hand.filter((h) => read(near.s, pack).run.deck[h.uid]!.card === kindId("surprise"));
    expect(cardFlights(near, `play:${hello!.uid}:e${near.things[0]}`).filter((b) => b.to === ZONE.wall || b.from === ZONE.wall)).toEqual([{ beat: "card", uid: f.hand[0], from: ZONE.wall, to: ZONE.hand }]);
  });
});

describe("the card Butler's Hand Bell keeps", () => {
  const opts = { bars: 8, trophies: ["sticky_note"] } as const;
  /** The cards that wear the note, by their place in the hand as it was given. */
  const noted = (f: FoeFight, held: number | null = null): readonly number[] => {
    const markup = page(f, held);
    const zone = markup.slice(markup.indexOf('data-zone="hand"'));
    return zone.split(/(?= data-card-uid=")/).flatMap((part) => (part.includes("data-stays=") ? [f.hand.findIndex((u) => String(u) === / data-card-uid="(\d+)"/.exec(part)?.[1])] : []));
  };
  const inHand = (f: FoeFight): readonly number[] => (f.s.screen.screen === "encounter" ? f.s.screen.enc.piles.hand.map((h) => f.hand.indexOf(h.uid)) : []);

  it("wears the note, and is still in the hand after the turn", () => {
    const f = foeFight(["kennel_dog"], ["surprise", "hello", "duck", "put_up_bars"], opts);
    expect(noted(f)).toEqual([0]);
    expect(inHand(press(f).after)).toContain(0);
    // With the first held, the next one is what would stay.
    expect(noted(f, 0)).toEqual([1]);
    const g = playIn(f, 0, 0);
    expect(noted(g)).toEqual([1]);
    expect(inHand(press(g).after)).toContain(1);
  });

  it("is on none without the trophy", () => {
    expect(noted(foeFight(["kennel_dog"], ["surprise", "hello"], { bars: 8 }))).toEqual([]);
  });
});

describe("SCP-049's slip", () => {
  const f = foeFight(["scp_049", "patient"], ["duck", "surprise", "duck", "surprise"]);
  const slip = (g: FoeFight) => lineOf(g, 0).foe!.slip!;
  const [first, second] = slip(f).signs;
  /** The cards of the hand that make a noise, or none, by their place in it. */
  const of = (sign: "quiet" | "loud", g: FoeFight): number[] => (sign === "loud" ? [1, 3] : [0, 2]).filter((i) => g.s.screen.screen === "encounter" && g.s.screen.enc.piles.hand.some((h) => h.uid === g.hand[i]));
  const other = (sign: "quiet" | "loud") => (sign === "loud" ? "quiet" : "loud");
  /** The cards that wear the tick, and the slip: how much of it is filled, and would be with the card held. */
  const drawn = (g: FoeFight, held: number | null, w: number, h: number) => {
    const markup = page(g, held, w, h);
    const fits = markup.slice(markup.indexOf('data-zone="hand"')).split(/(?= data-card-uid=")/).flatMap((part) => (part.includes("data-fits=") ? [g.hand.findIndex((u) => String(u) === / data-card-uid="(\d+)"/.exec(part)?.[1])] : []));
    const at = markup.indexOf("data-slip=");
    return { fits: [...new Set(fits)].sort(), signs: [...markup.slice(at).matchAll(/data-sign="(\w+)"/g)].slice(0, slip(g).signs.length).map((m) => m[1]), filled: / data-slip-filled="(\d)"/.exec(markup)?.[1], then: / data-slip-then="(\d)"/.exec(markup)?.[1] };
  };
  const SIZES = [[1728, 934], [844, 390]] as const;

  it("is in his hand with its four signs, and the cards that fit the next one are ticked", () => {
    for (const [w, h] of SIZES) {
      expect(drawn(f, null, w, h), `${w}`).toEqual({ fits: of(first!, f), signs: [...slip(f).signs], filled: "0", then: undefined });
      const g = playIn(f, of(first!, f)[0]!, first === "loud" ? 0 : null);
      expect(drawn(g, null, w, h), `${w}`).toEqual({ fits: of(second!, g), signs: [...slip(f).signs], filled: "1", then: undefined });
    }
  });

  it("stands as the card held would leave it, one that fits and one that doesn't", () => {
    for (const [w, h] of SIZES) {
      expect(drawn(f, of(first!, f)[0]!, w, h).then, `${w}`).toBe("1");
      expect(drawn(f, of(other(first!), f)[0]!, w, h).then, `${w}`).toBeUndefined();
      const g = playIn(f, of(first!, f)[0]!, first === "loud" ? 0 : null);
      expect(drawn(g, of(second!, g)[0]!, w, h).then, `${w}`).toBe("2");
      expect(drawn(g, of(other(second!), g)[0]!, w, h).then, `${w}`).toBe("0");
    }
  });

  it("says nothing of it again on his plate", () => {
    const turn = turnOf(f.game, f.s)!;
    for (const i of [0, 1]) expect(signMarks(turn, turn.previews[`play:${f.hand[i]}${i === 1 ? `:e${f.things[0]}` : ""}`]!, f.things[0]!, () => "").filter((m) => m.key.startsWith("sign-ticks"))).toEqual([]);
  });
});

describe("what SCP-7416 takes for a card he keeps", () => {
  /** The cards with its stamp, by their place in the hand as it was given, each with its number: before it takes that, or as it does (`data-was-cut`). */
  const stamped = (g: FoeFight, markup: string, as: "data-cut" | "data-was-cut" = "data-cut") => [...markup.matchAll(new RegExp(` data-card-uid="(\\d+)"|${as}="(\\d+)"`, "g"))].reduce<{ readonly at: number; readonly out: (readonly [number, number])[] }>((a, x) => (x[1] !== undefined ? { ...a, at: g.hand.findIndex((u) => String(u) === x[1]) } : { ...a, out: [...a.out, [a.at, Number(x[2])] as const] }), { at: -1, out: [] }).out;
  const f = foeFight(["grub", "kennel_dog"], ["surprise", "hello", "duck", "put_up_bars"], { bars: 8, hard: true });

  it("is stamped on every card in the hand with its number, a card held loses its own, and a card played takes it along", () => {
    for (const [w, h] of [[1728, 934], [844, 390]] as const) expect(stamped(f, page(f, null, w, h)), `${w}`).toEqual([[0, 2], [1, 2], [2, 2], [3, 2]]);
    expect(stamped(f, page(f, 2))).toEqual([[0, 2], [1, 2], [3, 2]]);
    expect(stamped(f, page(playIn(f, 2)))).toEqual([[0, 2], [1, 2], [3, 2]]);
    // Two of them: one stamp, both prices, and one with the other in the cage.
    const two = foeFight(["grub", "grub"], ["put_up_bars"], { bars: 8, hard: true });
    expect(stamped(two, page(two))).toEqual([[0, 4]]);
    const one = foeFight([{ key: "grub", in: true }, "grub"], ["put_up_bars"], { bars: 8, hard: true });
    expect(stamped(one, page(one))).toEqual([[0, 2]]);
    expect(stamped(f, page(foeFight(["kennel_dog"], ["surprise"], { bars: 8 })))).toEqual([]);
  });

  it("lands on those cards as it takes that, and is gone with the next hand", () => {
    const g = playIn(f, 2);
    const clock = new ManualClock();
    const store = storeOf(g, clock);
    store.setSettings({ speed: "normal" });
    const seen: string[] = [];
    expect(store.send({ kind: "act", key: store.getSnapshot().model!.legal.find((l) => (l.key as string).startsWith("endTurn"))!.key })).toBeNull();
    for (let i = 0; i < 40; i++) {
      clock.advance(50);
      seen.push(JSON.stringify(stamped(g, drawnOf(store), "data-was-cut")));
    }
    store.settleNow();
    expect(seen).toContain(JSON.stringify([[0, 2], [1, 2], [3, 2]]));
    expect(stamped(g, drawnOf(store), "data-was-cut")).toEqual([]);
  });

  // The coordinator, 2026-12-22: "the tickets go pale as he goes in".
  it("goes pale, at 0, with every one of them in the cage, and as the card held would put the last of them there", () => {
    for (const [w, h] of [[1728, 934], [844, 390]] as const) {
      const near = foeFight([{ key: "grub", fright: 12 }, "kennel_dog"], ["surprise", "duck", "duck"], { bars: 30, hard: true });
      expect(stamped(near, page(near, null, w, h)), `${w}`).toEqual([[0, 2], [1, 2], [2, 2]]);
      expect(stamped(near, page(playIn(near, 0, 0), null, w, h)), `${w}`).toEqual([[1, 0], [2, 0]]);
      const typed = playIn(foeFight(["hawk", { key: "grub", fright: 11 }], ["encore", "duck"], { hard: true, bars: 40 }), 0);
      expect(new Set(stamped(typed, page(typed, null, w, h)).map(([, n]) => n)), `${w}`).toEqual(new Set([0]));
    }
    const alone = foeFight([{ key: "grub", fright: 12 }], ["hello", "duck"], { bars: 30, hard: true });
    const plays = playIn(alone, 0);
    expect(stamped(alone, page(alone, 0))).toEqual(stamped(plays, page(plays)));
  });
});

describe("what a card he keeps does to SCP-2303", () => {
  const sheets = (g: FoeFight, markup: string) => [...markup.matchAll(/ data-card-uid="(\d+)"| data-blank="(\d+)"/g)].reduce<{ readonly at: number; readonly out: (readonly [number, number])[] }>((a, x) => (x[1] !== undefined ? { ...a, at: g.hand.findIndex((u) => String(u) === x[1]) } : { ...a, out: [...a.out, [a.at, Number(x[2])] as const] }), { at: -1, out: [] }).out;
  /** What stands over it: the Fright to come, and whether that brings it in. */
  const over = (markup: string) => tagged(markup, "data-blanks").map(({ v, tag }) => [Number(v), tag.includes("data-comes-in")]);
  const f = foeFight(["ink", "kennel_dog"], ["surprise", "duck", "duck", "put_up_bars"], { bars: 20 });

  it("hangs as a sheet on every card of the hand, a card held or played loses its own, and the sum stands over it", () => {
    for (const [w, h] of [[1728, 934], [844, 390]] as const) expect(sheets(f, page(f, null, w, h)), `${w}`).toEqual([[0, 4], [1, 4], [2, 4], [3, 4]]);
    expect(over(page(f))).toEqual([[16, false]]);
    // Held, a Duck takes its own along, and the sum is what is left without it.
    expect([sheets(f, page(f, 1)), over(page(f, 1))]).toEqual([[[0, 4], [2, 4], [3, 4]], [[12, false]]]);
    const g = playIn(f, 1);
    expect([sheets(g, page(g)), over(page(g))]).toEqual([[[0, 4], [2, 4], [3, 4]], [[12, false]]]);
  });

  it("says so where that breaks it and runs it in, and END TURN shows the door on it, as it then happens", () => {
    const near = foeFight([{ key: "ink", fright: 8 }, "kennel_dog"], ["duck", "duck", "duck"], { bars: 20 });
    const drawn = page(near);
    expect(over(drawn)).toEqual([[12, true]]);
    expect(drawn).toContain("That breaks it, so it runs in, and your bars have to hold it at that door.");
    const end = press(near);
    expect([end.does, end.heads]).toEqual(["shut", 1]);
    // In the cage it minds none of them.
    const caged = foeFight([{ key: "ink", in: true }, "kennel_dog"], ["duck"], { bars: 20 });
    expect([sheets(caged, page(caged)), over(page(caged))]).toEqual([[], []]);
  });

  it("beside SCP-7416 each card has both, what it gives and what it costs", () => {
    const both = foeFight(["ink", "grub"], ["duck", "duck"], { bars: 20, hard: true });
    const drawn = page(both);
    expect([sheets(both, drawn), tagged(drawn, "data-cut").map((x) => Number(x.v))]).toEqual([[[0, 4], [1, 4]], [2, 2]]);
  });
});

// Regression (a fresh player, 2026-12-22): Act 2, the room with two Left Hands. The last of them was in the cage, bars enough were
// up and two cards were left: each said 2, END TURN showed the shut door and no hit, and 4 health went.
describe("END TURN, the slips and the turn's end say one number for SCP-7416", () => {
  const GRUB = "beast_a2_grub";
  const rooms = Object.values(pack.content.cases).filter((c) => JSON.stringify(c).includes(GRUB)).map((c) => c.id);
  const deck = pack.content.starterDeck.map((card) => ({ card, upgraded: false }));

  it("knows the rooms it is in", () => {
    expect(rooms.length).toBeGreaterThanOrEqual(2);
  });

  it.each(rooms)("%s: with none, one or all of them in the cage, few bars or enough, over its first three turns", (caseId) => {
    let grubs = 0;
    // Health for every hit of a room where nothing is shut in, on Hard too.
    const hp = 300;
    for (const hard of [false, true]) {
      let s = encounterState(pack, { caseId, difficulty: hard ? "hard" : "regular", soured: false, deck, relics: [], flags: [], hp }, 5);
      for (let turn = 1; turn <= 3 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; turn++) {
        const uids = read(s, pack).enc.enemies.filter((e) => e.enemy === GRUB && !cageIn(s, pack).inCage.includes(e.uid)).map((e) => e.uid);
        grubs += uids.length;
        for (const n of new Set([0, Math.min(1, uids.length), uids.length])) {
          for (const bars of n === 0 ? [0] : [0, 60]) {
            const f = asFight(edit(s, (es, c) => {
              es.run.hp = hp;
              c.bars = bars;
              for (const uid of uids.slice(0, n)) putIn(es, c, uid);
            }, pack));
            const drawn = page(f);
            const at = `turn ${turn}, ${hard ? "hard" : "regular"}, ${n} of ${uids.length} in, ${bars} bars`;
            // A minus before it, or in a room one hand long the fist of the one who hits (cage.tsx `hitOnly`).
            const said = /data-costs="press"[^]*?(?:−<\/span>|<\/svg>)(?:<span data-value-of="costs:press">(\d+)<\/span>)?(<span[^>]*>\+?\?)?/.exec(drawn);
            const end = press(f);
            const cuts = end.signs.reduce((sum, x) => sum + (x.kind === "cuts" ? (x.n ?? 0) * ((x.on as { readonly cards?: readonly unknown[] }).cards?.length ?? 0) : 0), 0);
            // In the dark rooms END TURN says the part he can know, "+?" after it, or "?" alone where he can know none: the cuts,
            // and on Hard what the one who came in by the door hits for, whose sign is lit.
            const { screen } = observe(f.game, f.s);
            const lit = screen.view === "encounter" ? screen.incoming.total : 0;
            expect(said?.[2] === undefined ? end.lost : cuts + lit, `${at}: END TURN`).toBe(Number(said?.[1] ?? 0));
            const slips = tagged(drawn, "data-cut").reduce((sum, x) => sum + Number(x.v), 0);
            expect(cuts, `${at}: the slips`).toBe(slips);
          }
        }
        s = act(edit(s, (es) => void (es.run.hp = hp), pack), "endTurn:press", pack).state;
      }
    }
    expect(grubs).toBeGreaterThan(0);
  });
});

describe("what SCP-4384 plays back", () => {
  const f = foeFight(["hawk", { key: "brass", fright: 2 }, { key: "brass", in: true }], ["hello", "surprise", "duck"], { bars: 14 });
  const lands = (markup: string) => tagged(markup, "data-typed-on").map(({ v, tag }) => [f.things.indexOf(Number(v)), Number(/ data-typed-n="(\d+)"/.exec(tag)![1])]);
  /** The card with the key on it: the last card drawn before it. */
  const keyOn = (markup: string): number | null => {
    const at = markup.indexOf("data-typed=");
    if (at < 0) return null;
    const uid = [...markup.slice(0, at).matchAll(/data-card-uid="(\d+)"/g)].at(-1)![1];
    return f.hand.findIndex((u) => String(u) === uid);
  };

  it("is shown on his loudest card and on each thing its noise lands on again, held or played", () => {
    expect([keyOn(page(f)), lands(page(f))]).toEqual([null, []]);
    const held = page(f, 0);
    expect(keyOn(held)).toBe(0);
    expect(lands(held).map(([i]) => i)).toEqual([0, 1, 2]);
    const g = playIn(f, 0);
    expect([keyOn(page(g)), lands(page(g))]).toEqual([0, lands(held)]);
    // Held after it, a quieter card leaves the key where it is.
    expect(keyOn(page(g, 1))).toBe(0);
    // A louder one takes it, over no thing yet, though on the hawk itself it would leave none to play it.
    const loud = playIn(foeFight([{ key: "hawk", fright: 2 }, "brass"], ["hello", "jump_scare"], { bars: 14 }), 0);
    expect(tagged(page(loud, 1), "data-typed").map((x) => x.v)).toEqual(["3"]);
  });

  it("says the Fright the turn's end then gives", () => {
    const g = playIn(f, 0);
    const shown = lands(page(g));
    const night = press(g);
    expect(night.signs.filter((s) => s.kind === "types")).toMatchObject([{ n: 2 }]);
    // The hawk itself is still loose the next day, with that much more on it.
    const own = shown.find(([i]) => i === 0)![1]!;
    expect(lineOf(night.after, 0).fright - lineOf(g, 0).fright).toBe(own);
  });
});

describe("a Angle Grinder's push from outside", () => {
  it("stands against the bars while it counts, and fainter where the card held would make it count", () => {
    const f = foeFight(["big_moth", { key: "specimen", in: true }], ["duck"], { bars: 14 });
    const { push } = lineOf(f, 0);
    expect(drawn(page(f), "data-leans")).toEqual([{ v: String(push), then: false }]);
    const g = foeFight(["big_moth", { key: "specimen", fright: 6 }], ["hello", "duck"], { bars: 14 });
    expect(drawn(page(g), "data-leans")).toEqual([]);
    expect(drawn(page(g, 1), "data-leans")).toEqual([]);
    expect(drawn(page(g, 0), "data-leans")).toEqual([{ v: String(push), then: true }]);
    expect(drawn(page(playIn(g, 0)), "data-leans")).toEqual([{ v: String(push), then: false }]);
  });
});

describe("the most one card gives SCP-076-2", () => {
  it("is over it while a card held would reach it", () => {
    const f = foeFight(["pole"], ["jump_scare", "duck"], { bars: 14 });
    expect(drawn(page(f, 0), "data-cap")).toEqual([{ v: "6", then: true }]);
    expect(lineOf(playIn(f, 0, 0), 0).fright).toBe(6);
    expect(drawn(page(f, 1), "data-cap")).toEqual([]);
  });
});

describe("Red Right Hand's net", () => {
  it("hangs by the guard with his cards in it until he runs in", () => {
    const f = foeFight(["security", "clerk"], ["surprise", "hello", "duck", "encore", "jump_scare", "put_up_bars"], { bars: 14 });
    const held = lineOf(f, 0).foe!.holds!;
    expect(drawn(page(f), "data-net")).toEqual([{ v: String(held.length), then: false }]);
    for (const uid of held) expect(tagged(page(f), "data-card-uid").filter((x) => x.v === String(uid) && x.tag.includes('data-card-zone="net"'))).toHaveLength(1);
    expect(drawn(page(foeFight([{ key: "security", in: true }, "clerk"], ["duck"], { bars: 14 })), "data-net")).toEqual([]);
  });
});

// Asked for 2026-12-22: "The last card aimed stands small in its left booth from the moment it is played, the next one takes
// its place, and as the turn ends it comes out of the right booth as what it has become."
describe("SCP-914's booths", () => {
  const on = (move: string, last: KindKey | readonly [KindKey, number] = "surprise") => foeFight([{ key: "scp_914", move }], [last, "jump_scare", "duck", "prize"], { bars: 8, pile: Array.from({ length: 6 }, () => "duck" as const) });

  it.each([["1:1", "copy"], ["Fine", "refines"], ["Very Fine", "doubles"], ["Rough", "wrecks"], ["Coarse", "halves"]])("on %s the card held stands in the left one, then the card played, with what becomes of it, at a desk and on a phone", (move, as) => {
    const f = on(move);
    const g = playIn(f, 0, 0);
    const [first, next] = [String(f.hand[0]), String(f.hand[1])];
    for (const [w, h] of [[1728, 934], [844, 390]] as const) {
      const seen = (of: FoeFight, held: number | null) => ["data-dial", "data-booth", "data-makes"].map((attr) => drawn(page(of, held, w, h), attr));
      const dial = [{ v: move, then: false }];
      expect(seen(f, null), `${w}, empty`).toEqual([dial, [], []]);
      expect(seen(f, 0), `${w}, one held`).toEqual([dial, [{ v: first, then: true }], [{ v: as, then: true }]]);
      expect(seen(f, 2), `${w}, Duck held`).toEqual([dial, [], []]);
      for (const held of [null, 2]) expect(seen(g, held), `${w}, one in it`).toEqual([dial, [{ v: first, then: false }], [{ v: as, then: false }]]);
      expect(seen(g, 1), `${w}, the next held`).toEqual([dial, [{ v: next, then: true }], [{ v: as, then: true }]]);
    }
  });

  it("says before he lets go that a card upgraded already comes out of Fine as it was, and that one it has no move for stays as it is", () => {
    expect(drawn(page(on("Fine", ["surprise", 1]), 0), "data-makes")).toEqual([{ v: "leaves", then: true }]);
    expect(drawn(page(playIn(playIn(on("Rough"), 0, 0), 3, 0)), "data-makes")).toEqual([{ v: "nothing", then: false }]);
  });

  // 2026-12-24: two copies a fight at most; the third time on 1:1 its booth had promised one more.
  it("on 1:1 with both its copies out it makes nothing of a card, held or in it, and says why", () => {
    const f = foeFight([{ key: "scp_914", move: "1:1" }], ["surprise", "duck"], { bars: 8 });
    const done = { ...f, s: edit(f.s, (_, c) => void (c.foes![f.things[0]!]!.copies = 2), f.game) };
    const makes = (of: FoeFight, held: number | null = null) => drawn(page(of, held), "data-makes").map((m) => m.v);
    expect([makes(f, 0), makes(done, 0), makes(playIn(f, 0, 0)), makes(playIn(done, 0, 0))]).toEqual([["copy"], ["nothing"], ["copy"], ["nothing"]]);
    expect(page(playIn(done, 0, 0))).toContain("Two copies have walked out of it");
  });

  // Regression (2026-12-22, played under One More Crisp): shut in and bursting out, it upgraded a card with nothing said.
  it("says on its own line what it makes of the card once it is in the cage and the cage will burst, and nothing where the door holds", () => {
    const said = (bars: number) => {
      const f = foeFight([{ key: "scp_914", move: "Fine", fright: 134 }, "clerk"], ["surprise"], { bars });
      const g = playIn(f, 0, 0);
      const [turn, then] = [turnOf(f.game, f.s)!, turnOf(g.game, g.s)!];
      expect(lineOf(g, 0).inCage).toBe(true);
      const held = turn.previews[`play:${f.hand[0]}:e${f.things[0]}`]!;
      return [signMarks(turn, null, f.things[0]!, () => "It"), signMarks(turn, held, f.things[0]!, () => "It"), signMarks(then, null, g.things[0]!, () => "It")].map((xs) => xs.map((x) => x.glyph));
    };
    expect([said(3), said(60)]).toEqual([[[], [SIGN_GLYPH.refines], [SIGN_GLYPH.refines]], [[], [], []]]);
  });

  it("shows a card's numbers in it only where they leave its name whole", () => {
    const n = (k: number) => Array.from({ length: k }, () => ({ glyph: "fright", n: 10 }) as unknown as CardNumber);
    expect([1, 2, 3].map((k) => boothNumbers(n(k), 1, 80).length)).toEqual([1, 2, 0]);
  });

  it("lets the card out of the right one as the turn ends, the left one empty, and is done with it by the next hand", () => {
    const g = playIn(on("Very Fine"), 0, 0);
    const clock = new ManualClock();
    const store = storeOf(g, clock);
    store.setSettings({ speed: "normal" });
    const seen: string[] = [];
    expect(store.send({ kind: "act", key: store.getSnapshot().model!.legal.find((l) => (l.key as string).startsWith("endTurn"))!.key })).toBeNull();
    for (let i = 0; i < 60; i++) {
      clock.advance(50);
      const markup = drawnOf(store);
      const out = tagged(markup, "data-came-out");
      if (out.length > 0) seen.push(`${out[0]!.v} ${/data-made-as="(\w+)"/.exec(out[0]!.tag)![1]} ${tagged(markup, "data-booth").length}`);
    }
    store.settleNow();
    expect([...new Set(seen)]).toEqual([`${g.hand[0]} doubles 0`]);
    expect(tagged(drawnOf(store), "data-came-out")).toEqual([]);
  });

  it.each([["Fine", "surprise", ["THIS FIGHT"]], ["Very Fine", "surprise", ["THIS FIGHT", "THIS FIGHT"]], ["Rough", "surprise", ["GONE"]], ["Coarse", "jump_scare", ["THIS FIGHT"]]] as const)("on %s the deck's drawer marks what it made for this fight, and the card's horn says the Loud of its words", (move, card, marks) => {
    const { after } = press(playIn(on(move, card), 0, 0));
    const store = storeOf(after);
    const o = store.getSnapshot().model!.obs!;
    const made = o.run.deck.filter((c) => forThisFight(o, c.uid as unknown as number) !== null);
    expect(made.map((c) => c.uid as unknown as number)).toContain(on(move, card).hand[0]);
    for (const c of made) expect(faceOf(c, c.uid as unknown as number, o).loud, c.text).toBe(Number(/Loud (\d+)\.$/.exec(c.text)![1]));
    expect(tagged(deckOf(store, 1728, 934), "data-this-fight").map((x) => x.v)).toEqual([...marks]);
    // On a phone each says it in words, whole, after its own.
    const phone = deckOf(store, 844, 390).replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ");
    for (const c of made) expect(phone).toContain(forThisFight(o, c.uid as unknown as number)!.line);
  });
});

describe("the Foxhound's barking and SCP-1370's night", () => {
  it("the barking stands on each thing that hears the card held, all the dogs' together, and on none for a quiet card", () => {
    const f = foeFight([{ key: "kennel_dog", in: true }, "kennel_dog", "clerk"], ["encore", "duck"], { bars: 20, hard: true });
    const barks = (held: number | null) => tagged(page(f, held), "data-barks-on").map(({ v, tag }) => [f.things.indexOf(Number(v)), / data-barks-n="(\d+)"/.exec(tag)![1]] as const).sort(([a], [b]) => a - b);
    expect([barks(null), barks(1), barks(0)]).toEqual([[], [], [[0, "4"], [1, "4"], [2, "4"]]]);
    const was = [0, 1, 2].map((i) => lineOf(f, i)), then = playIn(f, 0);
    expect([1, 2].map((i) => lineOf(then, i).fright - was[i]!.fright)).toEqual([3 + 4, 3 + 4]);
  });

  it("a loose SCP-1370 says how much Fright it forgets as his turn ends, and none for one the card held runs in", () => {
    const f = foeFight([{ key: "robot", fright: 6 }, "robot"], ["hello", ["found_you", 0]], { bars: 20 });
    const forgets = (held: number | null, g = f) => drawn(page(g, held), "data-forgets");
    expect([forgets(null), forgets(0)]).toEqual([[{ v: "6", then: false }], [{ v: "10", then: true }, { v: "4", then: true }]]);
    // Held over neither yet, Found You! leaves what stands; played on the first, it runs that one in.
    expect([forgets(1), forgets(null, playIn(f, 1, 0))]).toEqual([[{ v: "6", then: false }], [{ v: "2", then: false }]]);
    const night = press(f);
    expect(lineOf(night.after, 0).fright).toBe(0);
  });
});

describe("a wish of SCP-738", () => {
  const f = foeFight(["gold", "monitor"], ["surprise", "duck"], { bars: 14, hard: true });
  const wishes = (markup: string) => [...markup.matchAll(/data-card-uid="(\d+)"|(data-comes-back)=|data-harder="(\d+)"/g)].reduce<{ readonly card: number; readonly out: (readonly [number, string])[] }>((a, x) => (x[1] !== undefined ? { ...a, card: Number(x[1]) } : { ...a, out: [...a.out, [a.card, x[2] === undefined ? `+${x[3]}` : "back"] as const] }), { card: -1, out: [] }).out;
  const uid = (g: FoeFight, i: number) => g.hand[i]! as unknown as number;

  it("is on every card that would come back, and then on the one that did, with what it costs to play again", () => {
    expect(wishes(page(f)).sort()).toEqual([[uid(f, 0), "back"], [uid(f, 1), "back"]].sort());
    const g = playIn(f, 1);
    expect(g.s.run.hp).toBeGreaterThan(0);
    // Duck is in his hand again, and it alone makes the thing hit harder.
    expect(wishes(page(g))).toEqual([[uid(f, 1), "+2"]]);
    expect(wishes(page(playIn(g, 1)))).toEqual([]);
  });

  it("says over the thing how much harder it hits for the card held, and its plate does not say so again", () => {
    const g = playIn(f, 1);
    expect(drawn(page(g), "data-harder-n")).toEqual([]);
    expect(drawn(page(g, 1), "data-harder-n")).toEqual([{ v: "2", then: true }]);
  });
});

describe("what rolls off an Researcher", () => {
  it("goes by an arrow to the next in the row, with what the play then rolls on to it, and its plate does not say so again", () => {
    // Hello, Everybody! reaches them all, so it says so held over none of them yet.
    const f = foeFight([{ key: "chair", fright: 6 }, "monitor", "clerk"], ["hello", "duck"], { bars: 14 });
    expect(drawn(page(f), "data-rolls")).toEqual([]);
    const rolled = playIn(f, 0).signs.filter((s) => s.kind === "rolls");
    expect(rolled.map((s) => s.on)).toEqual([{ thing: f.things[1] }]);
    const held = page(f, 0);
    expect([drawn(held, "data-rolls"), drawn(held, "data-rolls-to")]).toEqual([[{ v: String(rolled[0]!.n), then: true }], [{ v: String(f.things[1]), then: true }]]);
    expect(signMarks(turnOf(f.game, f.s), turnOf(f.game, f.s)!.previews[`play:${f.hand[0]}`]!, f.things[1]!, () => "", OVER_IT)).toEqual([]);
  });
});

describe("the Site Security at the cage's door (2026-12-23)", () => {
  const ran = { key: "clerk", fright: 9 } as const;
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("has his hand on it while he is loose, and says before the card is let go that it shuts, or how many bars short it is and who walks out, on %s", (_, wide, high) => {
    const at = (bars: number, held: number | null): string => page(foeFight([ran, "guard"], ["hello", "duck"], { bars }), held, wide, high);
    const f = foeFight([ran, "guard"], ["hello", "duck"], { bars: 30 });
    const [clerk, guard] = f.things;
    expect(drawn(at(30, null), "data-his-door")).toEqual([{ v: String(guard), then: false }]);
    expect([drawn(at(30, 1), "data-shuts-now"), drawn(at(30, 1), "data-shuts-short")]).toEqual([[], []]);
    expect([drawn(at(30, 0), "data-shuts-now"), drawn(at(30, 0), "data-walks-out")]).toEqual([[{ v: "0", then: true }], []]);
    const short = foeFight([ran, "guard"], ["hello", "duck"], { bars: 1 });
    const out = playIn(short, 0).signs.filter((s) => s.kind === "walksOut");
    expect(out.map((s) => s.on)).toEqual([{ thing: clerk }]);
    expect([drawn(at(1, 0), "data-shuts-short"), drawn(at(1, 0), "data-walks-out")]).toEqual([[{ v: String(out[0]!.n), then: true }], [{ v: String(clerk), then: true }]]);
  });

  it("has nobody's hand on it with him in the cage", () => {
    expect(drawn(page(foeFight([{ key: "guard", in: true }, "clerk"], ["duck"], { bars: 30 })), "data-his-door")).toEqual([]);
  });
});

describe("a D-Class in the gap of the cage's door (2026-12-23)", () => {
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("says it slips out for as long as the bars are short, with the card held that would leave them short, and not with the one that puts up enough, on %s", (_, wide, high) => {
    const at = (f: FoeFight, held: number | null = null) => drawn(page(f, held, wide, high), "data-out-at-gate");
    const f = foeFight([{ key: "moth", in: true }, { key: "chair", in: true }, "monitor"], ["put_up_bars", "duck"], { bars: 6, room: MOTH_SLIPS });
    expect([at(f), at(f, 1), at(f, 0)]).toEqual([[{ v: String(f.things[0]), then: false }], [{ v: String(f.things[0]), then: false }], []]);
    const g = foeFight([{ key: "chair", in: true }, { key: "moth", fright: 7 }, "monitor"], ["hello"], { bars: 6, room: MOTH_SLIPS });
    expect([at(g), at(g, 0)]).toEqual([[], [{ v: String(g.things[1]), then: true }]]);
    // Of three in there, only the last one in.
    const h = foeFight([{ key: "moth", in: true }, { key: "moth", in: true }, { key: "moth", in: true }], ["duck"], { bars: 6, room: MOTH_SLIPS });
    expect(at(h)).toEqual([{ v: String(h.things[2]), then: false }]);
  });

  it("is said on HOLD DOOR's price, and the door then shuts on the rest", () => {
    const f = foeFight([{ key: "moth", in: true }, { key: "chair", in: true }, "monitor"], ["duck"], { bars: 6, room: MOTH_SLIPS });
    const hold = turnOf(f.game, f.s)!.ends.find((e) => e.payload === "hold")!;
    expect(costTip(hold).line).toContain("The door takes 2, past your Block, and shuts on one, but one slips out of it.");
    expect(press(f, "hold").heads).toBe(1);
  });
});

describe("SCP-1048 in the cage with a bear of its loose (2026-12-23)", () => {
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("is sewn to each loose bear, and the gate says it is let out until the last of them runs in too, on %s", (_, wide, high) => {
    const at = (f: FoeFight, held: number | null = null) => {
      const markup = page(f, held, wide, high);
      return [/ data-threads="(\d+)"/.exec(markup)?.[1] ?? null, drawn(markup, "data-out-at-gate")];
    };
    const out = (f: FoeFight) => [{ v: String(f.things[0]), then: false }];
    const f = foeFight([{ key: "scp_1048", in: true }, "bear", "bear"], ["duck"], { bars: 14, room: BEARS_LET_OUT });
    expect(at(f)).toEqual(["2", out(f)]);
    const g = foeFight([{ key: "scp_1048", in: true }, { key: "bear", fright: 7 }, "monitor"], ["hello", "duck"], { bars: 14, room: BEARS_LET_OUT });
    expect([at(g), at(g, 1), at(g, 0)[1], at(playIn(g, 0))]).toEqual([["1", out(g)], ["1", out(g)], [], [null, []]]);
    // Loose it is sewn to them already, and the scare that would send it in says it is let out (2026-12-23).
    const h = foeFight([{ key: "scp_1048", fright: 26 }, "bear", "bear"], ["duck", "surprise"], { bars: 20, room: BEARS_LET_OUT });
    expect([at(h), at(h, 0), at(h, 1)[0]]).toEqual([["2", []], ["2", []], "2"]);
    const then = turnOf(h.game, h.s)!.previews[`play:${h.hand[1]}:e${h.things[0]}`]!;
    expect([then.runsIn, then.door.slips]).toEqual([[h.things[0]], [h.things[0]]]);
  });
});

describe("the end of the turn, by Act 1's own rules", () => {
  it("SCP-650's steps lead into the cage until a Loud card is held or played", () => {
    const f = foeFight(["tapper"], ["hello", "duck"], { bars: 10 });
    expect(drawn(page(f), "data-walks-in")).toEqual([{ v: "10", then: false }]);
    expect(drawn(page(f, 1), "data-walks-in")).toEqual([{ v: "10", then: false }]);
    expect(drawn(page(f, 0), "data-walks-in")).toEqual([]);
    expect(drawn(page(playIn(f, 0)), "data-walks-in")).toEqual([]);
    expect(press(f).heads).toBe(1);
  });

  it("the other doorway stands open for one of the Same Thing, and not for two", () => {
    const f = foeFight([{ key: "twin", in: true }, { key: "twin", fright: 13 }], ["hello", "duck"], { bars: 20 });
    const other = lineOf(f, 0).name;
    expect(drawn(page(f), "data-steps-out")).toEqual([{ v: other, then: false }]);
    const g = foeFight([{ key: "twin", in: true }, { key: "twin", fright: 14 }], ["hello"], { bars: 20 });
    expect(drawn(page(g, 0), "data-steps-out")).toEqual([]);
    const alone = foeFight([{ key: "twin", fright: 14 }, "twin"], ["hello"], { bars: 20 });
    expect([drawn(page(alone), "data-steps-out"), drawn(page(alone, 0), "data-steps-out")]).toEqual([[], [{ v: lineOf(alone, 0).name, then: true }]]);
  });

  // 2026-12-23: with too few bars up, nothing said that the one alone in there would walk out of the other doorway.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("the other doorway stands there with too few bars as well, and on no line beside it, on %s", (_, wide, high) => {
    const at = (f: FoeFight, held: number | null = null) => drawn(page(f, held, wide, high), "data-steps-out");
    const f = foeFight([{ key: "twin", fright: 14 }, "twin"], ["hello", "duck"], { bars: 2 });
    const { name } = lineOf(f, 0);
    expect([at(f), at(f, 1), at(f, 0), at(playIn(f, 0))]).toEqual([[], [], [{ v: name, then: true }], [{ v: name, then: false }]]);
    // Both of them in: nobody steps out.
    expect(at(foeFight([{ key: "twin", in: true }, { key: "twin", in: true }], ["duck"], { bars: 2 }))).toEqual([]);
    const shut = foeFight([{ key: "twin", in: true }, "twin"], ["duck"], { bars: 40 });
    expect([at(shut), page(shut, null, wide, high).includes("other doorway as the door shuts")]).toEqual([[{ v: name, then: false }], false]);
  });

  // 2026-12-23: only a small mark on the line of the one in the cage had said it.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("each loose Field Medic has hold of whom it takes back out, from the card held on, on %s", (_, wide, high) => {
    const at = (f: FoeFight, held: number | null = null) => tagged(page(f, held, wide, high), "data-pulls").map(({ v, then, tag }) => ({ on: Number(v), by: Number(/ data-pulls-by="(\d+)"/.exec(tag)![1]), then }));
    const f = foeFight(["storm_arm", { key: "moth", fright: 7 }, { key: "chair", in: true }], ["hello", "duck"], { bars: 40 });
    const [arm, moth, chair] = f.things;
    expect([at(f), at(f, 1), at(f, 0)]).toEqual([[{ on: chair, by: arm, then: false }], [{ on: chair, by: arm, then: false }], [{ on: moth, by: arm, then: true }]]);
    expect(at(playIn(f, 0))).toEqual([{ on: moth, by: arm, then: false }]);
    const two = foeFight(["storm_arm", "storm_arm", { key: "moth", in: true }, { key: "chair", in: true }], ["duck"], { bars: 40 });
    expect(at(two).map((x) => [x.by, x.on])).toEqual([[two.things[0], two.things[3]], [two.things[1], two.things[2]]]);
  });

  // 2026-12-23: only a word on his sign said which cell he would burn.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("an open padlock hangs on the cell SCP-8647 opens with its next move, from the card that shuts it on, on %s", (_, wide, high) => {
    const at = (f: FoeFight, held: number | null = null) => tagged(page(f, held, wide, high), "data-cell-burns").map((x) => x.then);
    const f = foeFight(["snake", { key: "brass", in: true }, "kennel_dog"], ["slam", "duck"], { bars: 20 });
    // The cell this turn's end shuts is the open cage still, so there it is drawn as what is to come.
    expect(at(f)).toEqual([true]);
    expect([at(playIn(f, 0)), at(playIn(f, 0), 1)]).toEqual([[false], [false]]);
    expect(at(press(playIn(f, 0)).after)).toEqual([]);
    expect(at(foeFight(["snake", "kennel_dog"], ["duck"]))).toEqual([]);
  });

  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("O-5's move has what it adds beside it while his Block is short of it, on %s", (_, wide, high) => {
    const adds = (f: FoeFight, held: number | null = null) => {
      const markup = page(f, held, wide, high), of = markup.slice(markup.indexOf(`data-intent-of="${thingFigure(f.things[0]!)}"`)).split("data-intent-of=")[1]!;
      return [.../data-chip-glyph="hit" data-chip-n="(\d+)"/g[Symbol.matchAll](of)].map((m) => Number(m[1]));
    };
    const f = foeFight([{ key: "director", move: "Hold Him" }], ["duck", "duck"]);
    const [hit, more] = adds(f);
    expect([hit! > 5 && hit! <= 10, more, adds(f).length]).toEqual([true, 2, 2]);
    // The card held that makes his Block enough takes it away, and so does the card played.
    const one = playIn(f, 0);
    expect([adds(one).length, adds(one, 1).length, adds(playIn(one, 1)).length]).toEqual([2, 1, 1]);
  });

  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("SCP-682's bar is notched where this turn's Fright makes it grow back, and no other's is, on %s", (_, wide, high) => {
    const at = (f: FoeFight) => drawn(page(f, null, wide, high), "data-brink").map((x) => x.v);
    const f = foeFight(["scp_682", "crawler"], ["surprise", "duck"]);
    expect([at(f), at(playIn(f, 0, 0))]).toEqual([["40"], ["40"]]);
    expect(at(foeFight([{ key: "scp_682", fright: 30 }], ["duck"]))).toEqual(["70"]);
    expect(at(foeFight(["crawler"], ["duck"]))).toEqual([]);
  });

  // 2026-12-22: a phone's plate said 12 with 18 up, and nothing said why.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("the bars that are too new for SCP-4975 are pale, and the plate counts the old ones once it is in, on %s", (_, wide, high) => {
    const at = (g: FoeFight, held: number | null = null): string => page(g, held, wide, high);
    const plate = (markup: string): string => /data-value-of="bars"[^>]*>(\d+)</.exec(markup)?.[1] ?? "none";
    const f = foeFight([{ key: "old_wing", fright: 20 }], ["put_up_bars", "surprise"], { bars: 6 });
    expect(drawn(at(f), "data-too-new")).toEqual([]);
    expect(drawn(at(f, 0), "data-too-new")).toEqual([{ v: "6", then: true }]);
    const g = playIn(f, 0);
    expect([drawn(at(g), "data-too-new"), plate(at(g))]).toEqual([[{ v: "6", then: false }], "12"]);
    // On a phone the tag gives way to what a held scare will do; a desk has room for both.
    expect(drawn(at(g, 1), "data-too-new")).toEqual(wide === 750 ? [] : [{ v: "6", then: false }]);
    const h = playIn(g, 1, 0);
    expect([drawn(at(h), "data-too-new"), plate(at(h)), viewOf(h).door.short]).toEqual([[{ v: "6", then: false }], "6", 4]);
    // In its room they are pale in the cage from the turn they go up, the Thing loose or not (2026-12-23).
    const pale = (g: FoeFight): number => at(g).split("data-pale-rod").length - 1 + behindOf(rodsOf(viewOf(g))).pale;
    expect([pale(f), pale(g), pale(h)]).toEqual([0, 6, 6]);
    // Through the beat of a door that has shut on it, the plate counts every bar left.
    expect(barsDrawn(shutOn(viewOf(h), 4))).toBe(8);
  });

  // 2026-12-23: held over it, a scare showed what it would push and not that no bar put up after it would hold it.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("a card held that sends SCP-4975 in says how short the old bars are and that it gets out, on %s", (_, wide, high) => {
    const at = (bars: number, held: number | null): string => page(foeFight([{ key: "old_wing", fright: 20 }], ["put_up_bars", "surprise"], { bars }), held, wide, high);
    const signs = (markup: string) => [drawn(markup, "data-short-then"), drawn(markup, "data-gets-out").length];
    expect(signs(at(6, null))).toEqual([[], 0]);
    expect(signs(at(6, 0))).toEqual([[], 0]);
    expect(signs(at(6, 1))).toEqual([[{ v: "4", then: true }], 1]);
    expect(signs(at(0, 1))).toEqual([[{ v: "10", then: true }], 1]);
    expect(signs(at(10, 1))).toEqual([[], 0]);
  });

  // 2026-12-23: two moths flew in behind the one he scared, and only a small number on their plates had said they would.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("everyone who runs in with the card held has a path to the cage, the moths behind it too, on %s", (_, wide, high) => {
    const f = foeFight([{ key: "moth", fright: 6 }, "moth", "moth"], ["hello", "duck"], { bars: 12 });
    const at = (held: number | null): string => page(f, held, wide, high);
    expect([drawn(at(null), "data-goes"), drawn(at(1), "data-goes"), drawn(at(0), "data-goes"), drawn(at(0), "data-stays")]).toEqual([[], [], [{ v: "3", then: true }], []]);
    expect(viewOf(playIn(f, 0)).things.filter((x) => x.inCage)).toHaveLength(3);
  });

  it("the Fox Breacher's ram stands at his side with what his Block leaves, where a door would shut without it", () => {
    const rams = (markup: string) => tagged(markup, "data-rams").map(({ v, then, tag }) => ({ n: v, left: / data-rams-left="(\d+)"/.exec(tag)![1], then }));
    const f = foeFight(["third_chair", { key: "moth", fright: 6 }], ["hello", "duck"], { bars: 10, hard: true });
    expect([rams(page(f)), rams(page(f, 1)), rams(page(f, 0))]).toEqual([[], [], [{ n: "8", left: "8", then: true }]]);
    const g = playIn(f, 0);
    expect([rams(page(g)), rams(page(g, 1))]).toEqual([[{ n: "8", left: "8", then: false }], [{ n: "8", left: "3", then: false }]]);
    // The offer's own numbers hold the ram, and so does the press.
    const o = turnOf(g.game, g.s)!.ends[0]!.hits;
    expect([o.total, press(g).lost]).toEqual([8 + 8, 8 + 8]);
  });
});

describe("the Extra Dog on the stage", () => {
  const art = (f: FoeFight, play?: string): string => {
    const b = boxFor({ w: 1728, h: 934 });
    if (!b.ok) throw new Error("no box");
    const m = storeOf(f).getSnapshot().model;
    return unstanced(sceneOf(play === undefined ? m : { ...m, play: play as NonNullable<Shape["model"]["play"]> }, b.box)!.figures.find((x) => x.id === thingFigure(f.things[0]!))!.art)[0];
  };
  it("sits as long as its sign says it will, and is on its feet once it would hit", () => {
    const company = foeFight(["extra_dog", "specimen"], ["duck"], { bars: 14 });
    const alone = foeFight(["extra_dog"], ["duck"], { bars: 14 });
    expect([company, alone].map((f) => press(f).signs.some((s) => s.kind === "sits"))).toEqual([true, false]);
    expect([company, alone].map((f) => art(f).endsWith("_up"))).toEqual([false, true]);
    // So it is while the card held sends its company in, and not while one is held that does no such thing (2026-12-23).
    const near = foeFight(["extra_dog", { key: "monitor", fright: 28 }], ["surprise", "duck"], { bars: 14 });
    expect([`play:${near.hand[0]}:e${near.things[1]}`, `play:${near.hand[0]}:e${near.things[0]}`, `play:${near.hand[1]}`].map((k) => art(near, k).endsWith("_up"))).toEqual([true, false, false]);
    // The body says it, and its line wears no mark for it.
    expect(signMarks(turnOf(company.game, company.s), null, company.things[0]!, () => "", OVER_IT)).toEqual([]);
  });
});

describe("SCP-966 in the picture", () => {
  /** Whether each of them is drawn as the camera loses it (skin/numbers1.ts). */
  const gone = (f: FoeFight): readonly boolean[] => {
    const store = storeOf(f);
    const b = boxFor({ w: 1728, h: 934 });
    if (!b.ok) throw new Error("no box");
    const figures = sceneOf(store.getSnapshot().model, b.box)!.figures;
    return f.things.map((uid) => figures.find((x) => x.id === thingFigure(uid))!.art.split("+").includes("unseen"));
  };
  const f = foeFight(["shoes", "shoes", "monitor"], ["duck", "duck", "duck"]);
  it("is out of it while his next card misses it, each on its own beat", () => {
    expect([f, playIn(f, 0), playIn(playIn(f, 0), 1)].map(gone)).toEqual([[false, true, false], [true, false, false], [false, true, false]]);
    expect([0, 1, 2].map((i) => lineOf(f, i).foe?.misses === true)).toEqual(gone(f));
  });
  it("is drawn by a line in seven then, and whole while a card finds it", () => {
    const share = (key: string): number => { const { root, animate } = makeCast(key); for (const t of [5, 5.4, 6]) animate(t, 0, 0); return root.userData["gone"] as number; };
    expect([share("enemy/beast_shoes"), share("enemy/beast_shoes+unseen")].map((x) => x > 0.7)).toEqual([false, true]);
  });
});

// Regression (the sweep over the scripted frames, 2026-12-22): a card SCP-738 hands back was said to leave the
// hand, and SCP-650 to leave a cage it was not in.
describe("what the page says its controls do is what their steps do, under the things' own rules", () => {
  /** Each claim on the page, by what it is of, with the step's word against it where there is one. */
  const claims = (f: FoeFight, w?: number, h?: number) =>
    saysIn(page(f, null, w, h)).flatMap((c) => {
      if ("bad" in c) throw new Error(c.bad);
      return c.on.map((key) => {
        const r = client.engine.step(f.s as Shape["state"], key as ActionKey);
        if (!r.ok) throw new Error(r.reason);
        return { of: c.of, what: c.what, key, against: heldTo(client, c, client.engine.observe(f.s as Shape["state"]), client.engine.observe(r.state)) };
      });
    });
  const said = (f: FoeFight, of: string, w?: number, h?: number) => [...new Set(claims(f, w, h).filter((c) => c.of.startsWith(of)).map((c) => `${c.what}${c.against === null ? "" : `, but ${JSON.stringify(c.against)}`}`))];

  it.each([["a desk", 1728, 934], ["a phone", 844, 390]] as const)("the card SCP-738 hands back stays in the hand, and leaves it the second time, on %s", (_, w, h) => {
    const f = foeFight(["gold"], ["duck", "duck"]);
    expect(said(f, "card:", w, h)).toEqual(["stays"]);
    expect(said(playIn(f, 0), "card:", w, h)).toEqual(["leaves"]);
  });

  // Regression (the sweep, 2026-12-24): Got Your Nose! was said to leave the hand, and it comes back where its thing runs in.
  it.each([["a desk", 1728, 934], ["a phone", 844, 390]] as const)("Got Your Nose! stays where each it can go to brings it back, and leaves on the others where one does not, on %s", (_, w, h) => {
    const near = { key: "monitor", fright: pack.content.enemies[thingId("monitor")]!.hp - 5 } as const;
    expect(said(foeFight([near], ["got_your_nose"]), "card:", w, h)).toEqual(["stays"]);
    const f = foeFight([near, "monitor"], ["got_your_nose"]);
    expect(claims(f, w, h).filter((c) => c.of.startsWith("card:")).map((c) => [c.what, c.key.endsWith(`:e${f.things[1]}`), c.against])).toEqual([["leaves", true, null]]);
  });

  it("SCP-650 is loose before and after a burst it walked into, and leaves for its cell where the door shuts", () => {
    const ends = (f: FoeFight) => claims(f).filter((c) => c.of.startsWith("thing:")).map((c) => [c.key, c.what, c.against]);
    expect(ends(foeFight(["tapper"], ["duck"]))).toEqual([["endTurn:press", "stays", null], ["endTurn:hold", "leaves", null]]);
    expect(ends(foeFight(["tapper"], ["duck"], { bars: 20 }))).toEqual([["endTurn:press", "leaves", null]]);
  });
});

describe("what the cage asks, before anybody is in it (2026-12-23)", () => {
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("the places of the rods a SCP-3008-2's wall still needs stand empty from the first turn, and what is asked is pale until it is in, on %s", (_, wide, high) => {
    const at = (f: FoeFight, held: number | null = null, more = 0) => {
      const markup = page(f, held, wide, high);
      const [chip] = tagged(markup, "data-asked");
      return { empty: markup.split("data-empty-rod").length - 1 + behindOf({ ...rodsOf(viewOf(f)), more }).empty, asked: chip?.v ?? null, loose: chip?.tag.includes("data-loose") ?? null, met: / data-met="(\w+)"/.exec(chip?.tag ?? "")?.[1] ?? null };
    };
    const f = foeFight(["fence_walker", "monitor"], ["put_up_bars", "duck"]);
    const g = playIn(f, 0);
    expect([at(f), at(f, 0, 6).empty, at(g)]).toEqual([{ empty: 12, asked: "wall-12", loose: true, met: null }, 6, { empty: 6, asked: "wall-12", loose: true, met: null }]);
    const inside = (bars: number) => at(foeFight([{ key: "fence_walker", in: true }, "monitor"], ["duck"], { bars }));
    expect([inside(8), inside(12)]).toEqual([{ empty: 4, asked: "wall-12", loose: false, met: "false" }, { empty: 0, asked: "wall-12", loose: false, met: "true" }]);
    // A Mole Rat asks for few to spare: that is no picture of rods.
    expect(at(foeFight(["crawler", "monitor"], ["duck"], { bars: 6 }))).toEqual({ empty: 0, asked: "spare-4", loose: true, met: null });
    expect(at(foeFight(["monitor"], ["duck"]))).toEqual({ empty: 0, asked: null, loose: null, met: null });
  });

  // As asked, 2026-12-23: a card one cannot play now is pale in the hand, and nothing else says it.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("the cards that only put bars up go pale once somebody is in the cage beside a Hammer Down, and while a card is held that sends one in, on %s", (_, wide, high) => {
    const pale = (f: FoeFight, held: number | null = null): number => page(f, held, wide, high).split("data-pale=").length - 1;
    const f = foeFight(["gate_guard", { key: "moth", fright: 7 }], ["put_up_bars", "put_up_bars", "hello", "duck"], { bars: 20 });
    expect([pale(f), pale(f, 3), pale(f, 2), pale(playIn(f, 2))]).toEqual([0, 0, 2, 2]);
    expect(pale(foeFight([{ key: "monitor", in: true }, "monitor"], ["put_up_bars", "duck"], { bars: 20 }))).toBe(0);
  });

  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("the other cards he aims go pale while one is held over a thing beside Dr. Gears, on %s", (_, wide, high) => {
    const f = foeFight(["hider", "monitor"], ["surprise", "surprise", "found_you", "duck"]);
    const held = (over: number | null): number => {
      const store = storeOf(f);
      store.send({ kind: "local", msg: { t: "aim", card: f.hand[0]! as unknown as number } });
      const m = store.getSnapshot().model!, key = over === null ? null : (`play:${f.hand[0]}:e${f.things[over]}` as ActionKey);
      const o = observe(f.game, f.s) as unknown as BeastObs, turn = turnOf(f.game, f.s)!;
      const pales = palesIn(o, turn.cage, key === null ? null : turn.previews[key]!, { uid: f.hand[0]! as unknown as number, aimed: true });
      return presentedHand(m)!.hand.filter((h) => pales(h, m.legal.some((l) => l.action.t === "play" && (l.action.card as unknown as number) === h.uid && l.action.target !== null))).length;
    };
    expect([held(null), held(1)]).toEqual([0, 2]);
    expect(page(f, null, wide, high)).not.toContain("data-pale=");
  });
});
