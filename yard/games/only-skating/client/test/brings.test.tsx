// What a card brings to the multiplier (brought.ts), on the cards of her hand (brings.tsx) and on those of her line
// (kerb-line.tsx): for every card of the game, what is told of it is by how much the number on the page then goes up, and
// what the cards of a line brought adds up to that number. And the four signs over it stand exactly where playing it now
// makes a 720 or a new ride trick, with what else counts a symbol (the Halo, Edge); what it makes is asked of the game
// itself: the line is landed, and ridden, with the card played and without it. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/brings.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { CARD_KEYS, fight } from "../../content/keys.ts";
import type { GodTrick, Kind } from "../../mechanics/types.ts";
import { GOD_TRICK_OF, KINDS, LINE_EV } from "../../mechanics/types.ts";
import type { FightOpts } from "../../test/helpers/fight.ts";
import { act, edit, endTurn, fightOf, firstLanding, lineIn, mechEvents } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import { pieceLies } from "../brings.tsx";
import { broughtBy, growsBy, pieceOf } from "../brought.ts";
import { engine } from "../engine.tsx";
import type { LineView, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { PieceMark } from "../piece.tsx";
import { playbackOf } from "../playback.ts";
import { UNSURE } from "../num.tsx";
import type { Played } from "../would.ts";
import { ahead, bringOf, bringsAfter, bringsNow, numbersOf, played } from "../would.ts";
import { handUid, lay, owing, plantHand } from "./pack.tsx";

/** A trick of each kind that lays one symbol of it and does nothing else. */
const ONE: Readonly<Record<Kind, CardKey>> = { spin: "windmill", grind: "five_o", hands: "nose_grab", flip: "kickflip" };
/** Nobody falls and she has health and energy to spare: what a card makes is all there is to see. */
const start = (opts: FightOpts = {}): GameState => edit(game, fightOf(game, fight("a1-sacks"), Array.from({ length: 10 }, () => "brace"), { hp: 200, ...opts }), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 9000, maxHp: 9000 })));
/** Her line with so many of a kind up, and these in her hand. */
const with_ = (s: GameState, k: Kind, n: number, hand: readonly CardKey[]): GameState => plantHand(lay(s, Array.from({ length: n }, () => ONE[k]), Array.from({ length: n }, () => ONE[k])), hand);

const storeOf = (): Store<Shape> => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });

const landedKinds = (events: Parameters<typeof mechEvents>[0]): Kind[] => mechEvents(events).filter((e) => e.ev === LINE_EV.ultimate).map((e) => KINDS[e.n]!);
/** What her line makes as it stands: the kinds an Ultimate of which it lands as, and the trick she would ride away on. */
function makes(s: GameState): { readonly lands: readonly Kind[]; readonly rides: Kind | null } {
  const rides = lineIn(game, endTurn(game, s).state).riding as GodTrick | null;
  const land = `endTurn:${firstLanding(game, s)}`, can = legalActions(game, s).some((l) => l.key === land);
  return { lands: can ? landedKinds(act(game, s, land).events) : [], rides: KINDS.find((k) => k !== "spin" && GOD_TRICK_OF[k] === rides) ?? null };
}
/** The kinds a card brings to it, whatever she answers what it asks; null where the turn is over with it, or she is. */
function brings(s: GameState, key: string): readonly Kind[] | null {
  const was = makes(s), all: Kind[][] = [];
  const go = (at: GameState, landed: readonly Kind[]): boolean => {
    if (at.screen.screen !== "encounter") return false;
    if (at.screen.enc.pending !== null) return legalActions(game, at).every((l) => ((r) => r.ok && go(r.state, [...landed, ...landedKinds(r.events)]))(step(game, at, l.action, { events: true })));
    const is = makes(at);
    all.push(KINDS.filter((k) => (!was.lands.includes(k) && (is.lands.includes(k) || landed.includes(k))) || (is.rides === k && was.rides !== k)));
    return true;
  };
  const r = act(game, s, key);
  return go(r.state, landedKinds(r.events)) ? KINDS.filter((k) => all.every((x) => x.includes(k))) : null;
}
const playsOf = (s: GameState, uid: number): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [l.key as string] : []));

describe("the four signs on a card", () => {
  it.each(KINDS)("stands on every card that makes the fourth of three (%s), and on no other", (k) => {
    const s0 = with_(start(), k, 3, []), wrong: string[] = [];
    let stars = 0;
    for (const card of CARD_KEYS) {
      const s = plantHand(s0, [card]), key = playsOf(s, handUid(s, card))[0];
      const is = key === undefined ? null : brings(s, key);
      if (is === null) continue;
      const says = played(s, key!)?.leaps ?? [];
      if (says.length > 0) stars++;
      if (says.join() !== is.join()) wrong.push(`${card}: wears ${says.join() || "none"}, makes ${is.join() || "none"}`);
    }
    expect(wrong).toEqual([]);
    expect(stars).toBeGreaterThan(5);
  });

  it("counts what else a landing counts: the Halo's one more, and Edge's", () => {
    const wears = (s: GameState, card: CardKey) => played(s, playsOf(s, handUid(s, card))[0]!)!.leaps;
    for (const k of KINDS) {
      const halo = with_(start({ parts: ["grip_tape_halo"] }), k, 2, [ONE[k]]);
      expect(wears(halo, ONE[k]), k).toEqual(brings(halo, playsOf(halo, handUid(halo, ONE[k]))[0]!));
    }
    const edge = with_(start({ debt: (r) => owing(r, ["edge"]) }), "spin", 2, [ONE.spin]);
    expect(wears(edge, ONE.spin)).toEqual(["spin"]);
  });

  it("stands on none once she has it", () => {
    for (const k of KINDS) expect(played(with_(start(), k, 4, [ONE[k]]), `play:${handUid(with_(start(), k, 4, [ONE[k]]), ONE[k])}`)?.leaps ?? null, k).toEqual([]);
  });

  it("is told of the others for the card she looks at: with that one played, this one makes it", () => {
    for (const k of KINDS) {
      const s = with_(start(), k, 2, [ONE[k], ONE[k], "brace"]), [a, b, c] = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => h.uid as number) : [];
      let r = bringsAfter(s, playsOf(s, a!)[0]!), at = r.next();
      while (at.done !== true) at = r.next();
      expect([at.value?.get(b!)?.four, at.value?.get(c!)?.four], k).toEqual([[k], []]);
    }
  });
});

/** A number as the page writes it: two places, and whole from a thousand on. */
const shown = (n: number): number => (n < 1000 ? Number(n.toFixed(2)) : Math.round(n));
const timesOn = (s: GameState): number => shown((numbersOf(engine.observe(s))?.line.times as number | undefined) ?? 1);
const added = (from: number, by: readonly { readonly adds: number }[]): number => Number(by.reduce((n, p) => n + p.adds, from).toFixed(2));

/** Lines the multiplier is made of otherwise. */
const MIXED: readonly CardKey[] = ["windmill", "brace", "nose_grab", "kickflip"], SPINS: readonly CardKey[] = ["windmill", "windmill", "windmill"];
/** Cards that lay one of each kind, several at once, or none. */
const SOME: readonly CardKey[] = [...KINDS.map((k) => ONE[k]), "ollie_180", "tre_flip", "brace", "ollie"];
/** On which ground, and which line is up: nothing, one trick, three kinds, one short of the leap, and past it; then what else has a hand in it: a place that favours spins (each brings a third of itself), a blessing's spin, a part's symbols, a limit, the clock's hour. Every card is asked for on the first three; on the rest, where the ground differs and no card does, those of one trick and of several. */
const WHERE: readonly { readonly where: string; readonly ground: () => GameState; readonly line: readonly CardKey[]; readonly cards: readonly CardKey[] }[] = [
  { where: "nothing up", ground: () => start(), line: [], cards: CARD_KEYS },
  { where: "three kinds up", ground: () => start(), line: MIXED, cards: CARD_KEYS },
  { where: "three spins up", ground: () => start(), line: SPINS, cards: CARD_KEYS },
  { where: "one trick up", ground: () => start(), line: ["five_o"], cards: SOME },
  { where: "five spins and all kinds up", ground: () => start(), line: [...MIXED, ...SPINS, "five_o", "windmill"], cards: SOME },
  { where: "three spins up at a place for spins", ground: () => fightAt("a1-boss"), line: SPINS, cards: SOME },
  { where: "three kinds up by the clock", ground: () => fightAt("a1-clock"), line: MIXED, cards: SOME },
  { where: "two spins up with Edge", ground: () => start({ debt: (r) => owing(r, ["edge"]) }), line: SPINS.slice(1), cards: SOME },
  { where: "three kinds up with the Halo and Two-Tone Deck", ground: () => start({ parts: ["grip_tape_halo", "two_tone_deck"] }), line: MIXED, cards: SOME },
  { where: "three spins up on Training Wheels", ground: () => start({ parts: ["training_wheels"] }), line: SPINS, cards: SOME },
];
const fightAt = (key: Parameters<typeof fight>[0]): GameState => edit(game, fightOf(game, fight(key), Array.from({ length: 10 }, () => "brace"), { hp: 200 }), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 9000, maxHp: 9000 })));

describe("what a card brings to the multiplier", () => {
  it.each(WHERE)("is what the number on the page goes up by, for every card, and adds up over the line: $where", ({ ground, line, cards }) => {
    const s0 = lay(ground(), line, line), wrong: string[] = [];
    let pieces = 0;
    for (const card of cards) {
      const s = plantHand(s0, [card]), keys = playsOf(s, handUid(s, card)), now = numbersOf(engine.observe(s));
      if (keys.length === 0) continue;
      const { piece } = bringOf(now, keys.map((key) => played(s, key)));
      const was = lineIn(game, s).cards.map((c) => c.uid as number);
      /** Every way it can end, each asked of the game's own step. */
      const ends: GameState[] = [], go = (at: GameState): void => {
        if (ends.length > 12) return;
        if (at.screen.screen === "encounter" && at.screen.enc.pending !== null) return legalActions(game, at).forEach((l) => ((r) => void (r.ok && go(r.state)))(step(game, at, l.action)));
        ends.push(at);
      };
      for (const key of keys) go(act(game, s, key).state);
      const lies = ends.filter((x) => x.screen.screen === "encounter" && x.run.hp > 0);
      // What each card of the line brought, in the line that is then up: with what stood there before the first it is the whole of it.
      for (const x of lies) {
        const { from, by } = broughtBy(viewIn(x).times);
        if (Math.abs(added(from, by) - timesOn(x)) > 1e-9) wrong.push(`${card}: the line's pieces say ${from} ${by.map((p) => p.adds).join(" ")}, the page ${timesOn(x)}`);
      }
      const kept = lies.length === ends.length && lies.every((x) => was.every((uid) => lineIn(game, x).cards.some((c) => (c.uid as number) === uid)));
      const by = [...new Set(lies.map((x) => Number((timesOn(x) - timesOn(s)).toFixed(2))))];
      if (piece !== null) {
        pieces++;
        if (!kept || by.length !== 1 || by[0] !== piece.adds) wrong.push(`${card}: says ${piece.adds}, the page goes up by ${by.join(" or ")}`);
      } else if (kept && ends.length <= 12 && by.length === 1 && by[0] !== 0 && !unknown(played(s, keys[0]!))) wrong.push(`${card}: says nothing, the page goes up by ${by[0]}`);
    }
    expect(wrong).toEqual([]);
    expect(pieces).toBeGreaterThan(cards.length / 3);
  });
});
/** Whether what the multiplier is then is not hers to know: it goes by a card nobody has seen. */
const unknown = (p: Played | null): boolean => p === null || JSON.stringify([p.line.parts, p.line.cards]).includes(UNSURE);
const viewIn = (s: GameState): LineView => mechOf(engine.observe(s))!.line;

describe("of what a piece is", () => {
  const says = (line: readonly CardKey[]): readonly string[] => broughtBy(viewIn(lay(start(), line, line)).times).by.map((p) => p.why);
  it("says the trick, the spin, a new kind and the fourth spin, and nothing of a plain card", () => {
    expect(says(["windmill", "windmill", "ollie", "kickflip", "windmill", "windmill"])).toEqual(["0.25 for the trick and 0.25 for the spin", "0.25 for the trick and 0.25 for the spin", "", "0.25 for the trick and 0.5 for your second kind", "0.25 for the trick and 0.25 for the spin", "0.25 for the trick and 2.25 for your fourth spin"]);
  });
  it("is told between two makings of it as the page writes both", () => {
    const at = (n: number) => [{ what: "spin" as const, n, adds: n * (1 / 3) }];
    expect([pieceOf([], at(1)).adds, pieceOf(at(1), at(2)).adds, pieceOf(at(2), at(3)).adds]).toEqual([0.33, 0.34, 0.33]);
  });
});

describe("counted up as she lands", () => {
  it.each(WHERE.filter((x) => x.line.length > 1))("has each trick bring what it brought on the line, from what stood there before the first: $where", ({ ground, line }) => {
    const v = viewIn(lay(ground(), line, line)), { from, by } = broughtBy(v.times), { landing } = v.lands[0]!;
    let was = landing.from ?? 1;
    // The hour is the place's: it comes in after the last trick (playback.ts), and the line has it from the first.
    const hour = landing.parts.find((p) => p.what === "hour")?.adds ?? 0;
    expect(growsBy(0, was + hour)).toBe(from);
    expect(playbackOf(landing).steps.filter((x) => x.hour === undefined).map((x) => [growsBy(was, x.times), (was = x.times)][0])).toEqual(by.map((p) => p.adds));
  });
});

describe("the look of a piece", () => {
  // The owner's rule on a card's two inks (signs.tsx): a piece is on the cards too.
  it("is in neither ink of a card's own number, the four signs over it or not, and going down too", () => {
    for (const piece of [{ adds: 0.75 }, { adds: 2.5, four: ["spin"] as const }, { adds: -0.5 }, { adds: 0, four: ["flip"] as const, anew: true }]) {
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf() as unknown as Store<GameShape> }, createElement(PieceMark, { ...piece, px: 20 })));
      expect(html).not.toMatch(/--game-spin|--game-bone/);
      expect(html.match(/filter:brightness\(0\)/g)?.length ?? 0).toBe(piece.four === undefined ? 0 : 4);
    }
  });
});

describe("on a slim card", () => {
  const wheel = { left: 4, top: 27, right: 26, bottom: 49 }, over = { left: 4, top: 9, right: 41, bottom: 26 }, beside = { left: 28, top: 38, right: 44, bottom: 47 };
  const on = { left: 2, right: 43, top: 6, w: 2, h: 1, px: 20, least: 10, foot: 50, wheel };
  it("stands in the picture's upper corner, as large as the picture and what else lies there leave it", () => {
    expect(pieceLies({ ...on, others: [] })).toEqual({ left: 3, top: 6, px: 20 });
    expect(pieceLies({ ...on, others: [beside] })).toEqual({ left: 3, top: 6, px: 20 });
    expect(pieceLies({ ...on, foot: 24, others: [] })).toEqual({ left: 7, top: 6, px: 18 });
    const plate = { left: 20, top: 22, right: 44, bottom: 47 };
    expect(pieceLies({ ...on, others: [plate] })).toEqual({ left: 11, top: 6, px: 16 });
  });
  it("leaves the wheel to be read", () => {
    expect(pieceLies({ ...on, h: 1.4, others: [] })).toEqual({ left: 13, top: 6, px: 15 });
  });
  // Regression (all cards side by side, 2026-12-24): in a phone's full hand the star that stood here lay on the cards that Blindside takes.
  it("goes beside the wheel where what the card takes stands over that", () => {
    const at = pieceLies({ ...on, others: [over] })!;
    expect(at.top).toBeGreaterThanOrEqual(over.bottom);
    expect(at.left).toBeGreaterThanOrEqual(wheel.right);
    expect(at.top + at.px).toBeLessThanOrEqual(on.foot);
    // Too wide for that place, it is nowhere: its number alone goes there.
    expect(pieceLies({ ...on, w: 3, others: [over] })).toBeNull();
  });
});

describe.each(["desk", "phone"] as const)("on the page (%s)", (form) => {
  it("stands in the hand with no card pointed at, and by the sum of none yet", async () => {
    const store = storeOf();
    store.loadFixture(with_(start(), "spin", 3, [ONE.spin, ONE.grind, "brace"]) as Shape["state"]);
    store.settleNow();
    const o = store.getSnapshot().model.obs!, b = form === "phone" ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1728, h: 934 });
    if (!b.ok) throw new Error("no box");
    ahead.begin(o);
    await expect.poll(() => bringsNow(o).size, { timeout: 5000 }).toBe(3);
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    expect(html.match(/data-leap="[^"]*"/g)).toEqual(['data-leap="spin"']);
    expect(html.match(/data-brings="[^"]*"/g)).toEqual(['data-brings="2.5"', 'data-brings="0.75"']);
    expect(html).not.toContain("data-ultimate-sign");
  });
});
