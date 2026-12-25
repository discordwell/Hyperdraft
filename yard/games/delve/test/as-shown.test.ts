// What the page shows before Work is what happens (KEPT.md, bug 1; 2026-12-09 to 12-24): every sign, every hit on a foe, what
// its Cracks take, each blow at her, the health she loses, and the number over a foe's head and on its sign.

import { describe, expect, it } from "vitest";
import type { GameState, RelicId } from "../../../packages/core/src/index.ts";
import { changeStacks, legalAction, observe, relicId } from "../../../packages/core/src/index.ts";
import type { Rand } from "../../../packages/sim/src/index.ts";
import { encounterState, rand } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";
import { FOES } from "../mechanics/course/foes/index.ts";
import { preview } from "../mechanics/course/forecast.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import type { FoeState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { edit, flat } from "./helpers/course-fixture.ts";
import type { FoeFight, Row } from "./helpers/foe-fight.ts";
import { foeFight, headOf, press, shown } from "./helpers/foe-fight.ts";

/** Health no blow comes to the end of. */
const HEALTH = 1e6;
const shuffled = <T>(xs: readonly T[], r: Rand): T[] => xs.map((x) => [r.next(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
/** Deals round and round from all of them, so that each comes before any comes again. */
function dealer<T>(all: readonly T[], r: Rand): (n: number) => T[] {
  let left: T[] = [];
  return (n) => Array.from({ length: n }, () => {
    if (left.length === 0) left = shuffled(all, r);
    return left.pop()!;
  });
}

/** A row of the cards in hand, each on a block that takes it, some of them left out. */
function anyRow(s: GameState, r: Rand): string {
  if (s.screen.screen !== "encounter") return "";
  let row = "";
  for (const { uid } of shuffled(s.screen.enc.piles.hand, r).slice(r.below(3)))
    for (const block of shuffled([0, 1, 2, 3, 4, 5, 6], r)) {
      const next = `${row === "" ? "" : `${row},`}${uid}@${block}`;
      if (legalAction(game, s, `endTurn:${next}`) === null) continue;
      row = next;
      break;
    }
  return row;
}

const enemiesOf = (s: GameState) => {
  const o = observe(game, s).screen;
  if (o.view !== "encounter") throw new Error("no fight");
  return { enemies: o.enemies, course: o.mech![COURSE] as unknown as CourseView };
};
/** The hits on her of a turn as it was played, but for what goes off by a card of hers. */
const hitsOnHer = (events: ReturnType<typeof press>["events"]): number[] =>
  flat(events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" && e.attack ? [e.amount] : []));

/** A turn held to what was shown before it: what is apart, and the fight after. */
function turnOf(f: FoeFight): { readonly apart: readonly string[]; readonly next: GameState } {
  const before = shown(f), then = press(f), apart: string[] = [];
  const work = flat(preview(game, f.s, f.payload)!.events);
  if (JSON.stringify(work) !== JSON.stringify(flat(then.events).slice(0, work.length))) apart.push("the Work is another");
  // What a foe in the dark means to do is shown to nobody.
  if (!enemiesOf(f.s).enemies.some((e) => e.intentHidden === true))
    for (const k of ["signs", "hits", "bites", "blows", "lost"] as const)
      if (JSON.stringify(before[k]) !== JSON.stringify(then[k])) apart.push(`${k} ${JSON.stringify(before[k])}, then ${JSON.stringify(then[k])}`);
  return { apart, next: then.next };
}

describe("every fight of the game is played as it was shown", () => {
  // Cards at every level and keepsakes dealt round from the whole game, rows laid at random; every second fight is lit, and
  // in every third the foes have Rise.
  it.each([1, 2, 3].flatMap((act) => (["regular", "hard"] as const).map((difficulty) => [act, difficulty] as const)))("Act %i on %s", (act, difficulty) => {
    const r = rand(act * 2 + (difficulty === "hard" ? 1 : 0)), apart: string[] = [];
    const cards = dealer(Object.values(game.content.cards), r), keepsakes = dealer(Object.keys(game.content.relics), r);
    for (const [i, c] of Object.values(game.content.cases).filter((x) => x.act === act).entries()) {
      const deck = cards(9).map((card) => ({ card: card.id, upgraded: true, tier: 1 + r.below(game.content.tuning.topTier!) })), relics = keepsakes(2) as RelicId[];
      let s = edit(encounterState(game, { caseId: c.id, difficulty, soured: false, deck, relics, flags: [], hp: 70, act: c.act }, i), (es, course) => {
        es.run.hp = es.run.maxHp = HEALTH;
        if (i % 2 === (difficulty === "hard" ? 1 : 0)) Object.assign(course, { litAlways: true });
        if (i % 3 === 0) for (const e of es.enc.enemies) changeStacks(es, { unit: "enemy", uid: e.uid }, RISE, 1 + r.below(40));
      }, game);
      for (let turn = 1; turn <= 6 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; turn++) {
        const payload = anyRow(s, r), t = turnOf({ game, s, payload, uids: [], foes: [] });
        apart.push(...t.apart.map((x) => `${c.id}, turn ${turn}, ${payload} of ${deck.map((d) => `${d.card}@${d.tier}`)} with ${relics}: ${x}`));
        s = t.next;
      }
    }
    expect(apart).toEqual([]);
  });
});

/** What a foe has on the course where its blow comes from there: one under the ground, a staff in a block, two feet over them. */
const ON_COURSE: Readonly<Record<string, Partial<FoeState>>> = { delver: { under: true, at: 1 }, delver2: { under: true, at: 1 }, stowe: { at: 1 }, kinghouse: { at: 0, next: 2 } };
const [HAT, APRON, MIRROR] = (["hardhat", "apron", "pocketmirror"] as const).map((k) => relicId(keepsakeId(k))) as [RelicId, RelicId, RelicId];
/** The row, the Rise, what she holds, and on which. The pick of the King's Miner has a most, and the Lamp-eater puts out the light the Hard Hat is counted by. */
const CASES: readonly (readonly [string, Row, number, readonly RelicId[], readonly boolean[]])[] = [
  ["nothing laid, its Rise past any most", [], 255, [], [false, true]],
  ["a row that lights it and hits it, with a Hard Hat", [{ stands: "lamp" }, "pick"], 255, [HAT], [true]],
  ["a row that blinds it at its last block, with all that makes a hit smaller", [{ stands: "lamp" }, null, null, null, { stands: "wall" }, "penin"], 0, [HAT, APRON, MIRROR], [false]],
];

describe("the number over a foe's head and on its sign is what its blow lands for", () => {
  it.each(CASES)("every move of every foe, before %s", (_, row, rise, held, on) => {
    const apart: string[] = [];
    for (const { id, pattern } of Object.values(game.content.enemies))
      for (const { name } of pattern.actions)
        for (const hard of on) {
          const key = id.replace(/^delve_/, "");
          const f = foeFight([{ key, move: name }], row, { hard, len: 6, before: (es, c) => {
            es.run.hp = es.run.maxHp = HEALTH;
            es.run.relics.push(...held);
            const e = es.enc.enemies[0]!;
            e.hp = e.maxHp = 5000;
            if (rise > 0) changeStacks(es, { unit: "enemy", uid: e.uid }, RISE, rise);
            if (name !== "Heave") Object.assign(c.foes![e.uid] ?? {}, ON_COURSE[key]);
          } });
          const me = () => enemiesOf(f.s).course.foes[0]!, lands = hitsOnHer(press(f).events);
          const head = (headOf(f)?.parts ?? []).flatMap((p) => (p.part === "hit" && p.hits > 0 ? [p.perHit] : []));
          // Its own number, where that is what a foot of it strikes for: as things stand before her row, so not where that blinds it.
          if (FOES[key]?.strikesFor === true && lands.length > 0 && !row.includes("penin")) head.push(me().n!);
          const said = new Set([...head, ...shown(f).signs.map((s) => s.n)]);
          // What it snaps back for has a number of its own.
          if (lands.some((n) => !said.has(n) && n !== me().snaps) || head.some((n) => n > 0 && !lands.includes(n))) apart.push(`${id} ${name}, ${hard ? "hard" : "regular"}: says ${head}, lands ${lands}`);
        }
    expect(apart).toEqual([]);
  });
});
