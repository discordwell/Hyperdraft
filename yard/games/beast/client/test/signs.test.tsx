// What stands over and under a thing, on the cage and in the words behind a sign (KEPT.md B3 to B6, B18 to B20, R8, R15, R16).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/signs.test.tsx

import { createElement, Fragment, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { type Action, cloneState, dealsOf, type EnemyDef, type EnemyView, gameForRun, type GameState, type LegalAction, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { shareAlike } from "../../../../packages/protocol/src/credits.ts";
import { creditsMarkup } from "../../../../packages/shell/node/credits-page.tsx";
import { App, ASK_WORDS, Page } from "../../../../packages/shell/src/app/App.tsx";
import { PartsContext, StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Beat, GameShape, MotionLevel, Send, StageProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { movesAhead } from "../../../../packages/wiki/src/behaviour.ts";
import { story } from "../../bible/story.ts";
import { GATES } from "../../content/act3/index.ts";
import { ACT_THREE_THINGS } from "../../content/act3/things.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game, game as pack } from "../../content/index.ts";
import { BAG, COUNTED, fightId, STARSTRUCK, trophyId } from "../../content/keys.ts";
import { kindId, type KindKey } from "../../mechanics/cage/cards.ts";
import { keyOf, saysOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { QUIET_FOR } from "../../mechanics/cage/foes/scp_939.ts";
import { guestTitle } from "../../mechanics/cage/ops/crowd.ts";
import { jitteryTitle } from "../../mechanics/cage/ops/marks.ts";
import { GIVES_HYPE, onCameraNow } from "../../mechanics/cage/ops/show.ts";
import { CRISP } from "../../mechanics/cage/tuning.ts";
import { MARKS, numberWord } from "../../mechanics/cage/words.ts";
import { CAGE, type CageState, type Trophies, TROPHY_KEYS, type TrophyKey } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { act, edit, read } from "../../test/helpers/cage-fixture.ts";
import { type FoeFight, foeFight, keyBy, lineOf, plain, playIn, press, type ThingPut, viewOf } from "../../test/helpers/foe-fight.ts";
import { BOSSES_LATER } from "../acts.ts";
import { look, stage } from "../art.tsx";
import { cues } from "../beats.tsx";
import { asksOf, CageCounts, CagePlate, CLASS_NAME, DareChips, endLine, Ends, frightLine, heldOffLine, pushOfLine, ThingLine, thingPick } from "../cage.tsx";
import { SHARED } from "../credits.ts";
import { DRESS } from "../dress.tsx";
import { counted, engine } from "../engine.tsx";
import { figureLine } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import client, { words } from "../index.tsx";
import { Mores } from "../one-hand.tsx";
import { backIn, payTip } from "../pay.tsx";
import { phoneFightLayout } from "../phone/fight.tsx";
import { lineChips } from "../phone/marks.tsx";
import { PHONE_NARROW, PHONE_SHORT, PHONE_SIZES, wrap } from "../phone/rect.tsx";
import { type BeastEvent, type BeastObs, type BeastState, type CageThing, type CageTold, type CageTurn, type CageView, type CardPick, type Model, type PlayPreview, type Shape, type ThingAfter, thingFigure, VALUE, ZONE } from "../shape.tsx";
import { unstanced } from "../skin/foe-acts.ts";
import { toldAfter } from "../slice.tsx";
import { encounterOf, type FightLayout, hoverSays, intentOf, layoutFrom, type LayoutInput, layoutOf, movesLine, sceneWith, sizeOf, traitsLine, withTaken } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { asWho, whoOf } from "../who.ts";
import { script } from "./scripted.ts";

// The things' own rules as the fight's page draws them (signs.tsx; 2026-12-22): each sign stands where it happens, drawn
describe("the signs", () => {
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
});

// SCP-173 on the page (its-eye.ts), the owner's ruling of 2026-12-25 (BRIEF 5.162): the third card in a row that isn't aimed at
// it brings one very hard blow. The promise: nobody loses it without having seen it before the card was let go, on a desk and
describe("SCP-173's eye", () => {
  const HAND = ["put_up_bars", "put_up_bars", "duck", "surprise", "hello", "put_up_bars"] as const, DUCK = 2, SURPRISE = 3;
  /** The page with a card of the hand held, or none. */
  function page(f: FoeFight, [w, h]: readonly [number, number], held: number | null = null): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), box = boxFor({ w, h }, h < 500 ? "phone" : "desk");
    if (!box.ok) throw new Error("no box");
    store.setSettings({ speed: "instant" });
    store.loadFixture(f.s as Shape["state"]);
    store.settleNow();
    if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box })));
  }
  /** The signs over its head, each its glyph and its number. */
  const signs = (markup: string, f: FoeFight): readonly string[] =>
    (markup.split(`data-intent-of="${thingFigure(f.things[0]!)}"`)[1] ?? "").split("data-intent-of=")[0]!.split(" data-chip-glyph=").slice(1).map((chip) => `${/^"([a-z]+)"/i.exec(chip)![1]} ${/data-chip-n="(\d+)"/.exec(chip)?.[1]}`);
  /** What each card says it brings down on him, left to right; none of one that brings nothing. */
  const brings = (markup: string): readonly number[] => [...markup.matchAll(/ data-brings="(\d+)"/g)].map((m) => Number(m[1]));

  describe.each([["a desk", 1728, 934], ["a phone", 844, 390]] as const)("SCP-173 on %s", (_, w, h) => {
    const size = [w, h] as const, f = foeFight(["scp_173", "tapper"], [...HAND]), hit = lineOf(f, 0).foe!.snaps!;
    const once = playIn(f, 0), brink = playIn(once, 1), ducked = read(playIn(f, DUCK).s, f.game).enc.player.block;

    it("shows how many cards it still lets pass, and its fist once the next one moves it", () => {
      expect([f, once, brink].map((g) => [signs(page(g, size), g), brings(page(g, size))])).toEqual([
        [["lets 2"], []],
        [["lets 1"], []],
        [[`hit ${hit}`], [hit - ducked, hit, hit]],
      ]);
    });

    it("says before each card is let go what that card then costs, and costs nothing over SCP-173 itself", () => {
      const { previews } = turnOf(brink.game, brink.s)!, health = brink.s.run.hp;
      const plays = Object.keys(previews).filter((k) => k.startsWith("play:"));
      expect(plays.length).toBeGreaterThan(4);
      for (const [i] of HAND.entries()) for (const on of [null, 0, 1]) {
        const key = `play:${f.hand[i]}${on === null ? "" : `:e${f.things[on]}`}`, pv = previews[key];
        if (pv === undefined) continue;
        const then = playIn(brink, i, on);
        expect([pv.hp, health - (pv.strikes?.left ?? 0)], key).toEqual([then.s.run.hp, then.s.run.hp]);
        expect([pv.strikes === undefined, pv.things[String(f.things[0])]!.lets], key).toEqual([on === 0, lineOf(then, 0).foe!.lets]);
      }
      // Its fist goes where a card is held that can be aimed at it, and stays where one is held that can't.
      expect([SURPRISE, DUCK].map((i) => signs(page(brink, size, i), f))).toEqual([["lets 2"], [`hit ${hit}`]]);
    });
  });
});

// What the Grey Man does in his fight that nobody else does: his field takes a card into his palm (client/palm.tsx), and his
// first blow has no walk, the lamps go out for it, and they sink for his strongest (client/his-lights.tsx).
describe("the Grey Man", () => {
  const e = client.engine;
  type Told = { readonly at: number; readonly told: CageTold | null; readonly beats: readonly Beat[]; readonly event: BeastEvent | null };

  /** A fight with him, each step laid out as the replay lays it, with what the page has been told by each cue. */
  class Fight {
    s: BeastState;
    readonly him: number;
    constructor(him: ThingPut, hand: Parameters<typeof foeFight>[1] = []) {
      const f = foeFight([him], hand, { hp: 200 });
      this.s = f.s as GameState as BeastState;
      this.him = f.things[0]!;
    }
    legal(starts: string): string {
      const key = e.legal(e.observe(this.s)).map((l) => l.key as string).find((k) => k.startsWith(starts));
      if (key === undefined) throw new Error(`nothing legal starts with ${starts}`);
      return key;
    }
    step(starts: string, level: MotionLevel = "lively"): readonly Told[] {
      const was = this.s, before = e.observe(was);
      const r = e.step(was, e.legal(before).find((l) => l.key === this.legal(starts))!.key);
      if (!r.ok) throw new Error(r.reason);
      this.s = r.state;
      const obs = e.observe(r.state);
      const { cues: laid } = layoutReplay<Shape>(e.present(was), { shown: e.shown(r.log, before, obs), panels: [] }, { engine: e, cues, obs, before, timing: { level, reach: () => 500 } } as unknown as Parameters<typeof layoutReplay<Shape>>[2], "normal");
      let told: CageTold | null = null;
      return laid.map((c) => {
        told = toldAfter(told, c);
        return { at: c.at, told, beats: c.beats, event: c.cue.t === "event" ? c.cue.event : null };
      });
    }
  }
  const isField = (x: Told) => x.event?.e === "mech" && x.event.ev === "field";
  const beatsIn = <K extends Beat["beat"]>(x: Told, kind: K) => x.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind);
  const NORMAL = { settings: { speed: "normal", motion: "lively" } };

  const box = boxFor({ w: 1728, h: 934 });
  if (!box.ok) throw new Error("no box");
  const model = (s: BeastState, told: CageTold | null = null) => ({ obs: e.observe(s), shown: e.observe(s), view: e.present(s), told, legal: [], aim: null, rest: null, scene: 0, shell: NORMAL }) as unknown as Model;
  const look = (s: BeastState, told: CageTold | null = null) => sceneWith(DRESS)(model(s, told), box.box)!;
  const his = (scene: ReturnType<typeof look>) => scene.figures.find((f) => f.art.startsWith("enemy/beast_grey"))!;

  describe("the Grey Man's field takes a card", () => {
    const second = (level: MotionLevel) => {
      const f = new Fight("grey", ["duck", "duck", "duck"]);
      f.step("play:");
      return { f, laid: f.step("play:", level) };
    };

    // Regression (a player, 2026-12-24): "Nothing on the table says that the next card will cost one; I had to count."
    it("shows before each card whether it costs one of the hand: his arm half up and a card in the sign's palm, or neither", () => {
      const f = new Fight("grey", ["duck", "duck", "duck", "duck"]);
      const shows = () => ({
        asks: unstanced(his(look(f.s)).art)[1].includes("asks"),
        sign: withTaken(null, e.observe(f.s).turn, f.him, null)?.chips.map((c) => [c.glyph, c.n, c.tip]),
        held: [0, 1].map((takes) => withTaken(null, e.observe(f.s).turn, f.him, { takes })?.chips.map((c) => [c.glyph, c.tip]).flat()),
      });
      const held = [["takesNone", "This card costs you no other card."], ["takes", "This card costs you a card from your hand."]];
      const free = { asks: false, sign: [["takesNone", null, "The next card you play costs you no other card."]], held };
      const costs = { asks: true, sign: [["takes", 1, "The next card you play costs you a card from your hand."]], held };
      expect(shows()).toEqual(free);
      f.step("play:");
      expect(shows()).toEqual(costs);
      f.step("play:");
      expect(shows()).toEqual(free);
    });

    it("only empties his hand with motion off", () => {
      const { laid } = second("off");
      expect(laid.some(isField)).toBe(true);
      expect(laid.flatMap((x) => beatsIn(x, "card")).some((b) => b.to === ZONE.palm)).toBe(false);
      expect(laid.every((x) => x.told?.palm === undefined)).toBe(true);
    });
  });
});

// The Doorman's furnace on the fight's page (furnace.tsx; mechanics/cage/foes/gate_fire.ts): the card that burns as the
// turn ends is in the burning man's hand before the press, the one a held card would put there too, and the door is shut
describe("the furnace", () => {
  const HIT = ACT_THREE_THINGS.gate_fire.moves[1]!.hit;
  const deck = ["duck", "duck", "hello", "hello", "surprise"].map((k) => ({ card: `beast_${k}`, upgraded: false, tier: 0 as const }));
  /** Whoever is out runs in, with bars enough, and the door shuts on them. */
  const shutIn = (s: GameState): GameState => {
    const full = edit(s, (es, cage) => {
      for (const e of es.enc.enemies) {
        e.hp = 0;
        if (!cage.inCage.includes(e.uid)) cage.inCage.push(e.uid);
      }
      cage.bars = 400;
      es.run.hp = es.run.maxHp;
    }, pack);
    const r = step(pack, full, { t: "endTurn", payload: "press" }, { events: false });
    if (!r.ok) throw new Error("refused");
    return r.state;
  };
  /** The turn after his first form is shut in: he is back, with the furnace. */
  const back = shutIn(encounterState(pack, { caseId: GATES.fire, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1));
  const hand = (s: GameState) => read(s, pack).enc.piles.hand.map((c) => ({ uid: c.uid as unknown as number, card: String((s as never as { run: { deck: Record<string, { card: string }> } }).run.deck[c.uid]!.card) }));
  const played = (s: GameState, uid: number): GameState => {
    const a = legalActions(pack, s).find((l) => l.action.t === "play" && (l.action.card as unknown as number) === uid)!;
    const r = step(pack, s, a.action, { events: false });
    if (!r.ok) throw new Error("refused");
    return r.state;
  };

  const SIZES = [[1728, 934], [844, 390]] as const;
  function storeOf(s: GameState): Store<Shape> {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    return store;
  }
  function shown(s: GameState, held: number | null, [w, h]: readonly [number, number]): { readonly html: string; readonly l: FightLayout } {
    const store = storeOf(s);
    if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: held } });
    const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return { html: renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box }))), l: layoutOf(store.getSnapshot().model, b.box) as FightLayout };
  }
  const lit = (html: string): readonly string[] => /data-burns="(\d+)" data-burns-n="(\d+)"( data-preview)?/.exec(html)?.slice(1) ?? [];

  describe("the Doorman's furnace", () => {
    it.each(SIZES)("holds up the card that burns, and hangs what he hits for over its arch, at %i by %i", (...size) => {
      const hello = hand(back).find((c) => c.card === "beast_hello")!, duck = hand(back).find((c) => c.card === "beast_duck")!;
      // None played: the biggest number of the hand. One held: that one, before it is played.
      expect(lit(shown(back, null, size).html).slice(0, 2)).toEqual([String(hand(back).find((c) => c.card === "beast_surprise")!.uid), "6"]);
      expect(lit(shown(back, hello.uid, size).html)).toEqual([String(hello.uid), "4", " data-preview"]);
      const now = played(back, hello.uid);
      expect(lit(shown(now, null, size).html)).toEqual([String(hello.uid), "4", undefined]);
      expect(lit(shown(now, duck.uid, size).html)).toEqual([String(duck.uid), "5", " data-preview"]);
      const { html, l } = shown(now, null, size);
      expect(html).toContain(`data-region="furnace" data-shut="false" data-fed="0"`);
      expect(html).toContain(String(HIT + 4));
      const him = l.things.find((t) => t.stand === "loose")!, arch = l.furnace!;
      expect(arch.x).toBeGreaterThanOrEqual(l.cage.x + l.cage.w);
      expect(him.box.x).toBeGreaterThanOrEqual(arch.x + arch.w);
      expect(him.box.x + him.box.w).toBeLessThanOrEqual(l.window.x + l.window.w);
      if (size[0] > 1000) expect(l.stands.get(him.figure)!.intent).toMatchObject({ x: arch.x + arch.w / 2 });
    });
  });
});

// What the small fry's rules will do, as the fight's page draws it before he does it (fry-signs.tsx; 2026-12-24): chalk while
describe("the small fry", () => {
  const SIZES = { desk: [1728, 934], phone: [844, 390] } as const;

  /** The fight's page with a card of the hand held, over nothing yet, or none. */
  function page(f: FoeFight, form: keyof typeof SIZES, held: number | null = null): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(f.s as Shape["state"]);
    store.settleNow();
    if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
    const [w, h] = SIZES[form], b = boxFor({ w, h }, form);
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  }

  /** What carries an attribute: its value, and whether it is chalk. */
  const signs = (markup: string, attr: string): readonly (readonly [value: string, chalk: boolean])[] =>
    [...markup.matchAll(/<[a-z][^>]*>/g)].flatMap(([tag]) => {
      const v = new RegExp(` ${attr}="([^"]*)"`).exec(tag)?.[1];
      return v === undefined ? [] : [[v, tag.includes("data-preview=")] as const];
    });

  describe.each(["desk", "phone"] as const)("the small fry's signs on a %s", (form) => {
    // Regression (played, 2026-12-24): with one of these in the cage Hammer Down knocks every bar down, and the sign still said half.
    it("that none goes up at all, where Hammer Down is there and somebody is in the cage", () => {
      const f = foeFight(["gate_guard", { key: "scrap", in: true }, "scrap"], ["put_up_bars", "duck"], { bars: 3 });
      expect([signs(page(f, form), "data-no-bars"), signs(page(f, form), "data-half-bars")]).toEqual([[[String(f.things[0]), false]], []]);
      expect(viewOf(playIn(f, 0)).bars).toBe(3);
      expect(signs(page(foeFight(["gate_guard", "scrap"], ["duck"]), form), "data-half-bars")).toEqual([["1", false]]);
    });

    /** The chips of the sign over each thing of the row: what each is, and its number. */
    const over = (m: string, f: FoeFight): readonly (readonly string[])[] => {
      const rows = [...m.matchAll(/data-intent-of="([^"]*)"/g)].map((x) => ({ who: x[1]!, at: x.index }));
      return f.things.map((uid) => {
        const i = rows.findIndex((x) => x.who === thingFigure(uid));
        return i < 0 ? [] : [...m.slice(rows[i]!.at, rows[i + 1]?.at).matchAll(/data-chip-glyph="([^"]*)"[^>]*?data-chip-n="(\d+)"/g)].map(([, glyph, n]) => `${glyph} ${n}`);
      });
    };

    // Regression (played, 2026-12-24): both squads said they would shoot the man in front, whom the first one's shots break; and with him in a cage
    // that was going to burst the squad showed a fist with 0, and then shot him for 5.
    it("over a tiny squad, whom it will shoot once its turn comes, and never a fist with 0", () => {
      const f = foeFight([{ key: "hands", fright: 6 }, "scout", "scout"]);
      expect(press(f).signs.map((x) => [x.kind, x.foe])).toEqual([["shoots", f.things[1]]]);
      const [, first, second] = over(page(f, form), f);
      expect(first).toEqual(["scare 5"]);
      expect(second!.some((c) => c.startsWith("scare") || c === "hit 0")).toBe(false);
      const g = foeFight([{ key: "hands", in: true }, "scout"]);
      expect(press(g)).toMatchObject({ does: "burst", signs: [{ kind: "shoots", foe: g.things[1] }] });
      expect(over(page(g, form), g)[1]).toEqual(["scare 5"]);
    });

    // Regression (played, 2026-12-24): the gull a card had just brought stood in a cage that burst with a full fist, and never hit.
    it("over a gull that has just come, a dashed fist: it hits next turn", () => {
      const f = playIn(foeFight([{ key: "gull", in: true }, "clerk"], ["duck", "duck"], { bars: 0 }), 0);
      const came = viewOf(f).things.at(-1)!.uid, m = page(f, form), all = { ...f, things: [came] };
      expect(over(m, all)[0]!.map((c) => c.split(" ")[0])).toEqual(["winds"]);
    });

    // Regression (played, 2026-12-24): what a lizard takes and what it gives back were one yellow chip, what it had eaten stood nowhere, and the cage's sum left it out.
    it("on a lizard, what it takes next and what it gives back, two chips, and that in the cage's sum", () => {
      const ate = (inCage: boolean): FoeFight => {
        const f = foeFight(["lizard", "clerk"], [], { bars: 12, hp: 200 }), g = { ...f, s: press(f).after.s };
        return inCage ? { ...g, s: edit(g.s, (_es, c) => void ((c.inCage = [f.things[0]!]), (c.bars = 12)), g.game) } : g;
      };
      const loose = page(ate(false), form), caged = page(ate(true), form);
      expect([signs(loose, "data-gives-back").map(([n]) => n), loose.includes(">−2<")]).toEqual([["4"], true]);
      expect([signs(caged, "data-gives-back").map(([n]) => n), signs(caged, "data-gives-back-in"), caged.includes(">−2<")]).toEqual([["4"], [["4", false]], false]);
      const cage = viewOf(ate(true));
      expect(payTip(cage.pays, backIn(cage)).title).toBe("This cage pays 5");
    });
  });

  // Regression (played, 2026-12-24): "Everything else finds he."
  it("a cat in a suit is said as a man and a cat", () => {
    const said = asWho("SCP-4723", saysOf("beast_a2_suit", false)!);
    expect(said).toBe("A card you aim at the man goes over the cat. Everything else finds the cat.");
  });
});

// How much a thing's plate and hover say (plate-signs.ts, table.tsx `hoverSays`): four signs beside its nerve bar and the
// rest behind "+3", and a hover of ten lines at 1728. Regression (two first-time players at the front gate, 2026-12-22): by
// their tenth turn the Doorman's plate held eight small signs, and pointing at him opened some 24 lines.
describe("a plate's words", () => {
  /** A thing of the pack alone in a room, as the page is given it. */
  function alone(d: Pick<EnemyDef, "id">) {
    const { s } = foeFight([{ key: d.id }]);
    const o = engine.observe(s) as BeastObs;
    return { enemy: encounterOf(o)!.enemies[0]!, thing: o.turn!.cage.things[0] };
  }

  describe("a thing's hover", () => {
    it("is ten lines at most with its name and its last line, whatever the thing and whatever it does next, and says what it does from there", () => {
      let seen = 0;
      // What he asks for, and his slip with it, are his hover's two sentences: his moves are on his page.
      const untold: readonly string[] = ["SCP-049"];
      for (const d of Object.values(game.content.enemies) as EnemyDef[]) {
        const { thing, enemy } = alone(d);
        // A prop (a door, the terminal) has no nerve and no line.
        // One that stays in the cage makes no move, and its hover is the cage's (chained.tsx).
        if (thing === undefined || staysIn(d.id)) continue;
        seen += 1;
        for (const a of d.pattern.actions) {
          const says = hoverSays({ enemy: d.id as string, stands: figureLine("loose", thing), asks: asksOf(thing) !== "", next: { intent: enemy.intent === null ? null : { ...enemy.intent, action: a.id } } });
          expect(wrap(says, 14, 286).lines + 2, `${d.name}, ${a.name}: ${says}`).toBeLessThanOrEqual(10);
        }
        const says = hoverSays({ enemy: d.id as string, stands: figureLine("loose", thing), asks: asksOf(thing) !== "", next: enemy });
        // In the turns it opens with, the sign over its head has its move, and the hover goes on from the one after.
        // One that does nothing on its own turn has none to tell of (SCP-173).
        if (enemy.intent === null) {
          expect(says, d.name).not.toContain("Next: ");
          continue;
        }
        const [now, then] = movesAhead(game, d, enemy.intent.action, 2);
        if (untold.includes(d.name)) expect(says, d.name).not.toMatch(/Next: |After this move|in order/);
        else if (!says.includes("After this move")) expect(says, d.name).toContain(now);
        else if (then !== undefined) expect(says, d.name).toContain(then);
      }
      expect(seen).toBeGreaterThan(40);
    });
  });
});

// A card's preview shows every count the card changes (LN675, the Mac's browser check of the hosted build, 2026-12-20:
// "a card that adds Hype does not show the Hype in its preview"). The preview read Hype off the cage's view, which holds
// none until a card in the deck reads it, and the counts by his plate drew Hype's ghost only once one did, so Wait For It
// ("Gain 2 Hype") showed nothing while held. Held here over the pool: every card of the pack, at either face, played on a
// fight's first turn and on the turn after its first play, and with the Stick of Chalk's Fright waiting. A count the page
// draws after the play (facts.tsx `truth`, the numbers the screen checks hold the page to) that the play changes is the
// preview's; and the counts by his plate draw the preview's Hype and chalk as a ghost. A card that draws shows nothing of
// what it would draw (turn.tsx `previewsOf`), and every card is free, so the counts are the cage's and his Block. From
// yard/:
describe("one more crisp", () => {
  /** What the page shows of a state, read once: this file asks each state several things, and changes none it has asked (2026-12-23). */
  const looked = new WeakMap<BeastState, BeastObs>();
  function look(s: BeastState): BeastObs {
    const o = looked.get(s) ?? engine.observe(s);
    looked.set(s, o);
    return o;
  }

  /** The plays offered now, by key. */
  const playsOf = (s: BeastState): readonly ActionKey[] => engine.legal(look(s)).flatMap((l) => (l.action.t === "play" ? [l.key] : []));

  // ---- under a deal ----------------------------------------------------------------------------------------------------------

  describe("a turn under a deal (2026-12-22)", () => {
    it("one-more-crisp: a card held shows the same whatever comes up next, Buffering too", () => {
      const deal = dealsOf(game).find((d) => d.id === "one-more-crisp")!;
      const dealt = gameForRun(game, { tuning: deal.tuning });
      const deck = [...Array.from({ length: 6 }, () => ({ card: kindId("put_up_bars"), upgraded: false })), { card: game.content.hardJunk, upgraded: false }];
      const s = encounterState(asItWas(dealt), { caseId: fightId("moths"), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 3) as BeastState;
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      const caged = s.screen.enc.enemies[0]!;
      caged.hp = 0;
      (s.screen.enc.mech![CAGE] as unknown as CageState).inCage.push(caged.uid as unknown as number);
      const isJunk = (uid: number): boolean => s.run.deck[uid as never]!.card === game.content.hardJunk;
      const shown = [true, false].map((junkFirst) => {
        const t = cloneState(s as GameState) as BeastState;
        if (t.screen.screen !== "encounter") throw new Error("no fight");
        const { piles } = t.screen.enc;
        // The last card Buffering cannot be is in his hand, so the next may be it.
        t.screen.enc.turnState.played = CRISP.safe - 1;
        piles.unseen = [...piles.unseen].sort((a, b) => (Number(isJunk(b as unknown as number)) - Number(isJunk(a as unknown as number))) * (junkFirst ? 1 : -1));
        return { pv: look(t).turn!.previews, after: engine.step(t, playsOf(t)[0]!) };
      });
      expect(shown[0]!.pv).toEqual(shown[1]!.pv);
      // The play itself is told apart: Buffering lets out what is in the cage.
      const inCage = shown.map(({ after }) => (after.ok && after.state.screen.screen === "encounter" ? (after.state.screen.enc.mech![CAGE] as unknown as CageState).inCage.length : -1));
      expect(inCage).toEqual([0, 1]);
    });
  });
});

// The cage's parts (cage.tsx) drawn from real fights of beast's pack, each turn read through the client's own
// `turnOf`: the plate on the cage, the line under each thing, the ends of the turn, the counts a card brings and the
// dares. Every number they draw is the view's or the turn's, by its field; a short cage reads short; the held door
// stands only while the pack offers it; the pick mark only on the thing the held card takes; every chip and control
// anchors a tooltip in a person's words, each count's in the module's own sentence; no ink is red or orange; and what
describe("the cage", () => {
  // ---- fights of the pack -------------------------------------------------------------------------------------------------

  type Deck = readonly (readonly [KindKey, number])[];

  const deckOf = (d: Deck) => d.flatMap(([k, n]) => Array.from({ length: n }, () => ({ card: kindId(k), upgraded: false })));

  /** A fight of the moths' room (three D-Class that ask nothing of their own) with this deck, on a run seed, his trophies held. */
  function fight(d: Deck, runSeed = 1, caseKey: Parameters<typeof fightId>[0] = "moths", relics: readonly TrophyKey[] = []): GameState {
    return plain(encounterState(asItWas(game), { caseId: fightId(caseKey), difficulty: "regular", soured: false, deck: deckOf(d), relics: relics.map(trophyId), flags: [], hp: game.content.economy.maxHp }, runSeed));
  }

  /** The first run seed whose first hand holds at least these cards. */
  function fightWithHand(d: Deck, want: Partial<Record<KindKey, number>>): GameState {
    for (let s = 1; s < 500; s++) {
      const state = fight(d, s);
      const o = observe(game, state);
      if (o.screen.view !== "encounter") continue;
      const hand = o.screen.hand.map((h) => h.card as string);
      if (Object.entries(want).every(([k, n]) => hand.filter((c) => c === (kindId(k as KindKey) as string)).length >= n!)) return state;
    }
    throw new Error(`no seed deals ${JSON.stringify(want)}`);
  }

  /** Plays the first card of this kind in hand, aimed at `target` (a thing's uid) where it is aimed. */
  function play(state: GameState, k: KindKey, target: number | null = null): GameState {
    const o = observe(game, state);
    if (o.screen.view !== "encounter") throw new Error("not in a fight");
    const uid = o.screen.hand.find((h) => (h.card as string) === (kindId(k) as string))?.uid;
    const l = o.legal.find((x) => x.action.t === "play" && x.action.card === uid && (target === null || x.action.target === target));
    if (l === undefined) throw new Error(`no play of ${k}${target === null ? "" : ` at ${target}`}`);
    return stepped(state, l.action);
  }

  function stepped(state: GameState, a: Action): GameState {
    const r = step(game, state, a);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(a)}`);
    return r.state;
  }

  const turn = (state: GameState): CageTurn => {
    const t = turnOf(game, state);
    if (t === null) throw new Error("no turn waits on the player");
    return t;
  };

  const enemies = (state: GameState) => {
    const o = observe(game, state);
    return o.screen.view === "encounter" ? o.screen.enemies : [];
  };

  const SURPRISES: Deck = [["surprise", 10]];

  /** A moth frightened past its nerve into the cage, the bars at none: the cage short, both ends offered. */
  function shortCage(relics: readonly TrophyKey[] = []): GameState {
    const s0 = fight(SURPRISES, 1, "moths", relics);
    const moth = enemies(s0)[0]!.uid;
    return play(play(s0, "surprise", moth), "surprise", moth);
  }

  // ---- drawing --------------------------------------------------------------------------------------------------------------

  function store(labels = false) {
    const s = new Store({ randomSeed: () => 1, strict: true, game: { ...tiny, glyphs }, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    s.setSettings({ speed: "instant", labels });
    return s;
  }

  const render = (el: ReactElement, labels = false): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store(labels) as unknown as Store<GameShape> }, el));

  const BOX = { x: 0, y: 0, w: 220, h: 60 };
  const ENDS_BOX = { x: 0, y: 0, w: 236, h: 170 };
  const send: Send<Shape> = () => undefined;

  /** Every part of the cage a fight page draws for this state, with `card` held (its content id) where given. */
  function parts(state: GameState, opts: { readonly card?: string | null; readonly labels?: boolean; readonly owed?: readonly number[] } = {}): { readonly markup: string; readonly t: CageTurn } {
    const t = turn(state);
    const es = enemies(state);
    const card = opts.card ?? null;
    const el = createElement(
      Fragment,
      null,
      createElement(CagePlate, { cage: t.cage, box: BOX, preview: null }),
      ...t.cage.things.map((x) => createElement(ThingLine, { key: x.uid, thing: x, enemy: es.find((e) => e.uid === x.uid) ?? null, box: BOX, preview: null, pick: thingPick(t.cage, card, x.uid) })),
      createElement(Ends, { ends: t.ends, free: null, hp: 70, box: ENDS_BOX, send, disabled: false }),
      createElement(CageCounts, { cage: t.cage, chalk: t.chalk, box: BOX, preview: null }),
      createElement(DareChips, { dare: t.dare, things: [], owed: opts.owed ?? [], box: BOX }),
    );
    return { markup: render(el, opts.labels), t };
  }

  // ---- reading the markup ---------------------------------------------------------------------------------------------------

  type Attrs = Readonly<Record<string, string>>;
  const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
  const unescape = (s: string): string => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

  /** Every element's attributes, and every run of text with the attributes of the elements it stands in, innermost last. */
  function walk(markup: string): { readonly elements: readonly Attrs[]; readonly texts: readonly { readonly text: string; readonly path: readonly Attrs[] }[] } {
    const elements: Attrs[] = [];
    const texts: { text: string; path: Attrs[] }[] = [];
    const stack: { name: string; attrs: Attrs }[] = [];
    for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
      if (m[5] !== undefined) {
        texts.push({ text: unescape(m[5]), path: stack.map((s) => s.attrs) });
        continue;
      }
      const name = m[2]!;
      if (m[1] === "/") {
        const i = stack.map((s) => s.name).lastIndexOf(name);
        if (i >= 0) stack.length = i;
        continue;
      }
      const attrs: Attrs = Object.fromEntries([...m[3]!.matchAll(/([^\s=]+)(?:="([^"]*)")?/g)].map((a) => [a[1]!, unescape(a[2] ?? "")]));
      elements.push(attrs);
      if (m[4] !== "/" && !VOID.has(name.toLowerCase())) stack.push({ name, attrs });
    }
    return { elements, texts };
  }

  /** The numbers drawn in text: each with the field of the innermost element that names one, or what else holds it. */
  function numbersIn(markup: string): { readonly n: number; readonly field: string | null; readonly path: readonly Attrs[] }[] {
    return walk(markup).texts.flatMap((t) => {
      const m = t.text.match(/\d+/);
      if (m === null) return [];
      const field = [...t.path].reverse().find((a) => a["data-value-of"] !== undefined)?.["data-value-of"] ?? null;
      return [{ n: Number(m[0]), field, path: t.path }];
    });
  }

  /** The parts drawn from each fight the tests read. */
  function scenes(): readonly { readonly name: string; readonly state: GameState; readonly card?: string }[] {
    const first = fight([["surprise", 4], ["put_up_bars", 3], ["duck", 2], ["hello", 1]]);
    const short = shortCage();
    const burst = stepped(short, { t: "endTurn", payload: "press" } as Action);
    // Worth the Hype reads Hype: since T5 r5 the cage shows Hype only in a deck that holds a card which reads it (words.ts
    // `hypeShown`), and Hype Man alone makes it.
    const show = fightWithHand([["hype_man", 3], ["air_horn", 3], ["last_to_leave", 2], ["unboxing", 2]], { hype_man: 1, last_to_leave: 1 });
    const shown = play(play(show, "hype_man"), "last_to_leave");
    const picks = fightWithHand([["surprise", 5], ["last_one", 5]], { surprise: 1, last_one: 1 });
    const picked = play(picks, "surprise", enemies(picks)[1]!.uid);
    const marked0 = fightWithHand([["selfie", 5], ["creepy_mask", 5]], { selfie: 1, creepy_mask: 1 });
    const [m1, m2] = enemies(marked0);
    const marked = play(play(marked0, "selfie", m1!.uid), "creepy_mask", m2!.uid);
    return [
      { name: "the first turn", state: first },
      { name: "a short cage", state: short },
      { name: "after a burst", state: burst },
      { name: "Hype, this turn's Loud and a dare", state: shown },
      { name: "Last One In held", state: picked, card: kindId("last_one") as string },
      { name: "Starstruck and Jumpy", state: marked },
    ];
  }

  // ---- the tests ---------------------------------------------------------------------------------------------------------------

  describe("a card held over the nerve bar", () => {
    function preview(t: CageTurn, uid: number, key: string) {
      const thing = t.cage.things.find((x) => x.uid === uid)!;
      const after = t.previews[key]!.things[String(uid)]!;
      const markup = render(<ThingLine thing={thing} enemy={null} box={BOX} preview={after} pick={null} />);
      const numbers = numbersIn(markup);
      const read = (field: string) => numbers.find((n) => n.field === field)?.n;
      const fig = thingFigure(uid);
      const mark = walk(markup).elements.find((a) => a["data-preview"] !== undefined && a["role"] === "img")!;
      expect(read(VALUE.frightAfter(fig))).toBe(thing.fright === after.fright ? undefined : after.fright);
      expect(mark["data-tip-line"]).toBeTruthy();
      expect(mark["aria-label"]).toContain(mark["data-tip"]!);
      expect(mark["aria-label"]).toContain(mark["data-tip-line"]!);
      return { markup, fig, read, mark, after };
    }

    it("marks only the exact break between a point short and a point past", () => {
      const s = fight([["hello", 10]]);
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      // One Hello, Everybody! on three neighbouring Fright totals.
      s.screen.enc.enemies.forEach((e, i) => { e.hp = 5 - i; });
      const t = turn(s);
      const key = Object.keys(t.previews)[0]!;
      for (const [i, x] of t.cage.things.entries()) {
        const { markup, fig, read, mark, after } = preview(t, x.uid, key);
        expect(after.fright - x.nerve).toBe(i - 1);
        expect(markup.includes('data-gate="lit"'), "the gate is lit at the exact break alone").toBe(i === 1);
        const push = numbersIn(markup).filter((n) => n.path.some((a) => a["data-glyph"] === "push" || String(a["aria-label"] ?? "").startsWith("Push: "))).map((n) => n.n);
        expect(push, "what goes past it stands on its push").toEqual(i === 2 ? [x.push, x.push + 1] : [x.push]);
        expect(mark["data-runs-in"]).toBe(i > 0 ? fig : undefined);
        if (i === 0) expect(mark["data-tip-line"]).toContain("1 more Fright");
        if (i === 1) {
          expect(mark["data-tip"]).toMatch(/exact/i);
          expect(mark["data-tip-line"]).toContain("with no extra push");
        }
        if (i === 2) expect(mark["data-tip"]).toContain("1 more push");
      }
    });
  });

  // Regressions (the verifier, T7 r10, 2026-12-15): with each of these drawn wrong or not at all, every test of the client
  // and the gate passed. screen.truth holds every number the page draws to the facts, and nothing asked that a count the
  // turn holds is drawn, nor that a line says what the engine does.
  describe("what the cage's parts must show (each held here, as nothing else held it)", () => {
    const all = scenes();
    const drawnOf = (markup: string) => new Map(numbersIn(markup).filter((x) => x.field !== null && !x.path.some((a) => a["data-preview"] !== undefined)).map((x) => [x.field!, x.n]));

    // 2026-12-10, beast LN24 and L61: the end-turn control keeps its plain words, and so does the held door; the shell's
    // dress spec holds "END TURN" word for word on its fixture only, so these are held here word for word.
    it("keep the ends' plain words, END TURN and HOLD DOOR, word for word", () => {
      const { markup } = parts(shortCage());
      expect(markup).toContain(">END TURN<");
      expect(markup).toContain(">HOLD DOOR<");
    });
  });

  // Regression (T7 r11, left open; G2 r1, 2026-12-17): a hold that would cost the last of his health is not offered (the
  // door's `holdOff`, T5 r7 F5), and HOLD DOOR was gone with nothing on the page saying why. The next-video disc's tooltip says.
  describe("a hold not offered", () => {
    // Regression (a fresh player, 2026-12-22): HOLD DOOR was offered at 18 health over a SCP-3008-2 that steps over so low a
    // wall, and a door that shut on nobody said "The door shuts on zero: one cell, out of the fight".
    it("is said where the held door would keep nobody in, and a door that shuts on nobody says so", () => {
      const row = [{ key: "fence_walker", in: true }, "monitor"] as const;
      const short = turn(foeFight(row, [], { bars: 8 }).s);
      expect(short.ends.map((e) => [e.payload, e.does])).toEqual([["press", "burst"]]);
      expect(heldOffLine(short.cage.door)).toBe("You can't hold the door: nobody would stay in.");
      const low = turn(foeFight(row, [], { bars: 11 }).s);
      const press = low.ends[0]!;
      expect([low.ends.length, press.does, press.caught]).toEqual([1, "shut", []]);
      const line = endLine(press);
      expect(line).toMatch(/^The door shuts on nobody\. Everything in the cage gets out again\. /);
      expect(render(createElement(Ends, { ends: low.ends, free: null, hp: 70, box: ENDS_BOX, send, disabled: false }))).toContain("The door shuts on nobody");
      expect(heldOffLine(low.cage.door)).toBeNull();
    });
  });

  describe("a thing's push chip", () => {
    // Regression (G2 r1 p1, the first-timer, 2026-12-17): the chip's picture was the thing's class, and nothing on the fight
    // page named it.
    it("names behind its hover the class its mark shows", () => {
      for (const cls of ["safe", "euclid", "keter"] as const) {
        const line = pushOfLine({ uid: 1, name: "x", cls, nerve: 8, fright: 0, panic: 0, push: 3, inCage: false, out: 0, marks: [], family: [] });
        expect(line, cls).toContain(`Its class is ${CLASS_NAME[cls]}.`);
      }
    });

    // Regression (a first-time player, 2026-12-22): under Found Footage a caged Forget-Me-Not said "9. That is 7 of its own and 2 for
    // its panic", and its page that it pushes 5: the trophy's 2 had no name. Each part of any thing's push is said by what
    // gives it.
    it("says each part of the push by what gives it", () => {
      const bare = viewOf(foeFight(["lab_rat"], ["knitted"])).things[0]!;
      expect(pushOfLine(bare), "with no trophy").not.toContain("of its own");
      const f = foeFight(["lab_rat"], ["knitted"], { trophies: ["found_footage", "seekers_lamp"] });
      const [rat] = f.things;
      const x = viewOf({ ...f, s: play(f.s, "knitted", rat) }).things[0]!;
      const own = x.push - x.pushed!.reduce((a, p) => a + p.n, 0);
      expect(own, "its page's number").toBe(bare.push);
      expect(pushOfLine(x)).toMatch(new RegExp(`with ${x.push}: ${own} of (?:its|his) own, \\d+ from .+ and \\d+ from .+\\.`));
      expect(pushOfLine(x)).toContain("from Found Footage");
      const g = foeFight(["rats"], ["duck"]);
      const swarm = viewOf({ ...g, s: play(g.s, "duck") }).things[0]!;
      expect(pushOfLine(swarm)).toMatch(/: \d+ of its own and 2 by its own rule\./);
    });
  });
});

// The words unit's tests (T7 r10, 2026-12-15; round 1's, at the tag beast-v0.5, less the pen): the run's introduction,
// the words the client hands the shell (index.tsx `words`) and its credits, held to docs/yard/harness/WORDS.md, the
// game's voice page, the send-up's lines (LN12, B5.26) and the cage's own rules and numbers.
describe("the words", () => {
  /** A page's words as the credits check reads them: tags dropped, entities said, one space between words. */
  const textOf = (html: string): string =>
    html
      .replace(/<[^>]+>/g, " ")
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();

  describe("the credits", () => {
    const credited = (story.strings ?? []).filter((s) => s.path.startsWith("credits/"));
    const shown = creditsMarkup(client as never);
    const lines = [...shown.page.matchAll(/<p[^>]*data-credit[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({ text: textOf(m[1]!), html: m[1]! }));

    // LN356 (the HV check: a client that copied the bible's line as written said nothing of sharing alike).
    it("says on a share-alike source's own line that what the game makes from it is shared under the same licence", () => {
      for (const s of credited.filter((x) => shareAlike(x.text))) expect([s.path, lines.some((l) => l.text.includes(s.text) && l.text.includes(SHARED))]).toEqual([s.path, true]);
    });
  });
});

describe("he, she and it", () => {
  const THINGS = Object.values(pack.content.enemies as Readonly<Record<string, EnemyDef>>);
  const NO_TROPHIES = Object.fromEntries(TROPHY_KEYS.map((k) => [k, false])) as unknown as Trophies;
  const PICKS: readonly CardPick[] = ["runTwo", "runNow", "brawl", "soothe", "lockOne"];

  /** Every line the page can say about a thing, desk and phone, wherever it stands and whatever is on it. */
  function linesOf(d: EnemyDef): readonly string[] {
    const says = saysOf(d.id, false);
    const loose = { uid: 1, name: d.name, cls: "safe", nerve: 14, fright: 3, panic: 0, push: 5, inCage: false, out: 0, marks: [], family: [], ...(says === null ? {} : { foe: { ask: keyOf(d.id), says } }) } as CageThing;
    const caged: CageThing = { ...loose, fright: 17, panic: 3, push: 8, inCage: true };
    const held: CageThing = { ...loose, fright: 16, waits: true, keptBy: "Fox Shield" };
    const marked: CageThing = {
      ...loose,
      out: 2,
      worn: true,
      marks: [MARKS.spooked, MARKS.prize, MARKS.hiding, MARKS.hidingCaged, MARKS.stopped, MARKS.halved],
      family: [
        { id: "jittery", title: jitteryTitle(2), n: 2, tip: "This lasts until a door shuts on it." },
        { id: "onCamera", title: `${GIVES_HYPE} 2`, n: 2, tip: onCameraNow(2) },
        { id: "guest", title: guestTitle(1, NO_TROPHIES), n: 1, tip: "Its cell, your dares and your cards all count it that way." },
      ],
    };
    const statuses = { [STARSTRUCK]: 1, ...(d.id.includes("_gate_") ? { [BAG]: 2 } : {}), ...(d.id === "beast_grey" ? { [COUNTED]: 2 } : {}) };
    const enemy = { block: 0, statuses: statuses as never, enemy: d.id };
    const after = (x: CageThing, p: Partial<ThingAfter>): ThingAfter => ({ fright: x.fright, panic: x.panic, push: x.push, inCage: x.inCage, ...p });
    const chips = (x: CageThing, pick: CardPick | null, p: ThingAfter | null, calming = false) => lineChips(x, enemy, client.words.block, pick, p, calming).map((c) => `${c.tip.title}. ${c.tip.line}`);
    const intents = d.pattern.actions.flatMap((a) => {
      const f = foeFight([{ key: keyOf(d.id), move: a.name }], [], { room: "room_1048" });
      const o = observe(f.game, f.s);
      const e = o.screen.view === "encounter" ? o.screen.enemies[0]! : null;
      return e === null ? [] : [intentOf(e), intentOf({ ...e, intent: { ...e.intent!, hesitate: true } }), intentOf(e, true)];
    });
    return [
      ...([["coming", null], ["shut", null], ["cage", caged], ["loose", loose], ["loose", held], ["loose", { ...loose, worn: true }]] as const).map(([stand, x]) => figureLine(stand, x as CageThing | null, d.name)),
      ...[loose, caged, held, { ...loose, inCage: true }].map(frightLine),
      ...chips(marked, null, null),
      ...PICKS.flatMap((pick) => chips(caged, pick, null)),
      ...[after(loose, { fright: 14, inCage: true }), after(loose, { fright: 9, inCage: true }), after(loose, { fright: 17, panic: 3, inCage: true, push: 8 }), after(loose, { push: 2 })].flatMap((p) => chips(loose, null, p)),
      ...chips(caged, null, after(caged, { panic: 0, fright: 14, push: 5 }), true),
      ...intents.flatMap((i) => i?.chips.map((c) => c.tip) ?? []),
      ...[null, ...d.pattern.actions.map((a) => a.id)].map((next) => movesLine(d.id, undefined, next) ?? ""),
      traitsLine(d.id) ?? "",
    ];
  }

  const sentences = (lines: readonly string[]): readonly string[] => [...new Set(lines.flatMap((l) => l.split(/(?<=[.!?]) /)))];

  describe("who a thing is", () => {
    // Regression (a first-time player, 2026-12-22): the Site Security's hover said "he cuts 3 of your bars", then "at 14 it
    // runs into the cage" and "Its moves".
    it.each(THINGS.map((d) => [d.name, d] as const))("is one through every line about %s", (_, d) => {
      const said = sentences(linesOf(d));
      if (whoOf(d) === "it") {
        expect(said.filter((s) => /\b(?:he|him|his|she|her)\b/i.test(s))).toEqual([]);
        return;
      }
      // What "it" still is there: another thing in his own rule, or his Fright and his panic.
      const own = [saysOf(d.id, false), ...(d.traits ?? []).map((t) => t.says)].join(" ");
      const bare = d.pattern.actions.reduce((lines, a) => lines.map((s) => s.replaceAll(a.name, "")), said);
      expect(bare.filter((s) => /\b(?:it|its|itself)\b/i.test(s) && !own.includes(s) && !/\b(?:adds to|cashes|fill|for|half of|looked in|none of|raises?|takes?) it\b|^When it reaches what\b/i.test(s))).toEqual([]);
    });
  });
});

// No size a phone is held at shows the Beast an ask that tells the player to do what they have done (the YARD kit,
// ADDENDUM-5 of beast-wiki, 2026-12-20): held on its side at 844x390 or 932x430 the game is drawn in the phone form and
// no ask stands over it; held upright, the one ask is "Turn the phone.", over the page or alone on a first load. The
// whole App is rendered to markup in Node with the window given (the shell's test/ask-over.test.tsx does the same for
describe("what a thing asks", () => {
  const was = (globalThis as { window?: unknown }).window;
  afterEach(() => {
    (globalThis as { window?: unknown }).window = was;
  });

  let played: ReturnType<typeof script>["frames"] | null = null;
  const frame = (id: string): BeastState => {
    played ??= script(null).frames;
    const f = played.find((x) => x.id === id);
    if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
    return f.save as BeastState;
  };

  /** A stage that says which form it is drawn in (the real one draws on a canvas, which Node has none of). */
  const StandIn = (props: StageProps) => createElement("div", { "data-standin-stage": props.form ?? "desk" });

  function storeOn(state: BeastState | null): Store<GameShape> {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    if (state !== null) {
      store.loadFixture(state);
      store.settleNow();
    }
    return store as unknown as Store<GameShape>;
  }

  /** The app's markup in a phone's window: one a finger can touch, which is what the shell asks to turn. */
  function appAt(store: Store<GameShape>, w: number, h: number): string {
    (globalThis as { window?: unknown }).window = { innerWidth: w, innerHeight: h, devicePixelRatio: 3, matchMedia: (q: string) => ({ matches: q === "(any-pointer: coarse)" }) };
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(PartsContext.Provider, { value: { Stage: StandIn } }, createElement(App))));
  }

  const tags = (markup: string, attr: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(attr));
  const ALL_ASKS = Object.values(ASK_WORDS);

  describe("the window's asks on a phone", () => {
    const pages: readonly [string, string | null][] = [["the title", null], ["the plan", "run-1a"], ["a fight", "fight"], ["a reward", "reward"], ["the shop", "shop"]];

    it.each([[844, 390], [932, 430]])("draws every page in the phone form with no ask at %ix%i", (w, h) => {
      for (const [, id] of pages) {
        const drawn = appAt(storeOn(id === null ? null : frame(id)), w, h);
        expect(tags(drawn, 'data-region="app"').filter((t) => t.includes('data-form="phone"'))).toHaveLength(1);
        expect(tags(drawn, "data-ask=")).toEqual([]);
        for (const words of ALL_ASKS) expect(drawn).not.toContain(words);
      }
    });

    it("asks only to turn the phone when it is held upright, over a page drawn before or alone on a first load", () => {
      for (const [, id] of pages) {
        const store = storeOn(id === null ? null : frame(id));
        // A first load upright: the ask alone.
        const first = appAt(storeOn(id === null ? null : frame(id)), 390, 844);
        expect(tags(first, "data-ask=")).toEqual([expect.stringContaining('data-ask="turn"')]);
        expect(first).toContain(`>${ASK_WORDS.turn}<`);
        expect(first).not.toContain('data-region="app"');
        // Turned upright after it was drawn on its side: the page stays, inert, under the one ask.
        appAt(store, 844, 390);
        const upright = appAt(store, 390, 844);
        expect(tags(upright, "data-ask=")).toEqual([expect.stringContaining('data-ask="turn"')]);
        expect(tags(upright, 'data-region="app"')[0]).toContain("inert");
        for (const words of ALL_ASKS.filter((x) => x !== ASK_WORDS.turn)) expect(upright).not.toContain(words);
      }
      expect(ASK_WORDS.turn).toBe("Turn the phone.");
    });
  });
});

// What the cage pays, told before the choice (mechanics/cage/pays.ts, client/pay.tsx). Regression (the first player,
// 2026-12-22): a cell pays its heads squared, and the page said so only on the reward, after every door was shut.
// And the cards he will choose from, one more than the fullest cell held (`cageOffer`, client/offer.tsx), told the same way.
describe("what the cage pays", () => {
  const DECK: readonly KindKey[] = [...Array.from({ length: 6 }, () => "surprise" as const), "put_up_bars", "put_up_bars", "put_up_bars", "hello"];

  const start = (key: string, seed: number, trophies: readonly TrophyKey[] = [], deck: readonly KindKey[] = DECK): GameState =>
    encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: trophies.map(trophyId), flags: [], hp: game.content.economy.maxHp }, seed);

  // Each state's page is made once, and what each play would do from it, the most of the work, only where a test reads that:
  // `seen` has it, and `tally` the counts alone (2026-12-23).
  const pages = new WeakMap<GameState, BeastObs>(), counts = new WeakMap<GameState, BeastObs>();
  const kept = (of: WeakMap<GameState, BeastObs>, s: GameState, make: (s: BeastState) => BeastObs): BeastObs => {
    const o = of.get(s) ?? make(s as unknown as BeastState);
    of.set(s, o);
    return o;
  };
  const seen = (s: GameState): BeastObs => kept(pages, s, engine.observe);
  const tally = (s: GameState): BeastObs => pages.get(s) ?? kept(counts, s, counted);
  const pays = (o: BeastObs): CageView["pays"] => o.turn!.cage.pays;
  const after = (s: GameState, l: LegalAction): GameState => {
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error(`refused: ${l.key}`);
    return r.state;
  };

  /** Plays every card at the first thing it can, then holds the door where he may; each state he chose at. */
  function played(s0: GameState): readonly GameState[] {
    const out = [s0];
    let s = s0;
    for (let i = 0; i < 200 && s.screen.screen === "encounter"; i++) {
      const o = tally(s);
      s = after({ ...s, run: { ...s.run, hp: s.run.maxHp } }, o.legal.find((l) => l.action.t === "play") ?? o.legal.find((l) => l.key === "endTurn:hold") ?? o.legal.find((l) => l.action.t === "endTurn") ?? o.legal[0]!);
      out.push(s);
    }
    return out;
  }

  describe("what the cage pays", () => {
    it("is what the won fight then pays: the shut cells' tags, and the open cage's where it stands", () => {
      let won = 0;
      for (const trophies of [[], ["collector_shelf"]] as const)
        for (const room of ["moths", "chairs", "gym"])
          for (let seed = 1; seed <= 4; seed++) {
            const states = played(start(room, seed, trophies));
            const last = states.at(-1)!;
            const o = tally(last);
            if (o.paid === undefined) continue;
            const p = pays(tally(states.at(-2)!));
            const promised = p.shut.reduce((a, b) => a + b, 0) + (p.at === 0 ? 0 : p.rungs[p.at - 1]!.least);
            expect([room, seed, promised]).toEqual([room, seed, o.paid.pay]);
            won++;
          }
      expect(won).toBeGreaterThan(8);
    });
  });

  // Regression (the players' count, 2026-12-22): 7 of 19 ended Feeding Time at once and nobody got to three, for nothing on
  // the page said what one more would pay or cost.
  describe("a room one hand long, before he ends the turn", () => {
    const drawn = (node: ReactNode): string => {
      const store = new Store({ randomSeed: () => 1, strict: true, game: client as never, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, node));
    };

    // Regression (a player, 2026-12-22, in Lost Property): "Your bars would hold it", of rats that push 2 harder for each card
    // and take three to frighten, so by then the four bars never do.
    it("prices what pushes harder with each card at the fewest cards that can frighten it in, and with one held at the fewest after it", () => {
      let priced = 0;
      for (let seed = 1; seed <= 6; seed++) {
        let s = start("lost", seed);
        for (let played = 0; ; played++) {
          if (s.screen.screen !== "encounter" || s.screen.enc.pending !== null) break;
          const turn = seen(s).turn!;
          const more = turn.cage.oneHand!.more.find((x) => x.doors.length > 1);
          if (more === undefined) break;
          const signOf = (plays: readonly PlayPreview[]) => drawn(createElement(Mores, { cage: turn.cage, turn, plays, feetOf: () => ({ x: 0, y: 0, beside: 0 }) })).split(/(?=<div [^>]*data-sleeps-on=)/).find((d) => d.includes(`data-sleeps-on="${more.uid}"`))!;
          const [, cards, push] = /It takes at least (\w+) of your cards, and by then it pushes (\d+)\./.exec(signOf([])) ?? [];
          const costs = /data-one-more-costs="(\w+)"/.exec(signOf([]))?.[1] ?? "0";
          const best = Object.entries(turn.previews).filter(([k]) => k.endsWith(`:e${more.uid}`)).sort(([, a], [, b]) => b.things[String(more.uid)]!.fright - a.things[String(more.uid)]!.fright)[0];
          if (cards === undefined || best === undefined) break;
          const n = more.doors.findIndex((_, i) => numberWord(i) === cards);
          expect(more.doors[n]).toEqual({ push: Number(push), costs: costs === "burst" ? null : Number(costs) });
          // Held over it, his best card is one of those: the price stays, unless it runs the thing in.
          if (n > 1) expect(/data-one-more-costs="(\w+)"/.exec(signOf([best[1]]))?.[1] ?? "0").toBe(costs);
          if (played === 0 && more.doors[0]!.costs === 0 && costs !== "0") priced++;
          s = after(s, seen(s).legal.find((l) => (l.key as string) === best[0])!);
        }
      }
      expect(priced).toBeGreaterThan(0);
    });
  });
});

describe("SCP-3125", () => {
  describe("inside SCP-3125's room", () => {
    it("stands in one drawn room in both its fights, and not at the gate", () => {
      const [inside, again] = BOSSES_LATER.cases.last.map((c) => look.backdrop(c)) as [string, string];
      expect(again).toBe(inside);
      expect(look.backdrop(BOSSES_LATER.cases.gate)).not.toBe(inside);
      const room = stage.backdrop(inside);
      if (!("drawn" in room)) throw new Error("missing drawn room");
      expect(room.drawn({ w: 844, h: 228 })).toContain('width="844" height="228"');
    });

    const ROOMS = [{ w: 1728, h: 934 }, { w: 1440, h: 900 }, { w: 1280, h: 720 }, { w: 1024, h: 768 }, ...PHONE_SIZES, PHONE_NARROW, PHONE_SHORT] as const;
    /** Where everybody stands in the script: those shut in before it, Ruth's desk, the star while it is open, and the spiders that came, some of them in the cage or in cells of their own. */
    function script(size: { readonly w: number; readonly h: number }, o: { readonly star: boolean; readonly came: number; readonly caged?: readonly number[]; readonly cells?: readonly number[] }) {
      const phone = size.w < 1024, result = boxFor(size, phone ? "phone" : "desk");
      if (!result.ok) throw new Error("no fight box");
      const before = [1, 2, 8], { caged = [], cells = [] } = o;
      const spiders = Array.from({ length: o.came }, (_, k) => 11 + k), roster = [...before, 9, ...(o.star ? [10] : []), ...spiders];
      const input: LayoutInput = {
        box: result.box, framed: null, roster, sizes: new Map(roster.map((u) => [u, sizeOf(`beast_a3_${u === 1 ? "gate_one" : u === 2 ? "gate_two" : u === 8 ? "scp_3125" : u === 9 ? "terminal" : u === 10 ? "portal" : "spider"}`)])),
        stands: new Map([...[...before, ...cells].map((u) => [u, "shut"] as const), ...caged.map((u) => [u, "cage"] as const)]), cells: [...before, ...cells].map((u) => [u]), fallen: [],
      };
      const l = phone ? phoneFightLayout(input) : layoutFrom(input);
      return { l, spiders, of: (uid: number) => ({ ...l.stands.get(thingFigure(uid))!, box: l.things.find((t) => t.uid === uid)!.box, plate: l.lines.get(uid)! }) };
    }
  });
});
