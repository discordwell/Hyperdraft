// What a foe's page says (wiki/foes.ts) is what its hunt does: each hunter is fought alone on Regular by nobody, and what
// Maren loses on each turn is the sum of the strikes its page gives for it. Who comes and what is eaten are watched too.

import { describe, expect, it } from "vitest";
import { HUNTER_SPECS } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { FIGHTS, hunterOf } from "../content/keys.ts";
import { strikesOn } from "../mechanics/fall/block.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { foeMark } from "../mechanics/fall/floor.ts";
import { showMarks } from "../mechanics/fall/foes.ts";
import { ARMS, heldArms } from "../mechanics/fall/own.ts";
import { enemyParts, huntOfFoe, owedBy } from "../wiki/foes.ts";
import type { Given } from "./helpers/water.ts";
import { Water } from "./helpers/water.ts";

const NUMBER: Readonly<Record<string, number>> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
/** How often a strike is made that is made once for so much health: here nobody takes any off it. */
const times = (fight: string, text: string): number => {
  const each = /for every (\d+) health it has left/.exec(text);
  return each === null ? 1 : Math.ceil(game.content.enemies[idOf(hunterOf(fight)) as keyof typeof game.content.enemies]!.hp / Number(each[1]));
};
/** What the strikes a page's words name come to: "two light strikes for 4 each and a heavy strike for 6" is 14. */
const sum = (fight: string, text: string): number => times(fight, text) * [...text.matchAll(/(a|two|three|four) (?:light strike|heavy strike|squeeze)s? for (\d+)/gi)].reduce((n, [, many, each]) => n + NUMBER[many!.toLowerCase()]! * Number(each), 0);
const linesOf = (fight: string, title: string): readonly string[] => enemyParts(idOf(hunterOf(fight))).find((p) => p.title === title)?.lines ?? [];

/** What the page says Maren loses on a turn if nothing stands in the way. */
function told(fight: string, turn: number): number {
  const lines = linesOf(fight, "Turn by turn");
  const own = lines.find((l) => l.startsWith(`Turn ${turn}.`));
  if (own !== undefined) return sum(fight, own);
  const frenzy = lines.find((l) => l.includes("frenzies"))!;
  const from = Number(/From turn (\d+)/.exec(frenzy)![1]);
  const grows = Number(/(\d+) stronger/.exec(frenzy)![1]);
  const two = /Turn \d+ is (.*), turn \d+ is (.*), (?:and so on|\d+ stronger)/.exec(frenzy);
  const each = two === null ? [frenzy] : [two[1]!, two[2]!];
  const step = (turn - from) % each.length;
  const strikes = [...each[step]!.matchAll(/(a|two|three|four) (?:light strike|heavy strike|squeeze)s?/gi)].reduce((n, [, many]) => n + NUMBER[many!.toLowerCase()]!, 0);
  return sum(fight, each[step]!) + (turn - from - step) * grows * strikes * times(fight, each[step]!);
}

/** What Carmine's fight turns by is there for long, the whale or her draw pile: until then his turns are those written, and his pack comes. */
const lasting = (key: keyof typeof HUNTER_SPECS): Partial<Given> => ((word) => (word === "whale" ? { food: 40 } : word === "inks" ? { deck: Array<string>(70).fill("krill") } : {}))(HUNTER_SPECS[key]!.own?.word);

/** The hunt with its hunter alone, on a turn of hers. */
class Alone extends Water {
  constructor(given: Given) {
    super(given);
    this.clear();
    // Of the whale he has had a meal on turn 1, which is his rule's too.
    const [e] = this.es.enc.enemies;
    if (HUNTER_SPECS[given.hunt as keyof typeof HUNTER_SPECS]?.own?.word === "whale") foeMark(this.s, e!.uid).growth = 0;
    showMarks(this.es, this.s, e!.uid);
  }
  /** Sends the kin away, and heals her, so that what the hunter does is all there is. */
  clear(): void {
    const { enc, run } = this.es;
    (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
    this.s.followers = [];
    run.hp = this.full;
    // What Mother Holdfast's arms add is her rule's to say, and not her turns'.
    const arms = heldArms(this.s);
    if (arms === 0 || enc.enemies[0] === undefined) return;
    foeMark(this.s, enc.enemies[0].uid).growth -= arms;
    delete this.s.flags[ARMS];
    showMarks(this.es, this.s, enc.enemies[0].uid);
  }
  private get full(): number {
    return game.content.economy.maxHp;
  }
}

describe("a hunter's page", () => {
  for (const { key } of FIGHTS)
    it(`gives what lands, turn by turn: ${key}`, () => {
      const w = new Alone({ hunt: key, ...lasting(key), health: game.content.enemies[idOf(hunterOf(key)) as keyof typeof game.content.enemies]!.hp });
      const { own } = HUNTER_SPECS[key]!;
      // What it stirs up is counted by its rule and not by its turns; and so is Carmine's meal, which hers have had here.
      const bare = (): void => {
        w.s.fall = own?.word === "whale" ? 20 : 0;
        if (own?.word === "whale") w.s.ledger.turn.eaten = own.each;
      };
      bare();
      const lost: number[] = [];
      const says: number[] = [];
      const last = own?.word === "breath" ? own.at : 10;
      for (let turn = 2; turn <= last; turn++) {
        const own4 = own?.word === "parts" ? strikesOn(w.es, w.s, []).length : 0;
        w.end();
        lost.push(w.hurt);
        // Of one that is four, the three sent away have fallen, and each strike of its own is so much harder for each.
        says.push(told(key, turn) + (own?.word === "parts" ? 3 * own.each * own4 : 0));
        if (w.state.screen.screen === "encounter") w.clear();
        if (w.state.screen.screen === "encounter") bare();
      }
      expect(lost).toEqual(says);
      expect(w.state.screen.screen).toBe(last === 10 ? "encounter" : "reward");
    });

  it("gives Hard's strikes as so much stronger", () => {
    for (const { key } of FIGHTS) {
      const by = Number(/On Hard each strike is (\d+) stronger/.exec(linesOf(key, "Turn by turn").join(" "))![1]);
      const less = [.../but (?:not|less) on turns? ([\d, and]+)/.exec(linesOf(key, "Turn by turn").join(" "))?.[1]?.match(/\d+/g) ?? []];
      for (const a of game.content.enemies[idOf(hunterOf(key)) as keyof typeof game.content.enemies]!.pattern.actions) {
        const strikes = (ops: typeof a.effect | undefined) => (ops ?? []).flatMap((op) => (op.op === "attack" ? [op.amount as number] : []));
        const [regular, hard, turn] = [strikes(a.effect), strikes(a.hardEffect), /^turn_(\d+)/.exec(a.id)?.[1]];
        expect([key, a.id, regular]).toEqual([key, a.id, hard.map((n) => Math.max(1, n - by))]);
        // The strikes its own rule adds have a line of their own there, with both numbers.
        const added = a.id.includes("_x") && owedBy(idOf(hunterOf(key)), false) !== null;
        if (turn !== undefined && !added) expect([key, a.id, less.includes(turn)]).toEqual([key, a.id, hard.some((n) => n <= by)]);
      }
    }
  });

  it("draws the same strikes in RULES as it says, and Hard's on Hard", () => {
    const lands = (t: { readonly times: number; readonly blows: readonly { readonly n: number }[] }): number => t.times * t.blows.reduce((n, b) => n + b.n, 0);
    for (const { key } of FIGHTS) {
      const [regular, hard] = [false, true].map((on) => huntOfFoe(idOf(hunterOf(key)), on)!.filter((p) => p.kind === "turn" || p.kind === "frenzy").flatMap((p) => p.turns));
      for (const t of regular!.slice(1)) expect([key, t.on, lands(t)]).toEqual([key, t.on, told(key, t.on)]);
      const { own, turns } = HUNTER_SPECS[key]!;
      // Of one that sleeps, the turns it has awake are other actions than its turns' own.
      if (own?.word === "sleeps") continue;
      const grown = turns[0].reduce((n, m) => n + (m.does === "grow" ? m.n : 0), 0);
      for (const a of game.content.enemies[idOf(hunterOf(key)) as keyof typeof game.content.enemies]!.pattern.actions) {
        const on = Number(/^turn_(\d+)$/.exec(a.id)?.[1] ?? 1);
        if (on === 1) continue;
        const strikes = (a.hardEffect ?? []).flatMap((op) => (op.op === "attack" ? Array.from({ length: op.times as number }, () => (op.amount as number) + grown) : []));
        expect([key, on, lands(hard!.find((t) => t.on === on)!)]).toEqual([key, on, strikes.reduce((n, x) => n + x, 0)]);
      }
    }
  });

  // A 1/1 guard before the heavy strike of the frenzy's first turn: with Through it takes 2 off it, without it all.
  it("says whether a guard stops a heavy strike of its frenzy", () => {
    for (const { key } of FIGHTS) {
      const frenzy = linesOf(key, "Turn by turn").find((l) => l.includes("frenzies"))!;
      const from = Number(/From turn (\d+)/.exec(frenzy)![1]);
      const heavy = /Every turn it makes a light strike for \d+ and a heavy strike for (\d+)( with Through)?, /.exec(frenzy);
      // The Pram Bug's first strike makes the fry its Pram, so nobody guards the second.
      if (heavy === null || key === "a2-phronima") continue;
      const w = new Alone({ hunt: key });
      const fry = new Water({ floor: ["fry"] }).s.followers;
      w.s.fall = 0;
      for (let turn = 2; turn < from; turn++) {
        w.s.followers = [];
        w.end();
        w.clear();
        w.s.fall = 0;
      }
      w.s.followers = fry;
      w.end([["fry", "g>h2"]]);
      const through = frenzy.includes("all its strikes have Through") || heavy[2] !== undefined;
      // Fangtooth's two strikes are each 1 stronger for the fry that stands there.
      const crowds = key === "a2-fangtooth" ? 2 : 0;
      expect([key, w.hurt]).toEqual([key, told(key, from) + crowds - (through ? 2 : Number(heavy[1]))]);
    }
  });

  it("gives when it eats, how much, and that its strikes are stronger from the next turn on", () => {
    // The Tiger Shark, which eats every turn, is told so in one line, and is watched in its own hunt below.
    const eaters = FIGHTS.filter(({ key }) => /as turn \d+ starts/.test(linesOf(key, "What it eats").join(" ")));
    expect(eaters.map((f) => f.key)).toEqual(["a1-shark", "a3-first-slime"]);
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
      expect(w.hurt).toBe(sum(key, strikes) + most! * [...strikes.matchAll(/strike for/g)].length);
    }
  });

  it("of one that swims away once it has eaten so much says how much, and that is the hunt won", () => {
    expect(linesOf("a1-tiger", "What it eats")).toEqual(["The fight opens with 3 food on the sand.", "If there is food on the sand as a turn starts, from turn 2 on, it eats up to 2, and from the next turn its strikes are 1 stronger for each."]);
    const at = Number(/When it has eaten (\d+) food, it swims away and you win/.exec(linesOf("a1-tiger", "Its own rule")[0]!)![1]);
    const w = new Alone({ hunt: "a1-tiger" });
    w.s.fall = at;
    for (let left = at; left > 0; left -= 2) {
      expect([left, w.state.screen.screen]).toEqual([left, "encounter"]);
      w.end();
    }
    expect(w.state.screen.screen).toBe("reward");
  });

  it("of one no striker finds says that guards hit it back, and they do, for what they are worth", () => {
    expect(linesOf("a3-lizardfish", "Its own rule")[0]).toBe("Your strikers cannot find it, but your guards hit it back.");
    const w = new Water({ hunt: "a3-lizardfish", floor: ["grouper", "rockfish"] });
    w.end([["grouper", "s"], ["rockfish", "g>h"]]);
    expect(w.dealt).toBe(3);
    const last = new Water({ hunt: "a3-lizardfish", floor: ["rockfish"], health: 3 });
    expect(last.end([["rockfish", "g>h"]]).state.screen.screen).toBe("reward");
  });

  // The strikes she is shown before END TURN are the ones that come, whatever her orders make of them.
  it("of one whose strikes hang on her orders shows them as they will come", () => {
    const shown = (w: Water, orders: readonly (readonly [string, string])[]): readonly number[] => {
      const did = orders.map(([k, o]) => ({ follower: w.follower(k).id, kind: o as "s" | "e" }));
      return strikesOn(w.es, w.s, did).map((x) => x.amount);
    };
    const tails = new Water({ hunt: "a3-rattails", floor: ["grouper", "rockfish"], food: 7 });
    const [first, second] = shown(tails, []);
    expect(shown(tails, [["grouper", "e"], ["rockfish", "e"]])).toEqual([first! - 4, second! - 4]);
    expect(tails.end([["grouper", "e"], ["rockfish", "e"]]).hurt).toBe(first! + second! - 8);
    const arms = new Water({ hunt: "a3-brisinga", floor: ["grouper", "rockfish"] });
    const alone = shown(arms, []);
    const both = shown(arms, [["grouper", "s"], ["rockfish", "s"]]);
    expect([alone.length, both.length, both.slice(0, 2)]).toEqual([2, 4, alone]);
    expect(arms.end([["grouper", "s"], ["rockfish", "s"]]).hurt).toBe(both.reduce((a, b) => a + b, 0));
  });

  it("gives who comes, and on which turns", () => {
    for (const { key } of FIGHTS) {
      const w = new Water({ hunt: key, first: "set", ...lasting(key) });
      const come: number[] = Array(w.kin.length).fill(1) as number[];
      for (let turn = 2; turn <= 9; turn++) {
        // Nobody guards her here, and Carmine at the whale has struck her down before his pack comes: she lasts whatever is dealt.
        w.state.run.hp = w.state.run.maxHp = 999;
        // By who they are: Carmine eats one of his own a turn.
        const uids = (): number[] => w.es.enc.enemies.slice(1).map((e) => Number(e.uid));
        const before = uids();
        w.end();
        if (w.state.screen.screen !== "encounter") break;
        come.push(...uids().filter((x) => !before.includes(x)).map(() => turn));
      }
      const said = linesOf(key, "Who comes").join(" ");
      const [, from, most] = /on turn (\d), and one more on every turn after it, while fewer than (\w+)/.exec(said) ?? [];
      if (from !== undefined) {
        const start = /^(\w+) \w+ are there from the start/.exec(said);
        const there = start === null ? 0 : NUMBER[start[1]!.toLowerCase()]!;
        expect([key, ...come]).toEqual([key, ...Array(there).fill(1), ...Array.from({ length: NUMBER[most!]! - there }, (_, i) => Number(from) + i)]);
        continue;
      }
      if (HUNTER_SPECS[key]!.own?.word === "parts") {
        expect([key, linesOf(key, "Who comes").filter((l) => l.endsWith("is there from the start.")).length]).toEqual([key, come.length]);
        continue;
      }
      const turns = [...(said.includes("from the start") ? [1] : []), ...[...said.matchAll(/turns? ([\d, and]+)/g)].flatMap(([, list]) => list!.match(/\d+/g)!.map(Number))].flatMap((turn) => {
        const [, first, more] = /^(An?|Two|Three|Four) .*?(?:(one|two|three) more|\.)/.exec(said) ?? [];
        return Array(NUMBER[(turn === come[0] ? first : more)!.toLowerCase()] ?? 0).fill(turn) as number[];
      });
      // Nobody sinks them here, and a hunt with six of them has room for no more.
      expect([key, ...turns.slice(0, 6)]).toEqual([key, ...come]);
    }
  });
});

describe("a kin's page", () => {
  /** The moves a kin's page gives it, from the turn it comes. */
  const roundOf = (id: string): string[] => {
    const [round] = enemyParts(id).find((p) => p.title === "Turn by turn")!.lines;
    if (round!.includes("strikes for its power, and then Grows")) return ["wave"];
    if (round!.includes("harder for good")) return ["brood"];
    return [...round!.matchAll(/\bit (strike|wait|eat|grow)s?|^It (strike)s/gi)].map(([, a, b]) => (a ?? b)!.toLowerCase());
  };

  it("gives what it does each turn from the one it comes, with nothing to eat", () => {
    for (const { key } of FIGHTS) {
      const w = new Water({ hunt: key, first: "set" });
      const came = new Map<number, number>();
      for (let turn = 1; turn <= 8 && w.state.screen.screen === "encounter"; turn++) {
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
