// The people of Acts 2 and 3 who go for the case and not for you (docs/yard/four-dollars/fights.md): what each one's move
// does to the step it names, and that a card with his symbol, pitched at him, keeps it as it was.

import { describe, expect, it } from "vitest";
import type { ActionDef, CardUid, EnemyView, GameState, PatternDef, StepState } from "@yard/core";
import { observe, opsIn, progressSteps } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
import { act, edit, enc, end, gameWith, start, sym } from "./verify/helpers.ts";

const game = gameWith({ cards: ["key", "boot", "lens", "lips", "book", "wild"].map((s) => sym(`one_${s}`, s as "key")) });
const him = (s: GameState, enemy: string) => enc(s).enemies.find((e) => e.enemy === enemy)!;
const stepOf = (s: GameState, key: string): StepState => progressSteps(enc(s).progress).find((x) => x.key === key)! as StepState;
const asks = (s: GameState, key: string) => { const g = stepOf(s, key).def.goals.find((x) => x.goal === "symbols")!; return g.goal === "symbols" ? { count: g.count, accepts: [...g.accepts].sort() } : null; };
const stands = (s: GameState, key: string, n: number): GameState => edit(s, (x) => { (stepOf(x, key) as { placed: number }).placed = n; });

type Row = { case: string; who: string; move: string; answer: string; step: string; /** What stands on it, 3 if not said, and how the step stands after. */ placed?: number; more?: number; left?: number; turned?: readonly string[]; /** Only with every other step filled. */ last?: true };
const rows: readonly Row[] = [
  { case: "crates_off_the_molly_b", who: "dock_boss", move: "stacks_them_on_top", answer: "boot", step: "the_loading_door", placed: 2, more: 2 },
  { case: "the_raid_wagon_act2", who: "raid_sergeant", move: "strikes_it_out", answer: "lips", step: "rosas_story", left: 1 },
  { case: "glass_plates", who: "man_at_the_switch", move: "puts_the_light_on", answer: "boot", step: "develop_the_plate", placed: 2, left: 0 },
  { case: "the_wire_chief", who: "cyril_voss", move: "pulls_your_plug", answer: "key", step: "your_own_line", left: 0 },
  { case: "the_mayors_special", who: "", move: "strikes_it_from_the_record", answer: "book", step: "into_his_own_microphone", placed: 2, left: 0 },
  { case: "the_mayors_special", who: "", move: "waves_him_on", answer: "key", step: "stop_the_train", left: 0, last: true },
  { case: "coffee_in_the_jungle_act3", who: "man_at_the_fire", move: "answers_for_tuesday", answer: "lips", step: "ask_tuesday_about_him", more: 2 },
  { case: "after_hours_at_lindauers", who: "dummy_in_the_door", move: "stands_in_the_doorway", answer: "lens", step: "the_night_gate", more: 2 },
  { case: "the_funhouse", who: "", move: "turns_the_glass_round", answer: "lens", step: "which_one_is_the_door", turned: ["book", "boot", "lips"] },
  { case: "the_undertaker", who: "", move: "nails_it_shut", answer: "key", step: "the_one_thats_nailed_shut", more: 2 },
  { case: "the_other_mr_sloane", who: "", move: "signs_your_name", answer: "book", step: "which_of_us_signed_it", left: 0 },
  { case: "the_other_mr_sloane", who: "", move: "shuts_the_drawer", answer: "key", step: "the_open_drawer", left: 0, last: true },
  { case: "the_ashworth_house_bell_candle", who: "", move: "shuts_a_window", answer: "lips", step: "open_the_windows", left: 0, last: true },
];

/** The turn he is about to do it, with symbols on the step it is about. */
function about(r: Row): { s: GameState; who: string; step: string } {
  let s = start(game, { case: r.case, deck: Array<string>(60).fill(`one_${r.last === true ? "wild" : r.answer}`) });
  for (let i = 0; i < 8; i++) {
    const e = enc(s).enemies.find((x) => x.intent?.action === r.move);
    if (e !== undefined) {
      const step = r.step || progressSteps(enc(s).progress).find((x) => !x.filled && x.def.goals.some((g) => g.goal === "symbols"))!.key;
      return { s: stands(s, step, r.placed ?? 3), who: e.enemy, step };
    }
    s = edit(s, (x) => { x.run.hp = x.run.maxHp = 500; });
    const next = r.last === true ? progressSteps(enc(s).progress).find((x) => !x.filled && x.key !== r.step && x.def.goals.some((g) => g.goal === "symbols")) : undefined;
    s = next === undefined ? end(game, s) : end(game, stands(s, next.key, asks(s, next.key)!.count - 1), [enc(s).piles.hand[0]!.uid]);
  }
  throw new Error(`nobody does ${r.move}`);
}

describe("a man who goes for the case", () => {
  for (const r of rows) it(`${r.case}: ${r.move}, and a ${r.answer} pitched at him keeps the step`, () => {
    const { s, who, step } = about(r);
    if (r.who !== "") expect(who).toBe(r.who);
    const before = asks(s, step)!;
    const after = end(game, s);
    expect({ ...asks(after, step)!, placed: stepOf(after, step).placed })
      .toEqual({ count: before.count + (r.more ?? 0), accepts: r.turned === undefined ? before.accepts : [...r.turned], placed: r.left ?? r.placed ?? 3 });
    const card = enc(s).piles.hand[0]!.uid as CardUid;
    const answered = end(game, act(game, s, { t: "answer", enemy: him(s, who).uid, card }).state);
    expect({ ...asks(answered, step)!, placed: stepOf(answered, step).placed }).toEqual({ ...before, placed: r.placed ?? 3 });
  });
});

/** Every man of the board as the page is told of him. */
const board = (s: GameState) => { const v = observe(game, s).screen; if (v.view !== "encounter") throw new Error("no fight"); return v; };
const seen = (s: GameState): readonly EnemyView[] => board(s).enemies;
/** The moves the page tells a turn ahead, with what stops each: of those in the room, of those just in, and of those at the door. */
const ahead = (s: GameState): ReadonlyMap<string, string | null | undefined> => new Map([
  ...seen(s).map((e) => [e.enemy, e.justIn ? e.intent : e.next] as const),
  ...(board(s).scene.tell?.arrivals ?? []).map((a) => [a.enemy, a.first] as const),
].flatMap(([who, i]) => (i == null ? [] : [[`${who} ${i.action}`, i.stop?.symbol] as const])));
const moveOf = (enemy: string, id: string): ActionDef | undefined => shipped.content.enemies[enemy as never]!.pattern.actions.find((a) => a.id === id);

// A player threw away exactly the cards that would have stopped him, in three rooms, for the grey move did not say what stops
// it; and in four more nobody was told a turn ahead at all (2026-12-23).
describe("what stops a move is shown with it, from the first moment it is shown", () => {
  const cases = Object.values(shipped.content.cases).map((c) => c.id);
  it("in every case, this turn's moves and the next one's", () => {
    let answered = 0;
    for (const kase of cases) {
      let s = start(game, { case: kase, deck: Array<string>(30).fill("one_wild") });
      let told = ahead(s);
      for (let turn = 1; turn <= 6 && s.screen.screen === "encounter"; turn++) {
        for (const e of seen(s)) for (const i of [e.intent, e.next ?? null]) {
          const answer = i === null || i.hesitate ? undefined : moveOf(e.enemy, i.action)?.answer;
          if (answer !== undefined) answered++;
          expect(i?.stop === undefined ? null : i.stop.symbol ?? "gold", `${kase}, turn ${turn}: ${e.enemy} ${i?.action}`).toBe(answer === undefined ? null : "gold" in answer ? "gold" : answer.symbol);
        }
        for (const e of seen(s)) if (turn > 1 && !e.justIn && e.intent !== null && !e.intent.hesitate && moveOf(e.enemy, e.intent.action)?.ahead === true) expect(told.get(`${e.enemy} ${e.intent.action}`), `${kase}, turn ${turn}: ${e.enemy} ${e.intent.action} was not told the turn before`).toBe(e.intent.stop!.symbol);
        told = ahead(s);
        s = end(game, edit(s, (x) => { x.run.hp = x.run.maxHp = 5000; }));
      }
    }
    expect(answered).toBeGreaterThan(50);
  });

  it("every move that may be stopped and goes for a step is one shown ahead", () => {
    const late = Object.values(shipped.content.enemies).flatMap((e) => e.pattern.actions.filter((a) => a.answer !== undefined && a.ahead !== true && opsIn(a.effect).some((op) => op.op === "rewriteStep")).map((a) => `${e.id} ${a.id}`));
    expect(late).toEqual([]);
  });

  for (const r of [...rows, { case: "bennys_envelope", move: "pays_you_to_go_slow", answer: "lips" }]) it(`${r.case}: ${r.move} is seen the turn before he makes it, or is there as you walk in`, () => {
    let s = start(game, { case: r.case, deck: Array<string>(60).fill(`one_${"last" in r && r.last === true ? "wild" : r.answer}`) });
    let told = false;
    for (let i = 0; i < 9; i++) {
      const acting = seen(s).find((e) => e.intent?.action === r.move && !e.justIn);
      if (acting !== undefined) return expect(told || enc(s).turn === 1, `turn ${enc(s).turn}`).toBe(true);
      told = [...ahead(s)].some(([what, stop]) => what.endsWith(` ${r.move}`) && stop === r.answer);
      s = edit(s, (x) => { x.run.hp = x.run.maxHp = 500; });
      const row = r as Row;
      const next = row.last === true ? progressSteps(enc(s).progress).find((x) => !x.filled && x.key !== row.step && x.def.goals.some((g) => g.goal === "symbols")) : undefined;
      s = next === undefined ? end(game, s) : end(game, stands(s, next.key, asks(s, next.key)!.count - 1), [enc(s).piles.hand[0]!.uid]);
    }
    throw new Error(`nobody does ${r.move}`);
  });
});

it("nobody who is at it as you walk in begins with a blow", () => {
  const first = (p: PatternDef) => { const id = p.opener[0] ?? (p.then.kind === "cycle" ? p.then.order[0] : null); const a = p.actions.find((x) => x.id === id)!; return [...opsIn(a.effect), ...opsIn(a.hardEffect ?? [])]; };
  const swings = Object.values(shipped.content.enemies).filter((e) => e.pattern.atIt === true && first(e.pattern).some((op) => op.op === "attack")).map((e) => e.id);
  expect(swings).toEqual([]);
});

describe("Benny's envelope", () => {
  const r: Row = { case: "bennys_envelope", who: "benny_lusk", move: "pays_you_to_go_slow", answer: "lips", step: "" };
  it("puts money in your pocket and takes an energy and all but one pitch of your next turn, unless you talk him out of it", () => {
    const { s, who } = about(r);
    const paid = end(game, s), refused = end(game, act(game, s, { t: "answer", enemy: him(s, who).uid, card: enc(s).piles.hand[0]!.uid }).state);
    expect(paid.run.gold - s.run.gold).toBe(20);
    expect(refused.run.gold).toBe(s.run.gold);
    expect(enc(refused).player.energy - enc(paid).player.energy).toBe(1);
    expect([board(paid).spendLimit, board(refused).spendLimit]).toEqual([1, board(s).spendLimit]);
    // One turn and no more.
    const later = end(game, paid);
    expect([enc(later).player.energy, board(later).spendLimit]).toEqual([enc(refused).player.energy, board(refused).spendLimit]);
  });
});
