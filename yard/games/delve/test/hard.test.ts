// What Hard may do to her, and the bosses and harder fights on both difficulties (KEPT.md, rulings 1, 3, 4, 18 to 21, 43 and 50):
// every fight of the pack played, on both, by one who lays nothing, by one who lays walls and by one who lays the worst.

import { describe, expect, it } from "vitest";
import type { CaseDef, EventBlock, LogEntry } from "../../../packages/core/src/index.ts";
import { act3FightId } from "../content/act3/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { KIT, PIECES } from "../content/kit.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS } from "../mechanics/course/kinds.ts";
import { allOps } from "../mechanics/course/ops/counts.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import type { Card } from "./helpers/asked-fight.ts";
import { HP, fight } from "./helpers/asked-fight.ts";
import { flat } from "./helpers/course-fixture.ts";

const CASES: readonly CaseDef[] = Object.values(game.content.cases);
const nameOf = (enemy: string): string => game.content.enemies[enemy as never]!.name;

type Act = { readonly room: string; readonly turn: number; readonly foe: string; readonly role: string; readonly move: string; /** He came with a wave of the room's in this turn. */ readonly came: boolean; /** What it takes of her, but for what a mark on a block told her a turn before. */ readonly past: number; readonly all: number; /** It struck her, or somebody came in by it. */ readonly asks: boolean };
const TOLD: ReadonlySet<string> = new Set(["heaves", "treads"]);
const actsIn = (log: readonly LogEntry[]): EventBlock[] => log.flatMap((x) => ("block" in x ? (x.block === "enemyAct" ? [x] : actsIn(x.children)) : []));
/** Every act of every foe over a fight's first six turns, of one who never falls: with nothing laid, or with a wall on every block. */
function acts(c: CaseDef, hard: boolean, walls: boolean): Act[] {
  const f = fight(walls ? Array.from({ length: 6 }, (): Card => ["wall", 9]) : [], { room: c.id, ...(hard && { hard }) }), out: Act[] = [], met = new Set(f.foes.map((e) => e.uid));
  for (let turn = 1; turn <= 6 && f.s.screen.screen === "encounter"; turn++) {
    f.s.run.hp = f.s.run.maxHp = 9999;
    for (const b of f.state.built) b.health = 9999;
    const stood = f.foes.map((e) => ({ ...e }));
    f.press(walls ? f.most([1, 2, 3, 4, 5, 6]) : "");
    const nth = new Map<string, number>();
    for (const { label, children } of actsIn(f.said)) {
      const k = nth.get(label) ?? 0, e = stood.filter((x) => nameOf(x.enemy) === label)[k], def = game.content.enemies[e?.enemy as never];
      nth.set(label, k + 1);
      if (e === undefined || def === undefined) continue;
      const events = flat(children), hits = events.flatMap((x) => (x.e === "hit" && x.target.unit === "player" ? [x] : []));
      const told = events.reduce((n, x) => n + (x.e === "mech" && x.by === COURSE && x.ev === "sign" && TOLD.has((x.about!.own as unknown as FoeSign).kind) ? x.n : 0), 0);
      out.push({ room: c.name, turn, foe: label, role: def.role, move: def.pattern.actions.find((a) => a.id === e.intent?.action)?.name ?? "", came: !met.has(e.uid) && /^w\d+s/.test(e.origin), all: hits.reduce((n, h) => n + h.amount, 0) - told, past: hits.reduce((n, h) => n + h.amount - (h.taken ?? 0), 0) - told, asks: hits.length > 0 || events.some((x) => x.e === "arrived") });
    }
    for (const e of stood) met.add(e.uid);
  }
  return out;
}
/** What the King hangs on himself in gold is a number on him from the first turn on, and where his house will step is marked: neither is a blow nobody was told of. */
const SHOWN: ReadonlySet<string> = new Set(["The King in Gold", "The King in His House"]);

describe.each([["Regular", false], ["Hard", true]] as const)("a foe's blow on %s", (_, hard) => {
  const bare = CASES.flatMap((c) => acts(c, hard, false));

  // 2026-12-22. Regression: on his second turn the King's Great Blow took 67 of her 70 past her walls, in a dark that hid it.
  it("takes no more than about half her health past her walls in the King's Country, whose dark hides every move", () => {
    const walled = CASES.filter((c) => c.act === 3 && !SHOWN.has(c.name)).flatMap((c) => acts(c, hard, true));
    expect(walled.filter((a) => a.past > HP / 2 + 1)).toEqual([]);
    expect(walled.some((a) => a.past > 0)).toBe(true);
  });

  it("leaves a full-health Wren standing the first time a move of his lands, if she has laid nothing", () => {
    const seen = new Set<string>(), first = bare.filter((a) => !SHOWN.has(a.room) && a.all > 0).filter(({ room, foe, move }) => !seen.has(`${room} ${foe} ${move}`) && seen.add(`${room} ${foe} ${move}`));
    expect(first.filter((a) => a.all >= HP)).toEqual([]);
  });

  // BRIEF 5.24 (LN45, LN54, LN74). Regression: with the keepers' things in her hands the King's first two turns cost her nothing.
  it("or somebody he calls comes in every turn of a boss of the King's Country, and of its hard fight's foe, once the fight is under way", () => {
    const rooms = new Set(CASES.filter((c) => c.act === 3).map((c) => c.name)), theirs = bare.filter((a) => rooms.has(a.room) && (a.role === "boss" || a.role === "elite") && a.turn > 1);
    expect(theirs.length).toBeGreaterThan(0);
    expect(theirs.filter((a) => !a.asks)).toEqual([]);
  });

  // BRIEF 5.24 (LN74). Regression: the bosses and hard fights' foes of Act 2 opened on a turn that hit nobody.
  it("or somebody he calls comes within the first two turns of every boss and of every hard fight's foe", () => {
    const theirs = bare.filter((a) => a.role === "boss" || a.role === "elite"), of = (a: Act) => `${a.room}: ${a.foe}`, soon = new Set(theirs.filter((a) => a.turn <= 2 && a.asks).map(of));
    expect(theirs.map(of).filter((x) => !soon.has(x))).toEqual([]);
  });

  // 2026-12-22 to 12-24. One who is in the room on turn two was named on turn one, and on Regular so was one who comes on turn three.
  if (hard)
    it("is never struck in the turn he comes by one who joins later", () => {
      expect(bare.filter((a) => a.came && a.turn > 2 && a.all > 0).map((a) => `${a.room}: ${a.foe}, turn ${a.turn}`)).toEqual([]);
      // As asked, 2026-12-23: he is seen for a whole turn before a blow past her walls of 25 and more. Regression: the Climber of A Lamp on
      // the Stair grabbed for 29 in the turn he came. The Ravine's was left as it is.
      expect(CASES.flatMap((c) => acts(c, true, true)).filter((a) => a.came && a.past >= 25).map((a) => a.room)).toEqual(["The Ravine"]);
    });
});

describe("on Hard", () => {
  // BRIEF 5.23 (LN43); 2026-12-22. Regression: with the foes of its hard fights and its boss grown, three times as many runs ended in Act 1.
  it("nobody in Act 1 hits harder than on Regular, in a hard fight and the boss's neither", () => {
    for (const c of CASES.filter((x) => x.act === 1)) {
      const [regular, hard] = [false, true].map((on) => acts(c, on, false).map((a) => [a.turn, a.foe, a.move, a.all]));
      expect([c.name, hard]).toEqual([c.name, regular]);
    }
  });

  // 2026-12-23, 2026-12-24.
  it("one more foe comes into nearly every room of Acts 2 and 3 but a boss's, once those before him are felled too, and into none of Act 1", () => {
    /** Those who came, each felled in the turn she met him. */
    const met = (c: CaseDef, hard: boolean): number => {
      const f = fight([["sledge", 9]], { room: c.id, alone: true, hp: 900, ...(hard && { hard }) }), all = new Set<number>();
      for (let turn = 0; turn < 12 && f.s.screen.screen === "encounter"; turn++) {
        for (const e of f.foes) {
          all.add(e.uid);
          Object.assign(e, { hp: 1, block: 0 });
        }
        f.work(f.may("sledge@1") ? "sledge@1" : "");
      }
      return all.size;
    };
    const more = CASES.map((c) => ({ c, n: met(c, true) - met(c, false) }));
    const rooms = more.filter(({ c }) => c.act > 1 && c.tier !== "boss");
    expect(rooms.filter((x) => x.n > 0).length / rooms.length).toBeGreaterThan(0.75);
    expect(more.filter((x) => !rooms.includes(x) && x.n !== 0).map((x) => x.c.name)).toEqual([]);
  });

  // 2026-12-22. Only the snaps she brings on herself are left out.
  it.each(CASES.map((c) => [c.name, c] as const))("%s: the first turn leaves her standing, whatever she lays", (_name, c) => {
    const GUARDS = new Set(["guard", "guardPer", "guardRise", "guardIfDigs", "hunker", "halfGuard", "braceDoor", "strip", "stone"]);
    // Every card with no wall, no Guard and no stilling in it that a first row can hold, low and high.
    const deck = (Object.keys(KINDS) as KindKey[]).filter((k) => !("wall" in KINDS[k].course) && !("on" in KINDS[k].course) && !("unlaid" in KINDS[k].course) && !allOps(KINDS[k].course).some((o) => GUARDS.has(o.op))).flatMap((k): Card[] => [[k, 1], [k, 3]]);
    const f = fight(deck, { room: c.id, hard: true, hp: 500 }), open = structuredClone(f.s);
    let x = 7;
    const roll = (n: number): number => Math.floor(((x = (x * 48271) % 2147483647) / 2147483647) * n);
    const any = (): number | null => (roll(8) === 0 ? null : 1 + roll(deck.length));
    let worst = { lost: 0, order: Array.from({ length: 8 }, any) };
    for (let k = 0; k < 24; k++) {
      f.s = structuredClone(open);
      const order = worst.order.map((i) => (k < 8 || roll(4) === 0 ? any() : i));
      f.press(f.most(order));
      const lost = 500 - f.hp - f.events("snapped").reduce((a, n) => a + n, 0);
      if (lost >= worst.lost) worst = { lost, order };
    }
    expect(worst.lost, worst.order.map((i) => (i === null ? "nothing" : String(deck[i - 1]))).join(", ")).toBeLessThan(HP);
  });
});

// LN54.
describe("the King, with one keeper's thing in her hands", () => {
  const turns = (piece?: (typeof PIECES)[number]) => {
    const f = fight([], { room: act3FightId(20), hp: 9999, ...(piece !== undefined && { flags: [KIT[piece]] }) }), king = f.foes.at(-1)!.uid;
    return [1, 2, 3, 4, 5].map(() => {
      const he = f.foes.find((e) => e.uid === king)!, seen = f.screen.enemies.every((e) => e.intentHidden !== true), was = f.hp;
      f.enc.enemies = [he];
      he.hp -= 100;
      const hp = he.hp;
      f.work();
      return { seen, lost: was - f.hp, comes: f.foes.length > 1, mends: f.foes.find((e) => e.uid === king)!.hp - hp };
    });
  };

  it.each(PIECES)("%s takes one part off him and never a whole turn", (piece) => {
    const [without, holding] = [turns(), turns(piece)], parts = (["seen", "lost", "comes", "mends"] as const).filter((k) => holding.some((t, i) => t[k] !== without[i]![k]));
    expect(parts.length).toBeGreaterThan(0);
    expect(holding.slice(1).filter((t) => t.lost === 0 && !t.comes)).toEqual([]);
  });
});

// As asked, 2026-12-22. Regression: a strong row felled the first of them and met the second alone, and the rooms cost next to nothing.
it.each([12, 301, 304].map((n) => [game.content.cases[fightId(n)]!.name, game.content.cases[fightId(n)]!] as const))("in %s the second foes come by turn three, though the first still stand", (_name, { id, enemies }) => {
  for (const hard of [undefined, true] as const) expect([hard, fight([], { room: id, hp: 900, alone: true, ...(hard && { hard }) }).work().work().foes.length > enemies.length]).toEqual([hard, true]);
});

// 2026-12-23, 2026-12-24.
it.each(["on Regular", "on Hard"])("in An Old Tunnel the Root Gnawer comes while the rock still stands, and does nothing in the turn he comes: %s", (on) => {
  const f = fight(["wall", "wall", "wall"], { room: fightId(2), ...(on === "on Hard" && { hard: true }) });
  expect(f.line).toEqual(["stone"]);
  f.work().work("wall@1");
  expect([f.line, f.on(1) !== null]).toEqual([["stone", "gnawer"], true]);
  expect(f.work().on(1)).toBeNull();
});
