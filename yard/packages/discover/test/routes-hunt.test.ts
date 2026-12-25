// The routes measure on a game whose lesser foes must die in a fight (ask T3-stress-hunter): a hunt is one hunter, the
// foe the defining module's `fellToWin` names, and its kin, chassis foes whose fall feeds the game's count. The
// measure's stress raised every foe's health ten times, so the kin stopped dying and nothing that eats what falls could
// be read. A game that states `measures.stress: "named"` has only the named foes raised; any other game, as before.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, Game, GameEvent, GameState, LogEntry, Mechanic } from "@yard/core";
import { caseId, enemyId, legalAction, observe, step } from "@yard/core";
import { encounterState, makeBot, publicModel } from "@yard/sim";
import { shaped } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const HUNTER = enemyId("scaffold_dummy");
const KIN = enemyId("scaffold_kin");
const HUNT = caseId("scaffold_hunt");
const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** The scaffold with a hunt: its dummy, the hunter `fellToWin` names, and two kin of 8 health. */
function hunt(measures: Mechanic["measures"] | undefined, fellToWin = true): Game {
  const kin: EnemyDef = { ...scaffold.content.enemies[HUNTER]!, id: KIN, name: "Scaffold Kin", hp: 8 };
  const first = scaffold.content.cases[caseId("scaffold_first")]!;
  const slot = (enemy: typeof HUNTER) => ({ ...first.enemies[0]!, enemy });
  const kase: CaseDef = { ...first, id: HUNT, tier: "elite", enemies: [slot(HUNTER), slot(KIN), slot(KIN)] };
  const defining: Mechanic = {
    ...scaffold.rules.mechanics.defining,
    ...(fellToWin ? { fellToWin: (es) => es.enc.enemies.filter((e) => e.enemy === HUNTER).map((e) => e.uid) } : {}),
    ...(measures === undefined ? {} : { measures }),
  };
  return {
    ...scaffold,
    content: { ...scaffold.content, enemies: { ...scaffold.content.enemies, [KIN]: kin }, cases: { ...scaffold.content.cases, [HUNT]: kase } },
    rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining } },
  };
}

const hp = (g: Game): Record<string, number> => Object.fromEntries(Object.values(g.content.enemies).map((e) => [e.id, e.hp]));

/** The hunt read to turn 9 by the searching player at ten times the player's health: the foes that fell, and the hunter's health. */
function readTo9(g: Game): { fell: string[]; hunter: number } {
  let s: GameState = encounterState(g, { caseId: HUNT, difficulty: "hard", soured: false, deck: Array.from({ length: 10 }, () => ({ card: "scaffold_strike" as never, upgraded: false })), relics: [], flags: [], hp: 600 }, 3);
  const enemies = s.screen.screen === "encounter" ? s.screen.enc.enemies : [];
  const bot = makeBot(g, { bot: "t2" });
  bot.reset();
  const fell: string[] = [];
  for (let i = 0; i < 400 && s.screen.screen === "encounter" && s.screen.enc.turn <= 9; i++) {
    const l = legalAction(g, s, bot.decide(observe(g, s), publicModel(g, s)).key)!;
    const r = step(g, s, l.action, { events: true });
    if (!r.ok) throw new Error("refused");
    for (const e of flat(r.events)) if (e.e === "defeated") fell.push(enemies.find((x) => x.uid === e.enemy)?.enemy ?? "?");
    s = r.state;
  }
  return { fell, hunter: s.screen.screen === "encounter" ? (s.screen.enc.enemies.find((e) => e.enemy === HUNTER)?.hp ?? 0) : 0 };
}

describe("the measure's stress on a game whose lesser foes must die", () => {
  it("raises only the foes fellToWin names where the game states it; every foe's health, as before, where it does not", () => {
    expect(hp(shaped(hunt({ stress: "named" }), { masks: [], stress: 10 }))).toEqual({ [HUNTER]: 300, [KIN]: 8 });
    expect(hp(shaped(hunt(undefined), { masks: [], stress: 10 }))).toEqual({ [HUNTER]: 300, [KIN]: 80 });
    expect(hp(shaped(hunt({}), { masks: [], stress: 10 }))).toEqual({ [HUNTER]: 300, [KIN]: 80 });
    expect(hp(shaped(scaffold, { masks: [], stress: 10 }))).toEqual({ [HUNTER]: 300 });
  });

  // Bug 2026-12-22: the measure kept the lesser foes alive, so nothing that feeds on their fall was read.
  it("lets the kin fall inside the windows the measure reads while the hunter stands", () => {
    const read = readTo9(shaped(hunt({ stress: "named" }), { masks: [], stress: 10 }));
    expect(read.fell).toEqual([KIN, KIN]);
    expect(read.hunter).toBeGreaterThan(0);
  });

  it("refuses the statement on a game whose fellToWin names no foe", () => {
    expect(() => shaped(hunt({ stress: "named" }, false), { masks: [], stress: 10 })).toThrow(/fellToWin names no foe/);
  });
});
