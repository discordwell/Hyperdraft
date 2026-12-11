// T5 r1's findings (the triage, 2026-12-11; the run's results/T5/r1/p1/triage.md): one test for each defect the six
// players found and the triage confirmed, each failing until the defect is fixed at its cause. Duplicates across seats
// are one finding. The fixer of T5 r1 takes them; a test that waits on a choice the fixer makes says so where it stands.

import { describe, expect, it } from "vitest";
import type { GameState, MapStop, MapView } from "../../../packages/core/src/index.ts";
import { initialRun, legalActions, makeMap, mapRulesOf, mapView, observe, rowOf, seed } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { PIECES, sceneOf } from "../content/fights.ts";
import { fightId } from "../content/keys.ts";
import { THINGS } from "../content/things.ts";
import type { KindFace, KindOp } from "../mechanics/pen/cards.ts";
import { KINDS, PREFIX, STARTER, kindId } from "../mechanics/pen/cards.ts";
import { ACT_ORDER, FIGHTS, Seats, botFor, playUnit } from "../players/forks.ts";
import type { Unit } from "../players/forks.ts";
import * as M from "../players/measures.ts";
import type { FightRecord } from "../players/record.ts";
import { fightStart, playFight } from "../players/record.ts";
import { edit, fightOf, fixture, holdIn, inHand, play, press } from "./helpers/pen-fixture.ts";

const DUCKS = ["duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck"] as const;

/** Fights of the reference player at Act 1's size from full health, on the first `n` dev seeds. */
function referenceFights(deck: Unit["deck"], cases: readonly string[], n: number): FightRecord[] {
  const seats = new Seats(pack, 10_000, "none");
  return seedsOf("dev", n, 0).flatMap((s) => cases.map((caseId) => playUnit(seats, { kind: "fight", size: 1, caseId, deck, player: "reference", seed: s }) as FightRecord));
}

/**
 * The acts of Act 1's things in order, health carried and a rest before the boss, that the reference player clears with
 * the starter and one card, on the first `n` dev seeds (the triage's probe).
 */
function actsCleared(extra: string, n: number): number {
  const seat = { game: pack, bot: botFor(pack, "reference"), probes: { tally: null, dry: false } };
  const maxHp = pack.content.economy.maxHp;
  const deck = [...STARTER.map((k) => ({ card: kindId(k), tier: 0 })), { card: extra as never, tier: 0 }];
  let cleared = 0;
  for (const s of seedsOf("dev", n, 0)) {
    let hp = maxHp;
    let mech: GameState["run"]["mech"] | null = null;
    let ok = true;
    for (const key of ACT_ORDER) {
      const caseId = fightId(key);
      if (key === "boss") hp = Math.min(maxHp, hp + Math.floor((maxHp * pack.content.economy.restHeal) / 10_000));
      const { record, end } = playFight(seat, fightStart(pack, { caseId, deck, hp, maxHp, mech, seed: mix(s, mixString(caseId), mixString("finds")) }), { size: 1, deck: "starter", player: "reference", seed: s });
      if (!record.won) {
        ok = false;
        break;
      }
      hp = record.hpEnd;
      mech = end.run.mech ?? null;
    }
    if (ok) cleared++;
  }
  return cleared;
}

const penN = (face: KindFace, ev: string): number => face.ops.reduce((n, o: KindOp) => n + ("pen" in o && o.pen === ev ? o.n : 0), 0);
const betOf = (face: KindFace): number | null => face.ops.reduce<number | null>((b, o: KindOp) => ("bet" in o ? o.bet : b), null);

describe("T5 r1 findings, each failing until fixed at its cause", () => {
  // All six seats; ask T5-out-shared. `engine/encounter.ts` pushes a played card into `enc.turnState.out` in place, and
  // `engine/clone.ts` copies turnState's other lists but not `out`, so the second card of a turn writes into the state
  // the first step returned: every beast session's replay stops at line 2, and a search shares `out` across branches.
  it("F1: core step leaves the state it is given as it was, with two cards played in one turn (playedStaysOut)", () => {
    const s0 = fightOf("moths", DUCKS);
    const [a, b] = inHand(s0, "duck");
    const s1 = play(s0, a!).state;
    const before = JSON.stringify(s1);
    play(s1, b!);
    expect(JSON.stringify(s1)).toBe(before);
  });

  // LN90; all six seats (held on 33% to 50% of presses with something in the pen, against the job's 10.7%). The pen's
  // leaf (`mechanics/pen/value.ts`) prices a held thing at HELD_SHARE of a catch and the bars it keeps only up to the push
  // and six over, and prices nothing of what a hold buys at the next turn: the scarecrow's Fright on the loose things,
  // the held thing's lost move, the bars kept for the thing still to come. Only HOLD_PRICE, for a deck of day cards,
  // lifted it, so the days deck alone held (T5 r4 took HOLD_PRICE out: it paid for owning a card, looker-rules finding
  // 2). The band is the rattle fork's direction (bible/forks.json): a fifth to a half.
  it("F2: the reference player holds the door on at least a fifth of the presses it could, with the starter and the plain deck", () => {
    const fights = [...referenceFights("starter", FIGHTS, 3), ...referenceFights("plain", FIGHTS, 3)];
    expect(M.rattle(fights).held ?? 0).toBeGreaterThanOrEqual(1 / 5);
  });

  // LN74; seats a, b, c, d, first-timer-b: in nine boss fights he landed nothing. His moves are 8, 10, 6 twice, then
  // Ready or Not's 24: the first three sit under a turn's quiet Block, Shaken takes a quarter off them from half his
  // nerve, and his 24 comes on his fourth move, after a held pen of moths has caged him on turn 3.
  it("F3: the Counting Man threatens a deck of seventeen: the reference player loses nerve to him in most fights at Act 1's size", () => {
    // Twenty seeds, not six (T5 r3): with the count of 2 (looker-rules finding 2) a deck of seventeen is hurt in 13 of 20,
    // and the first six seeds read 2 of 6.
    const fights = referenceFights("plain", [fightId("boss")], 20);
    const hurt = fights.filter((f) => f.hpEnd < f.hpStart).length;
    expect(hurt).toBeGreaterThan(fights.length / 2);
  });

  // Promise 11; seats b, c. `mechanics/pen/words.ts` reads "it holds" whenever the press does not burst, and under the
  // Ceiling a short pen never bursts; `pen.endTurn.menu` offers shut, which the press turns into a hold (press.ts: a short
  // pen cannot be shut). The player shuts, and the pen is held, rattling twice as hard, with no line saying so.
  it("F4: under The One with the High Ceiling a short pen's forecast does not say it holds, and shut is not offered", () => {
    const s = edit(fightOf("moths", DUCKS, { trophies: ["ceiling"] }), (es, p) => {
      for (const e of es.enc.enemies.slice(0, 2)) holdIn(es, p, e.uid);
      p.bars = 3;
    });
    const line = renderObservation(observe(fixture, s)).split("\n").find((l) => l.includes("At the press"));
    expect(line).toBeDefined();
    expect(line).not.toMatch(/it holds/);
    expect(legalActions(fixture, s).map((a) => a.key)).not.toContain("endTurn:shut");
  });

  // Seats b, c, first-timer-a, first-timer-b: Ruth's Read offers I Bet I Can+, whose face is its base's.
  it("F5: every card's better face reads differently from its base, so no page at a Read changes nothing", () => {
    const same = Object.entries(KINDS).filter(([, k]) => JSON.stringify(k.base) === JSON.stringify(k.upgraded)).map(([key]) => key);
    expect(same).toEqual([]);
  });

  // Seats a, c, first-timer-a, first-timer-b: "A Thousand Eyes, loose ahead: the Hard fight beast_eyes was walked past,
  // and its thing is loose ahead (story 6.2)". Core shows a flag's `meaning` to the player (observe.ts), and
  // content/fights.ts writes it with the case's key and a document's section. Nothing in Act 1 reads the flag, so its
  // "loose ahead" promises a thing the act never brings (open for A4).
  it("F6: no flag's words name a key of the pack or a section of a document", () => {
    const leaks = Object.values(pack.content.flags).filter((f) => f.meaning.includes(PREFIX) || /\((?:story|synthesis|section)\b/i.test(f.meaning));
    expect(leaks.map((f) => f.meaning)).toEqual([]);
  });

  // Seats b, d: "Four night guards have barricaded themselves in the boiler room", and the room holds three
  // (content/fights.ts keeps three on purpose: four hit 44 a turn, past Act 1's rooms). A way in that opens on a count
  // names who is in the room; one that counts later ("There were three chairs") tells of others.
  it("F7: a fight's way in that opens on a count of its things counts the room's own", () => {
    const WORDS: Readonly<Record<string, number>> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
    const wrong: string[] = [];
    for (const p of PIECES) {
      const text = sceneOf(p.scene).opening?.text ?? "";
      for (const k of new Set(p.things)) {
        const name = THINGS[k].name.toLowerCase();
        const nouns = [`${name}s`, `${name.split(" ").at(-1)!}s`];
        for (const m of text.toLowerCase().matchAll(/^(one|two|three|four|five|six) ([a-z]+(?: [a-z]+)?)\b/g)) {
          if (!nouns.includes(m[2]!) && !nouns.some((n) => m[2]!.endsWith(n))) continue;
          const n = p.things.filter((x) => x === k).length;
          if (WORDS[m[1]!] !== n) wrong.push(`${p.key}: "${m[0]}" for ${n}`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  // Seats a, b, first-timer-a; ask T5-unknown-passed. `core/run/map.ts` mapView counts a hidden stop while it is not
  // taken, so a stop walked past stays in "N stops are unknown until reached".
  it("F8: the map counts no Unknown stop walked past among the stops unknown ahead", () => {
    const rules = mapRulesOf(pack)!;
    const hiddenKind = (s: MapStop): boolean => rules.kinds[s.kind]?.hidden === true;
    let checked = 0;
    for (const n of [1, 2, 3, 4, 5]) {
      const run = initialRun(pack, { seed: seed(n), difficulty: "regular" });
      const map = makeMap(pack, run, 1);
      // The first row with an Unknown and another stop: he takes the other, and walks past the rest of the row.
      const row = [...new Set(map.stops.map((s) => s.row))].sort((a, b) => a - b).find((r) => rowOf(map, r).some(hiddenKind) && rowOf(map, r).some((s) => !hiddenKind(s)));
      if (row === undefined) continue;
      const took = rowOf(map, row).find((s) => !hiddenKind(s))!;
      const walked = { ...map, at: took.id, taken: [took.id], passed: rowOf(map, row).filter((s) => s.id !== took.id).map((s) => s.id) };
      const view = mapView(pack, { ...run, map: walked }) as MapView;
      const ahead = walked.stops.filter((s) => hiddenKind(s) && !walked.taken.includes(s.id) && !walked.passed.includes(s.id)).length;
      expect(view.hidden, `seed ${n}, row ${row}`).toBeLessThanOrEqual(ahead);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  // Seat d: "the pen went from 16 to 12 bars", and no line names the 2 bars Cut the Bars took. The pen's enemyOp lowers
  // its bars with no event, so neither the narration nor a listener hears it.
  it("F9: a guard's Cut the Bars is told as its bars come down", () => {
    const g = edit(fightOf("guard", DUCKS), (_es, p) => void (p.bars = 10));
    const before = press(g, "hold").state;
    const r = press(before, "hold");
    const lines = narrate(r.events, observe(fixture, before), observe(fixture, r.state));
    expect(lines.some((l) => /\b(2|two) bars\b/i.test(l))).toBe(true);
  });

  // LN70 and LN37 (5); seats a, d, first-timer-a, first-timer-b (dares won 19 of 20, 15 of 16, 23 of 24, 6 of 8, all
  // but one loss by choice). Last to Leave is Steel Bars with its Loud 2 taken off, for a bet on one head, and the last
  // shut of every won fight catches one: its bet bites only a door held past the next turn. The cause is T3 r3's cut of
  // three plain finds by a quarter (synthesis 14.4: Found You! 12 to 9, Steel Bars 13 to 10, Take Cover 12 to 9, "for
  // Hype's margin at Act 3's size"). No reading shows the cut bought that margin: the Hype deck reads 0.77 of the plain
  // deck at Act 2's size [0.71, 0.83] (megaphone, as decided), and at Act 3's the Hype deck of twenty-four loses 5.5
  // nerve a won fight against the plain deck's 4.9 (strain, as decided). So LN37 gives the three back, and Steel Bars at
  // 13 is no longer Last to Leave's lesser.
  it("F10: the three plain finds T3 r3 cut stand at round 2's numbers, Found You! 12, Steel Bars 13, Take Cover 12, each better upgraded", () => {
    expect([penN(KINDS.found_you.base, "scare"), penN(KINDS.steel_bars.base, "bars"), KINDS.take_cover.base.ops.reduce((n, o) => n + ("block" in o ? o.block : 0), 0)]).toEqual([12, 13, 12]);
    expect(penN(KINDS.found_you.upgraded, "scare")).toBeGreaterThan(12);
    expect(penN(KINDS.steel_bars.upgraded, "bars")).toBeGreaterThan(13);
    expect(KINDS.take_cover.upgraded.ops.reduce((n, o) => n + ("block" in o ? o.block : 0), 0)).toBeGreaterThan(12);
  });

  it("F10: Last to Leave is not Steel Bars with its Loud taken away for a bet every won fight meets", () => {
    const free = (["base", "upgraded"] as const).filter((f) => {
      const l = KINDS.last_to_leave[f];
      const s = KINDS.steel_bars[f];
      return penN(l, "bars") >= penN(s, "bars") && l.loud < s.loud && (betOf(l) ?? 0) <= 1;
    });
    expect(free).toEqual([]);
  });

  // LN79; seats a, c. Only Shaken (and Riled, for the turn after a burst a strong player never takes) is ever on a thing
  // in the pack, so Never Seen Anything Like It reads one status where Surprise! scares by its own number, for the same
  // Loud 1: 4 against 5, 6 against 7 upgraded. The synthesis's own simulation never plays it.
  it("F11: Never Seen Anything Like It frightens a Shaken thing more than Surprise! does, at each face", () => {
    for (const f of ["base", "upgraded"] as const) {
      expect(penN(KINDS.never_seen[f], "frightByStatuses") * 1, f).toBeGreaterThan(penN(KINDS.surprise[f], "scare"));
    }
  });

  // LN37 (2), LN90. The starter and one card, an act of Act 1's things in order with health carried, 20 dev seeds (the
  // triage's probe): with nothing added the reference player clears 13 acts, with a card that does nothing 16, with
  // Everybody Back In 5 (health left 9.8 against 21 to 24). Its chain makes each thing that runs in frighten every loose
  // thing by 2 for each thing in the pen, so played with things near their nerve it drives them past it into panic the
  // bars cannot hold; the pen's leaf prices the chain as a flat POWER and never the panic it brings. First-timer-a played
  // it first, before anything ran in, and called it strong. A route is read only after this play is mended.
  it("F12: the reference player plays Everybody Back In no worse than a card that does nothing", () => {
    expect(actsCleared(kindId("pile_in"), 10)).toBeGreaterThanOrEqual(actsCleared(`${PREFIX}dead_air`, 10));
  });

  // LN37 (2), LN90; the fixer of T5 r1. On the same probe over 20 dev seeds, with the starter and Found You! the reference
  // player cleared 7 acts against 14 with a card that does nothing: it frightened the Counting Man toward his nerve
  // before the bars could hold him (push 38), so each loud card after brought a burst nearer, and it lost the boss with
  // more health than the dead card's deck brought to him. The pen's leaf (mechanics/pen/value.ts) now prices a thing
  // within a turn's noise of its nerve that the pen cannot take.
  it("F13: the reference player plays Found You! no worse than a card that does nothing", () => {
    expect(actsCleared(kindId("found_you"), 20)).toBeGreaterThanOrEqual(actsCleared(`${PREFIX}dead_air`, 20));
  });
});
