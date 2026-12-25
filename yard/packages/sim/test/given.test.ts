// What a thing given to a fight of a run was worth (src/given.ts, src/given-read.ts): the fight begun anew is the one it
// is called by, and the table says of it what the rows hold.

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState } from "@yard/core";
import { actionKey, legalActions, newRun, observe, relicId, seed, step } from "@yard/core";
import { askedOf, fightOf, fightsFor, thingsOf } from "../src/given.ts";
import { unreadable, worthOf } from "../src/given-read.ts";
import { RunRecord } from "../src/kit-record.ts";
import type { KitRow } from "../src/kit-row.ts";
import { game as mapGame } from "../../../games/stub-map/content/index.ts";
import { actsGame } from "./acts-game.ts";
import { onMap } from "./small-map.ts";

// 2026-12-23: in a game whose run opens in its first fight, every fight asked for was the next one.
it("a fight begun anew is the one its row says, in a run that opens in a fight, and has the thing it was given", () => {
  const plain = actsGame({ rules: true });
  const cup = plain.content.relics[relicId("a_cup")]!;
  const game: Game = { ...plain, content: { ...plain.content, relics: { ...plain.content.relics, [relicId("a_liver")]: { ...cup, id: relicId("a_liver"), maxHp: 8 } } } };
  const start = newRun(game, { seed: seed(5), difficulty: "regular" });
  expect(start.screen.screen).toBe("encounter");
  start.run.hp = start.run.maxHp = 500;
  const record = new RunRecord(game, start);
  const keys: string[] = [];
  let state = start;
  while (record.finish(state).fights.length < 3) {
    const wanted = (a: Action): boolean => a.t === "play" || (state.screen.screen !== "encounter" && a.t !== "offDuty");
    const legal = legalActions(game, state);
    const { action } = legal.find((l) => wanted(l.action)) ?? legal.at(-1)!;
    const next = step(game, state, action, { events: true });
    if (!next.ok) throw new Error("refused");
    record.step(state, observe(game, state), action, next.state, next.events);
    keys.push(actionKey(action));
    state = next.state;
  }
  const { fights } = record.finish(state);
  fights.forEach((is, fight) => {
    expect(fightOf(game, start, keys, { id: "it", fight, is }).state).toMatchObject({ run: { act: is.act, day: is.day, hp: is.hpIn }, screen: { enc: { caseId: is.case } } });
  });
  const liver = fightOf(game, start, keys, { id: "it", fight: 1, is: fights[1]!, given: { id: "liver", relics: ["a_liver"] } });
  expect(liver).toMatchObject({ gave: 8, state: { run: { relics: ["a_liver"], maxHp: start.run.maxHp + 8, hp: fights[1]!.hpIn + 8 } } });
});

// 2026-12-24: The Beast's third boss of Act 1 went out, and no run played before it could be gone through to its boss.
it("a run of the build before meets its own boss, and the new one where that is asked for", () => {
  const { content } = mapGame;
  const own = Object.values(content.cases).find((c) => c.tier === "boss")!;
  const second = { ...own, id: `${own.id}_two` as typeof own.id };
  const acts = content.acts.map((a) => (a.act === 1 ? { ...a, others: { ...a.others, bosses: [{ variants: [], fallback: second.id }] } } : a)) as unknown as typeof content.acts;
  const two = { ...mapGame, content: { ...content, acts, cases: { ...content.cases, [second.id]: second } } } as typeof mapGame;
  const there = onMap(two, { "1a": ["fight", "end"] }, 41, ["1a"]);
  const last: GameState = { ...there, run: { ...there.run, deal: { places: { 1: { boss: second.id } }, last: [] } } };
  const row = { seed: 1, salt: 0, fights: [{ act: 1, day: last.run.day, case: own.id, tier: "boss" }] } as unknown as KitRow;
  const boss = legalActions(two, last).find((l) => l.key.includes("2a"))!.key;
  const met = askedOf(fightsFor([row], ["boss"], 1)[0]!, [{ id: "two", room: second.id }]).map((at) => fightOf(two, last, [boss], at).state);
  expect(met).toMatchObject([own.id, second.id].map((id) => ({ run: { hp: 41 }, screen: { enc: { caseId: id } } })));
});

describe("what a thing was worth", () => {
  const fought = (start: string, lost: number, foes: number, more: object = {}, won = true): KitRow =>
    ({ start, seed: start.charCodeAt(0), salt: 0, fights: [{ act: 1, tier: "boss", hpIn: 50, hpOut: 50 - lost, won }], acts: { turns: [{ foes: { did: foes } }] }, ...more }) as unknown as KitRow;

  it("is health saved, the same whichever of the two fights the run itself had", () => {
    // The second run had the bell, so its own fight is the one with it. Foes' acts count in fights won both ways alone.
    const rows = [fought("x", 20, 5), fought("x | bell", 10, 3), fought("y", 30, 6), fought("y | bell", 50, 9, { had: true }, false)];
    expect(worthOf(rows)[0]).toMatchObject({ fights: 2, health: { mean: 15 }, foes: { mean: 2 }, won: [2, 1] });
  });

  // 2026-12-23: health a thing brings along was told as saved in every fight.
  it("holds health it brings along once, and apart", () => {
    const richer = { fights: [{ act: 1, tier: "boss", hpIn: 58, hpOut: 38, won: true }] };
    expect(worthOf([fought("x", 20, 5), fought("x | liver", 20, 5, { ...richer, gave: 8 })])[0]).toMatchObject({ health: { mean: 0 }, once: 8 });
    expect(worthOf([{ ...fought("x", 0, 5), ...richer } as unknown as KitRow, fought("x | liver", 20, 5, { had: true, gave: -8 })])[0]).toMatchObject({ health: { mean: 0 }, once: 8 });
  });

  // 2026-12-23: the fights of one run were counted as so many answers, though they are all of one deck.
  it("is as sure as its runs are many, not its fights", () => {
    const of = (run: string, day: number, saved: number): KitRow[] => [fought(`${run}${day}`, 20, 5), fought(`${run}${day} | bell`, 20 - saved, 5)];
    const [bell] = worthOf([...of("x", 1, 12), ...of("x", 2, 12), ...of("y", 1, 2), ...of("y", 2, 2)]);
    expect(bell).toMatchObject({ fights: 4, runs: 2, health: { mean: 7 } });
    // Student's 12.71 for two values, of a standard error of 5.
    expect(bell!.health.give).toBeCloseTo(12.71 * 5, 6);
    expect(worthOf([...of("x", 1, 12), ...of("x", 2, 2)])[0]!.health.give).toBeNaN();
  });

  // 2026-12-23: a list whose word was misspelt played a whole table of things that gave nothing.
  it("is not read where nothing was given, or a row holds another fight than its name says", () => {
    for (const nothing of [`[{ "id": "a hook", "card": ["hook"] }]`, `[{ "id": "air", "relics": [] }]`, "[]"]) expect(() => thingsOf(nothing)).toThrow();
    const row = (start: string, day: number): KitRow => ({ ...fought(start, 5, 5), seed: 7, fights: [{ act: 1, day, case: "ox", tier: "boss", hpIn: 50, hpOut: 45, won: true }] }) as unknown as KitRow;
    const good = [row("7.0 act 1 day 3 ox", 3), row("7.0 act 1 day 3 ox | bell", 3)];
    expect([unreadable(good), unreadable(good.slice(0, 1)) === null, unreadable([...good, row("7.0 act 1 day 3 ox | hook", 4)]) === null]).toEqual([null, false, false]);
  });
});
