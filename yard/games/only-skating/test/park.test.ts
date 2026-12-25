// The last fight, in the three parts the owner gave it (LN613, LN614, LN620, LN621): Velvet, who falls in a turn and stands at 1; skating
// with her, for whoever owes the gods nothing; and what is in her, which gets up again as often as its parts say.

import { expect, it } from "vitest";
import type { CardUid, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { PARK, PARK_LEVEL } from "../content/park.ts";
import type { Blessing, DebtRun, Kind } from "../mechanics/types.ts";
import { BLESSINGS, KINDS } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { act, edit, endTurn, fightOf, flat, lineIn, mechEvents } from "./helpers/fight.ts";
import { standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";
import { keysOf, until } from "./helpers/stops.ts";

const LEVELS = ["regular", "hard"] as const;
const DECK = ["broken_record", ...Array.from({ length: 30 }, () => "ollie")];
const park = (opts: FightOpts = {}): GameState => unhurt(fightOf(game, fight(PARK), DECK, { act: 4, ...opts }));
const first = (s: GameState) => standing(s)[0]!;
/** Her line of `n` tricks landed on the first of them, whoever it fells: a whole part of the last boss, or 5 points. */
const lands = (s: GameState, n: number, points = 99_999): GameState =>
  endTurn(game, tricksFor(s, Array.from({ length: n }, (_, i) => [points, KINDS[i % 4]!] as readonly [number, Kind])), `land:${first(s).uid}`).state;
const asked = (s: GameState) => (s.screen.screen !== "encounter" ? null : (viewOf(s).tolls?.asks ?? null));
/** What it asks for on Hard as it gets up, given: the first thing it takes each time. */
const given = (s: GameState): GameState => { const asks = asked(s); return asks === null ? s : given(act(game, s, asks[0]!.key).state); };
/** Velvet alone at 1, and what is in her a turn after it came out. */
const atOne = (opts: FightOpts = {}): GameState => edit(game, park(opts), (es) => (es.enc.enemies.splice(1), void (es.enc.enemies[0]!.hp = 1)));
const out = (opts: FightOpts = {}): GameState => given(endTurn(game, given(lands(atOne(opts), 1, 5)), "ride").state);

it("follows Act 3: a last Rest with two of the gods' gifts held out, and then the park", () => {
  const rest = until(3, (s) => s.run.act === 4), fought = until(3, (s) => s.run.act === 4 && s.screen.screen === "encounter");
  expect([rest.run.map!.stops.length, keysOf(rest).filter((k) => k.startsWith("mech:debt:take:")).length]).toEqual([2, 2]);
  expect(fought.screen.screen === "encounter" && fought.screen.enc.caseId).toBe(fight(PARK));
});

it.each(LEVELS)("Velvet falls in a turn and stands at 1, what is in her comes out of the next landing, and it gets up for each of its parts, on %s", (difficulty) => {
  let s = park({ difficulty });
  const others = standing(s).slice(1), lord = game.content.enemies["lord" as never]!;
  expect(first(s).hp * 2).toBeLessThan((difficulty === "hard" ? lord.hardBaseHp : undefined) ?? lord.hp);
  const at = first(s).uid;
  s = lands(s, 4);
  expect(standing(s).map((e) => [e.uid, e.hp])).toEqual([[at, 1], ...others.map((e) => [e.uid, e.hp])]);
  const met: number[] = [];
  for (s = given(lands(atOne({ difficulty }), 1, 5)); s.screen.screen === "encounter" && met.length < 9; s = given(lands(s, 4))) {
    met.push(first(s).hp);
    // Regression (2026-12-23): of a line that stays after a landing nothing stays here, or it would be put down every turn without a card.
    expect(lineIn(game, s).cards).toEqual([]);
  }
  expect([met, s.screen.screen, s.run.hp > 0]).toEqual([PARK_LEVEL[difficulty].parts, "over", true]);
});

// Regression (somebody new, 2026-12-25): the last boss had just taken her last trick, and Bolts said that it was still in the line.
it("Bolts says that her last trick is still in the line where it is, and nothing where the last boss has taken it", () => {
  const lines = [park, atOne].map((at) => {
    const s = tricksFor(at({ parts: ["bolts"] }), [[5, "spin"], [9, "grind"]]), last = lineIn(game, s).cards.at(-1)!.uid, { state, events } = endTurn(game, s, `land:${first(s).uid}`);
    return [lineIn(game, state).cards.some((c) => c.uid === last), flat(events as unknown as LogEntry[]).some((e) => e.e === "mech" && e.about?.relic === "bolts")];
  });
  expect(lines).toEqual([[true, true], [false, false]]);
});

// Regression (2026-12-25): a card of the line had come round again and lay in her hand. On Regular it hit her twice, and LAND
// said nowhere that the last boss takes it out of her hand (played on Hard: two cards were counted on, and gone).
it.each(LEVELS)("takes a card of the line that lies in her hand again once, hits her with it once, and LAND says that it takes it, on %s", (difficulty) => {
  const s = unhurt(edit(game, tricksFor(atOne({ difficulty }), KINDS.map((k) => [5, k])), (es) => {
    const p = es.enc.piles, line = lineIn(game, es.state).cards.map((c) => c.uid as CardUid), out = (uid: CardUid): boolean => !line.includes(uid);
    p.hand = [...p.hand.filter((c) => out(c.uid)).slice(0, 3), ...line.slice(0, 2).map((uid) => ({ ...p.hand[0]!, uid }))];
    [p.window, p.unseen, p.discard] = [p.window.filter(out), p.unseen.filter(out), line.slice(2)];
  })), hand = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.length : 0;
  const { state } = endTurn(game, s, `land:${first(s).uid}`);
  expect(viewOf(s).lands[0]!.words).toContain("keeps the four cards you land until your next turn ends, two of them out of your hand");
  expect([lineIn(game, state).seized.length, s.run.hp - state.run.hp]).toEqual([4, PARK_LEVEL[difficulty].card * (4 + hand - 2)]);
});

// LN621: with eight blessings free and clear she can skate with Velvet at 1 instead of hitting her, once the 8x4 is in the line or landed.
it("she can skate with Velvet at 1, with eight gifts paid for or paid by the 8x4 in her line, and it wins the fight", () => {
  const gods = (held: number, owed: number) => (r: DebtRun): DebtRun => {
    const blessings: Blessing[] = BLESSINGS.slice(0, held).map((id, i) => ({ id, god: KINDS[i % 4]!, act: 1 + (i >> 1), debt: i + 1 }));
    return { ...r, blessings, owed: blessings.slice(held - owed).map((b) => ({ id: b.debt, god: b.god, blessing: b.id, act: b.act, from: "rest" })), letGo: blessings.slice(0, held - owed).map((b) => b.debt), nextId: held + 1 };
  };
  /** Velvet with this health, so many tricks of each kind in the line, and whoever she owes for walked in. */
  const before = (held: number, owed: number, each: number, hp = 1): GameState => {
    let s = park({ debt: gods(held, owed) });
    for (let n = 1; n < owed; n++) s = unhurt(endTurn(game, s, "ride").state);
    return edit(game, tricksFor(s, [[30, "spin"]]), (es) => (void (es.enc.enemies[0]!.hp = hp), void (lineIn(game, es.state).bar = { spin: each, grind: each, hands: each, flip: each })));
  };
  const skate = (s: GameState): string | undefined => legalActions(game, s).map((l) => l.key as string).find((k) => k.startsWith("endTurn:skate:"));
  expect([before(8, 0, 8), before(8, 2, 8)].map((s) => skate(s) !== undefined)).toEqual([true, true]);
  expect([before(7, 0, 8), before(8, 3, 8), before(8, 0, 4), before(8, 0, 8, 2)].map(skate)).toEqual([undefined, undefined, undefined, undefined]);
  // Regression: a run that landed the 8x4 to put her at 1 was left with nothing but the hit.
  const s = before(8, 0, 8, 2), down = endTurn(game, s, `land:${first(s).uid}`).state;
  for (const at of [before(8, 2, 8), down]) {
    const over = act(game, at, skate(at)!);
    expect([over.state.screen.screen, over.state.run.hp > 0, mechEvents(over.events).some((e) => e.ev === "skated")]).toEqual(["over", true, true]);
  }
});

// Regression (2026-12-23): the Block it takes of hers was two hits of 78 on 43 health, and what she had kept as she let it out was its first blow, of 46 to 422.
it.each(LEVELS)("takes no more of her health in a turn than it says over itself, however much of her Block it wears, and little as it comes out, on %s", (difficulty) => {
  const { first: low, most } = PARK_LEVEL[difficulty].turn;
  const block = (s: GameState, n: number): GameState => edit(game, unhurt(s), (es) => void (es.enc.player.block = n));
  const costs = (s: GameState, n: number): number => 999 - (n === 0 ? endTurn(game, block(s, 0), "ride").state : lands(block(s, 0), n)).run.hp;
  const says = (s: GameState): number => { const page = observe(game, s).screen; return page.view === "encounter" ? Number(/no more than (\d+) health/.exec(page.enemies[0]!.traits!.find((t) => t.id === "turns_top")!.says)![1]) : 0; };
  /** It has taken a wall of her Block. */
  const worn = (s: GameState): GameState => given(endTurn(game, block(s, 5000), "ride").state);
  // Riding on lets them close in too, which is no blow of its.
  const own = (s: GameState): GameState => edit(game, s, (es) => void (lineIn(game, es.state).closing = 0));
  let s = own(given(lands(block(worn(atOne({ difficulty })), 5000), 1, 5)));
  expect(blowTotal(s)).toBeLessThanOrEqual(low);
  for (let turn = 0; turn < 6; turn++) {
    s = own(worn(s));
    expect(says(s)).toBeLessThanOrEqual(most);
    for (const n of [1, 12]) expect(costs(s, n), `turn ${turn}, a landing of ${n}`).toBeLessThanOrEqual(says(s));
    expect(blowTotal(s)).toBeLessThanOrEqual(says(s));
  }
});
/** What the first of them shows it will hit for, all told. */
function blowTotal(s: GameState): number {
  const page = observe(game, s).screen as unknown as { readonly enemies: readonly { readonly intent: { readonly parts: readonly { readonly part: string; readonly perHit: number; readonly times?: number }[] } }[] };
  return page.enemies[0]!.intent.parts.reduce((n, p) => n + (p.part === "hit" ? p.perHit * (p.times ?? 1) : 0), 0);
}

// 2026-12-25: on Hard it takes one of four things each time it has got up.
it("asks on Hard as it gets up, and nothing goes on until she has given one: what the slip says, each thing once; LAND says the least of it, and Regular asks nothing", () => {
  let s = atOne({ difficulty: "hard" });
  const had: string[] = [];
  for (let turn = 0; turn < 9; turn++) {
    const lined = edit(game, tricksFor(s, KINDS.map((k) => [99_999, k])), (es) => void (es.run.hp = 90)), wants = viewOf(lined).lands[0]!.wants;
    s = endTurn(game, lined, `land:${first(lined).uid}`).state;
    if (s.screen.screen !== "encounter") break;
    const all = asked(s)!, hp = s.run.hp;
    expect(legalActions(game, s).map((l) => l.key as string).sort()).toEqual(all.map((t) => t.key).sort());
    for (const t of all) expect([t.toll, had.includes(t.toll), hp - act(game, edit(game, s, (es) => void (es.enc.player.block = 500)), t.key).state.run.hp]).toEqual([t.toll, false, t.n]);
    if (turn > 0) expect(wants!.n).toBe(Math.min(...all.map((t) => t.n)));
    had.push(all.at(-1)!.toll);
    s = act(game, s, all.at(-1)!.key).state;
  }
  expect([s.screen.screen, had.length]).toEqual(["over", PARK_LEVEL.hard.parts.length]);
  expect(asked(lands(out(), 4))).toBeNull();
});

// Regression (2026-12-25, played on Hard): Chicken had cost it that turn already, and the slip of its hit still said that it would make no move for it.
it("the slip of its own hit says whether giving that spares her anything", () => {
  const up = edit(game, lands(out({ difficulty: "hard" }), 4), (es) => void (es.enc.player.block = 0)), lost = edit(game, up, (es) => void (es.enc.enemies[0]!.intent!.hesitate = true));
  const rides = (s: GameState, toll: string): number => { const paid = act(game, s, asked(s)!.find((t) => t.toll === toll)!.key).state; return paid.run.hp - endTurn(game, paid, "ride").state.run.hp; };
  for (const s of [up, lost]) expect(asked(s)!.find((t) => t.toll === "hit")!.idle === true).toBe(rides(s, "hit") === rides(s, asked(s)!.find((t) => t.toll !== "hit")!.toll));
});

// Regression (2026-12-25, played on Hard): the slip and LAND said of a price that it was all she had, and Bail Money stood her up again.
it("where a price takes all her health and Bail Money pays, the slip and LAND say what she stands up at", () => {
  for (const [parts, gold] of [[["bail_money"], 400], [["bail_money"], 0], [[], 400]] as const) {
    // Without the share, which never takes the last of it.
    const lined = edit(game, tricksFor(out({ difficulty: "hard", parts }), [[99_999, "flip"]]), (es) => void ((es.run.hp = 1), (es.run.gold = gold), (es.enc.player.block = 5000), (lineIn(game, es.state).tolls = { had: ["share"], due: [] })));
    const wants = viewOf(lined).lands[0]!.wants!, s = endTurn(game, lined, `land:${first(lined).uid}`).state;
    for (const t of asked(s)!) {
      const paid = act(game, s, t.key).state, stands = paid.screen.screen === "over" ? undefined : paid.run.hp;
      expect([t.toll, t.stands, t.fatal]).toEqual([t.toll, stands, stands === undefined]);
      expect([wants.stands, wants.fatal]).toEqual([stands, stands === undefined]);
    }
  }
});
