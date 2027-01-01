// The last fight, in the three parts the owner gave it (LN613, LN614, LN620, LN621): Velvet, who falls in a turn and stands at 1; skating
// with her, for whoever owes the gods nothing; and what is in her, one boss with one bar of health, alone.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { PARK, PARK_LEVEL } from "../content/park.ts";
import type { Blessing, DebtRun, Kind } from "../mechanics/types.ts";
import { BLESSINGS, KINDS } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { act, edit, endTurn, fightOf, lineIn, mechEvents } from "./helpers/fight.ts";
import { standing, tricksFor, unhurt } from "./helpers/spots.ts";
import { keysOf, until } from "./helpers/stops.ts";

const LEVELS = ["regular", "hard"] as const;
const DECK = ["broken_record", ...Array.from({ length: 30 }, () => "ollie")];
const park = (opts: FightOpts = {}): GameState => unhurt(fightOf(game, fight(PARK), DECK, { act: 4, ...opts }));
const first = (s: GameState) => standing(s)[0]!;
/** Her line of `n` tricks landed on the first of them, whoever it fells. */
const lands = (s: GameState, n: number, points = 99_999): GameState =>
  endTurn(game, tricksFor(s, Array.from({ length: n }, (_, i) => [points, KINDS[i % 4]!] as readonly [number, Kind])), `land:${first(s).uid}`).state;
/** Velvet alone at 1. */
const atOne = (opts: FightOpts = {}): GameState => edit(game, park(opts), (es) => (es.enc.enemies.splice(1), void (es.enc.enemies[0]!.hp = 1)));

it("follows Act 3: a last Rest with two of the gods' gifts held out, and then the park", () => {
  const rest = until(3, (s) => s.run.act === 4), fought = until(3, (s) => s.run.act === 4 && s.screen.screen === "encounter");
  expect([rest.run.map!.stops.length, keysOf(rest).filter((k) => k.startsWith("mech:debt:take:")).length]).toEqual([2, 2]);
  expect(fought.screen.screen === "encounter" && fought.screen.enc.caseId).toBe(fight(PARK));
});

/** So many blessings, the last `owed` of them not paid for. */
const gods = (held: number, owed: number) => (r: DebtRun): DebtRun => {
  const blessings: Blessing[] = BLESSINGS.slice(0, held).map((id, i) => ({ id, god: KINDS[i % 4]!, act: 1 + (i >> 1), debt: i + 1 }));
  return { ...r, blessings, owed: blessings.slice(held - owed).map((b) => ({ id: b.debt, god: b.god, blessing: b.id, act: b.act, from: "rest", road: { his: null, marks: [] } })), letGo: blessings.slice(0, held - owed).map((b) => b.debt), nextId: held + 1 };
};

// The owner, 2026-12-31: "The final fight that isn't the secret ending has way too many phases". Since then: one boss, one bar, and nobody beside it.
it.each(LEVELS)("Velvet falls in a turn and stands at 1; what is in her comes out of the next landing, alone, in Block for each debt she owes; and with its one bar empty the fight is over, on %s", (difficulty) => {
  const lord = game.content.enemies["lord" as never]!;
  const wore: number[] = [];
  for (const owed of [0, 6]) {
    let s = park({ difficulty, debt: gods(6, owed) });
    const others = standing(s).slice(1), at = first(s).uid;
    expect(first(s).hp * 2).toBeLessThan((difficulty === "hard" ? lord.hardBaseHp : undefined) ?? lord.hp);
    s = lands(s, 4);
    expect(standing(s).filter((e) => [at, ...others.map((o) => o.uid)].includes(e.uid)).map((e) => [e.uid, e.hp])).toEqual([[at, 1], ...others.map((e) => [e.uid, e.hp])]);
    const ready = edit(game, unhurt(s), (es) => void (es.enc.player.block = 0));
    s = lands(ready, 1, 5);
    const it = s.screen.screen === "encounter" ? s.screen.enc.enemies : [];
    expect(it.map((e) => [e.enemy, e.hp])).toEqual([["receiver", PARK_LEVEL[difficulty].hp]]);
    wore.push(it[0]!.block);
    // Nobody comes for the debts after that either.
    s = endTurn(game, unhurt(endTurn(game, unhurt(s), "ride").state), "ride").state;
    expect(standing(s).map((e) => e.enemy)).toEqual(["receiver"]);
    s = lands(unhurt(s), 4);
    expect([s.screen.screen, s.run.hp > 0]).toEqual(["over", true]);
  }
  expect(wore[1]! - wore[0]!).toBe(6 * PARK_LEVEL[difficulty].owed);
});

// The design of 1 January 2027, a promise to whoever reads her line: each move on it is one she has made, in that order, and what she hits harder by is so much for each of them.
it.each(LEVELS)("has every move she has made on her own line, and hits harder by so much for each, on %s", (difficulty) => {
  const bare = (s: GameState): GameState => edit(game, unhurt(s), (es) => void (es.enc.player.block = 0)), her = (s: GameState) => (s.screen as Extract<GameState["screen"], { readonly screen: "encounter" }>).enc.enemies[0]!;
  const moves = game.content.enemies["receiver" as never]!.pattern.actions, line = (s: GameState): readonly string[] | null => (observe(game, s).screen as unknown as { readonly mech: { readonly line: { readonly herLine: readonly string[] | null } } }).mech.line.herLine;
  let s = bare(lands(bare(endTurn(game, atOne({ difficulty }), "ride").state), 1, 5));
  const made = ["One Arm"];
  for (let n = 0; n < 6; n++) {
    const { name, effect } = moves.find((a) => a.id === her(s).intent!.action)!, { times = 1 } = effect.find((o) => o.op === "attack") as { readonly times?: number };
    expect(line(s)).toEqual(made);
    // Until the top of her turn is in the way.
    if (n < 2) expect(her(s).statuses["interest" as never]).toBe(Math.floor((PARK_LEVEL[difficulty].grows * made.length + Math.floor(her(s).block / 2)) / times));
    made.push(name);
    s = bare(endTurn(game, s, "ride").state);
  }
});

// LN621: with eight blessings free and clear she can skate with Velvet at 1 instead of hitting her, once the 8x4 is in the line or landed.
it("she can skate with Velvet at 1, with eight gifts paid for or paid by the 8x4 in her line, and it wins the fight", () => {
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
  const { first: low } = PARK_LEVEL[difficulty].turn;
  const block = (s: GameState, n: number): GameState => edit(game, unhurt(s), (es) => void (es.enc.player.block = n));
  const says = (s: GameState): number => { const page = observe(game, s).screen; return page.view === "encounter" ? Number(/no more than (\d+) health/.exec(page.enemies[0]!.traits!.find((t) => t.id === "turns_top")!.says)![1]) : 0; };
  /** It has taken a wall of her Block. */
  const worn = (s: GameState): GameState => endTurn(game, block(s, 5000), "ride").state;
  // Riding on lets them close in too, which is no blow of its.
  const own = (s: GameState): GameState => edit(game, s, (es) => void (lineIn(game, es.state).closing = 0));
  let s = own(lands(block(worn(atOne({ difficulty })), 5000), 1, 5));
  expect(blowTotal(s)).toBeLessThanOrEqual(low);
  for (let turn = 0; turn < 6; turn++) {
    s = own(worn(s));
    expect(999 - lands(block(s, 0), 1, 5).run.hp).toBeLessThanOrEqual(says(s));
    expect(blowTotal(s)).toBeLessThanOrEqual(says(s));
  }
});
// A blow Block doesn't meet has to be seen coming and have an answer (the owner, 2026-12-21: "Taking unavoidable T1 damage feels bad."): it is said the turn before, and a landing meets it.
it.each(LEVELS)("on every second turn it takes her Block before it hits a line that rides, on no other and from no landing, and the turn before says so, on %s", (difficulty) => {
  const out = endTurn(game, tricksFor(atOne({ difficulty }), [[5, "spin"]]), "land:1");
  let s = out.state, said = mechEvents(out.events).some((e) => e.ev === "takesAll");
  const met: [says: boolean, rides: boolean, lands: boolean][] = [];
  for (let turn = 0; turn < 4; turn++) {
    const now = edit(game, unhurt(s), (es) => (void (es.enc.player.block = 5000), void (lineIn(game, es.state).closing = 0))), up = tricksFor(now, [[1, "spin"]]), blow = blowTotal(now);
    const [rode, { state, events }] = [endTurn(game, up, "ride").state, endTurn(game, up, `land:${first(now).uid}`)];
    met.push([said, 999 - rode.run.hp >= blow && blow > 0, 999 - state.run.hp >= blow]);
    said = mechEvents(events).some((e) => e.ev === "takesAll");
    s = state;
  }
  expect(met).toEqual([[false, true, false], [true, false, false], [false, true, false], [true, false, false]]);
});
/** What the first of them shows it will hit for, all told. */
function blowTotal(s: GameState): number {
  const page = observe(game, s).screen as unknown as { readonly enemies: readonly { readonly intent: { readonly parts: readonly { readonly part: string; readonly perHit: number; readonly times?: number }[] } }[] };
  return page.enemies[0]!.intent.parts.reduce((n, p) => n + (p.part === "hit" ? p.perHit * (p.times ?? 1) : 0), 0);
}
