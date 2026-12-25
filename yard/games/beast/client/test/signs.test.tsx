// The things' own rules as the fight's page draws them (signs.tsx; 2026-12-22): each sign stands where it happens, drawn
// from the fight itself, and what a card held would make is what the play then makes. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/signs.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { EnemyView } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { act, read } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, keyBy, lineOf, plain, playIn, press, viewOf } from "../../test/helpers/foe-fight.ts";
import { game as pack } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { keyOf } from "../../mechanics/cage/foes/index.ts";
import { QUIET_FOR } from "../../mechanics/cage/foes/scp_939.ts";
import { BOSSES_LATER } from "../acts.ts";
import client from "../index.tsx";
import { turnOf } from "../turn.tsx";
import { frightLine } from "../cage.tsx";
import { intentOf } from "../table.tsx";
import type { Shape } from "../shape.tsx";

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

/** The page a store draws now. */
function drawnOf(store: Store<Shape>, w = 1728, h = 934): string {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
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

  // Regression (2026-12-22): the plate of one that waits past its nerve said "-1 more Fright to break".
  it("names no Fright left to an exact break once its nerve is gone", () => {
    const g = playIn(f, 0);
    expect(lineOf(g, 2)).toMatchObject({ waits: true, inCage: false });
    expect(lineOf(g, 2).fright).toBeGreaterThan(lineOf(g, 2).nerve);
    expect(page(g)).not.toMatch(/-\d+ more Fright to break/);
  });
});

describe("D-9341's day", () => {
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
  it("is a dashed fist on turn after turn of every room only over what then hits for that number, on the very next turn or, with two arrows after it, on the one after", () => {
    let held = 0;
    for (const [i, c] of Object.values(pack.content.cases).entries()) {
      const difficulty = i % 2 === 0 ? "regular" : "hard";
      let s = encounterState(pack, { caseId: c.id, difficulty, soured: false, deck: Array(5).fill({ card: kindId("duck"), upgraded: false, tier: 0 }), relics: [], flags: [], hp: 900, act: c.act }, 1) as FoeFight["s"];
      const over = (): Map<number, readonly { readonly glyph: string; readonly n: number | null; readonly times: number; readonly later?: true; readonly turns?: number }[]> => new Map(s.screen.screen !== "encounter" ? [] : enemiesOf(asFight(s)).map((e) => [e.uid as unknown as number, intentOf(e, false, pack)?.chips ?? []]));
      let soon = new Map<number, number | null>();
      for (let t = 1; t <= 6 && s.screen.screen === "encounter"; t++) {
        const now = over();
        s = act(s, "endTurn:press", pack).state as FoeFight["s"];
        if (s.screen.screen !== "encounter") break;
        // One that somebody else's explosion got into the cage (SCP-7598) strikes from in there or not at all. SCP-650 walks in as a turn
        // without a sound ends, and SCP-2303 for the cards he keeps: out of the burst again they strike harder than a turn before.
        const itself = new Set(enemiesOf(asFight(s)).flatMap((e) => (["tapper", "ink"].includes(keyOf(e.enemy)) ? [e.uid as unknown as number] : [])));
        const caged = new Set(viewOf(asFight(s)).things.flatMap((x) => (x.inCage ? [x.uid] : [])));
        for (const [uid, chips] of over()) {
          if (caged.has(uid) || itself.has(uid)) continue;
          const hits = chips.filter((y) => y.glyph === "hit").map((y) => (y.n ?? 0) * y.times), here = `${c.id}, ${difficulty}, turn ${t}`;
          if (soon.has(uid)) expect(hits, here).toContain(soon.get(uid));
          for (const x of now.get(uid) ?? []) if (x.glyph === "winds" && x.turns === undefined) {
            held += 1;
            expect(x.later, c.id).toBe(true);
            expect(hits, here).toContain(x.n);
          }
        }
        soon = new Map([...now].flatMap(([uid, chips]) => chips.flatMap((x) => (x.glyph === "winds" && x.turns === 2 ? [[uid, x.n] as const] : []))));
      }
    }
    expect(held).toBeGreaterThan(50);
  });

  // Regression (a player by mouse, 2026-12-25): SCP-939 did nothing to whoever played nothing Loud, so sitting still was the best play. What it has for him is there before he plays a card.
  it("counts SCP-939's bites for his breath before he plays a card, and says which they are", () => {
    const over = (f: FoeFight) => intentOf(enemiesOf(f)[0]!)!.chips.map(({ n, times, per, tip }) => [times, per, tip.endsWith(`${times === 1 ? "once" : "twice"} at least, for it hears you breathe: ${n! * times} so far.`)]);
    let f = foeFight(["scp_939"], ["hello"], { hp: 500 });
    for (let turn = 0; turn < QUIET_FOR.regular; turn++) f = press(f).after;
    expect(over(f)).toEqual([[1, "loud", true]]);
    expect(over(press(f).after)).toEqual([[2, "loud", true]]);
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

describe("SCP-3125's second fight on the page", () => {
  const PHONE = [844, 390] as const, DESK = [1728, 934] as const;
  /** Its second fight, the turn ended `turns` times. */
  function room(turns: number): FoeFight {
    const deck = Array.from({ length: 10 }, () => ({ card: kindId("duck"), upgraded: false, tier: 0 }));
    let s = encounterState(pack, { caseId: BOSSES_LATER.cases.last[1], difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
    for (let t = 0; t < turns; t++) {
      s = structuredClone(s);
      if (s.screen.screen === "encounter") s.screen.enc.player.block = 200;
      s = act(s, "endTurn:press", pack).state;
    }
    return { game: pack, s, hand: [], things: [] };
  }

  // 2026-12-24, as asked: they all attack at once, so over each of them stands its own hit and END TURN says the sum. On a
  // phone the chips under one of five covered the next, so the number stands over its head.
  it("says over each limb the hit it brings as this turn ends, a fist as over anything that hits, and on END TURN what they take together", () => {
    for (const [w, h] of [DESK, PHONE]) {
      const f = room(5), markup = page(f, null, w, h);
      const chips = [...markup.matchAll(/<[a-z][^>]*data-chip-glyph="([a-z]+)"[^>]*>/gi)].flatMap(([tag, glyph]) => (/ data-chip-n="(\d+)"/.exec(tag) === null ? [] : [[glyph, Number(/ data-chip-n="(\d+)"/.exec(tag)![1])] as const]));
      expect(chips.filter(([glyph]) => glyph === "hit"), `${w} by ${h}`).toEqual([45, 40, 35, 30, 25].map((n) => ["hit", n]));
      expect(turnOf(f.game, f.s)!.ends.map((o) => o.hits.total)).toEqual([45 + 40 + 35 + 30 + 25]);
      const under = markup.slice(markup.indexOf("data-end-under"));
      expect(under.slice(0, under.indexOf("</button>")).replace(/<[^>]*>/g, " "), `${w} by ${h}: on END TURN`).toMatch(/\D175\s+HEALTH/);
    }
  });
});

