// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`; packages/core/src/tunings.ts `continueRetired`).
// Regression (2026-12-22, found by the harness's lead): every new build refused the run its player was in the middle of.

import { expect, it } from "vitest";
import type { GameState, Json } from "../../../../packages/core/src/index.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight as fightKey } from "../../content/keys.ts";
import { edit, fightOf, nextFight } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor } from "../../test/helpers/spots.ts";
import { engine } from "../engine.tsx";

const now = expectOf({ ns: "only-skating", engine } as never), OLD = "an-earlier-build";
const fresh = engine.newRun({ seed: 7, difficulty: "regular", variant: null } as never, engine.profiles.fresh) as GameState, fight = fightOf(game, "a1_boss", STARTER);
const keysOf = (s: GameState): readonly string[] => engine.legal(engine.observe(s as never)).map((l) => l.key as string);
const after = (s: GameState, key: string): GameState => {
  const r = engine.step(s as never, key as never);
  if (!r.ok) throw new Error(r.reason);
  return r.state as GameState;
};
type Line = Record<string, Json>;
const lineOf = (s: GameState): Line => {
  if (s.screen.screen !== "encounter") throw new Error("not in a fight");
  return s.screen.enc.mech!["line"] as Line;
};
const slot = (state: GameState, more: object = {}) => ({ v: 2, game: "only-skating", schema: engine.schema, contentHash: engine.contentHash(null), variant: null, state, profile: null, kept: null, rec: null, undo: null, ...more });
/** The slot as a build with other content left it: a run one step in, the first step still there to undo. `changes`: what else that build kept otherwise. */
function left(from: GameState, changes: (s: GameState) => void = () => undefined): string {
  const old = (s: GameState): GameState => { const was = { ...structuredClone(s), contentHash: OLD }; changes(was); return was; }, key = keysOf(from)[0]!;
  return JSON.stringify(slot(old(after(from, key)), { contentHash: OLD, undo: { base: old(from), keys: [key] } }));
}
const opened = (raw: string): GameState => {
  const o = openEnvelope<never>(raw, now);
  if (o.kind !== "ok") throw new Error(o.kind);
  return o.envelope.state as GameState;
};

it.each([["before a fight", fresh], ["in a fight", fight]] as const)("a run an earlier build saved is opened %s where it stands, with its undo, and is this build's from then on", (_, from) => {
  const raw = left(from), o = openEnvelope<never>(raw, now);
  if (o.kind !== "ok") throw new Error(o.kind);
  const state = o.envelope.state as GameState, was = (JSON.parse(raw) as { state: GameState }).state;
  expect([state.run, state.screen]).toEqual([was.run, was.screen]);
  expect([keysOf(state).length > 0, o.envelope.undo?.keys.length]).toEqual([true, 1]);
  const store = memoryStore();
  writeSlot(store, o.envelope);
  expect(readSlot(store, { ...now, migrateSave: () => null }).kind).toBe("ok");
});

const meals = (kept: Json): unknown => (kept as unknown as { company: { meals: unknown } }).company.meals;
/** What the worms have eaten, kept as an earlier build kept it: in the fight and in the run. */
const eaten = (as: Json, without: readonly string[] = []) => (s: GameState): void => {
  const line = lineOf(s), company = { ...Object.fromEntries(Object.entries(line["company"] as Line).filter(([k]) => !without.includes(k))), ...(as as Line) };
  Object.assign(line, { company });
  s.run.mech = { ...s.run.mech, line: { bar: null, notches: {}, company } } as never;
};
const sum = { spin: 5, grind: 1, hands: 0, flip: 2 }, bar = { spin: 3, grind: 0, hands: 1, flip: 0 }, none = { spin: 0, grind: 0, hands: 0, flip: 0 };
/** The last fight on Hard with its boss just out. */
const lastBoss = after(edit(game, tricksFor(fightOf(game, fightKey("a4-park"), STARTER, { act: 4, difficulty: "hard" }), [[5, "spin"]]), (es) => (es.enc.enemies.splice(1), void (es.enc.enemies[0]!.hp = 1))), "endTurn:land:1");
const bossOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null)!;
/** What an earlier build kept otherwise, and what this one makes of it; `of`: the fight, where it is another. */
const KEPT: Readonly<Record<string, readonly [changes: (s: GameState) => void, has: (s: GameState) => unknown, is: unknown, of?: GameState]>> = {
  "before the line kept all it keeps today (2026-12-22)": [(s) => { const line = lineOf(s); for (const k of ["company", "chips", "next"]) delete line[k]; line["grip"] = 3; }, (s) => [lineOf(s)["grip"], lineOf(s)["chips"]], [3, []]],
  "with the sum of its worms' meals: three of them, two symbols in each": [eaten({ eaten: sum }, ["meals"]), (s) => [meals(s.run.mech!["line"] as Json), meals(lineOf(s))].map((m) => (m as { bar: unknown }[]).map((x) => x.bar)), Array(2).fill([{ ...none, spin: 2 }, { ...none, spin: 2 }, { ...none, flip: 2 }])],
  // Regression (2026-12-24, found by the builder of the Deep End): it threw "unknown card 1" at the first look, and the run was gone.
  "with its worms' meals by the eaten card's place in the deck": [eaten({ meals: [{ card: 1, bar }] }), (s) => [meals(s.run.mech!["line"] as Json), meals(lineOf(s))], Array(2).fill([{ card: null, bar }])],
  "with a card of its Lost Property that waited": [(s) => void (s.run.mech = { ...s.run.mech, line: { company: { meals: [], stamped: [], waits: { uid: 999, turns: 2 } } } } as never), (s) => (lineOf(nextFight(game, s, fightKey("a1-first-boots")))["company"] as Line)["waits"], null],
  // 2026-12-31: it stood up with 600, 900, 1,300 and 1,900, one after another, and kept the cards that had put it down.
  "with the last boss down once, cards of hers in its hand, and a price still to give": [
    (s) => {
      const { enemies, piles } = bossOf(s), it = enemies[0]!, uid = piles.discard.splice(0, 1)[0]!;
      it.hp = it.maxHp = 900;
      piles.exhausted.push(uid);
      Object.assign(lineOf(s), { rising: false, downs: 1, tolls: { had: ["flat"], due: [{ turn: 1, tricks: 3 }] }, seized: [{ by: it.uid, uid, since: 1 }] });
    },
    (s) => { const { enemies: [it], piles } = bossOf(s); return [Math.round((100 * it!.hp) / it!.maxHp), it!.maxHp === bossOf(lastBoss).enemies[0]!.maxHp, piles.exhausted, lineOf(s)["seized"], lineOf(s)["tolls"]]; },
    [Math.round((100 * (900 + 1300 + 1900)) / (600 + 900 + 1300 + 1900)), true, [], [], undefined],
    lastBoss,
  ],
  "on Hard before its place had its trick there": [(s) => void Object.assign(lineOf(s)["spot"] as Line, { trick: null }), (s) => (lineOf(s)["spot"] as Line)["trick"], null, tricksFor(spotFight("a2-hunt"), [[40, "grind"]])],
};
it.each(Object.entries(KEPT))("a fight goes on that was saved %s", (_, [changes, has, is, of = fight]) => {
  const state = opened(left(of, changes));
  expect(has(state)).toEqual(is);
  after(state, keysOf(state).find((k) => k.startsWith("endTurn"))!);
});

// Regression (2026-12-23, found by the harness's lead): a fight saved before the boards came was opened, and threw at the next trick she played.
it("a fight saved before the boards came, with nothing left to play, goes on to her next trick", () => {
  const did = (s: GameState): number => (s.screen.screen !== "encounter" ? 0 : Object.values(lineOf(s)["did"] as Record<string, number>).reduce((x, n) => x + n, 0)), play = (s: GameState) => keysOf(s).find((k) => k.startsWith("play"));
  let spent = fight;
  for (let card = play(spent); card !== undefined; card = play(spent)) spent = after(spent, card);
  // Her tricks in the fight are not counted. No action open now reads the count, so core has nothing to catch.
  const old = structuredClone({ ...spent, contentHash: OLD });
  for (const k of ["did", "didMost", "mostTricks", "refused"]) delete lineOf(old)[k];
  let state = opened(JSON.stringify(slot(old, { contentHash: OLD })));
  for (let i = 0; i < 100 && state.screen.screen === "encounter" && did(state) === 0; i++) state = after(state, play(state) ?? keysOf(state).find((k) => k.startsWith("endTurn")) ?? keysOf(state)[0]!);
  expect(did(state)).toBeGreaterThan(0);
});

// Regression (2026-12-23, found by a player's second run): a run on a board won on Hard could not be continued once the page was loaded again.
it.each(engine.deals!.list.map((d) => [d.name, d.tuning] as const))("a run on %s goes on after the page is loaded again, by this build and by the next", (_, variant) => {
  const state = engine.newRun({ seed: 7, difficulty: "hard", variant } as never, engine.profiles.fresh) as GameState, has = { contentHash: engine.contentHash(variant), variant };
  for (const s of [slot(state, has), slot({ ...state, contentHash: OLD }, { ...has, contentHash: OLD })]) {
    const back = opened(JSON.stringify(s));
    expect(engine.variantOf(back as never)).toEqual(variant);
    after(back, keysOf(state)[0]!);
  }
});

it("a run that holds a card this build has not is refused, and not half opened", () => {
  const gone = left(fresh, (s) => void Object.values(s.run.deck).forEach((c) => Object.assign(c, { card: "gone" })));
  expect(openEnvelope(gone, now).kind).toBe("stale");
});
