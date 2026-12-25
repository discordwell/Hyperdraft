// The text session tells what the page tells (docs/yard/players: "nothing more than the page tells, and nothing less").
// Each case is one that test players on Hard were misled by, on the real game.

import { describe, expect, it } from "vitest";
import type { ActNo, CaseId, Game, GameState, RelicId } from "@yard/core";
import { createLog, encSim, legalActions, modulesOf, newRun, observe, rulesOf, seed, startEncounter, step } from "@yard/core";
import { readManifest } from "../../core/node/manifest.ts";
import { actionNames, narrate, parseCommand } from "@yard/protocol";
import { game as lastTrain } from "../../../games/last-train/content/index.ts";
import { asNow, foeTraitsSay } from "../../../games/last-train/mechanics/train/foe-words/table.ts";
import { ctxOf, trainIn } from "../../../games/last-train/mechanics/train/port.ts";
import { terms as trainTerms } from "../../../games/last-train/wiki/terms.ts";
import { game as moult } from "../../../games/moult/content/index.ts";
import { terms } from "../../../games/moult/wiki/terms.ts";
import { NOTHING_SHOWN, foeBookOf, pageWords, sessionScreen } from "../src/index.ts";

const page = pageWords(moult, "Moult", { terms });

function opens(game: Game, id: string, act: ActNo, relics: readonly string[] = []): GameState {
  const state = newRun(game, { seed: seed(9000001), difficulty: "hard" });
  Object.assign(state.run, { act, hp: 9000, maxHp: 9000, relics: [...state.run.relics, ...(relics as RelicId[])] });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as CaseId, soured: false, street: null });
  return state;
}

function endTurn(game: Game, state: GameState): GameState {
  const end = legalActions(game, state).find((l) => l.action.t === "endTurn")!, r = step(game, state, end.action);
  if (!r.ok) throw new Error("the turn did not end");
  return r.state;
}

const foesOf = (state: GameState) => ((v) => (v.view === "encounter" ? v.enemies : []))(observe(moult, state).screen);

// 2026-12-25: three of three lost Moult to Loy and had read none of this before it happened: what he does in the next
// shell, how far off his great blow is, and that every foe gains Might once a fight drags on.
describe("the last fight of Moult", () => {
  it("tells the rules of the shell Loy gets into next while he wears the one before it, once, and none that is not so now", () => {
    const state = opens(moult, "a3_loy", 3), first = sessionScreen(moult, state, 0, NOTHING_SHOWN, { page });
    const loy = foesOf(state)[0]!, view = observe(moult, state).screen as unknown as { mech: { moult: { beasts: { loy: { next: string } } } } };
    const next = moult.content.enemies[view.mech.moult.beasts.loy.next as keyof typeof moult.content.enemies]!;
    const line = first.text.split("\n").find((l) => l.startsWith(`  ${next.name}, still to come: `))!;
    const said = (id: string): string => next.traits!.find((t) => t.id === id)!.says.replace(/\.$/, "");
    expect(line).toContain(said("strikesFirst"));
    // How many of his hits are sure to land hangs on Hard, and his sign has it right.
    expect(loy.traits!.some((t) => t.id === "knows")).toBe(true);
    expect(line).not.toContain(said("knows"));
    expect(sessionScreen(moult, state, 0, first.shown, { page }).text).not.toContain(line);
  });

  it("says in how many turns the squire's great blow comes, one fewer each turn", () => {
    const state = opens(moult, "a3_loy_squire", 3), blow = foesOf(state)[0]!.traits!.find((t) => "turns" in t) as unknown as { name: string; turns: number };
    const text = (s: GameState): string => sessionScreen(moult, s, 0, NOTHING_SHOWN, { page }).text;
    expect(text(state)).toContain(`${blow.name}, in ${blow.turns} turns (`);
    expect(text(endTurn(moult, state))).toContain(`${blow.name}, in ${blow.turns - 1} turns (`);
  });

  it("tells the rule of a fight that drags on before the first Might of it is there", () => {
    const rule = modulesOf(moult).flatMap((m) => rulesOf(moult, m)).find((r) => r.id === "moult.drags")!.text;
    let state = opens(moult, "a3_vinegar", 3);
    const now = () => observe(moult, state).screen as unknown as { turn: number; mech: { moult: { beasts: { drags: Record<string, { from: number }> } } } };
    const text = (): string => sessionScreen(moult, state, 0, NOTHING_SHOWN, { page }).text;
    expect(text()).not.toContain(rule);
    for (let k = 0; k < 9 && !text().includes(rule); k++) state = endTurn(moult, state);
    expect(now().turn).toBeLessThan(Object.values(now().mech.moult.beasts.drags)[0]!.from);
  });
});

// 2026-12-25: two of three lost Last Train to what its page has on a foe's plate and on its health bar, and no line told: the
// dark moon in which nothing hurts the Devil, the Strength that passes Block, the Vulture that moves before it falls.
describe("what a foe of Last Train has of its own", async () => {
  const page = { ...pageWords(lastTrain, "Last Train", { terms: trainTerms }), foes: await foeBookOf(readManifest("last-train")) };
  const text = (state: GameState, shown = NOTHING_SHOWN) => sessionScreen(lastTrain, state, 0, shown, { page });

  it("is told as each fight of the game opens, a foe made later too", () => {
    // The numbers are the fight's, and a foe that names another is told with that one's name.
    const plain = (x: string): string => x.replace(/\d+/g, "N").replace(/\n/g, " ");
    const missing: string[] = [];
    let told = 0;
    for (const def of Object.values(lastTrain.content.cases)) {
      const state = opens(lastTrain, def.id, def.act), screen = plain(text(state).text), view = observe(lastTrain, state).screen;
      const es = encSim({ game: lastTrain, state, log: createLog(false) }), ctx = ctxOf(es, trainIn(es)!);
      for (const e of view.view === "encounter" ? view.enemies : []) {
        const own = asNow(ctx, e.enemy, e.uid);
        for (const says of own === null ? [] : foeTraitsSay(own, () => "@").map(plain)) {
          told += 1;
          if (!says.split(/@|(?<=[.!?]) (?=[A-Z])/).every((part) => screen.includes(part.trim()))) missing.push(`${def.id}, ${e.name}: ${says}`);
        }
      }
    }
    expect(missing).toEqual([]);
    expect(told).toBeGreaterThan(0);
  });

  it("is on the screen every turn where it changes from turn to turn, and else told once", () => {
    let state = opens(lastTrain, "a3_devil_moon", 3), seen = text(state);
    const under = (x: string): string => x.split("\n")[x.split("\n").findIndex((l) => /^ {2}The Devil Himself: health/.test(l)) + 1]!;
    const lasting = seen.text.split("\n").find((l) => /^ {2}The Devil Himself: (?!health)/.test(l))!;
    const lights = [under(seen.text)];
    for (let k = 0; k < 3; k++) {
      state = endTurn(lastTrain, state);
      seen = text(state, seen.shown);
      lights.push(under(seen.text));
      expect(seen.text).not.toContain(lasting);
    }
    // Dark, half, full, and dark again.
    expect(new Set(lights.slice(0, 3)).size).toBe(3);
    expect(lights[3]).toBe(lights[0]);
  });

  it("goes with how a card is coupled in the middle of a turn and taken back, in words that are taken as they stand", () => {
    let state = opens(lastTrain, "a1_drive", 1);
    const typed = [...text(state).text.split("\n").find((l) => l.includes("Type it so at any time in your turn"))!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);
    const hand = (): number => ((v) => (v.view === "encounter" ? v.hand.length : 0))(observe(lastTrain, state).screen);
    const held = [hand()];
    for (const words of typed) {
      const obs = observe(lastTrain, state), said = parseCommand(words, actionNames(obs), obs, lastTrain);
      if (!said.ok) throw new Error(said.error);
      const r = step(lastTrain, state, said.legal.action);
      if (!r.ok) throw new Error(`${words} was not taken`);
      state = r.state;
      held.push(hand());
    }
    expect(held).toEqual([held[0], held[0]! - 1, held[0]]);
  });
});

// 2026-12-25: "Notice Man is hit for 5 and it takes 5" with 1 health left, and "1 taken by your carriage" of a hit that a
// fitting had softened, on a train with no carriage on it.
describe("a hit", () => {
  const hits = (from: GameState, action: Parameters<typeof step>[2]) => {
    const r = step(lastTrain, from, action);
    if (!r.ok) throw new Error("it was not taken");
    return { state: r.state, lines: narrate(r.events, observe(lastTrain, from), observe(lastTrain, r.state)) };
  };

  it("takes no more of a foe than it had left", () => {
    const state = opens(lastTrain, "a1_rustlers", 1), foe = (state.screen as unknown as { enc: { enemies: { hp: number; block: number }[] } }).enc.enemies[0]!;
    Object.assign(foe, { hp: 1, block: 0 });
    const { screen } = observe(lastTrain, state), card = screen.view === "encounter" ? screen.hand.find((c) => c.name === "Headbutt")!.uid : null;
    const line = hits(state, legalActions(lastTrain, state).find((l) => l.action.t === "play" && l.action.card === card)!.action).lines.find((l) => / is hit for /.test(l))!;
    expect(line).toContain("takes the 1 it had left");
  });

  it("is taken by a carriage only where one was struck", () => {
    const shares = (relics: string[], couples: boolean): string[] => {
      let state = opens(lastTrain, "a1_drive", 1, relics);
      const out: string[] = [];
      for (let k = 0; k < 4; k++) {
        const ends = legalActions(lastTrain, state).filter((l) => l.action.t === "endTurn");
        const next = hits(state, (couples ? ends.at(-1)! : ends[0]!).action);
        out.push(...next.lines.filter((l) => / hits for /.test(l)));
        state = next.state;
      }
      return out;
    };
    const word = lastTrain.words!.takenAfterBlock!;
    const soft = shares(["big_stack"], false);
    expect(soft.some((l) => l.includes(" taken off"))).toBe(true);
    expect(soft.filter((l) => l.includes(word))).toEqual([]);
    expect(shares([], true).some((l) => l.includes(word))).toBe(true);
  });
});
