// What a foe's page says (wiki/foes.ts) is what its hunt does: each hunter is fought alone on Regular by nobody, and what
// Maren loses on each turn is the sum of the strikes its page gives for it. Who comes and what is eaten are watched too.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { FIGHTS, hunterOf } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { enemyParts } from "../wiki/foes.ts";
import type { Given } from "./helpers/water.ts";
import { Water } from "./helpers/water.ts";

const NUMBER: Readonly<Record<string, number>> = { a: 1, two: 2, three: 3, four: 4 };
/** What the strikes a page's words name come to: "two light strikes for 4 each and a heavy strike for 6" is 14. */
const sum = (text: string): number => [...text.matchAll(/(a|two|three|four) (?:light|heavy) strikes? for (\d+)/gi)].reduce((n, [, many, each]) => n + NUMBER[many!.toLowerCase()]! * Number(each), 0);
const linesOf = (fight: string, title: string): readonly string[] => enemyParts(idOf(hunterOf(fight))).find((p) => p.title === title)?.lines ?? [];

/** What the page says Maren loses on a turn if nothing stands in the way. */
function told(fight: string, turn: number): number {
  const lines = linesOf(fight, "Turn by turn");
  const own = lines.find((l) => l.startsWith(`Turn ${turn}.`));
  if (own !== undefined) return sum(own);
  const frenzy = lines.find((l) => l.includes("frenzies"))!;
  const from = Number(/From turn (\d+)/.exec(frenzy)![1]);
  const grows = Number(/(\d+) stronger/.exec(frenzy)![1]);
  const two = /Turn \d+ is (.*), turn \d+ is (.*), and so on/.exec(frenzy);
  const each = two === null ? [frenzy] : [two[1]!, two[2]!];
  const step = (turn - from) % each.length;
  const strikes = [...each[step]!.matchAll(/(a|two|three|four) (?:light|heavy) strikes?/gi)].reduce((n, [, many]) => n + NUMBER[many!.toLowerCase()]!, 0);
  return sum(each[step]!) + (turn - from - step) * grows * strikes;
}

/** The hunt with its hunter alone, on a turn of hers. */
class Alone extends Water {
  constructor(given: Given) {
    super(given);
    this.clear();
  }
  /** Sends the kin away, and heals her, so that what the hunter does is all there is. */
  clear(): void {
    const { enc, run } = this.es;
    (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
    this.s.followers = [];
    run.hp = this.full;
  }
  private get full(): number {
    return game.content.economy.maxHp;
  }
}

describe("a hunter's page", () => {
  for (const { key } of FIGHTS)
    it(`gives what lands, turn by turn: ${key}`, () => {
      const w = new Alone({ hunt: key });
      w.s.fall = 0;
      const lost: number[] = [];
      const says: number[] = [];
      for (let turn = 2; turn <= 10; turn++) {
        w.end();
        lost.push(w.hurt);
        says.push(told(key, turn));
        w.clear();
      }
      expect(lost).toEqual(says);
    });

  it("gives Hard's strikes as so much stronger", () => {
    for (const { key } of FIGHTS) {
      const by = Number(/On Hard each strike is (\d+) stronger/.exec(linesOf(key, "Turn by turn").join(" "))![1]);
      for (const a of game.content.enemies[idOf(hunterOf(key)) as keyof typeof game.content.enemies]!.pattern.actions) {
        const strikes = (ops: typeof a.effect | undefined) => (ops ?? []).flatMap((op) => (op.op === "attack" ? [op.amount as number] : []));
        expect(strikes(a.hardEffect)).toEqual(strikes(a.effect).map((n) => n + by));
      }
    }
  });

  // A 1/1 guard before the heavy strike of the frenzy's first turn: with Through it takes 2 off it, without it all.
  it("says whether a guard stops a heavy strike of its frenzy", () => {
    for (const { key } of FIGHTS) {
      const frenzy = linesOf(key, "Turn by turn").find((l) => l.includes("frenzies"))!;
      const from = Number(/From turn (\d+)/.exec(frenzy)![1]);
      const heavy = /Every turn it makes a light strike for \d+ and a heavy strike for (\d+)( with Through)?, /.exec(frenzy);
      if (heavy === null) continue;
      const w = new Alone({ hunt: key });
      const fry = new Water({ floor: ["fry"] }).s.followers;
      w.s.fall = 0;
      for (let turn = 2; turn < from; turn++) {
        w.s.followers = [];
        w.end();
        w.clear();
      }
      w.s.followers = fry;
      w.end([["fry", "g>h2"]]);
      const through = frenzy.includes("all its strikes have Through") || heavy[2] !== undefined;
      expect([key, w.hurt]).toEqual([key, told(key, from) - (through ? 2 : Number(heavy[1]))]);
    }
  });

  it("gives when it eats, how much, and that its strikes are stronger from the next turn on", () => {
    const eaters = FIGHTS.filter(({ key }) => /as turn \d+ starts/.test(linesOf(key, "What it eats").join(" ")));
    expect(eaters.map((f) => f.key)).toEqual(["a1-shark", "a3-first-slime", "a3-unfed", "boss-3"]);
    for (const { key } of eaters) {
      const [, turn, most] = /as turn (\d+) starts, it eats up to (\d+)/.exec(linesOf(key, "What it eats").join(" "))!.map(Number);
      const w = new Alone({ hunt: key });
      w.s.fall = 20;
      for (let t = 2; t <= turn!; t++) {
        w.end();
        expect([key, t, w.food, w.hurt]).toEqual([key, t, 20 - (t === turn ? most! : 0), told(key, t)]);
        w.clear();
      }
      w.end();
      const strikes = linesOf(key, "Turn by turn").find((l) => l.startsWith(`Turn ${turn! + 1}.`))!;
      expect(w.hurt).toBe(sum(strikes) + most! * [...strikes.matchAll(/strike for/g)].length);
    }
  });

  it("gives who comes, and on which turns", () => {
    for (const { key } of FIGHTS) {
      const w = new Water({ hunt: key, first: "set" });
      const come: number[] = Array(w.kin.length).fill(1) as number[];
      for (let turn = 2; turn <= 8; turn++) {
        w.state.run.hp = w.state.run.maxHp;
        const before = w.kin.length;
        w.end();
        come.push(...(Array(w.kin.length - before).fill(turn) as number[]));
      }
      const said = linesOf(key, "Who comes").join(" ");
      const turns = [...(said.includes("from the start") ? [1] : []), ...[...said.matchAll(/turns? ([\d, and]+)/g)].flatMap(([, list]) => list!.match(/\d+/g)!.map(Number))];
      expect([key, ...turns]).toEqual([key, ...come]);
    }
  });
});

describe("a kin's page", () => {
  /** The moves a kin's page gives it, from the turn it comes. */
  const roundOf = (id: string): string[] => {
    const [round] = enemyParts(id).find((p) => p.title === "Turn by turn")!.lines;
    return [...round!.matchAll(/\bit (strike|wait|eat)s?|^It (strike)s/gi)].map(([, a, b]) => (a ?? b)!);
  };

  it("gives what it does each turn from the one it comes, with nothing to eat", () => {
    for (const { key } of FIGHTS) {
      const w = new Water({ hunt: key, first: "set" });
      const came = new Map<number, number>();
      for (let turn = 1; turn <= 8; turn++) {
        w.s.fall = 0;
        for (const e of w.es.enc.enemies.filter((x) => !x.enemy.startsWith("hunter"))) {
          // What is there on turn 1 waits, and begins on turn 2.
          if (!came.has(e.uid)) came.set(e.uid, Math.max(turn, 2));
          const round = roundOf(e.enemy).filter((m) => m !== "eat");
          const says = turn === 1 ? "wait" : round[(turn - came.get(e.uid)!) % round.length];
          expect([key, turn, e.enemy, e.intent?.action]).toEqual([key, turn, e.enemy, says]);
        }
        w.state.run.hp = w.state.run.maxHp;
        w.end();
      }
    }
  });

  it("of one that always strikes says it blocks before its first strike alone", () => {
    expect(enemyParts("kin_drawn_1").flatMap((p) => p.lines).join(" ")).toContain("after its first strike it never blocks");
    const first = new Water({ floor: ["fry"], kin: ["kin-drawn-1"] }).end([["fry", "s"]]);
    expect([first.dealt, first.kin]).toEqual([0, []]);
    const later = new Water({ floor: ["fry"], kin: ["kin-drawn-1"] }).end().end([["fry", "s"]]);
    expect([later.dealt, later.kin]).toEqual([1, ["kin-drawn-1 1/1"]]);
  });

  it("of one with a shell or threads says what they do", () => {
    const isopod = new Water({ hand: ["nip"], kin: ["kin-isopod-1"] }).cast("nip", { at: "kin-isopod-1" });
    expect(isopod.kin).toEqual(["kin-isopod-1 1/3"]);
    // It waits, then strikes a guard, which takes 2 as the next turn starts and has 1 left to take.
    const thread = new Water({ floor: ["wreckfish"], kin: ["kin-thread-1"] }).end().end([["wreckfish", "g>kin-thread-1"]]);
    expect(thread.follower("wreckfish").stung).toBe(1);
  });
});
