// What the encounter screen promises of the blows to come: rule 47 (a shown intent is the hit as it will land) and rule 154
// (Incoming). The truth harness asks it of every case played; here are the orders of things that once made it wrong.

import { describe, expect, it } from "vitest";
import type { EnemyDef, EnemyState, EventBlock, Game, GameState, LogEntry, Op } from "@yard/core";
import { actionId, enemyId, spendAction } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
import { BITER, DUMMY, act, caseOf, edit, enc, flatEvents, gameWith, see, start, symbolsGoal } from "./verify/helpers.ts";

function enemy(id: string, effect: Op[]): EnemyDef {
  const a = { id: actionId("act"), name: id, effect };
  return { id: enemyId(id), name: id, acts: [1], role: "test", hp: 50, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers: [] };
}
const EXPOSES: Op = { op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } };
const grabber = enemy("f_grabber", [{ op: "attack", amount: 2, times: 1 }, EXPOSES]);
/** Hits 4 once for each Dummy on the board, as the Ragman's Foreclose counts Debtors. */
const counter = enemy("f_counter", [{ op: "attack", amount: 4, times: { base: 0, per: 1, of: { count: "enemiesNamed", enemy: DUMMY } } }]);
/** Puts 2 Exposed on you, gains 2 Grit, then hits you for 3, all in one move. */
const glarer = enemy("f_glarer", [EXPOSES, { op: "applyStatus", status: "grit", stacks: 2, target: { sel: "self" } }, { op: "attack", amount: 3, times: 1 }]);
const steps = [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] }] as never;
const DUCKS = Array<string>(10).fill("duck");
const rooms: Readonly<Record<string, readonly EnemyDef["id"][]>> = { bites: [BITER], grabs_first: [grabber.id, BITER], bites_first: [BITER, grabber.id], glares: [glarer.id], counts: [DUMMY, counter.id], empty: [] };
const g = gameWith({ enemies: [grabber, counter, glarer], cases: Object.entries(rooms).map(([id, enemies]) => caseOf(id, { enemies: [...enemies], steps })) });
const begin = (room: string, set: (e: ReturnType<typeof enc>) => void = () => undefined): GameState => edit(start(g, { case: room, deck: DUCKS }), (s) => set(enc(s)));

/** Ends the turn with nothing spent: the hits on you, before Block. */
const hitsOf = (blocks: readonly EventBlock[]): number[] => flatEvents(blocks).filter((e) => e.e === "hit" && (e["target"] as { unit: string }).unit === "player").map((e) => e["amount"] as number);
const ended = (game: Game, s: GameState) => { const r = act(game, s, spendAction([])); return { state: r.state, hits: hitsOf(r.events) }; };
const told = (parts: readonly { readonly part: string }[]): number[] => (parts as readonly { part: string; hits?: number; perHit?: number }[]).flatMap((p) => (p.part === "hit" ? Array<number>(p.hits!).fill(p.perHit!) : []));

describe("a shown intent is the hit as it will land, and Incoming is their sum", () => {
  it.each<[string, string, number[], ((e: ReturnType<typeof enc>) => void)?]>([
    ["your last Exposed is gone before he acts", "bites", [3], (e) => { e.player.statuses.exposed = 1; }],
    ["with one more it is not", "bites", [4], (e) => { e.player.statuses.exposed = 2; }],
    ["what the man before him puts on you counts", "grabs_first", [2, 4]],
    ["what the man after him does counts not", "bites_first", [3, 2]],
    // Mothlight's Choir Gull showed 6 and hit for 9 (2026-12-21).
    ["what his own move puts on first counts", "glares", [7]],
    ["whoever stands is counted", "counts", [4]],
    ["whoever Bleeding takes as he comes to act is not", "counts", [], (e) => { e.enemies[0]!.statuses.bleeding = e.enemies[0]!.hp; }],
    ["and lands none himself", "bites", [], (e) => { Object.assign(e.enemies[0]!, { hp: 3 }).statuses.bleeding = 3; }],
  ])("%s", (_, room, lands, set) => {
    const s = begin(room, set);
    expect([see(s, g).enemies.flatMap((e) => told(e.intent?.parts ?? [])), see(s, g).incoming.total, ended(g, s).hits]).toEqual([lands, lands.reduce((n, x) => n + x, 0), lands]);
  });
});

// Work the Body (28 December 2026): what he shows is what he hits for, whichever way he came to half his health.
it.each<[string, (him: EnemyState) => void]>([
  ["he stands at half", (him) => { him.hp = him.maxHp / 2; }],
  ["he bleeds down to it as he comes to act", (him) => { him.hp = him.maxHp / 2 + 1; him.statuses.bleeding = 1; }],
  ["he stands above it", (him) => { him.hp = him.maxHp / 2 + 1; }],
])("a man with half his health or less shows and lands half: %s", (says, set) => {
  const s = edit(begin("bites", (e) => set(e.enemies[0]!)), (x) => {
    const [uid] = enc(x).piles.unseen.splice(0, 1);
    x.run.deck[uid!] = { ...x.run.deck[uid!]!, card: "work_the_body" as never };
    enc(x).piles.habits.push(uid!);
  });
  const lands = says.includes("above") ? [3] : [1];
  expect([see(s, g).enemies.flatMap((e) => told(e.intent?.parts ?? [])), see(s, g).incoming.total, ended(g, s).hits]).toEqual([lands, lands[0], lands]);
});

// The owner, 2026-12-04: "I don't want a timer."
it("no turn's number costs you anything: an empty room takes nothing, and a man bites on turn 12 as he bit on turn 1", () => {
  let [empty, bites] = [begin("empty"), begin("bites")];
  const first = ended(g, bites).hits;
  for (let t = 1; t < 12; t++) [empty, bites] = [ended(g, empty).state, ended(g, bites).state];
  expect([enc(empty).turn, empty.run.hp, see(empty, g).incoming.total, ended(g, bites).hits]).toEqual([12, begin("empty").run.hp, 0, first]);
});

// Regression (played on Hard, 2026-12-25): Section Four's roof fell for 18 as turn 2 ended, and on turn 1, the turn to shore
// it up in, nothing on the page said that it would come down at all.
it("a room that hurts you sits turn 1 out, and says on it what it does in the next", () => {
  const real: Game = { ...g, content: { ...g.content, tuning: shipped.content.tuning } };
  const hurt = Object.values(shipped.content.cases).filter((c) => c.scene.pattern?.actions.some((a) => a.how !== undefined) === true && c.scene.pattern.then.kind === "cycle");
  const roomActs = (blocks: readonly LogEntry[]): readonly EventBlock[] => blocks.flatMap((b) => (!("block" in b) ? [] : b.block === "sceneAct" ? [b] : roomActs(b.children)));
  const roomHits = (s: GameState): number[] => hitsOf(roomActs(act(real, s, spendAction([])).events));
  expect(hurt.length).toBeGreaterThan(3);
  for (const { id } of hurt) for (const difficulty of ["regular", "hard"] as const) {
    const s = start(real, { case: id, deck: DUCKS, hp: 500, difficulty }), two = ended(real, s).state, { intent, next } = see(s, real).scene;
    const says = told(next!.parts);
    expect([intent, roomHits(s), says.length > 0, roomHits(two), see(two, real).scene.next], `${id} on ${difficulty}`).toEqual([null, [], true, says, undefined]);
  }
});
