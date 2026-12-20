// The landing (unit line-turn; promises 1, 4, 6 and 11; the `landed` and `spun` events promise 12 hears). Each
// promise's example is a function of the game it plays, so a break runs the same example on a planted copy and sees
// it fail.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ActionCardDef, Game, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { dealHit, defOf } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, card } from "../content/keys.ts";
import { KINDS } from "../mechanics/line/cards.ts";
import { cardLineOf } from "../mechanics/line/data.ts";
import { line } from "../mechanics/line/index.ts";
import { LINE_SOURCE, countOf, landingOf, spinTimes } from "../mechanics/line/landing.ts";
import { freshLine } from "../mechanics/line/state.ts";
import { LINE_TUNING, lineTuning } from "../mechanics/line/tuning.ts";
import type { CardLine, LineState, LineTrick } from "../mechanics/types.ts";
import { LINE, parsePayload } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { failsAsExample, fixture, foesOn, FX, handUid, plantHand, withContent, withLine, withTuning } from "./helpers/fixture.ts";

// ---- a few moves -------------------------------------------------------------------------------------------------

/** A fight of `game` with the deck, the hand planted, and 9 energy to play it. */
const fresh = (game: Game, key: string, deck: readonly CardKey[], hand: readonly CardKey[], opts: Parameters<typeof fightOf>[3] = {}): GameState => plantHand(game, fightOf(game, key, deck, opts), hand);

/** Plays the hand's cards of these keys in order, each at `at` where it is aimed. */
function playAll(game: Game, s: GameState, keys: readonly CardKey[], at: number | null = null): GameState {
  let out = s;
  for (const k of keys) out = play(game, out, handUid(game, out, k), KINDS[k].status === undefined ? null : at).state;
  return out;
}

const hpOf = (game: Game, s: GameState, uid: number): number | null => read(game, s).enc.enemies.find((e) => e.uid === uid)?.hp ?? null;
const dealsOn = (game: Game, s: GameState, uid: number): number => landingOf(read(game, s), lineIn(game, s), uid).deals;

/** Plants the line: these tricks, each a plain trick on a card of the deck that reads nothing, and the state's other fields. */
function plantLine(game: Game, s: GameState, tricks: readonly { readonly adds: number; readonly kind?: LineTrick["kind"] }[], more: Partial<LineState> = {}): GameState {
  return edit(game, s, (es) => {
    const st = es.enc.mech![LINE] as unknown as LineState;
    const ollies = Object.values(es.run.deck).filter((c) => c.card === card("ollie")).map((c) => c.uid as number);
    st.tricks = tricks.map((t, i) => ({ uid: ollies[i % ollies.length]!, key: "ollie", tier: 0, kind: t.kind ?? null, adds: t.adds }));
    Object.assign(st, more);
  });
}

const ALL_ORDERS = <T>(xs: readonly T[]): T[][] => (xs.length <= 1 ? [[...xs]] : xs.flatMap((x, i) => ALL_ORDERS([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest])));

// ---- the examples ------------------------------------------------------------------------------------------------

/** Promise 1: three tricks played move no foe's health; the landing deals the line. */
function promise1(game: Game): void {
  let s = fresh(game, FX.rail, STARTER, ["ollie", "ollie", "ollie"]);
  const [foe] = foesOn(game, s);
  const before = hpOf(game, s, foe!);
  s = playAll(game, s, ["ollie", "ollie", "ollie"]);
  expect(hpOf(game, s, foe!), "a trick deals nothing when it is played").toBe(before);
  expect(lineIn(game, s).tricks.length).toBe(3);
  s = endTurn(game, s, `land:${foe}`).state;
  expect(before! - hpOf(game, s, foe!)!, "the landing deals the line's 18").toBe(18);
}

const GRIND_DECK: readonly CardKey[] = [...STARTER, "pop_out", "fifty_fifty", "boardslide"];

/** Promise 4: the same hand played in every order lands the same; Pop Out before two grinds lands as Pop Out after them. */
function promise4(game: Game): void {
  const start = fresh(game, FX.boss, GRIND_DECK, ["pop_out", "fifty_fifty", "boardslide"]);
  const [boss] = foesOn(game, start);
  const lands = ALL_ORDERS<CardKey>(["pop_out", "fifty_fifty", "boardslide"]).map((order) => dealsOn(game, playAll(game, start, order), boss!));
  // Pop Out +3 and 6 for each of the two grinds, 50-50 +4, Boardslide +3: 22, in a bowl (no grind's spot).
  expect(lands, "every order lands the same").toEqual(lands.map(() => 22));
  const first = playAll(game, start, ["pop_out", "fifty_fifty", "boardslide"]);
  const last = playAll(game, start, ["fifty_fifty", "boardslide", "pop_out"]);
  const hit = (s: GameState) => hpOf(game, s, boss!)! - hpOf(game, endTurn(game, s, `land:${boss}`).state, boss!)!;
  expect(hit(first), "Pop Out before the grinds lands as Pop Out after them").toBe(hit(last));
  expect(hit(first)).toBe(22);
}

/** Promise 6: a landing that fells its foe carries on to the next foe standing, through its Block. */
function promise6(game: Game): void {
  let s = fresh(game, FX.carry, STARTER, ["ollie", "ollie", "ollie", "ollie", "ollie"]);
  const [plain, guard] = foesOn(game, s);
  s = edit(game, s, (es) => {
    es.enc.enemies.find((e) => e.uid === plain)!.hp = 10;
    es.enc.enemies.find((e) => e.uid === guard)!.block = 5;
  });
  s = playAll(game, s, ["ollie", "ollie", "ollie", "ollie", "ollie"]);
  s = endTurn(game, s, `land:${plain}`).state;
  // 30 lands: 10 fells the first, 5 of the 20 left goes into the next one's Block and 15 into its health.
  expect(foesOn(game, s)).toEqual([guard]);
  expect(hpOf(game, s, guard!)).toBe(15);
}

const SPIN_DECK: readonly CardKey[] = [...STARTER, "five_forty", "kick_turn", "three_sixty", "wind_up", "frontside_180"];

/** Promise 11: a quarter more each half turn, four times at the 720, a half more past it; the owner's 720 as given; Bell-Metal Bearings on the second spin trick. */
function promise11(game: Game): void {
  const t = lineTuning(game);
  expect([1, 2, 3, 4, 5].map((h) => spinTimes(t, h))).toEqual([1.25, 1.5, 1.75, 4, 4.5]);
  expect(t.seven20, "the owner's 720 is four half turns").toBe(4);
  const s0 = fightOf(game, FX.boss, SPIN_DECK);
  const [boss] = foesOn(game, s0);
  const at = (half: number) => plantLine(game, s0, [{ adds: 8 }], { half });
  expect([1, 2, 3, 4, 5].map((h) => dealsOn(game, at(h), boss!)), "a line of 8 at one to five half turns").toEqual([10, 12, 14, 32, 36]);
  const landed = endTurn(game, at(4), `land:${boss}`).state;
  expect(hpOf(game, s0, boss!)! - hpOf(game, landed, boss!)!, "a 720 lands at four times").toBe(32);
  // A 540 played first with Bell-Metal Bearings is three half turns, and a Kick Turn after it makes five.
  let b = fresh(game, FX.carry, SPIN_DECK, ["five_forty", "kick_turn"], { parts: ["bell_metal_bearings"] });
  b = playAll(game, b, ["five_forty"]);
  expect(lineIn(game, b).half).toBe(3);
  b = playAll(game, b, ["kick_turn"]);
  expect(lineIn(game, b).half).toBe(5);
}

describe("the landing", () => {
  it("promise 1: a trick deals nothing when it is played; only a landing deals the line", () => {
    promise1(fixture);
  });

  it("promise 4: a landing counts the line as it lands, whatever the order of play", () => {
    promise4(fixture);
  });

  it("break: a reader counted as it is played, caught by promise 4", () => {
    // The planted line counts Pop Out's grinds as it joins the line, and its landing no longer reads them.
    const popOut = fixture.content.cards[card("pop_out")] as ActionCardDef;
    const unread = { ...(popOut.mech![LINE] as unknown as CardLine) };
    delete (unread as { reader?: unknown }).reader;
    const content = withContent((c) => ({ ...c, cards: { ...c.cards, [popOut.id]: { ...popOut, mech: { [LINE]: unread as unknown as Json } } } }));
    const asPlayed: Mechanic = {
      ...(line as unknown as Mechanic),
      cardOp: {
        ...line.cardOp!,
        apply(es, s, ev, n, at) {
          const own = KINDS[(es.run.deck[at.card]!.card as string) as CardKey]?.reader;
          const more = ev === "trick" && own !== undefined ? own.per * countOf(es, s as unknown as LineState, own.count) : 0;
          line.cardOp!.apply(es, s as unknown as LineState, ev, n + more, at);
        },
      },
    };
    failsAsExample(() => promise4(withLine(asPlayed, content)));
  });

  it("promise 6: a landing that fells its foe carries on to the next foe standing, through its Block", () => {
    promise6(fixture);
  });

  it("break: a landing that stops at its foe, caught by promise 6", () => {
    const stops: Mechanic = {
      ...(line as unknown as Mechanic),
      hooks: {
        ...(line as unknown as Mechanic).hooks,
        turnEnd(es, s, end) {
          const st = s as unknown as LineState;
          const p = parsePayload(end.payload);
          if (p?.t !== "land") return line.hooks.turnEnd!(es, st, end);
          dealHit(es, LINE_SOURCE, { unit: "player" }, { unit: "enemy", uid: p.foe as never }, landingOf(es, st, p.foe).deals, true);
          freshLine(es, st);
        },
      },
    };
    failsAsExample(() => promise6(withLine(stops)));
  });

  it("carries on left to right from the foe named, the foes before it included", () => {
    let s = fresh(fixture, FX.carry, STARTER, ["ollie", "ollie", "ollie", "ollie", "ollie"]);
    const [plain, guard] = foesOn(fixture, s);
    s = edit(fixture, s, (es) => void (es.enc.enemies.find((e) => e.uid === guard)!.hp = 5));
    s = endTurn(fixture, playAll(fixture, s, ["ollie", "ollie", "ollie", "ollie", "ollie"]), `land:${guard}`).state;
    expect(foesOn(fixture, s)).toEqual([plain]);
    expect(hpOf(fixture, s, plain!)).toBe(15);
  });

  it("promise 11: spin pays at every half turn, a quarter more each, and a 720 lands at four times; seven20 is the owner's 4 with its dated comment", () => {
    promise11(fixture);
    expect(LINE_TUNING.seven20).toBe(4);
    const src = readFileSync(new URL("../mechanics/line/tuning.ts", import.meta.url), "utf8");
    expect(src).toMatch(/\/\/ 2026-12-13, LN263 and LN264: the owner's 720, four half turns, built first exactly as given\n\s*seven20: 4,/);
  });

  it("break: seven20 set to 5, caught by promise 11", () => {
    failsAsExample(() => promise11(withTuning({ seven20: 5 })));
  });

  it("nothing caps spin: each half turn past the 720 adds a half more", () => {
    expect([6, 8, 12].map((h) => spinTimes(LINE_TUNING, h))).toEqual([5, 6, 8]);
  });

  it("fork step-720's other arm lands three times at the 720, on a curve", () => {
    const t = { ...LINE_TUNING, step720: "curve" as const };
    expect([1, 2, 3, 4, 5].map((h) => spinTimes(t, h))).toEqual([1.3125, 1.75, 2.3125, 3, 3.8125]);
  });

  it("fork bell-metal's switch: on the first spin trick a 540 alone is a 720", () => {
    let b = fresh(withTuning({ bellMetal: "first" }), FX.carry, SPIN_DECK, ["five_forty"], { parts: ["bell_metal_bearings"] });
    b = playAll(withTuning({ bellMetal: "first" }), b, ["five_forty"]);
    expect(lineIn(fixture, b).half).toBe(4);
  });

  it("section 9's 720: a Wind Up, a Kick Turn and a 360 land a line of 7 at four times, and emit landed then spun", () => {
    let s = fresh(fixture, FX.carry, SPIN_DECK, ["wind_up", "kick_turn", "three_sixty"]);
    const [plain] = foesOn(fixture, s);
    s = playAll(fixture, s, ["wind_up", "kick_turn", "three_sixty"]);
    expect(landingOf(read(fixture, s), lineIn(fixture, s), plain!)).toEqual({ deals: 28, count: 7, half: 4, times: 4, seven20: true, raw: 28 });
    const step = endTurn(fixture, s, `land:${plain}`);
    const heard = mechEvents(step.events).filter((e) => e.by === LINE && (e.ev === "landed" || e.ev === "spun"));
    expect(heard).toEqual([
      { by: LINE, ev: "landed", n: 28 },
      { by: LINE, ev: "spun", n: 4 },
    ]);
    expect(hpOf(fixture, step.state, plain!)).toBe(40 - 28);
  });

  it("a Wind Up turns no half turn in a line with no spin trick", () => {
    let s = fresh(fixture, FX.carry, SPIN_DECK, ["wind_up", "ollie"]);
    s = playAll(fixture, s, ["wind_up", "ollie"]);
    expect(landingOf(read(fixture, s), lineIn(fixture, s), foesOn(fixture, s)[0]!)).toMatchObject({ deals: 6, half: 0, times: 1 });
  });

  it("a Rattled foe takes half again from the landing that reaches it, and the landing takes its Rattled away", () => {
    let s = fresh(fixture, FX.carry, [...STARTER, "pressure_flip"], ["pressure_flip"]);
    const [plain, guard] = foesOn(fixture, s);
    s = playAll(fixture, s, ["pressure_flip"], plain!);
    // Pressure Flip +5, and 2 more at the stairs (a flip's spot): 7 in the line.
    expect([dealsOn(fixture, s, plain!), dealsOn(fixture, s, guard!)]).toEqual([10, 7]);
    const step = endTurn(fixture, s, `land:${plain}`);
    expect(mechEvents(step.events).find((e) => e.ev === "landed")?.n).toBe(10);
    expect(hpOf(fixture, step.state, plain!)).toBe(30);
    expect((read(fixture, step.state).enc.enemies.find((e) => e.uid === plain)!.statuses as Record<string, number>)["rattled"] ?? 0).toBe(0);
  });

  it("the lord's sand takes from the next landing, once", () => {
    const s0 = fightOf(fixture, FX.boss, STARTER);
    const [boss] = foesOn(fixture, s0);
    const s = plantLine(fixture, s0, [{ adds: 18 }], { sand: 6 });
    expect(dealsOn(fixture, s, boss!)).toBe(12);
    const after = endTurn(fixture, s, `land:${boss}`).state;
    expect(hpOf(fixture, s0, boss!)! - hpOf(fixture, after, boss!)!).toBe(12);
    expect(lineIn(fixture, after).sand).toBe(0);
  });

  it("Air lands a line that has ridden for a quarter more, and Patchwork Deck a line of four kinds", () => {
    // Not at a boss, where Air's Bailiff would come in on the first turn and switch it off.
    const owesAir = fightOf(fixture, FX.rail, STARTER, { debt: (r) => ({ ...r, owed: [{ id: 1, gift: "air", from: "rest" }], nextId: 2 }) });
    const [foe] = foesOn(fixture, owesAir);
    expect(dealsOn(fixture, plantLine(fixture, owesAir, [{ adds: 20 }], { ridden: 1 }), foe!)).toBe(25);
    expect(dealsOn(fixture, plantLine(fixture, owesAir, [{ adds: 20 }], { ridden: 0 }), foe!)).toBe(20);
    const [boss] = foesOn(fixture, fightOf(fixture, FX.boss, STARTER));
    const four = [{ adds: 5, kind: "flip" }, { adds: 5, kind: "grind" }, { adds: 5, kind: "grab" }, { adds: 5, kind: "spin" }] as const;
    const patch = fightOf(fixture, FX.boss, STARTER, { parts: ["patchwork_deck"] });
    expect(dealsOn(fixture, plantLine(fixture, patch, four), boss!)).toBe(25);
    expect(dealsOn(fixture, plantLine(fixture, patch, four.slice(0, 3)), boss!)).toBe(15);
  });

  // As built at T4 the landing stopped at the grabber; promise 6 and the rules' text say what is left carries on (the T4
  // verifier's finding 18), and so it does: she names only the grabber, and his fall frees what is left.
  it("while Grabbed the landing is on the grabber; if he falls the rest carries on to the next foe standing, and she is shaken free", () => {
    let s = fresh(fixture, FX.carry, STARTER, ["ollie", "ollie", "ollie", "ollie", "ollie"]);
    const [plain, guard] = foesOn(fixture, s);
    s = edit(fixture, s, (es) => {
      es.enc.enemies.find((e) => e.uid === guard)!.hp = 10;
      (es.enc.mech![LINE] as unknown as LineState).grabbedBy = guard!;
    });
    s = endTurn(fixture, playAll(fixture, s, ["ollie", "ollie", "ollie", "ollie", "ollie"]), `land:${guard}`).state;
    expect(foesOn(fixture, s)).toEqual([plain]);
    expect(hpOf(fixture, s, plain!)).toBe(40 - (30 - 10));
    expect(lineIn(fixture, s).grabbedBy).toBeNull();
  });

  it("empties the line and clears the closing in on every foe, and keeps every foe it reached for the Bought's push", () => {
    const s0 = fightOf(fixture, FX.carry, STARTER);
    const [plain, guard] = foesOn(fixture, s0);
    let s = plantLine(fixture, s0, [{ adds: 30 }], { ridden: 2, half: 1, windUps: 1, hold: 1 });
    s = edit(fixture, s, (es) => {
      for (const e of es.enc.enemies) (e.statuses as Record<string, number>)["closing"] = 4;
      es.enc.enemies.find((e) => e.uid === plain)!.hp = 10;
    });
    const es = read(fixture, s);
    const st = es.enc.mech![LINE] as unknown as LineState;
    line.hooks.turnEnd!(es, st, { payload: `land:${plain}`, heard: [] });
    expect([st.tricks, st.half, st.windUps, st.ridden, st.hold]).toEqual([[], 0, 0, 0, 0]);
    // 30 x 1.25: 10 fells the first, and the 27 left takes all but 3 of the second's health.
    expect(es.enc.enemies.map((e) => [e.uid, e.hp, (e.statuses as Record<string, number>)["closing"] ?? 0])).toEqual([[guard, 3, 0]]);
    expect(st.landedOn).toEqual([plain, guard]);
  });

  it("reads a reader's count from the card's own data at its tier: a fixed Pop Out adds 7 a grind", () => {
    const deck: CardKey[] = [...STARTER, "pop_out", "fifty_fifty"];
    let s = plantHand(fixture, fightOf(fixture, FX.boss, deck, { fixed: [deck.indexOf("pop_out")] }), ["pop_out", "fifty_fifty"]);
    s = playAll(fixture, s, ["pop_out", "fifty_fifty"]);
    const es = read(fixture, s);
    const pop = lineIn(fixture, s).tricks[0]!;
    expect(cardLineOf(fixture, defOf(fixture, es.run, pop.uid as never))?.reader?.per).toEqual([6, 7]);
    // Fixed: +6 and 7 for the one grind; 50-50 +4.
    expect(landingOf(es, lineIn(fixture, s), foesOn(fixture, s)[0]!).count).toBe(6 + 7 + 4);
  });
});
