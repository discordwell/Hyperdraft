// Who comes in during a fight, and when a foe moves (KEPT.md, bugs 8 and 9, ruling 1).

import { describe, expect, it } from "vitest";
import type { CardDef, EnemyId, Game, GameState, Mechanic, RelicDef, WaveDef } from "../../src/index.ts";
import { buildExampleState, cardId, caseId, dealHit, movesNow, relicId } from "../../src/index.ts";
import { LAST_WAVE_AGAIN } from "../../src/mechanic.ts";
import { noir } from "../../../content-noir/src/index.ts";
import { changed, keys, press } from "../play.ts";

const { lastWaveGrows: _, ...tuning } = noir.content.tuning;
const some = Object.values(noir.content.cases).find((c) => c.tier === "normal" && c.enemies.length > 0)!;
const foe: EnemyId = some.enemies[0]!.enemy, slot = { enemy: foe, cast: null, ownStep: null };
const all = { op: "damage", amount: 999, times: 1, target: { sel: "allEnemies" } } as const;
/** Fells everybody, as a card and at the end of the turn. */
const WIPE = { id: cardId("wipe"), name: "Wipe", rarity: "common", archetype: "neutral", type: "attack", symbols: ["boot"], base: { cost: 0, keywords: [], effect: [all] }, upgraded: { cost: 0, keywords: [], effect: [all] } } as unknown as CardDef;
const FELLS: RelicDef = { id: relicId("fells"), name: "Fells", rarity: "common", passives: { triggers: [{ on: "turnEnd", when: null, effect: [all] }], statics: [] } };
const ROOM = caseId("room");

function game(waves: readonly Partial<WaveDef>[], defining: Mechanic = noir.rules.mechanics.defining): Game {
  const kase = { ...some, id: ROOM, enemies: [slot], waves: waves.map((w) => ({ enemies: [slot, slot], turn: null, ...w })) };
  return { ...noir, rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining } }, content: { ...noir.content, tuning, cards: { ...noir.content.cards, [WIPE.id]: WIPE }, relics: { ...noir.content.relics, [FELLS.id]: FELLS }, cases: { ...noir.content.cases, [ROOM]: kase } } } as Game;
}
const fight = (g: Game, kase = "room", relics: RelicDef["id"][] = [], difficulty: "regular" | "hard" = "regular"): GameState =>
  buildExampleState(g, { case: caseId(kase), difficulty, hp: 70, gold: 0, deck: Array.from({ length: 10 }, (_x, i) => ({ label: `c${i}`, card: WIPE.id, upgraded: false })), relics, flags: [], shuffles: [], picks: [], enemies: {} });
const standing = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []);

// BRIEF 5.8: who came in when others fell struck at once.
it("who comes in as others fall shows his move, sits the coming turn out, and makes it in the one after", () => {
  const g = game([{}]), came = press(g, fight(g), "play").s;
  const shown = standing(came).map((e) => e.intent?.action);
  expect(shown.every((a) => a !== undefined)).toBe(true);
  const next = press(g, came, "endTurn:");
  expect([next.s.run.hp, next.told.some((e) => e.e === "hit" && e.target.unit === "player"), standing(next.s).map((e) => e.intent?.action)]).toEqual([70, false, shown]);
  expect(press(g, next.s, "endTurn:").told.some((e) => e.e === "hit" && e.target.unit === "player")).toBe(true);
});

// 2026-12-24, as asked: on Hard one who joins later, there a turn sooner, never strikes in the turn he comes.
it("who joins on Hard a turn sooner, and is told to wait, stands there for a turn first", () => {
  const waits = (more: Partial<WaveDef>): boolean[] => {
    const g = game([{ enemies: [slot], turn: 4, hardTurn: 3, ...more }]), came: boolean[] = [];
    for (let s = fight(g, "room", [], "hard"), n = 1; n <= 5; n++, s = changed(press(g, s, "endTurn:").s, (x) => void (x.run.hp = 70))) came.push(...standing(s).filter((e) => e.origin.startsWith("w0")).map((e) => e.justIn));
    return came;
  };
  expect([waits({ hardLate: true })[0], waits({})[0], waits({ hardLate: true })[1]]).toEqual([true, false, false]);
});

// 2026-12-22: a second wave came in between two blows of a turn's end, and the rest of them struck it.
describe("who comes in while the hand's hits still run", () => {
  const { firesTurnEnd: _f, ...plain } = noir.rules.mechanics.defining;
  const strikes: Mechanic = { ...plain, hooks: { turnEnd: (es) => void [1, 2].forEach(() => { for (const e of [...es.enc.enemies]) dealHit(es, { src: "case" }, null, { unit: "enemy", uid: e.uid }, 999, false); }) } };
  it.each([["the turn's end", []], ["the relic before it", [FELLS.id]]] as const)("is struck by none of them (%s)", (_what, relics) => {
    const g = game([{ afterTurnEnd: true }], strikes), s = press(g, fight(g, "room", [...relics]), "endTurn:").s;
    expect([standing(s).map((e) => e.hp === e.maxHp), s.run.hp]).toEqual([[true, true], 70]);
  });
});

// 2026-12-23, for Pelagic: what a module does once the foes have moved is told by END TURN, and whoever comes for the next turn is not in it.
it("who comes for the next turn is met by nothing that follows the foes' moves in this one", () => {
  const { defining } = noir.rules.mechanics;
  const g = game([{ turn: 2 }], { ...defining, hooks: { ...defining.hooks, foesDone: (es) => { for (const e of [...es.enc.enemies]) dealHit(es, { src: "case" }, null, { unit: "enemy", uid: e.uid }, 1, false); } } });
  expect(standing(press(g, fight(g), "endTurn:").s).map((e) => e.hp < e.maxHp)).toEqual([true, false, false]);
});

// The Last Train, and the deal in which one foe may go first: a foe a module has move in her turn neither strikes
// nor bleeds again in its own.
it("a foe that has made its move in her turn has no part in its own", () => {
  const { firesTurnEnd: _f, ...plain } = noir.rules.mechanics.defining;
  const left = (turnEnd: NonNullable<Mechanic["hooks"]["turnEnd"]>): number[][] => {
    const g = game([], { ...plain, hooks: { turnEnd } });
    let s = changed(fight(g), (x) => standing(x).forEach((e) => (e.statuses.bleeding = 3)));
    return [1, 2, 3].map(() => { s = press(g, s, "endTurn:").s; return [s.run.hp, ...standing(s).map((e) => e.hp)]; });
  };
  const early = left((es) => { for (const e of [...es.enc.enemies]) movesNow(es, e.uid); });
  expect([early, early[2]![0]! < 70]).toEqual([left(() => {}), true]);
});

// 2026-12-09: a deck that could only fight cleared one room for four hours.
it("a fight ends for a deck that can only fight: its last wave comes back a few times and no more", () => {
  const g = game([]);
  let s = fight(g, "the_deacons_furnace"), again = 0;
  for (let n = 0; n < 2000 && s.screen.screen === "encounter"; n++) {
    const r = press(g, changed(s, (x) => void (x.run.hp = 70)), keys(g, s).find((k) => k.startsWith("play")) ?? "endTurn:");
    again += r.told.filter((e) => e.e === "waveIn" && e.why === "again").length;
    s = r.s;
  }
  expect([s.screen.screen === "encounter", again, s.run.lastEncounter?.result]).toEqual([false, LAST_WAVE_AGAIN, "victory"]);
});
