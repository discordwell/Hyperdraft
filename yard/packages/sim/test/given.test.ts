// What a thing given to a fight was worth (src/given-read.ts), from made-up rows; which fights of a run are taken; and
// that the fight begun anew is the one it is called by, with the thing there (src/given.ts).

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState, RelicDef } from "@yard/core";
import { actionKey, indexById, legalActions, newRun, observe, relicId, seed, step } from "@yard/core";
import type { Given } from "../src/given.ts";
import { askedOf, fightOf, fightsFor, thingsOf } from "../src/given.ts";
import { givenTable, unreadable, worthOf } from "../src/given-read.ts";
import { RunRecord } from "../src/kit-record.ts";
import type { KitFight, KitRow } from "../src/kit-row.ts";
import { SCAFFOLD_PREFIX, game as mapGame } from "../../../games/stub-map/content/index.ts";
import { actsGame } from "./acts-game.ts";
import { onMap } from "./small-map.ts";

const fought = (start: string, lost: number, foes: number, more: object = {}, won = true): KitRow =>
  ({ start, seed: start.charCodeAt(0), fights: [{ act: start.startsWith("x") ? 1 : 2, tier: "boss", hpIn: 50, hpOut: 50 - lost, won }], acts: { turns: [{ foes: { did: foes } }] }, ...more }) as unknown as KitRow;

const rows = [
  fought("x", 20, 5), fought("x | bell", 10, 3), fought("x | hook", 16, 5),
  // The second run had the bell: its own fight is the one with it.
  fought("y", 30, 6), fought("y | bell", 50, 9, { had: true }, false), fought("y | hook", 28, 6),
];

it("tells health, foes' acts and fights won, and turns the pair round where the run had the thing", () => {
  const [bell, hook] = worthOf(rows, ["hook"]);
  expect(bell).toMatchObject({ thing: "bell", fights: 2, health: { mean: 15 }, won: [2, 1], by: { "act 1": { mean: 10 }, "act 2": { mean: 20 } } });
  // Of the fights won both ways alone: a fight lost early has fewer acts for another reason.
  expect(bell!.foes.mean).toBe(2);
  expect(hook).toMatchObject({ thing: "hook", health: { mean: 3 }, beside: null });
});

it("measures a thing against what an ordinary one did for the same fight", () => {
  expect(worthOf(rows, ["hook"])[0]!.beside!.mean).toBe((10 - 4 + (20 - 2)) / 2);
  expect(givenTable(worthOf(rows, ["hook"])).split("\n")[2]).toContain("| bell | 2 | 2 | +15.0 ±63.6 | +12.0 ±76.3 | +2.0 | 2 / 1 |");
});

it("takes a run's fights together for the interval: they are all of one deck", () => {
  const of = (run: string, day: number, saved: number): KitRow[] => [fought(`${run}${day}`, 20, 5), fought(`${run}${day} | bell`, 20 - saved, 5)];
  const [bell] = worthOf([...of("x", 1, 12), ...of("x", 2, 12), ...of("y", 1, 2), ...of("y", 2, 2)]);
  // Two runs that say 12 and 2, not four fights: Student's 12.71 of a standard error of 5.
  expect(bell).toMatchObject({ fights: 4, runs: 2, health: { mean: 7 } });
  expect(bell!.health.give).toBeCloseTo(12.71 * 5, 6);
  const [one] = worthOf([...of("x", 1, 12), ...of("x", 2, 2)]);
  expect(one!.health.give).toBeNaN();
  expect(givenTable([bell!, one!])).toContain("2 of 2 things have fights of fewer than 5 runs");
  expect(givenTable(worthOf(["a", "b", "c", "d", "e"].flatMap((r) => of(r, 1, 3))))).not.toContain("fewer than");
});

it("counts health that a thing brings along once, and not as saved in the fight", () => {
  const more = { fights: [{ act: 1, tier: "boss", hpIn: 58, hpOut: 38, won: true }] };
  const [liver] = worthOf([fought("x", 20, 5), fought("x | liver", 20, 5, { ...more, gave: 8 })]);
  expect(liver).toMatchObject({ health: { mean: 0 }, once: 8 });
  expect(givenTable([liver!])).toContain("| liver (and 8 health once) | 1 | 1 | +0.0 |");
  // One who had it fights without it, 8 health poorer.
  expect(worthOf([{ ...fought("x", 0, 5), ...more } as unknown as KitRow, fought("x | liver", 20, 5, { had: true, gave: -8 })])[0]).toMatchObject({ health: { mean: 0 }, once: 8 });
});

it("says why rows cannot be read: nothing given, an ordinary thing nobody was given, a fight under another's name", () => {
  const row = (start: string, day: number, of = "ox"): KitRow => ({ ...fought(start, 5, 5), seed: 7, salt: 0, fights: [{ act: 1, day, case: of, tier: "boss", hpIn: 50, hpOut: 45, won: true }] }) as unknown as KitRow;
  const good = [row("7.0 act 1 day 3 ox", 3), row("7.0 act 1 day 3 ox | bell", 3)];
  expect(unreadable(good, ["bell"])).toBeNull();
  expect(unreadable([])).toContain("no row holds a fight with a thing given");
  expect(unreadable(good.slice(0, 1))).toContain("no row holds a fight with a thing given");
  expect(unreadable(good, ["bell", "hook"])).toContain("nothing called hook was given (bell)");
  expect(unreadable([...good, row("7.0 act 1 day 3 ox | hook", 4, "rat")])).toContain("1 of 3 rows hold another fight than the one they are named by (7.0 act 1 day 3 ox | hook: 7.0 act 1 day 4 rat)");
});

it("measures by no fight in which most of the ordinary ones were not played", () => {
  const more = [...rows, fought("x | peg", 18, 5), fought("x | nail", 18, 5), fought("x | screw", 18, 5)];
  // Of four ordinary things the second fight has one, the hook: only the first counts.
  expect(worthOf(more, ["hook", "peg", "nail", "screw"]).find((w) => w.thing === "bell")!.beside!.mean).toBe(10 - (4 + 2 + 2 + 2) / 4);
});

it("takes every act's and kind's first fight before any second, and a second of one run after every run's first", () => {
  const f = (act: number, tier: string, day: number) => ({ act, tier, day, case: "c" });
  const runs = [{ seed: 1, salt: 0, fights: [f(1, "elite", 2), f(1, "elite", 5), f(1, "boss", 9)] }, { seed: 2, salt: 0, fights: [f(1, "normal", 1), f(1, "elite", 3), f(2, "boss", 9)] }] as unknown as KitRow[];
  const its = fightsFor(runs, ["elite", "boss"], 3).map(({ row, fight }) => `${row.seed}:${fight}`);
  expect(its).toEqual(["1:0", "1:2", "2:2", "2:1", "1:1"]);
});

it("spreads its fights over the runs, so that a few are not all of one", () => {
  const fights = ["elite", "boss"].flatMap((tier) => [1, 2, 3].map((act) => ({ act, tier, day: act, case: "c" })));
  const runs = [1, 2, 3, 4, 5, 6].map((n) => ({ seed: n, salt: 0, fights })) as unknown as KitRow[];
  expect(fightsFor(runs, ["elite", "boss"], 1).map((f) => f.row.seed).sort()).toEqual([1, 2, 3, 4, 5, 6]);
});

it("gives a thing only in the acts it can be had in", () => {
  expect(askedOf({ id: "one", fight: 0, is: { act: 1, day: 1, case: "c" }, bosses: {} }, [{ id: "late", acts: [2, 3] }, { id: "any" }]).map((a) => a.id)).toEqual(["one", "one | any"]);
});

// The run of this game opens in its first fight, before any action (2026-12-23: every fight asked for was the next one).
describe("a fight of a run begun anew", () => {
  const plain = actsGame({ rules: true });
  const liver: RelicDef = { ...plain.content.relics[relicId("a_cup")]!, id: relicId("a_liver"), name: "Liver", maxHp: 8 };
  const game: Game = { ...plain, content: { ...plain.content, relics: indexById([...Object.values(plain.content.relics), liver]) } };
  const start: GameState = newRun(game, { seed: seed(5), difficulty: "regular" });
  start.run.hp = start.run.maxHp = 500;
  const record = new RunRecord(game, start);
  const keys: string[] = [];
  let state = start;
  for (let i = 0; i < 400 && state.screen.screen !== "over" && record.finish(state).fights.length < 4; i++) {
    const legal = legalActions(game, state);
    const wanted = (a: Action): boolean => a.t === "play" || (state.screen.screen !== "encounter" && a.t !== "offDuty");
    const { action } = legal.find((l) => wanted(l.action)) ?? legal.at(-1)!;
    const next = step(game, state, action, { events: true });
    if (!next.ok) throw new Error("refused");
    record.step(state, observe(game, state), action, next.state, next.events);
    keys.push(actionKey(action));
    state = next.state;
  }
  const { fights } = record.finish(state);
  const at = (fight: number, given?: Given, is: Pick<KitFight, "act" | "day" | "case"> = fights[fight]!) => fightOf(game, start, keys, { id: "it", fight, is, ...(given === undefined ? {} : { given }) }).state;

  it("is the one its row says, the first and the last of them too", () => {
    expect(start.screen.screen).toBe("encounter");
    expect(fights).toHaveLength(4);
    fights.forEach((f, i) => expect(at(i)).toMatchObject({ run: { act: f.act, day: f.day, hp: f.hpIn }, screen: { enc: { caseId: f.case } } }));
  });

  it("is refused where the row says another, and where the run opened in it and nothing can be given before", () => {
    expect(() => at(2, undefined, fights[1]!)).toThrow("the run's fight 3 is");
    expect(() => at(0, { id: "cup", relics: ["a_cup"] })).toThrow("the run opens in this fight");
  });

  it("has the thing given, and with it the most health it raises", () => {
    expect(at(1, { id: "cup", relics: ["a_cup"] }).run.relics).toEqual(["a_cup"]);
    const { state: its, gave } = fightOf(game, start, keys, { id: "it", fight: 1, is: fights[1]!, given: { id: "liver", relics: ["a_liver"] } });
    expect([its.run.maxHp, its.run.hp, gave]).toEqual([508, fights[1]!.hpIn + 8, 8]);
  });
});

describe("another room at the stop a fight begins at", () => {
  const start = onMap(mapGame, { "1a": ["fight", "2a"], "2a": ["fight", "end"] }, 41);
  const go = legalActions(mapGame, start).find((l) => l.key.includes("1a"))!.key;
  const [here, other] = Object.values(mapGame.content.cases).filter((c) => c.tier === "normal").map((c) => c.id);
  const at = (room: string, state = start, keys: readonly string[] = [go]) =>
    fightOf(mapGame, state, keys, { id: "it", fight: 0, is: { act: 1, day: start.run.day, case: here! }, given: { id: "room", room } }).state;

  it("is met with the run's own health and deck, and leaves the run's own map as it was", () => {
    const its = at(other!);
    expect(its).toMatchObject({ run: { hp: 41, day: start.run.day }, screen: { enc: { caseId: other } } });
    expect(Object.values(its.run.deck).map((c) => c.card)).toEqual(Object.values(start.run.deck).map((c) => c.card));
    expect(start.run.map!.stops[0]!.case).toBe(here);
  });

  it("is refused where the build has none of that name", () => {
    expect(() => at("nowhere")).toThrow("this build has no room nowhere");
  });

  it("is another boss at the act's end, whichever the run was dealt, and no ordinary room there", () => {
    const own = Object.values(mapGame.content.cases).find((c) => c.tier === "boss")!;
    const second = { ...own, id: `${own.id}_two` as typeof own.id };
    const { content } = mapGame;
    const two = { ...mapGame, content: { ...content, cases: { ...content.cases, [second.id]: second } } } as typeof mapGame;
    const last = onMap(two, { "1a": ["fight", "end"] }, 41, ["1a"]);
    const boss = legalActions(two, last).find((l) => l.key.includes("2a"))!.key;
    const end = (room: string) => fightOf(two, last, [boss], { id: "it", fight: 0, is: { act: 1, day: last.run.day, case: own.id }, given: { id: "room", room } }).state;
    expect(end(second.id)).toMatchObject({ run: { hp: 41 }, screen: { enc: { caseId: second.id, tier: "boss" } } });
    expect(end(own.id)).toMatchObject({ screen: { enc: { caseId: own.id } } });
    expect(() => end(other!)).toThrow("is no boss, and the fight there is the act's boss");
    expect(() => at(own.id)).toThrow("is a boss, and the fight there is none");
  });

  // 2026-12-24: The Beast's third boss of Act 1 went out, and no run played before it could be gone through to its boss.
  it("is met by a run of the build before too, when this one has a boss more to deal", () => {
    const own = Object.values(mapGame.content.cases).find((c) => c.tier === "boss")!;
    const second = { ...own, id: `${own.id}_two` as typeof own.id };
    const { content } = mapGame;
    const acts = content.acts.map((a) => (a.act === 1 ? { ...a, others: { ...a.others, bosses: [{ variants: [], fallback: second.id }] } } : a)) as unknown as typeof content.acts;
    const two = { ...mapGame, content: { ...content, acts, cases: { ...content.cases, [second.id]: second } } } as typeof mapGame;
    const there = onMap(two, { "1a": ["fight", "end"] }, 41, ["1a"]);
    const last: GameState = { ...there, run: { ...there.run, deal: { places: { 1: { boss: second.id } }, last: [] } } };
    const boss = legalActions(two, last).find((l) => l.key.includes("2a"))!.key;
    const row = { seed: 1, salt: 0, fights: [{ act: 1, day: last.run.day, case: own.id, tier: "boss" }] } as unknown as KitRow;
    const [came, other] = askedOf(fightsFor([row], ["boss"], 1)[0]!, [{ id: "two", room: second.id }]).map((at) => fightOf(two, last, [boss], at).state);
    expect(came).toMatchObject({ run: { hp: 41 }, screen: { enc: { caseId: own.id } } });
    expect(other).toMatchObject({ run: { hp: 41 }, screen: { enc: { caseId: second.id } } });
  });

  it("comes with nothing else given", () => {
    expect(thingsOf(`[{ "id": "a room", "room": "${SCAFFOLD_PREFIX}brawl" }]`)).toHaveLength(1);
    expect(() => thingsOf(`[{ "id": "both", "room": "a", "relics": ["bell"] }]`)).toThrow("both: another room is met as the run came to it");
  });
});

it("refuses a thing that would give nothing", () => {
  expect(thingsOf(`[{ "id": "a bell", "relics": ["bell"], "acts": [2] }]`)).toHaveLength(1);
  expect(() => thingsOf(`[{ "id": "a hook", "card": ["hook"] }]`)).toThrow("a hook: nothing is given by card");
  expect(() => thingsOf(`[{ "id": "air", "relics": [] }]`)).toThrow("air: nothing is given");
  expect(() => thingsOf("[]")).toThrow("names no thing");
});
