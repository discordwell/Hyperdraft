// The points a card in the hand names are the points it brings: each is read off its face, then played on a copy, and the line
// is looked at. In every fight, with every part, with every blessing and on every board Wheels lends, as the turn's first trick and later.
// What is not known yet is not named, and a card that says how often it happens brings that many times its number.
//
// Regression (played at Lord Alabaster's, 2026-12-24): once a kind counted double its tricks said +39 in the hand and lay in the
// line for 78; the Shrine Nose, the Cracked Deck, the Twin Tail and the third trick at the Long Masks' were said nowhere on a card either.
// Run from yard/: node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/hand-points.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { dealsOf, gameForRun, legalActions, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHT_KEYS, FIGHTS, PART_KEYS, fight } from "../../content/keys.ts";
import { COLLECTION, DOWN } from "../../mechanics/line/spots-bosses.ts";
import { BLESSINGS, KINDS } from "../../mechanics/types.ts";
import type { FightOpts } from "../../test/helpers/fight.ts";
import { edit, fightOf, lineIn } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { handNote, herOf, holdsPart, stampOf, stamped } from "../fight.tsx";
import client from "../index.tsx";
import { mechOf } from "../shape.tsx";
import { pinnedOf } from "../signs.tsx";
import { encounterOf, faceOf } from "../table.tsx";

/** What a card that asks something, or draws, waits for: answered as it comes, till the play is over. */
function done(s: GameState): GameState {
  const g = gameForRun(game, s.run);
  for (let i = 0; i < 12 && s.screen.screen === "encounter" && s.screen.enc.pending !== null; i++) {
    const r = step(g, s, legalActions(g, s).at(-1)!.action);
    if (!r.ok) break;
    s = r.state;
  }
  return s;
}
type Named = { readonly card: string; /** On its name's strip. */ readonly own: number; readonly raised: string | undefined; /** All it says it brings, or null where its words count something that is no points. */ readonly says: number | null; readonly brings: number; readonly text: string; readonly note: string | undefined };
/** Every card of the hand that can be played and joins the line: what it says, and what it brings. */
function named(s: GameState): Named[] {
  const g = gameForRun(game, s.run), o = client.engine.observe(s), mech = mechOf(o), legal = legalActions(g, s);
  const lay = (uid: number): number => mech!.line.cards.filter((c) => c.uid === uid).length;
  return (encounterOf(o)?.hand ?? []).flatMap((h) => {
    const play = legal.find((k) => k.action.t === "play" && (k.action.card as number) === h.uid), r = play === undefined ? null : step(g, s, play.action);
    if (r === null || !r.ok) return [];
    const stamp = stampOf(h, mech, holdsPart(o, "locals_only")), face = stamped(faceOf(h, h.uid, herOf(o, mech)), stamp), points = pinnedOf(face.pinned ?? "").points;
    const chips = mechOf(client.engine.observe(done(r.state)))?.line.cards.filter((c) => c.uid === h.uid).slice(lay(h.uid)) ?? [];
    if (chips.length === 0) return [];
    // "(3 now)" after "a spin on the bar and 5 to the line for each foe" is how many foes there are, and no points.
    const nothing = stamp?.says === "0", counts = nothing || / on the bar and add \d+ to the line for each/.test(h.text) ? undefined : / to the line[^.]*\((\d+|\?) now\)/.exec(h.text)?.[1];
    const elsewhere = !nothing && counts === undefined && /add \d+ to the line for each|\+\d+ to the line(?: and [^.]*)? (?:for|equal)|plus \d+ (?:for|equal)|points|Add /.test(h.text);
    const often = /^\u00d7(\d+)$/.exec(stamp?.says ?? "")?.[1] ?? 1;
    // What it counts may be more by the second time it happens (the tricks of this turn): that is not said, and it brings no less.
    const says = elsewhere || counts === "?" || (counts !== undefined && often !== 1) ? null : ((points?.n ?? 0) + Number(counts ?? 0)) * Number(often);
    return [{ card: `${h.card}${h.tier > 0 ? "+" : ""}`, own: points?.n ?? 0, raised: points?.up, says, text: h.text, brings: chips.reduce((n, c) => n + c.points, 0), note: handNote(h, mech, stamp) }];
  });
}
const wrong = (s: GameState, where: string): string[] => named(s).flatMap((c) => (c.says === null || c.says === c.brings ? [] : [`${where}: ${c.card} says ${c.says} and brings ${c.brings} (${c.text})`]));

const PLAIN = "a1-first-boots";
/** A trick of every kind, a plain card, and one of each sort that counts something. */
const SOME = ["ollie", "ollie_flip", "five_o", "nose_grab", "three_sixty", "nine_hundred", "carve", "dead_weight", "flip_out"] as const;
const dealt = (key: string, hand: readonly string[], more: FightOpts = {}, g = game): GameState => plantHand(g, fightOf(g, fight(key), [...hand, ...Array.from({ length: 12 }, () => "brace")], { hp: 300, difficulty: "hard", act: FIGHTS[key]!.act, ...more }), hand, 30);
/** So many tricks of this hand done first. */
function after(s: GameState, n: number): GameState {
  for (let i = 0; i < n; i++) {
    const g = gameForRun(game, s.run), tricks = lineIn(g, s).tricksThisTurn;
    const next = legalActions(g, s).filter((l) => l.action.t === "play").map((l) => step(g, s, l.action)).flatMap((r) => (r.ok ? [done(r.state)] : [])).find((t) => t.screen.screen === "encounter" && lineIn(g, t).tricksThisTurn > tricks);
    if (next === undefined) return s;
    s = next;
  }
  return s;
}
const early = (s: GameState, where: string): string[] => [0, 2].flatMap((n) => wrong(after(s, n), `${where}, after ${n}`));

describe("the points a card in the hand names are the points it brings", () => {
  it("every card, as it is and fixed", () => {
    const out: string[] = [];
    for (const up of [false, true]) for (let i = 0; i < CARD_KEYS.length; i += 9) {
      const hand = CARD_KEYS.slice(i, i + 9), s = dealt(PLAIN, hand, { fixed: up ? hand.map((_, k) => k) : [] });
      out.push(...wrong(s, "first"), ...wrong(after(s, 2), "third"));
    }
    expect(out).toEqual([]);
  }, 120_000);
  it("in every fight", () => {
    expect(FIGHT_KEYS.flatMap((k) => early(dealt(k, SOME), k))).toEqual([]);
  }, 240_000);
  it("with every part", () => {
    const debt: FightOpts["debt"] = (r) => ({ ...r, blessings: [{ id: "callus", god: "grind", act: 1, debt: 1 }, { id: "foresight", god: "hands", act: 1, debt: 2 }], nextId: 3 });
    expect(PART_KEYS.flatMap((k) => early(dealt(PLAIN, SOME, { parts: [k], debt }), k))).toEqual([]);
  }, 240_000);
  it("with every Style in play", () => {
    const styles = CARD_KEYS.filter((k) => game.content.cards[k as keyof typeof game.content.cards]?.type === "habit");
    expect(styles.length).toBeGreaterThan(10);
    const wearing = (k: string): GameState => edit(game, dealt(PLAIN, [...SOME, k]), (es) => {
      const piles = es.enc.piles, style = piles.hand.pop()!;
      piles.habits.push(style.uid);
    });
    expect(styles.filter((k) => k !== "no_pads").flatMap((k) => early(wearing(k), k))).toEqual([]);
    // Under No Pads a card says its Block as ever, and the Style what becomes of it.
    expect(named(wearing("no_pads")).filter((c) => c.says !== null && c.brings !== c.says + 2 * Number(/(\d+) Block/.exec(c.text)?.[1] ?? 0)).map((c) => `${c.card}: ${c.brings} (${c.text})`)).toEqual([]);
  }, 240_000);
  it("on every board Wheels lends", () => {
    const boards = dealsOf(game).map((d) => d.tuning);
    expect(boards.length).toBeGreaterThan(5);
    expect(boards.flatMap((tuning) => {
      const g = gameForRun(game, { tuning }), s = dealt(PLAIN, SOME, {}, g);
      return early({ ...s, run: { ...s.run, tuning } }, String(tuning));
    })).toEqual([]);
  }, 240_000);
  it("with every blessing", () => {
    expect(BLESSINGS.flatMap((id) => early(dealt(PLAIN, SOME, { debt: (r) => ({ ...r, blessings: [{ id, god: "spin", act: 1, debt: 1 }], nextId: 2 }) }), id))).toEqual([]);
  }, 120_000);
});

describe("where the points are raised", () => {
  /** Lord Alabaster's pool with all four pieces in it. */
  const down = (hand: readonly string[], more: FightOpts = {}): GameState => edit(game, dealt("a3-collection", hand, more), (es) => void (lineIn(game, es.state).spot.trick!.on = KINDS.map(() => DOWN)));
  it("at Lord Alabaster's a trick of a kind that is down says it all, and why", () => {
    const [flip] = named(dealt("a3-collection", ["kickflip"])), [twice] = named(down(["kickflip"]));
    expect(twice!.own).toBe(flip!.own * COLLECTION.counts);
    expect(twice!.brings).toBe(twice!.own);
    expect(flip!.raised).toBeUndefined();
    expect(twice!.raised).toBe("The ramp is down, so the points of flips count double.");
    expect(twice!.note).toContain(twice!.raised);
    expect(wrong(down(SOME), "all four down")).toEqual([]);
    expect(wrong(down(SOME, { parts: ["shrine_nose", "heavy_wheels", "locals_only"] }), "and parts")).toEqual([]);
    // The same card again counts half, and its half double.
    expect(wrong(plantHand(game, after(down(["kickflip"]), 1), ["kickflip"], 30), "again")).toEqual([]);
  });
  it("and a plain card is raised by nothing", () => {
    const [ollie] = named(down(["ollie"]));
    expect([ollie!.raised, ollie!.own]).toEqual([undefined, ollie!.brings]);
  });
});
