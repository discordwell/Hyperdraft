// The one more foe of the fights of Acts 2 and 3 on Hard (content/second.ts; 2026-12-23, as asked). A hard room's one foe was
// felled on turn one or two by the strongest decks before he had struck, and half the ordinary rooms cost them nothing.

import { describe, expect, it } from "vitest";
import type { Difficulty, EnemySlot, Game, GameState, WaveDef } from "../../../packages/core/src/index.ts";
import { enemyMaxHp, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { act3FightId } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { bareTurn } from "./helpers/first-turn.ts";
import type { Thing } from "./helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "./helpers/foe-fight.ts";

const ROOMS = [
  ["The Foreman", "Crawler"],
  ["The Thing in the Lake", "Lake Eel"],
  ["The Shield-bearer", "Stone Hound"],
] as const;

/** The ordinary rooms, each with the foe at its front: one more of it comes. */
const ORDINARY = [
  ["Out of the Lake", "Lake Eel"], ["The Shell-Beast", "Coiled Shell-Beast"],
  ["The Still Lake", "Lake Eel"], ["Glow Moss", "Crawler"], ["The Horn-blower", "Stair Watch"], ["The Ravine", "Ravine Climber"], ["Lake-iron", "Lake Eel"], ["The Scaffold", "Stair Watch"],
  ["The Miners", "King's Miner"], ["Lamp-eaters", "Lamp-eater"], ["The Menders' Yard", "King's Miner"], ["The Horn Hall", "King's Miner"],
  ["A Dry Fountain", "King's Miner"], ["The King's Gate", "King's Miner"],
] as const;
const ALL = [...ROOMS, ...ORDINARY];
/** The middle fights: who comes, front first. */
const MIDDLE_ROOMS: readonly (readonly [string, readonly string[]])[] = [
  ["A Lamp on the Stair", ["Ravine Climber"]],
  ["The Flooded Stair", ["Crawler"]],
  ["Shell and Climber", ["Hod-carrier"]],
  ["Miner, Hound and Mender", ["Stone Hound", "Mender"]],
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
const coming = (s: GameState) => (fightOf(s)!.scene.tell?.arrivals ?? []).map((a) => a.name);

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

/** At a health no few turns can take. */
const whole = (s: GameState): GameState => {
  const well = structuredClone(s);
  well.run.hp = well.run.maxHp = 5000;
  return well;
};
/** The moves of a room's foes on Hard, turn by turn, in their order in the row, with nothing laid. */
function movesOf(name: string, turns: number): string[][] {
  let s = open(name, "hard");
  return Array.from({ length: turns }, () => {
    const now = ownOf(s).map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.name);
    s = bareTurn(whole(s));
    return now;
  });
}

describe("the one more foe on Hard", () => {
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

  // As asked, 2026-12-24: "an act's first room may cost the strongest 9 and somebody with habits 18".
  it("Crawlers on Hard: nobody joins the two and the one behind them, as on Regular", () => {
    const by = (difficulty: Difficulty) => {
      let s = open("Crawlers", difficulty);
      return Array.from({ length: 5 }, () => {
        const now = [coming(s), fightOf(s)!.enemies.length];
        s = bareTurn(whole(s));
        return now;
      });
    };
    expect(by("hard")).toEqual(Array.from({ length: 5 }, () => [[], 2]));
    expect(by("regular")).toEqual(by("hard"));
  });

  // As asked, 2026-12-24: "coils on 2, Shock 8 on 3, bites on 4". The Serpent coils on turn three and strikes nobody.
  it("The Thing in the Lake on Hard: the eel who joins coils on turn two, shocks on turn three beside the Serpent's Coil, bites on turn four, and is in his own order from turn six", () => {
    expect(movesOf("The Thing in the Lake", 9).slice(1)).toEqual([["Thrash", "Coil"], ["Coil", "Shock"], ["Lunge", "Bite"], ["Strike", "Coil"], ["Thrash", "Shock"], ["Coil", "Bite"], ["Lunge", "Shock"], ["Strike", "Coil"]]);
  });

  // As asked, 2026-12-24, a turn sooner than the day before; named from turn one.
  it("The Lamp-thief on Hard: beside the Hound a Lamp-eater is there all of turn two, creeping in, and strikes from turn three", () => {
    const s = open("The Lamp-thief", "hard");
    expect(((fightOf(s)!.mech?.["course"] as { joins?: readonly { name: string; turn: number }[] }).joins ?? []).map((j) => `${j.name} ${j.turn}`)).toEqual(["Stone Hound 2", "Lamp-eater 2"]);
    expect(movesOf("The Lamp-thief", 4).map((m) => m[2] ?? null)).toEqual([null, "Creep In", "Reach", "Grasp"]);
  });

  // The fight a run had saved before the Lamp-eater came sooner: he is in the second of two waves there.
  it("The Lamp-thief on Hard, saved on turn one with the Lamp-eater to come on turn three, goes on with the Hound", () => {
    const { hardWaves, ...thief } = caseOf("The Lamp-thief"), [hound, eater] = hardWaves![0].enemies as readonly [EnemySlot, EnemySlot];
    const wave = (e: EnemySlot, turn: number): WaveDef => ({ enemies: [e], turn, afterTurnEnd: true });
    const old: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [thief.id]: { ...thief, hardWaves: [wave(hound, 2), wave(eater, 3)] } } } };
    let s = open("The Lamp-thief", "hard", old);
    const there = Array.from({ length: 4 }, () => {
      const now = ownOf(s).map((e) => game.content.enemies[e.enemy]!.name);
      s = bareTurn(whole(s));
      return now;
    });
    expect(there).toEqual([["Lamp-thief"], ...Array.from({ length: 3 }, () => ["Lamp-thief", "Stone Hound"])]);
  });

  // As asked, 2026-12-24: "the Mender comes in with the Hound on turn two, told on turn one".
  it("Miner, Hound and Mender on Hard: a Hound and the Mender are there all of turn two, a second Hound all of turn three, and nobody else; on Regular the two come on turn three", () => {
    const by = (difficulty: Difficulty) => {
      let s = open("Miner, Hound and Mender", difficulty);
      return Array.from({ length: 4 }, () => {
        const now = ownOf(s).map((e) => game.content.enemies[e.enemy]!.name);
        // At a health the four turns cannot take.
        const well = structuredClone(s);
        well.run.hp = well.run.maxHp = 500;
        s = bareTurn(well);
        return now;
      });
    };
    const two = ["King's Miner", "Stone Hound", "Mender"];
    expect(by("hard")).toEqual([["King's Miner"], two, [...two, "Stone Hound"], [...two, "Stone Hound"]]);
    expect(by("regular")).toEqual([["King's Miner"], ["King's Miner"], two, two]);
  });

  it.each(ROOMS)("%s on Hard: a Work that fells the first ends no fight, and nothing of it strikes %s", (name, who) => {
    const own = ownOf(felled(open(name, "hard"))), named = own.map((e) => game.content.enemies[e.enemy]!.name), him = own.at(-1)!;
    // The Shield-bearer's Mender has him up at once, so the rest of the Work is on him.
    expect(named).toEqual(name === "The Shield-bearer" ? ["Shield-bearer", "Mender", who] : [who]);
    expect([him.hp === him.maxHp, him.justIn]).toEqual([true, false]);
  });

  // As asked, 2026-12-24: a question "from turn three on that belongs to who stands there", and none strikes in the turn he comes.
  it.each([
    ["A Mender at the Wall", ["King's Miner", "Mender"], ["King's Miner", "Mender"], "King's Miner"],
    ["Lamp-eaters", ["Lamp-eater", "Lamp-eater"], ["Lamp-eater", "Lamp-eater", "Lamp-eater"], "Lamp-eater"],
    ["Stone Hounds", ["Stone Hound", "Stone Hound"], ["Stone Hound", "Stone Hound", "Stone Hound"], "Stone Hound"],
  ] as const)("%s on Hard: one more comes last, there all of turn three without a move, and is named on turn one; cleared before, the room brings him in; on Regular he never comes", (name, one, two, last) => {
    const by = (difficulty: Difficulty) => {
      let s = open(name, difficulty);
      return Array.from({ length: 4 }, (_, i) => {
        // The second of the two sits turn one out (content/act3/fights.ts `turnOne`).
        const now = ownOf(s).map((e) => `${game.content.enemies[e.enemy]!.name}${i > 0 && e.justIn ? ", just in" : ""}`);
        s = bareTurn(whole(s));
        return now;
      });
    };
    expect(by("hard")).toEqual([one, two, [...two, `${last}, just in`], [...two, last]]);
    // The third Hound comes on turn two on Regular as well.
    const later = name === "Stone Hounds" ? two : one;
    expect(by("regular")).toEqual([one, later, later, later]);
    const joins = (fightOf(open(name, "hard"))!.mech?.["course"] as { joins?: readonly { name: string; turn: number }[] }).joins!;
    expect(joins.at(-1)).toMatchObject({ name: last, turn: 3 });
    let s = open(name, "hard");
    const others = two.length - one.length;
    for (let i = 0; i <= others; i++) s = felled(s);
    expect(ownOf(s).map((e) => [game.content.enemies[e.enemy]!.name, e.hp === e.maxHp, e.justIn])).toEqual([[last, true, false]]);
  });

  // As asked, 2026-12-24: a question from turn three on. Slow rows had met those of the second wave one after another, and quick ones alone.
  it.each([
    ["A Dry Fountain", ["Lamp-eater"]],
    ["The King's Gate", ["King's Miner", "Horn-blower"]],
  ] as const)("%s on Hard: its second wave, %j, is there all of turn three without a move and acts from turn four; on Regular only the cleared room brings it in", (name, last) => {
    const by = (difficulty: Difficulty) => {
      let s = open(name, difficulty);
      return Array.from({ length: 4 }, () => {
        const now = ownOf(s).filter((e) => e.origin.startsWith("w0")).map((e) => [game.content.enemies[e.enemy]!.name, e.justIn]);
        s = bareTurn(whole(s));
        return now;
      });
    };
    expect(by("hard")).toEqual([[], [], last.map((n) => [n, true]), last.map((n) => [n, false])]);
    expect(by("regular")).toEqual([[], [], [], []]);
    // Named on turn one as who comes once the room is cleared, and told on turn two.
    const s = open(name, "hard");
    expect([fightOf(s)!.ifCleared?.comes.map((c) => c.name), coming(bareTurn(s))]).toEqual([last, last]);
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

  it.each([...MIDDLE_ROOMS.map(([name]) => name), "The Lamp-thief"])("%s on Regular: nobody joins them", (name) => {
    const s = open(name, "regular");
    expect([coming(s), fightOf(bareTurn(s))!.enemies.length]).toEqual([[], fightOf(s)!.enemies.length]);
  });
});

// A promise of the game, that what is drawn before WORK is what comes, in the one room that tells a hole and stones a turn ahead
// (2026-12-25): `asShown` holds every sign, hit and blow to the turn as it is played.
it("The Low Gallery on Hard: the Digger's hole, the stones and his blow come as drawn, and Guard on the block he comes up through is in time both times", () => {
  const BRACE = { kind: "brace", tier: 4 } as const, REST = ["pick", "pick", "pick", "pick"] as const;
  /** What reaches her as he comes up on turns two and three, with `guard` laid where he does. */
  const comesUp = (guard: Thing | null): number[] => {
    const f = foeFight([{ key: "delver2" }, { key: "hod" }], ["pick", null, ...REST], { hard: true, lit: true, len: 6, room: act3FightId(307) });
    let s = whole(asShown(f).next);
    return [2, 3].map(() => {
      const t = asShown(nextTurn(f, s, [null, guard, ...REST]));
      s = whole(t.next);
      return t.blows.find(([, kind]) => kind === "erupts")![2];
    });
  };
  const [bare, met] = [comesUp(null), comesUp(BRACE)];
  expect(met.map((n, i) => n < bare[i]!), `${met} for ${bare}`).toEqual([true, true]);
});
