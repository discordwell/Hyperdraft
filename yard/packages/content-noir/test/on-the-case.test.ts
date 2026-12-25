// The people of Acts 2 and 3 who go for the case and not for you (docs/yard/four-dollars/fights.md): what they do to a step, that
// it is told a turn ahead with what stops it, and that the card it names does stop it.

import { describe, expect, it } from "vitest";
import type { EnemyView, GameState } from "@yard/core";
import { progressSteps } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
import { act, edit, enc, end, gameWith, see as seeOf, start, sym } from "./verify/helpers.ts";

const game = gameWith({ cards: ["key", "boot", "lens", "lips", "wild"].map((s) => sym(`one_${s}`, s as "key")) });
const see = (s: GameState) => seeOf(s, game);
const well = (s: GameState): GameState => edit(s, (x) => { x.run.hp = x.run.maxHp = 5000; });
const begin = (kase: string, card: string): GameState => start(game, { case: kase, deck: Array<string>(60).fill(card) });

// A player threw away exactly the cards that would have stopped him, in three rooms, for the grey move did not say what stops
// it; and in four more nobody was told a turn ahead at all (2026-12-23).
it("what stops a move is shown with it, this turn's and the next one's, in every case; and what goes for a step was told the turn before", () => {
  const moveOf = (enemy: string, id: string) => shipped.content.enemies[enemy as never]!.pattern.actions.find((a) => a.id === id);
  /** The moves the page tells a turn ahead, with what stops each: of those in the room, of those just in, and of those at the door. */
  const ahead = (s: GameState): ReadonlyMap<string, string | null | undefined> => new Map([
    ...see(s).enemies.map((e) => [e.enemy, e.justIn ? e.intent : e.next] as const),
    ...(see(s).scene.tell?.arrivals ?? []).map((a) => [a.enemy, a.first] as const),
  ].flatMap(([who, i]) => (i == null ? [] : [[`${who} ${i.action}`, i.stop?.symbol] as const])));
  let answered = 0, before = 0;
  for (const kase of Object.keys(shipped.content.cases)) {
    let s = begin(kase, "one_wild"), told = ahead(s);
    for (let turn = 1; turn <= 4 && s.screen.screen === "encounter"; turn++) {
      for (const e of see(s).enemies) {
        for (const i of [e.intent, e.next ?? null]) {
          const answer = i === null || i.hesitate ? undefined : moveOf(e.enemy, i.action)?.answer;
          if (answer !== undefined) answered++;
          expect(i?.stop === undefined ? null : i.stop.symbol ?? "gold", `${kase}, turn ${turn}: ${e.enemy} ${i?.action}`).toBe(answer === undefined ? null : "gold" in answer ? "gold" : answer.symbol);
        }
        const move = e.intent === null || e.intent.hesitate || e.justIn || turn === 1 ? undefined : moveOf(e.enemy, e.intent.action);
        if (move?.ahead === true && move.answer !== undefined) { before++; expect(told.get(`${e.enemy} ${move.id}`), `${kase}, turn ${turn}: ${e.enemy} ${move.id} was not told the turn before`).toBe(e.intent!.stop!.symbol); }
      }
      told = ahead(s);
      s = end(game, well(s));
    }
  }
  expect([answered > 50, before > 10]).toEqual([true, true]);
});

type Row = { readonly case: string; readonly move: string; readonly answer: string; readonly step: string };
const stepOf = (s: GameState, key: string) => { const x = progressSteps(enc(s).progress).find((y) => y.key === key)!, g = x.def.goals.find((y) => y.goal === "symbols")!; return { placed: x.placed, count: g.goal === "symbols" ? g.count : 0, accepts: g.goal === "symbols" ? [...g.accepts].sort() : [] }; };
/** The first turn on which somebody is at this move, with symbols on the step it is about. */
function when(r: Row, at: (e: EnemyView) => boolean): { readonly s: GameState; readonly uid: number } {
  let s = begin(r.case, `one_${r.answer}`);
  for (let i = 0; i < 9; i++, s = end(game, s)) {
    s = edit(well(s), (x) => { const st = progressSteps(enc(x).progress).find((y) => y.key === r.step); if (st !== undefined) (st as { placed: number }).placed = 2; });
    const e = see(s).enemies.find(at);
    if (e !== undefined) return { s, uid: e.uid };
  }
  throw new Error(`nobody is at ${r.move}`);
}

describe.each<Row>([
  { case: "crates_off_the_molly_b", move: "stacks_them_on_top", answer: "boot", step: "the_loading_door" },
  { case: "the_wire_chief", move: "pulls_your_plug", answer: "key", step: "your_own_line" },
  { case: "the_funhouse", move: "turns_the_glass_round", answer: "lens", step: "which_one_is_the_door" },
])("$case: $move", (r) => {
  it("undoes some of the step, and a card with his symbol pitched at him keeps it", () => {
    const { s, uid } = when(r, (e) => e.intent?.action === r.move);
    expect(stepOf(end(game, s), r.step)).not.toEqual(stepOf(s, r.step));
    const answered = act(game, s, { t: "answer", enemy: uid as never, card: enc(s).piles.hand[0]!.uid }).state;
    expect(stepOf(end(game, answered), r.step)).toEqual(stepOf(s, r.step));
  });

  // Told a turn ahead, he could be answered only in the turn he did it, with a hand nobody had seen yet: so in nine fights a card
  // was kept for a man once (a player, 2026-12-23).
  it("can be answered in the turn he shows it, for the same price, and he does what he is at now", () => {
    const { s, uid } = when(r, (e) => (e.justIn ? e.intent : e.next)?.action === r.move);
    const of = (x: GameState) => see(x).enemies.find((e) => e.uid === uid)!;
    const given = act(game, s, { t: "answer", enemy: uid as never, card: of(s).answerAhead!.cards[0]!, ahead: true }).state;
    expect([enc(given).piles.hand.length - enc(s).piles.hand.length, see(given).spendLimit - see(s).spendLimit]).toEqual([-1, -1]);
    expect([of(given).intent?.hesitate, of(given).answerAhead]).toEqual([of(s).intent?.hesitate, undefined]);
    // Kept as a saved fight is.
    const next = end(game, JSON.parse(JSON.stringify(given)) as GameState);
    expect(of(next).intent).toMatchObject({ hesitate: true });
    expect(stepOf(end(game, next), r.step)).toEqual(stepOf(next, r.step));
  });

  // P10: what is hidden is not told.
  it("behind Smoked Glasses he takes no card for a move nobody sees", () => {
    const hidden = edit(when(r, (e) => (e.justIn ? e.intent : e.next)?.action === r.move).s, (x) => { x.run.relics.push("smoked_glasses" as never); });
    expect(see(hidden).enemies.every((e) => e.answerAhead === undefined)).toBe(true);
  });
});

// Regression (a player, 2026-12-23): what a drink costs stood by END TURN once he had been told no, and on turns he offered nothing.
it("Benny's sign says what taking it costs while he holds it out, and is struck out at every other time", () => {
  const off = (x: GameState) => (see(x).mech!["case"] as unknown as { says: { sign: { off?: true } } }).says.sign.off;
  const { s, uid } = when({ case: "bennys_envelope", move: "have_a_drink_augie", answer: "lips", step: "" }, (e) => e.intent?.action === "have_a_drink_augie");
  const told = act(game, s, { t: "answer", enemy: uid as never, card: enc(s).piles.hand[0]!.uid }).state;
  // Told no, he whips you next, and that is no offer; taken, it is the slow turn's.
  expect([s, told, end(game, told), end(game, s)].map(off)).toEqual([undefined, true, true, undefined]);
});
