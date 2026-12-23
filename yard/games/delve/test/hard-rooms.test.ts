// The one more foe of the fights of Acts 2 and 3 on Hard (content/second.ts; 2026-12-23, as asked). A hard room's one foe was
// felled on turn one or two by the strongest decks before he had struck, and half the ordinary rooms cost them nothing.

import { describe, expect, it } from "vitest";
import type { Difficulty, Game, GameState } from "../../../packages/core/src/index.ts";
import { enemyMaxHp, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { bareTurn } from "./helpers/first-turn.ts";

const ROOMS = [
  ["The Foreman", "Crawler"],
  ["The Thing in the Lake", "Lake Eel"],
  ["The Lamp-thief", "Stone Hound"],
  ["The Shield-bearer", "Stone Hound"],
] as const;

/** The ordinary rooms, each with the foe at its front: one more of it comes. */
const ORDINARY = [
  ["Out of the Lake", "Lake Eel"], ["Crawlers", "Crawler"], ["Watch on the Shelf", "Stair Watch"], ["The Shell-Beast", "Coiled Shell-Beast"],
  ["The Still Lake", "Lake Eel"], ["Glow Moss", "Crawler"], ["The Horn-blower", "Stair Watch"], ["The Ravine", "Ravine Climber"], ["Lake-iron", "Lake Eel"], ["The Scaffold", "Stair Watch"],
  ["The Miners", "King's Miner"], ["A Mender at the Wall", "King's Miner"], ["Lamp-eaters", "Lamp-eater"], ["The Menders' Yard", "King's Miner"], ["The Horn Hall", "King's Miner"],
  ["A Dry Fountain", "King's Miner"], ["The King's Gate", "King's Miner"],
] as const;
const ALL = [...ROOMS, ...ORDINARY];
/** The middle fights of Act 2: the two who come, front first. */
const MIDDLE_ROOMS: readonly (readonly [string, readonly string[]])[] = [
  ["A Lamp on the Stair", ["Ravine Climber", "Ravine Climber"]],
  ["The Flooded Stair", ["Lake Eel", "Crawler"]],
  ["Shell and Climber", ["Ravine Climber", "Hod-carrier"]],
];

const caseOf = (name: string) => Object.values(game.content.cases).find((c) => c.name === name)!;
const deck = (["pick", "pick", "pick", "mattock", "mattock"] as const).map((k) => ({ card: kindId(k), upgraded: true, tier: 4 }));
const open = (name: string, difficulty: Difficulty, g: Game = game): GameState => encounterState(g, { caseId: caseOf(name).id, difficulty, soured: false, deck, relics: [], flags: [], hp: 70 }, 3);

const fightOf = (s: GameState) => {
  const o = observe(game, s).screen;
  return o.view === "encounter" ? o : null;
};
/** Who stands there of the room's own waves: who a foe calls or her noise wakes is none of them. */
const ownOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies.filter((e) => /^[sw]\d/.test(e.origin)) : []);
/** Who is told to come, one name for each of two alike. */
const coming = (s: GameState) => (fightOf(s)!.scene.tell?.arrivals ?? []).flatMap((a) => Array.from({ length: a.count }, () => a.name));

/** The state after a Work of her whole hand, each foe standing at 1 health as it fires. */
function felled(s: GameState): GameState {
  const weak = structuredClone(s);
  if (weak.screen.screen !== "encounter") throw new Error("the fight is over");
  for (const e of weak.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
  let row = "", end = legalAction(game, weak, "endTurn:")!;
  for (const { uid } of weak.screen.enc.piles.hand) {
    for (let at = 0; at < 8; at++) {
      const next = `${row === "" ? "" : `${row},`}${uid}@${at}`, l = legalAction(game, weak, `endTurn:${next}`);
      if (l === null) continue;
      [row, end] = [next, l];
      break;
    }
  }
  const r = step(game, weak, end.action);
  if (!r.ok) throw new Error(`${row} was refused`);
  return r.state;
}

describe("the one more foe on Hard", () => {
  it("is in every fight of Acts 2 and 3 but Act 3's middle one, the bosses' and the two whose own second wave comes by a turn, and in none of Act 1", () => {
    const with_ = Object.values(game.content.cases).filter((c) => c.hardWaves !== undefined);
    expect(with_.map((c) => c.name).sort()).toEqual([...ALL, ...MIDDLE_ROOMS].map(([name]) => name).sort());
    const none = Object.values(game.content.cases).filter((c) => c.act > 1 && c.hardWaves === undefined);
    expect(none.map((c) => c.name).sort()).toEqual(["Miner, Hound and Mender", "Shell and Eel", "Stone Hounds", "The King", "The Mason"].sort());
  });

  it.each(ALL)("%s on Hard: one more %s is named on turn one, and stands all of turn two with his move in sight", (name, who) => {
    const s = open(name, "hard");
    const first = fightOf(s)!.enemies.length;
    expect([coming(s), first]).toEqual([[who], caseOf(name).enemies.length]);
    const two = bareTurn(s), own = new Set(ownOf(two).map((e) => e.uid));
    const now = fightOf(two)!.enemies.filter((e) => own.has(e.uid));
    const him = now.at(-1)!;
    expect([now.length, him.name, him.justIn, him.intent !== null || him.intentHidden === true]).toEqual([first + 1, who, false, true]);
    expect(him.hp).toBe(enemyMaxHp(game, s.run, game.content.enemies[him.enemy]!));
  });

  it.each(ROOMS)("%s on Hard: a Work that fells the first ends no fight, and nothing of it strikes %s", (name, who) => {
    const own = ownOf(felled(open(name, "hard")));
    expect(own.map((e) => [game.content.enemies[e.enemy]!.name, e.hp === e.maxHp, e.justIn])).toEqual([[who, true, false]]);
  });

  it("an ordinary room cleared on turn one still brings in its own second wave, and then the one more", () => {
    const s = open("Out of the Lake", "hard");
    expect([coming(s), fightOf(s)!.ifCleared?.comes.map((c) => c.name)]).toEqual([["Lake Eel"], ["Lake Eel"]]);
    expect(ownOf(felled(s))).toHaveLength(2);
  });

  it.each(ORDINARY)("%s on Regular is as it was: nobody is told on turn one but who came there before", (name) => {
    const { hardWaves: _, ...was } = caseOf(name), before: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [was.id]: was } } };
    expect(coming(open(name, "regular"))).toEqual(coming(open(name, "regular", before)));
  });

  it.each(ROOMS)("%s on Regular is as it was: nobody comes, and the Work that fells it wins the fight", (name) => {
    const s = open(name, "regular");
    expect([coming(s), fightOf(s)!.ifCleared?.comes ?? []]).toEqual([[], []]);
    expect(felled(s).run.lastEncounter?.result).toBe("victory");
  });

  it("a fight saved before there was one ends as its first foe falls", () => {
    const { hardWaves: _, ...foreman } = caseOf("The Foreman");
    const old: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [foreman.id]: foreman } } };
    expect(felled(open("The Foreman", "hard", old)).run.lastEncounter?.result).toBe("victory");
  });
});

describe("who joins a middle fight on Hard", () => {
  it.each(MIDDLE_ROOMS)("%s on Hard: %j are named on turn one, and stand all of turn two with their moves in sight", (name, who) => {
    const s = open(name, "hard"), first = fightOf(s)!.enemies.length;
    expect(coming(s)).toEqual(who);
    expect(fightOf(bareTurn(s))!.enemies.slice(first).map((e) => [e.name, e.justIn, e.intent !== null || e.intentHidden === true])).toEqual(who.map((w) => [w, false, true]));
  });

  it.each(MIDDLE_ROOMS)("%s on Regular: nobody joins them", (name) => {
    const s = open(name, "regular");
    expect([coming(s), fightOf(bareTurn(s))!.enemies.length]).toEqual([[], fightOf(s)!.enemies.length]);
  });
});
