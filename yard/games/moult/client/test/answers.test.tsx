// What a play brings down on her on the spot is told before the press. A player hit the Trap-jaw and was not told that the
// jaws would go off at once (2026-12-23).

import { expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { viewOf } from "../../mechanics/moult.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { climbWords } from "../stage/Moult.tsx";
import { encounterOf, enemyPlate, heroPlate, intentOf, landing } from "../table.tsx";

it("the jaws go off at the first hit, for as much as is told, and not at the second", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a1_trapjaw" as CaseId, soured: false, street: null });
  const cut = (state: typeof start) => {
    const o = engine.observe(state) as Tried, key = engine.legal(o).find((l) => l.key.startsWith("play:"))!.key, r = engine.step(state, key);
    if (!r.ok || o.screen.view !== "encounter") throw new Error("no Cut");
    const after = engine.observe(r.state).screen;
    return { told: Object.values(o.answers![key]!), took: after.view === "encounter" ? o.screen.block - after.block + (state.run.hp - r.state.run.hp) : null, state: r.state };
  };
  const first = cut(start), second = cut(first.state);
  expect(first.took).toBeGreaterThan(0);
  expect(first.told).toEqual([first.took]);
  expect(second).toMatchObject({ told: [], took: 0 });
});

// The Death-watch's ceiling was counted for the beast and not for her: the card that brings it down said nothing of the 29 (2026-12-23).
it("the ceiling a card brings down is told for her as well", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a2_deathwatch" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = start.screen, foes = (enc.mech!["moult"] as unknown as { beasts: { foes: Record<number, { n: number }> } }).beasts.foes;
  enc.player.block = 5;
  const told = (): unknown => { const o = engine.observe(start) as Tried; return o.hers![engine.legal(o).find((l) => l.key.startsWith("play:"))!.key]; };
  expect(told()).toEqual({ health: 0, shell: 0 });
  foes[enc.enemies[0]!.uid]!.n = 7;
  const o = engine.observe(start), r = engine.step(start, engine.legal(o).find((l) => l.key.startsWith("play:"))!.key);
  if (!r.ok) throw new Error("no Cut");
  expect(start.run.hp - r.state.run.hp).toBeGreaterThan(0);
  expect(told()).toEqual({ health: start.run.hp - r.state.run.hp, shell: 5 });
});

it("a card held over the open Doorhead says whether it shuts it", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a3_embrasure" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  const { player, enemies } = start.screen.enc, one = enemies.find((e) => (e.enemy as string) === "doorhead")!, door = one.uid;
  Object.assign(one, { block: 0, cursor: { ...one.cursor, taken: 2 }, intent: { ...one.intent, action: "butts" } });
  const says = (might: number) => {
    player.statuses.grit = might;
    return [...new Set(Object.values((engine.observe(start) as Tried).heeds!).filter((h) => h.foe === door).map((h) => h.says))];
  };
  expect([says(13), says(14)]).toEqual([["It stays open"], ["It shuts, and no blow comes"]]);
});

it("a card held over a Courser that looks says whether it turns its head", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a3_coursers" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  const { player, enemies } = start.screen.enc, one = enemies[0]!;
  Object.assign(one, { block: 0, intent: { ...one.intent, action: "looks" } });
  const says = (might: number) => {
    player.statuses.grit = might;
    return [...new Set(Object.values((engine.observe(start) as Tried).heeds!).map((h) => `${h.foe === one.uid}: ${h.says}`))];
  };
  expect([says(13), says(14)]).toEqual([[], ["true: Its next run is not doubled"]]);
});

// A player broke the Wallfish's lid with their last card, and only then read that 36 come next turn; Undo was past (2026-12-23).
it("the hit that breaks the lid says what comes out from behind it, and how hard it hits", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "hard", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a1_wallfish" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  const snail = start.screen.enc.enemies[0]!;
  Object.assign(snail, { hp: Math.floor(snail.maxHp / 2) + 1, block: 0 });
  const cut = (state: typeof start) => {
    const o = engine.observe(state) as Tried, key = engine.legal(o).find((l) => l.key.startsWith("play:"))!.key, r = engine.step(state, key);
    if (!r.ok) throw new Error("no Cut");
    return { says: o.heeds![key]?.says, state: r.state };
  };
  const shut = cut(start);
  expect(shut.says).toBe("It shuts, and no blow comes");
  if (shut.state.screen.screen !== "encounter") throw new Error("no fight");
  shut.state.screen.enc.enemies[0]!.block = 1;
  const open = cut(shut.state), turn = engine.step(open.state, engine.legal(engine.observe(open.state)).find((l) => l.action.t === "endTurn")!.key);
  if (!turn.ok) throw new Error("no end of the turn");
  const next = engine.observe(turn.state).screen, blow = next.view === "encounter" ? /\d+/.exec(next.enemies[0]!.intent!.text)?.[0] : undefined;
  expect(blow).toBeDefined();
  expect(open.says).toBe(`It comes out, and hits for ${blow} next turn`);
});

it("the Barber-Surgeon's needle says before the turn ends what a moult will cost her in the next", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "hard", relics: [], deck: ["cut", "plate", "plate"].map((card) => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a3_chair" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  const { player } = start.screen.enc, needle = (o: ReturnType<typeof engine.observe>) => (o.screen.view !== "encounter" ? [] : o.screen.enemies.flatMap((e) => e.intent?.parts.flatMap((p) => (p.part === "mech" && p.ev === "sews" ? [p] : [])) ?? []));
  for (const shell of [25, 30]) {
    player.block = shell;
    const o = engine.observe(start), turn = engine.step(start, engine.legal(o).find((l) => l.action.t === "endTurn")!.key);
    if (!turn.ok) throw new Error("no end of the turn");
    const then = engine.observe(turn.state), n = then.screen.view === "encounter" ? (then.screen.mech!["moult"] as unknown as { moult: { torn: number } }).moult.torn : 0;
    expect(n).toBeGreaterThan(0);
    expect(needle(o)).toEqual([expect.objectContaining({ n, text: `sews your back shut: as you stand, a moult next turn costs you ${n} health` })]);
  }
  player.block = 0;
  expect(needle(engine.observe(start))).toEqual([]);
});

// The shot of a Master Gunner killed in the turn it fires: 40 or 60 on whoever has just climbed out (2026-12-23).
it("each card that would kill the Master Gunner says what it fires as it falls, and what of that reaches her", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "hard", relics: [], deck: [...Array.from({ length: 4 }, () => ({ card: "cut", upgraded: false })), { card: "plate", upgraded: false }] } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a3_embrasure" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = start.screen, gunner = enc.enemies.find((e) => (e.enemy as string) === "master_gunner")!;
  enc.enemies = [gunner];
  Object.assign(enc.player, { energy: 9, block: 15 });
  const told = (state: typeof start) => {
    const o = engine.observe(state) as Tried;
    return engine.legal(o).filter((l) => l.key.startsWith("play:")).map(({ key }) => {
      const r = engine.step(state, key);
      if (!r.ok) throw new Error("not played");
      return { falls: o.tries![key]![gunner.uid] === 0, at: o.answers![key]![gunner.uid], reaches: o.hers![key]!.health, lost: state.run.hp - r.state.run.hp };
    });
  };
  gunner.hp = 1;
  // It loads: nothing comes, whoever falls. In the turn it fires, 40, and 25 of them past her Shell, on the cards that kill it and on no other.
  expect(new Set(told(start).map((x) => JSON.stringify(x)))).toEqual(new Set([{ falls: true, reaches: 0, lost: 0 }, { falls: false, reaches: 0, lost: 0 }].map((x) => JSON.stringify(x))));
  Object.assign(gunner, { intent: { ...gunner.intent, action: "fires" } });
  expect(new Set(told(start).map((x) => JSON.stringify(x)))).toEqual(new Set([{ falls: true, at: 40, reaches: 25, lost: 25 }, { falls: false, reaches: 0, lost: 0 }].map((x) => JSON.stringify(x))));
  // It would kill her.
  start.run.hp = 5;
  expect(told(start).filter((x) => x.at === 40 && x.reaches === 5 && x.lost === 5)).toHaveLength(4);
});

// The Thumb-splitter's arm comes down at the first card, once that is done (2026-12-23).
it("a card held under the Thumb-splitter's arm says what of the blow gets through after the card's own work", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "hard", relics: [], deck: ["cut", "plate", "plate", "plate"].map((card) => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a2_thumb" as CaseId, soured: false, street: null });
  const turn = engine.step(start, engine.legal(engine.observe(start)).find((l) => l.action.t === "endTurn")!.key);
  if (!turn.ok || turn.state.screen.screen !== "encounter") throw new Error("no second turn");
  const { state } = turn, { enc } = turn.state.screen, arm = enc.enemies[0]!.uid;
  Object.assign(enc.player, { energy: 9, block: 22 });
  const told = (): Record<string, unknown> => {
    const o = engine.observe(state) as Tried;
    return Object.fromEntries(engine.legal(o).filter((l) => l.key.startsWith("play:")).map(({ key, action }) => {
      const r = engine.step(state, key);
      if (!r.ok || action.t !== "play") throw new Error("not played");
      expect(o.hers![key]!.health).toBe(state.run.hp - r.state.run.hp);
      return [state.run.deck[action.card]!.card as string, [o.answers![key]![arm], o.hers![key]!.health]];
    }));
  };
  // With 22 on, the fist takes the last of it and the bang does double; a Plate first, and 3 are left of 29.
  expect(told()).toEqual({ cut: [78, 56], plate: [52, 23] });
});

// A moult is no card: it leaves her bare, and the arm where it is (2026-12-23).
it("the Moult button says that the Thumb-splitter's arm comes down on a bare body with the next card, and only once it is folded back", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "hard", relics: [], deck: ["cut", "plate", "plate"].map((card) => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a2_thumb" as CaseId, soured: false, street: null });
  const says = (state: typeof start): string => {
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    state.screen.enc.player.block = 20;
    const o = engine.observe(state) as Tried;
    return climbWords(viewOf(encounterOf(o)!)!, { then: o.climb!, hit: undefined, ends: null });
  };
  expect(says(start)).not.toContain("folded back");
  const turn = engine.step(start, engine.legal(engine.observe(start)).find((l) => l.action.t === "endTurn")!.key);
  if (!turn.ok) throw new Error("no second turn");
  expect(says(turn.state)).toContain("The Thumb-splitter's arm is still folded back: the next card you play brings it down on a bare body.");
});

// Whom the Headsman cuts is no word in his sign: the hatchet and its number lie with whoever it is (2026-12-23).
it("the Headsman's hatchet lies on whoever has lost the most health, and over his head it is the same hatchet", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "hard", relics: [], deck: ["cut", "plate"].map((card) => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a3_chair" as CaseId, soured: false, street: null });
  const cut = (hurt: number) => {
    const state = structuredClone(start);
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    state.screen.enc.enemies.find((e) => (e.enemy as string) === "barber_surgeon")!.hp -= hurt;
    if (hurt > 0) expect(engine.legal(engine.observe(state)).length).toBeGreaterThan(0);
    const o = engine.observe(state), enc = encounterOf(o)!, lies = (chips: readonly { readonly glyph: string; readonly n: number | null }[]): number[] => chips.flatMap((c) => (c.glyph === "worst" ? [c.n!] : []));
    const head = enc.enemies.find((e) => (e.enemy as string) === "headsman")!;
    return { her: lies(heroPlate(o, enc, null, state.run.hp).statuses), foes: enc.enemies.map((e) => lies(enemyPlate(e, null, false, [], enc).statuses)), over: landing(intentOf(head.intent, false, head.traits), head, enc)!.chips.map((c) => [c.glyph, c.n]) };
  };
  expect(cut(0)).toMatchObject({ her: [14], over: expect.arrayContaining([["hit", 9], ["cutsOther", 14]]) });
  expect(cut(0).foes.flat().filter((n) => n === 14)).toEqual([]);
  expect(cut(20)).toMatchObject({ her: [] });
  expect(cut(20).foes[0]).toEqual([14]);
});
